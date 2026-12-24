"""用户相关 Schema。"""
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class UserCreate(BaseModel):
    """创建用户请求体。"""

    username: str = Field(..., min_length=1, max_length=64, description="用户名")
    nickname: str | None = Field(None, max_length=64, description="昵称")


class UserOut(BaseModel):
    """用户信息响应。"""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    nickname: str | None = None
    created_at: datetime
