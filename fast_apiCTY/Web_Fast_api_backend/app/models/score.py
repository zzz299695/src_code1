"""游戏得分表模型。"""
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class GameScore(Base):
    """游戏得分表。

    记录用户每次对局的得分与结果，是排行榜的数据来源。
    """

    __tablename__ = "game_scores"
    __table_args__ = (
        # 按用户+游戏查询战绩
        Index("idx_score_user_game", "user_id", "game_type"),
        # 排行榜高频查询：按游戏类型 + 得分倒序
        Index("idx_score_game_rank", "game_type", "score"),
    )

    id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True, comment="得分记录ID"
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
    score: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, comment="得分"
    )
    result: Mapped[str] = mapped_column(
        String(16), nullable=False, default="lose", comment="对局结果 win/lose/draw"
    )
    play_time: Mapped[int] = mapped_column(
        Integer, nullable=False, default=0, comment="游戏时长(秒)"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.now, nullable=False, comment="得分时间"
    )

    user = relationship("User", back_populates="scores")
