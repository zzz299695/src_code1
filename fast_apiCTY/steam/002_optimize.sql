-- =====================================================================
-- 小游戏平台 MySQL 性能优化脚本
-- 说明：针对慢查询进行调整、补充覆盖索引、提供分表/分区策略示例。
-- 执行方式：mysql -u root -p minigame < 002_optimize.sql
-- 注意：以下 ALTER 语句请在确认索引不存在时执行（重复执行会报错）。
-- =====================================================================

USE `minigame`;

-- ---------------------------------------------------------------------
-- 1) 覆盖索引：为「按用户 + 游戏类型查询历史战绩」补充 created_at，
--    使排序字段进入索引，避免 filesort 与回表。
--    对应慢查询：
--      SELECT * FROM game_scores
--      WHERE user_id = ? AND game_type = ?
--      ORDER BY created_at DESC LIMIT 20;
-- ---------------------------------------------------------------------
ALTER TABLE `game_scores`
  ADD INDEX `idx_score_user_game_created` (`user_id`, `game_type`, `created_at`);

-- ---------------------------------------------------------------------
-- 2) 覆盖索引：会话列表按用户倒序查询
--    对应慢查询：
--      SELECT * FROM game_sessions
--      WHERE user_id = ? ORDER BY started_at DESC LIMIT 20;
-- ---------------------------------------------------------------------
ALTER TABLE `game_sessions`
  ADD INDEX `idx_session_user_started` (`user_id`, `started_at`);

-- ---------------------------------------------------------------------
-- 3) 历史数据归档：得分表数据量大时，将历史记录迁移到归档表，
--    保持主表数据量可控，提升热点查询性能。
-- ---------------------------------------------------------------------
-- CREATE TABLE IF NOT EXISTS `game_scores_archive` LIKE `game_scores`;

-- ---------------------------------------------------------------------
-- 4) 分表/分区策略（按需启用，任选其一）：
--    a) 按月 RANGE 分区：适合按时间滚动清理历史数据。
--    b) 按 user_id HASH 分区：适合超高并发写入、按用户均匀打散。
--
--    注意：对已有数据表做分区需先备份并重建，示例仅供新表使用。
-- ---------------------------------------------------------------------

-- 方式 a：按月 RANGE 分区（新表示例）
-- CREATE TABLE `game_scores_partitioned` (
--   `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
--   `user_id` BIGINT UNSIGNED NOT NULL,
--   `game_type` VARCHAR(32) NOT NULL,
--   `score` INT NOT NULL DEFAULT 0,
--   `result` VARCHAR(16) NOT NULL DEFAULT 'lose',
--   `play_time` INT NOT NULL DEFAULT 0,
--   `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--   PRIMARY KEY (`id`, `created_at`),
--   KEY `idx_user_game` (`user_id`, `game_type`)
-- ) ENGINE=InnoDB
--   PARTITION BY RANGE (TO_DAYS(`created_at`)) (
--     PARTITION p202601 VALUES LESS THAN (TO_DAYS('2026-02-01')),
--     PARTITION p202602 VALUES LESS THAN (TO_DAYS('2026-03-01')),
--     PARTITION p202603 VALUES LESS THAN (TO_DAYS('2026-04-01')),
--     PARTITION pmax VALUES LESS THAN MAXVALUE
--   );

-- 方式 b：按 user_id HASH 分区（新表示例）
-- CREATE TABLE `game_scores_hash` (
--   `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
--   `user_id` BIGINT UNSIGNED NOT NULL,
--   `game_type` VARCHAR(32) NOT NULL,
--   `score` INT NOT NULL DEFAULT 0,
--   `result` VARCHAR(16) NOT NULL DEFAULT 'lose',
--   `play_time` INT NOT NULL DEFAULT 0,
--   `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--   PRIMARY KEY (`id`, `user_id`),
--   KEY `idx_user_game` (`user_id`, `game_type`)
-- ) ENGINE=InnoDB
--   PARTITION BY HASH (`user_id`) PARTITIONS 16;
