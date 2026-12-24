"""游戏会话相关接口。"""
from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_user_or_404
from app.constants import GAME_TYPES
from app.services import cache_service
from app.core.config import settings
from app.core.database import get_db
from app.core.exceptions import BusinessError, ErrorCode
from app.core.redis_client import redis_key
from app.models import GameSession
from app.schemas.common import success
from app.schemas.session import SessionCreate, SessionOut, SessionUpdate

router = APIRouter()


def _session_key(session_id: int) -> str:
    return redis_key("session", str(session_id))


def _session_payload(session: GameSession) -> dict:
    """将会话对象转换为 JSON 友好的字典。"""
    return {
        "id": session.id,
        "user_id": session.user_id,
        "game_type": session.game_type,
        "status": session.status,
        "score": session.score,
        "result": session.result,
        "extra": session.extra,
        "started_at": session.started_at.isoformat() if session.started_at else None,
        "ended_at": session.ended_at.isoformat() if session.ended_at else None,
    }


@router.post("/sessions", summary="创建游戏会话")
def create_session(payload: SessionCreate, db: Session = Depends(get_db)) -> dict:
    """创建一场游戏会话（初始状态 active）。"""
    get_user_or_404(db, payload.user_id)

    session = GameSession(user_id=payload.user_id, game_type=payload.game_type)
    db.add(session)
    db.commit()
    db.refresh(session)

    data = _session_payload(session)
    # 将活跃会话写入 Redis，加速会话状态查询
    cache_service.cache_set_json(_session_key(session.id), data, settings.SESSION_TTL)
    return success(data)


@router.get("/sessions/{session_id}", summary="查询会话详情")
def get_session(session_id: int, db: Session = Depends(get_db)) -> dict:
    """查询会话详情，优先读取 Redis 缓存。"""
    key = _session_key(session_id)
    cached = cache_service.cache_get_json(key)
    if cached is not None:
        return success(cached)

    session = db.get(GameSession, session_id)
    if session is None:
        raise BusinessError(ErrorCode.SESSION_NOT_FOUND, "会话不存在")

    data = _session_payload(session)
    cache_service.cache_set_json(key, data, settings.SESSION_TTL)
    return success(data)


@router.patch("/sessions/{session_id}", summary="更新会话状态")
def update_session(
    session_id: int,
    payload: SessionUpdate,
    db: Session = Depends(get_db),
) -> dict:
    """更新会话状态/得分/结果，结束时自动补结束时间。"""
    session = db.get(GameSession, session_id)
    if session is None:
        raise BusinessError(ErrorCode.SESSION_NOT_FOUND, "会话不存在")

    changes = payload.model_dump(exclude_unset=True)
    if changes.get("status") == "finished" and session.ended_at is None:
        session.ended_at = datetime.now()

    for field, value in changes.items():
        setattr(session, field, value)

    db.commit()
    db.refresh(session)

    data = _session_payload(session)
    cache_service.cache_set_json(_session_key(session_id), data, settings.SESSION_TTL)
    return success(data)


@router.get("/sessions/user/{user_id}", summary="查询用户会话列表")
def list_sessions(
    user_id: int,
    game_type: str | None = Query(None, description="按游戏类型过滤"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
) -> dict:
    """分页查询用户游戏会话，按开始时间倒序。"""
    get_user_or_404(db, user_id)

    if game_type is not None and game_type not in GAME_TYPES:
        raise BusinessError(ErrorCode.INVALID_GAME_TYPE, "游戏类型非法")

    query = db.query(GameSession).filter(GameSession.user_id == user_id)
    if game_type is not None:
        query = query.filter(GameSession.game_type == game_type)

    total = query.count()
    rows = (
        query.order_by(GameSession.started_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    items = [_session_payload(r) for r in rows]
    return success({"total": total, "items": items})
