# 数据库设计与优化说明

本目录存放 MySQL 初始化脚本与性能优化脚本，用于小游戏平台的持久化存储。

## 文件说明

| 文件 | 说明 |
| --- | --- |
| `001_init.sql` | 数据库与核心表结构初始化（用户表、得分表、会话表） |
| `002_optimize.sql` | 慢查询优化、覆盖索引、归档与分表/分区策略示例 |

## 表结构设计

### 1. users（用户表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 用户 ID |
| username | VARCHAR(64) | UNIQUE, NOT NULL | 用户名 |
| nickname | VARCHAR(64) | NULL | 昵称 |
| created_at | DATETIME | NOT NULL | 创建时间 |
| updated_at | DATETIME | NOT NULL | 更新时间 |

### 2. game_scores（游戏得分表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 记录 ID |
| user_id | BIGINT UNSIGNED | FK -> users.id | 用户 ID |
| game_type | VARCHAR(32) | NOT NULL | 游戏类型 |
| score | INT | NOT NULL | 得分 |
| result | VARCHAR(16) | NOT NULL | 结果 win/lose/draw |
| play_time | INT | NOT NULL | 游戏时长（秒） |
| created_at | DATETIME | NOT NULL | 得分时间 |

索引：
- `idx_score_user_game (user_id, game_type)`：按用户查询历史战绩
- `idx_score_game_rank (game_type, score)`：排行榜按得分排序
- `idx_score_user_game_created (user_id, game_type, created_at)`：战绩分页倒序（`002_optimize.sql`）

### 3. game_sessions（游戏会话表）

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| id | BIGINT UNSIGNED | PK, AUTO_INCREMENT | 会话 ID |
| user_id | BIGINT UNSIGNED | FK -> users.id | 用户 ID |
| game_type | VARCHAR(32) | NOT NULL | 游戏类型 |
| status | VARCHAR(16) | NOT NULL | active/finished |
| score | INT | NOT NULL | 当前得分 |
| result | VARCHAR(16) | NULL | 对局结果 |
| extra | JSON | NULL | 扩展信息 |
| started_at | DATETIME | NOT NULL | 开始时间 |
| ended_at | DATETIME | NULL | 结束时间 |

索引：
- `idx_session_user (user_id)`
- `idx_session_game_status (game_type, status)`
- `idx_session_user_started (user_id, started_at)`：会话列表分页（`002_optimize.sql`）

## 设计要点

1. **外键与级联删除**：`game_scores`、`game_sessions` 通过 `user_id` 外键关联 `users`，`ON DELETE CASCADE` 保证删除用户时自动清理其得分与会话，避免孤儿数据。
2. **避免冗余**：用户信息仅存于 `users`，得分/会话表只存 `user_id`，排行榜通过 JOIN 补齐用户名，避免数据冗余与不一致。
3. **扩展性**：会话表的 `extra` 字段以 JSON 存储不同游戏的特有信息，避免频繁加列。
4. **InnoDB + utf8mb4**：支持事务、外键与完整 Unicode（含 Emoji，用于连连看图案）。

## Redis 缓存优化

| 缓存对象 | Key | 类型 | 过期时间 | 更新策略 |
| --- | --- | --- | --- | --- |
| 排行榜 | `minigame:leaderboard:{game_type}` | String(JSON) | 300s | 查询未命中回源回填；新得分写入时主动删除（Cache-Aside） |
| 活跃会话 | `minigame:session:{session_id}` | String(JSON) | 1800s | 创建/更新会话时写入，随会话状态更新覆盖 |

- **一致性保证**：采用「写后失效」策略。每次提交得分后立即删除对应排行榜缓存，下次读取回源 MySQL 重建，最终一致，避免脏数据长时间驻留。
- **降级兜底**：Redis 不可用时，缓存服务捕获异常并回源 MySQL，保证主流程可用（`app/services/cache_service.py`）。

## 性能优化

1. **覆盖索引**：为高频排序查询建立 `(user_id, game_type, created_at)` 与 `(user_id, started_at)` 组合索引，避免 `filesort` 与回表。
2. **排行榜查询下推**：使用 `GROUP BY user_id` + `MAX(score)` 在数据库侧计算每用户最佳得分，仅取前 N 名，避免全量拉到应用层排序。
3. **归档与分表**：得分表数据量大时，可归档历史数据或按月 RANGE / 按 user_id HASH 分区（见 `002_optimize.sql`），支撑高并发写入。
