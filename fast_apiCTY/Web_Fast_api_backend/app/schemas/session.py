"""会话相关 Schema。"""
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class SessionCreate(BaseModel):
    """创建会话请求体。"""

    user_id: int = Field(..., gt=0, description="用户ID")
    game_type: Literal["tictactoe", "snake", "linkgame"] = Field(
        ..., description="游戏类型"
    )


class SessionUpdate(BaseModel):
    """更新会话请求体（均可选）。"""

    status: Literal["active", "finished"] | None = Field(None, description="会话状态")
    score: int | None = Field(None, ge=0, description="得分")
    result: Literal["win", "lose", "draw"] | None = Field(None, description="结果")
    extra: dict[str, Any] | None = Field(None, description="扩展信息")


class SessionOut(BaseModel):
    """会话信息响应。"""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    game_type: str
    status: str
    score: int
    result: str | None = None
    extra: dict[str, Any] | None = None
    started_at: datetime
    ended_at: datetime | None = None
