"""游戏会话表模型。"""
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.dialects.mysql import JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class GameSession(Base):
    """游戏会话表。

    记录一次游戏从开始到结束的完整生命周期，额外信息以 JSON 存储，
    避免为不同游戏频繁加列导致的表结构膨胀。
    """

    __tablename__ = "game_sessions"
    __table_args__ = (
        Index("idx_session_user", "user_id"),
        Index("idx_session_game_status", "game_type", "status"),
    )

    id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True, comment="会话ID"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        comment="用户ID",
    )
    game_type: Mapped[str] = mapped_column(
        String(32), nullable=False, comment="游戏类型"
    )
    status: Mapped[str] = mapped_column(
        String(16), nullable=False, default="active", comment="状态 active/finished"
    )
    score: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, comment="当前得分"
    )
    result: Mapped[str | None] = mapped_column(
        String(16), nullable=True, comment="对局结果"
    )
    extra: Mapped[dict | None] = mapped_column(
        JSON, nullable=True, comment="扩展信息(JSON)"
    )
    started_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.now, nullable=False, comment="开始时间"
    )
    ended_at: Mapped[datetime | None] = mapped_column(
        DateTime, nullable=True, comment="结束时间"
    )

    user = relationship("User", back_populates="sessions")
