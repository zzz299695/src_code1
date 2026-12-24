# 小游戏平台后端（FastAPI）

基于 FastAPI + SQLAlchemy + MySQL + Redis 实现的小游戏平台后端，提供用户、游戏得分、排行榜、游戏会话等核心接口。

## 技术栈

- **Web 框架**：FastAPI（自动生成 OpenAPI 文档）
- **ORM**：SQLAlchemy 2.x（同步 + PyMySQL 驱动）
- **数据库**：MySQL 8.x
- **缓存**：Redis（排行榜与活跃会话缓存）
- **配置**：pydantic-settings（环境变量 / .env）
- **校验**：Pydantic v2

## 目录结构

```
Web_Fast_api_backend/
├── app/
│   ├── main.py              # 应用入口（异常处理、CORS、中间件、路由挂载）
│   ├── constants.py         # 游戏类型/结果等业务常量
│   ├── api/                 # 接口路由（health/users/scores/leaderboard/sessions）
│   ├── core/                # 配置、数据库、Redis、日志、异常
│   ├── middleware/          # 请求访问日志中间件
│   ├── models/              # SQLAlchemy 数据模型
│   ├── schemas/             # Pydantic 请求/响应模型
│   └── services/            # 缓存服务、排行榜服务
├── requirements.txt
├── .env.example
└── README.md
```

## 环境要求

- Python 3.10+
- MySQL 8.x（或 5.7+，需支持 JSON 类型）
- Redis 6.x+

## 安装步骤

```bash
# 1. 进入后端目录
cd Web_Fast_api_backend

# 2. 创建虚拟环境（推荐）
python3 -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate

# 3. 安装依赖
pip install -r requirements.txt
```

## 环境变量配置

复制 `.env.example` 为 `.env`，按需修改：

```bash
cp .env.example .env
```

关键配置项：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `MYSQL_HOST` | 127.0.0.1 | MySQL 地址 |
| `MYSQL_PORT` | 3306 | MySQL 端口 |
| `MYSQL_USER` | root | MySQL 用户 |
| `MYSQL_PASSWORD` | 123456 | MySQL 密码 |
| `MYSQL_DB` | minigame | 数据库名 |
| `REDIS_HOST` | 127.0.0.1 | Redis 地址 |
| `REDIS_PORT` | 6379 | Redis 端口 |
| `REDIS_PASSWORD` | 空 | Redis 密码（无密码留空） |
| `LEADERBOARD_TTL` | 300 | 排行榜缓存过期时间（秒） |
| `SESSION_TTL` | 1800 | 会话缓存过期时间（秒） |
| `CORS_ORIGINS` | http://localhost:5173,... | 允许的前端来源（逗号分隔） |

## 数据库初始化

在 `../steam` 目录提供初始化脚本，执行：

```bash
mysql -u root -p < ../steam/001_init.sql        # 建库建表
mysql -u root -p minigame < ../steam/002_optimize.sql  # 可选：补充索引
```

## 本地启动

