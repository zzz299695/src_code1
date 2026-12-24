"""Redis 客户端封装。

使用连接池复用连接，提供统一的 `get_redis` 访问入口。
缓存服务中会对 Redis 异常进行降级处理，保证 Redis 不可用时
主流程仍可正常运行（退化到直接查询 MySQL）。
"""
import redis

from app.core.config import settings

_pool: redis.ConnectionPool | None = None


def get_redis() -> redis.Redis:
    """获取 Redis 客户端实例（懒加载连接池）。"""
    global _pool
    if _pool is None:
        _pool = redis.ConnectionPool(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            db=settings.REDIS_DB,
            password=settings.REDIS_PASSWORD or None,
            decode_responses=True,
            max_connections=50,
            socket_timeout=3,
            socket_connect_timeout=3,
        )
    return redis.Redis(connection_pool=_pool)


def redis_key(*parts: str) -> str:
    """按前缀拼接 Redis key。"""
    return ":".join([settings.REDIS_PREFIX, *parts])
