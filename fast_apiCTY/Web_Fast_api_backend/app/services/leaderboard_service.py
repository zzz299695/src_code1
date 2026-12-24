"""排行榜服务。

采用 Cache-Aside 模式：
- 查询时优先读 Redis，未命中则回源 MySQL 并按 TTL 回填；
- 写入（新增得分）时主动删除对应排行榜缓存，保证缓存与数据库
  最终一致，避免脏数据长时间驻留。
"""
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.services import cache_service
from app.core.config import settings
from app.core.redis_client import redis_key
from app.models import GameScore, User


def _leaderboard_key(game_type: str) -> str:
    return redis_key("leaderboard", game_type)


def _query_leaderboard(db: Session, game_type: str, limit: int) -> list[dict]:
    """查询指定游戏每名用户的最佳得分，取前 N 名。"""
    rows = (
        db.query(
            GameScore.user_id,
            func.max(GameScore.score).label("best_score"),
            func.max(GameScore.created_at).label("last_time"),
        )
        .filter(GameScore.game_type == game_type)
        .group_by(GameScore.user_id)
        .order_by(func.max(GameScore.score).desc(), func.max(GameScore.created_at).asc())
        .limit(limit)
        .all()
    )
    if not rows:
        return []

    user_ids = [row.user_id for row in rows]
    users = {
        u.id: u for u in db.query(User).filter(User.id.in_(user_ids)).all()
    }

    result: list[dict] = []
    for rank, row in enumerate(rows, start=1):
        user = users.get(row.user_id)
        result.append(
            {
                "rank": rank,
                "user_id": row.user_id,
                "username": user.username if user else "未知用户",
                "nickname": user.nickname if user else None,
                "score": int(row.best_score),
                "created_at": row.last_time.isoformat() if row.last_time else None,
            }
        )
    return result


def get_leaderboard(db: Session, game_type: str, limit: int = 10) -> list[dict]:
    """获取排行榜（带 Redis 缓存）。"""
    key = _leaderboard_key(game_type)
    cached = cache_service.cache_get_json(key)
    if cached is not None:
        return cached

    data = _query_leaderboard(db, game_type, limit)
    cache_service.cache_set_json(key, data, settings.LEADERBOARD_TTL)
    return data


def invalidate_leaderboard(game_type: str) -> None:
    """新得分写入后，删除对应排行榜缓存。"""
    cache_service.cache_delete(_leaderboard_key(game_type))
