"""通用响应模型。"""
from typing import Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    """统一响应结构。"""

    code: int = 0
    message: str = "success"
    data: T | None = None


def success(data: T | None = None, message: str = "success") -> dict:
    """构造成功响应。"""
    return {"code": 0, "message": message, "data": data}
