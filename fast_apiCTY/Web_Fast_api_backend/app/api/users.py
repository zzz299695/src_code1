"""用户相关接口。"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_user_or_404
from app.core.database import get_db
from app.core.exceptions import BusinessError, ErrorCode
from app.models import User
from app.schemas.common import success
from app.schemas.user import UserCreate, UserOut

router = APIRouter()


@router.post("/users", summary="创建用户")
def create_user(payload: UserCreate, db: Session = Depends(get_db)) -> dict:
    """创建用户，用户名唯一。"""
    username = payload.username.strip()
    exists = db.query(User).filter(User.username == username).first()
    if exists is not None:
        raise BusinessError(ErrorCode.USERNAME_EXISTS, "用户名已存在")

    user = User(username=username, nickname=payload.nickname)
    db.add(user)
    db.commit()
    db.refresh(user)
    return success(UserOut.model_validate(user).model_dump(mode="json"))


@router.get("/users/{user_id}", summary="获取用户信息")
def get_user(user_id: int, db: Session = Depends(get_db)) -> dict:
    """根据 ID 获取用户信息。"""
    user = get_user_or_404(db, user_id)
    return success(UserOut.model_validate(user).model_dump(mode="json"))


@router.get("/users", summary="按用户名查询用户")
def find_user(
    username: str = Query(..., min_length=1, max_length=64),
    db: Session = Depends(get_db),
) -> dict:
    """按用户名精确查询，供前端登录/找回用户。"""
    user = db.query(User).filter(User.username == username.strip()).first()
    if user is None:
        raise BusinessError(ErrorCode.USER_NOT_FOUND, "用户不存在")
    return success(UserOut.model_validate(user).model_dump(mode="json"))
