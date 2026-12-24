"""得分相关 Schema。"""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ScoreCreate(BaseModel):
    """提交得分请求体。"""

    user_id: int = Field(..., gt=0, description="用户ID")
    game_type: Literal["tictactoe", "snake", "linkgame"] = Field(
        ..., description="游戏类型"
    )
    score: int = Field(0, ge=0, description="得分")
    result: Literal["win", "lose", "draw"] = Field("lose", description="对局结果")
    play_time: int = Field(0, ge=0, description="游戏时长(秒)")


class ScoreOut(BaseModel):
    """得分记录响应。"""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    game_type: str
    score: int
    result: str
    play_time: int
    created_at: datetime


class LeaderboardEntry(BaseModel):
    """排行榜条目（取每名用户最佳得分）。"""

    rank: int
    user_id: int
    username: str
    nickname: str | None = None
    score: int
    created_at: datetime | None = None
