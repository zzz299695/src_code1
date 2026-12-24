"""全局业务常量。"""

# 支持的游戏类型（数据库存储值）
GAME_TYPES = ("tictactoe", "snake", "linkgame")

# 游戏类型中文名
GAME_TYPE_LABELS = {
    "tictactoe": "井字棋",
    "snake": "贪吃蛇",
    "linkgame": "连连看",
}

# 对局结果类型
RESULT_TYPES = ("win", "lose", "draw")
RESULT_LABELS = {"win": "胜", "lose": "负", "draw": "平"}

# 会话状态
SESSION_STATUS = ("active", "finished")