```bash
# 开发模式（自动重载）
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# 生产模式
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

启动后访问：

- 接口文档（Swagger UI）：http://localhost:8000/docs
- OpenAPI JSON：http://localhost:8000/openapi.json
- 健康检查：http://localhost:8000/api/v1/health

## 统一响应格式

所有接口返回统一结构：

```json
{
  "code": 0,
  "message": "success",
  "data": { }
}
```

- `code = 0` 表示成功；非 0 表示失败（见「错误码说明」）。
- `data` 为业务数据，失败时为 `null`。

## 接口说明

### 1. 健康检查

- **GET** `/api/v1/health`

```bash
curl http://localhost:8000/api/v1/health
```

响应：

```json
{ "code": 0, "message": "success", "data": { "status": "ok", "app": "Mini Game Platform API", "version": "1.0.0" } }
```

### 2. 创建用户

- **POST** `/api/v1/users`

请求体：

```json
{ "username": "alice", "nickname": "爱丽丝" }
```

```bash
curl -X POST http://localhost:8000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","nickname":"爱丽丝"}'
```

响应 `data`：

```json
{ "id": 1, "username": "alice", "nickname": "爱丽丝", "created_at": "2026-12-24T10:00:00" }
```

### 3. 按用户名查询用户

- **GET** `/api/v1/users?username=alice`

```bash
curl "http://localhost:8000/api/v1/users?username=alice"
```

### 4. 按 ID 获取用户

- **GET** `/api/v1/users/{user_id}`

```bash
curl http://localhost:8000/api/v1/users/1
```

### 5. 提交游戏得分

- **POST** `/api/v1/scores`

请求体（`game_type` ∈ `tictactoe`/`snake`/`linkgame`，`result` ∈ `win`/`lose`/`draw`）：

```json
{ "user_id": 1, "game_type": "snake", "score": 12, "result": "lose", "play_time": 45 }
```

```bash
curl -X POST http://localhost:8000/api/v1/scores \
  -H "Content-Type: application/json" \
  -d '{"user_id":1,"game_type":"snake","score":12,"result":"lose","play_time":45}'
```

### 6. 查询用户得分记录

- **GET** `/api/v1/scores/user/{user_id}?game_type=snake&limit=20&offset=0`

```bash
curl "http://localhost:8000/api/v1/scores/user/1?game_type=snake&limit=20&offset=0"
```

响应 `data`：

```json
{ "total": 3, "items": [ { "id": 3, "user_id": 1, "game_type": "snake", "score": 12, "result": "lose", "play_time": 45, "created_at": "2026-12-24T10:00:00" } ] }
```

### 7. 查询排行榜（Redis 缓存）

- **GET** `/api/v1/leaderboard/{game_type}?limit=10`

```bash
curl "http://localhost:8000/api/v1/leaderboard/snake?limit=10"
```

响应 `data`：

```json
[ { "rank": 1, "user_id": 1, "username": "alice", "nickname": "爱丽丝", "score": 12, "created_at": "2026-12-24T10:00:00" } ]
```

### 8. 创建游戏会话

- **POST** `/api/v1/sessions`

```json
{ "user_id": 1, "game_type": "snake" }
```

### 9. 查询会话详情

- **GET** `/api/v1/sessions/{session_id}`

### 10. 更新会话状态

- **PATCH** `/api/v1/sessions/{session_id}`

请求体（均可选）：

```json
{ "status": "finished", "score": 12, "result": "lose", "extra": { "length": 12 } }
```

### 11. 查询用户会话列表

- **GET** `/api/v1/sessions/user/{user_id}?game_type=snake&limit=20&offset=0`

## 错误码说明

| code | HTTP 状态 | 含义 |
| --- | --- | --- |
| 0 | 200 | 成功 |
| 1001 | 422 | 参数校验失败（`data` 中返回字段级错误详情） |
| 1002 | 200 | 用户不存在 |
| 1003 | 200 | 用户名已存在 |
| 1004 | 200 | 会话不存在 |
| 1005 | 200 | 游戏类型非法 |
| 2001 | 500 | 数据库错误 |
| 2002 | - | Redis 缓存错误（内部降级，通常不返回给前端） |
| 5000 | 500 | 服务器内部错误 |

## Redis 缓存策略

- **排行榜**：`minigame:leaderboard:{game_type}`，TTL 300s，Cache-Aside 模式；新得分写入后主动删除对应缓存，保证最终一致。
- **活跃会话**：`minigame:session:{session_id}`，TTL 1800s，创建/更新时覆盖写入。
- **降级**：Redis 不可用时自动回源 MySQL，不影响主流程。

## 功能自测

```bash
# 语法/导入检查
python -m compileall app

# 启动后健康检查
curl http://localhost:8000/api/v1/health
```
