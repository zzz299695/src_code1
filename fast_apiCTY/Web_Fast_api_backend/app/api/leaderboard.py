"""排行榜接口。"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.constants import GAME_TYPES
from app.core.database import get_db
from app.core.exceptions import BusinessError, ErrorCode
from app.schemas.common import success
from app.services import leaderboard_service

router = APIRouter()


@router.get("/leaderboard/{game_type}", summary="查询排行榜")
def leaderboard(
    game_type: str,
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
) -> dict:
    """查询指定游戏的排行榜（Redis 缓存加速）。"""
    if game_type not in GAME_TYPES:
        raise BusinessError(ErrorCode.INVALID_GAME_TYPE, "游戏类型非法")

    data = leaderboard_service.get_leaderboard(db, game_type, limit)
    return success(data)
