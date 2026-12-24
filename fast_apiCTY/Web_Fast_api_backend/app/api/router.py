"""接口路由汇总。"""
from fastapi import APIRouter

from app.api import health, leaderboard, scores, sessions, users

api_router = APIRouter()
api_router.include_router(health.router, tags=["system"])
api_router.include_router(users.router, tags=["users"])
api_router.include_router(scores.router, tags=["scores"])
api_router.include_router(leaderboard.router, tags=["leaderboard"])
api_router.include_router(sessions.router, tags=["sessions"])
