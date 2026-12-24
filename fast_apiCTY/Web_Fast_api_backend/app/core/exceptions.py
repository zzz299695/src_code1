"""业务异常与错误码定义。

统一错误码约定（响应体 code 字段）：
- 0    成功
- 1001 参数校验失败
- 1002 用户不存在
- 1003 用户名已存在
- 1004 会话不存在
- 1005 游戏类型非法
- 2001 数据库错误
- 2002 Redis 缓存错误
- 5000 服务器内部错误
"""
from dataclasses import dataclass


class ErrorCode:
    """错误码常量。"""

    SUCCESS = 0
    VALIDATION_ERROR = 1001
    USER_NOT_FOUND = 1002
    USERNAME_EXISTS = 1003
    SESSION_NOT_FOUND = 1004
    INVALID_GAME_TYPE = 1005
    DB_ERROR = 2001
    REDIS_ERROR = 2002
    INTERNAL_ERROR = 5000


@dataclass
class BusinessError(Exception):
    """业务异常，携带错误码与提示信息。"""

    code: int = ErrorCode.INTERNAL_ERROR
    message: str = "服务器内部错误"
    http_status: int = 200

    def __str__(self) -> str:  # pragma: no cover
        return f"[{self.code}] {self.message}"
