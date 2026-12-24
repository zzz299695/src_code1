"""健康检查接口。"""
from fastapi import APIRouter

from app.core.config import settings
from app.schemas.common import success

router = APIRouter()


@router.get("/health", summary="健康检查")
def health() -> dict:
    """返回服务运行状态，供负载均衡 / 探活使用。"""
    return success(
        {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}
    )
