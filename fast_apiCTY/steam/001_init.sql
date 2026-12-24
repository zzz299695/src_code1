-- =====================================================================
-- 小游戏平台 MySQL 初始化脚本
-- 数据库：minigame
-- 说明：创建数据库、核心表结构、主键/外键/索引
-- 执行方式：mysql -u root -p < 001_init.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `minigame`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `minigame`;

-- ---------------------------------------------------------------------
-- 用户表
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username`   VARCHAR(64)     NOT NULL COMMENT '用户名(唯一)',
  `nickname`   VARCHAR(64)     DEFAULT NULL COMMENT '昵称',
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
                               ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='用户表';

-- ---------------------------------------------------------------------
-- 游戏得分表
-- 说明：记录每次对局得分，是排行榜的数据来源。
--       高频查询为「按游戏类型取最高分」与「按用户查历史」，故建立组合索引。
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `game_scores` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '得分记录ID',
  `user_id`    BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `game_type`  VARCHAR(32)     NOT NULL COMMENT '游戏类型: tictactoe/snake/linkgame',
  `score`      INT             NOT NULL DEFAULT 0 COMMENT '得分',
  `result`     VARCHAR(16)     NOT NULL DEFAULT 'lose' COMMENT '结果: win/lose/draw',
  `play_time`  INT             NOT NULL DEFAULT 0 COMMENT '游戏时长(秒)',
  `created_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '得分时间',
  PRIMARY KEY (`id`),
  KEY `idx_score_user_game` (`user_id`, `game_type`),
  KEY `idx_score_game_rank` (`game_type`, `score`),
  CONSTRAINT `fk_score_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='游戏得分表';

-- ---------------------------------------------------------------------
-- 游戏会话表
-- 说明：记录一次游戏从开始到结束的完整生命周期，扩展信息存 JSON，
--       避免为不同游戏频繁加列导致表结构膨胀。
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `game_sessions` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '会话ID',
  `user_id`    BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  `game_type`  VARCHAR(32)     NOT NULL COMMENT '游戏类型',
  `status`     VARCHAR(16)     NOT NULL DEFAULT 'active' COMMENT '状态: active/finished',
  `score`      INT             NOT NULL DEFAULT 0 COMMENT '当前得分',
  `result`     VARCHAR(16)     DEFAULT NULL COMMENT '对局结果',
  `extra`      JSON            DEFAULT NULL COMMENT '扩展信息(JSON)',
  `started_at` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
  `ended_at`   DATETIME        DEFAULT NULL COMMENT '结束时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_user` (`user_id`),
  KEY `idx_session_game_status` (`game_type`, `status`),
  CONSTRAINT `fk_session_user` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='游戏会话表';
