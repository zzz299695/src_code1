"""得分相关接口。"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_user_or_404
from app.constants import GAME_TYPES
from app.core.database import get_db
from app.core.exceptions import BusinessError, ErrorCode
from app.models import GameScore
from app.schemas.common import success
from app.schemas.score import ScoreCreate, ScoreOut
from app.services import leaderboard_service

router = APIRouter()


@router.post("/scores", summary="提交游戏得分")
def create_score(payload: ScoreCreate, db: Session = Depends(get_db)) -> dict:
    """写入一条得分记录，并使对应排行榜缓存失效。"""
    get_user_or_404(db, payload.user_id)

    score = GameScore(
        user_id=payload.user_id,
        game_type=payload.game_type,
        score=payload.score,
        result=payload.result,
        play_time=payload.play_time,
    )
    db.add(score)
    db.commit()
    db.refresh(score)

    # 保证缓存一致性：新得分写入后主动失效排行榜缓存
    leaderboard_service.invalidate_leaderboard(payload.game_type)

    return success(ScoreOut.model_validate(score).model_dump(mode="json"))


@router.get("/scores/user/{user_id}", summary="查询用户得分记录")
def list_scores(
    user_id: int,
    game_type: str | None = Query(None, description="按游戏类型过滤"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> dict:
    """分页查询用户得分记录，按时间倒序。"""
    get_user_or_404(db, user_id)

    if game_type is not None and game_type not in GAME_TYPES:
        raise BusinessError(ErrorCode.INVALID_GAME_TYPE, "游戏类型非法")

    query = db.query(GameScore).filter(GameScore.user_id == user_id)
    if game_type is not None:
        query = query.filter(GameScore.game_type == game_type)

    total = query.count()
    rows = (
        query.order_by(GameScore.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    items = [ScoreOut.model_validate(r).model_dump(mode="json") for r in rows]
    return success({"total": total, "items": items})
