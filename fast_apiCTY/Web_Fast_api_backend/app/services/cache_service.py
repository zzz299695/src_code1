"""通用缓存服务。

对 Redis 的读写进行统一封装，并在 Redis 不可用时降级：
- 读缓存失败 -> 返回 None（上层回源 MySQL）
- 写缓存失败 -> 记录日志并忽略（保证主流程可用）
"""
import json
from typing import Any

from app.core.logging import get_logger
from app.core.redis_client import get_redis

logger = get_logger("cache")


def cache_get_json(key: str) -> Any | None:
    """读取 JSON 字符串缓存，未命中或异常返回 None。"""
    try:
        raw = get_redis().get(key)
        if raw is None:
            return None
        return json.loads(raw)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis GET 失败 key=%s err=%s", key, exc)
        return None


def cache_set_json(key: str, value: Any, ttl: int) -> bool:
    """写入 JSON 字符串缓存并设置过期时间。"""
    try:
        payload = json.dumps(value, ensure_ascii=False, default=str)
        get_redis().setex(key, ttl, payload)
        return True
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis SET 失败 key=%s err=%s", key, exc)
        return False


def cache_delete(*keys: str) -> None:
    """删除缓存 key。"""
    try:
        get_redis().delete(*keys)
    except Exception as exc:  # noqa: BLE001
        logger.warning("Redis DEL 失败 keys=%s err=%s", keys, exc)
