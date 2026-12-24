"""通用依赖与工具。"""
from sqlalchemy.orm import Session

from app.core.exceptions import BusinessError, ErrorCode
from app.models import User


def get_user_or_404(db: Session, user_id: int) -> User:
    """根据 ID 获取用户，不存在则抛出业务异常。"""
    user = db.get(User, user_id)
    if user is None:
        raise BusinessError(ErrorCode.USER_NOT_FOUND, "用户不存在")
    return user
