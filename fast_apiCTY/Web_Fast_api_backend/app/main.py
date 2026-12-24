"""FastAPI 应用入口。"""
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.router import api_router
from app.core.config import settings
from app.core.exceptions import BusinessError, ErrorCode
from app.core.logging import get_logger, setup_logging
from app.middleware.logging import RequestLoggingMiddleware

setup_logging()
logger = get_logger("main")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="包含井字棋、贪吃蛇、连连看三款小游戏的后端服务，提供得分、排行榜与游戏会话管理。",
)

# 访问日志中间件
app.add_middleware(RequestLoggingMiddleware)

# 跨域配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(BusinessError)
async def business_error_handler(_: Request, exc: BusinessError) -> JSONResponse:
    """业务异常统一处理。"""
    return JSONResponse(
        status_code=exc.http_status,
        content={"code": exc.code, "message": exc.message, "data": None},
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(
    _: Request, exc: RequestValidationError
) -> JSONResponse:
    """参数校验异常统一处理。"""
    details = [
        {
            "field": ".".join(str(x) for x in err.get("loc", [])),
            "message": err.get("msg", ""),
        }
        for err in exc.errors()
    ]
    return JSONResponse(
        status_code=422,
        content={
            "code": ErrorCode.VALIDATION_ERROR,
            "message": "参数校验失败",
            "data": details,
        },
    )


@app.exception_handler(StarletteHTTPException)
async def http_error_handler(
    _: Request, exc: StarletteHTTPException
) -> JSONResponse:
    """框架层 HTTP 异常（如 404/405）统一处理。"""
    return JSONResponse(
        status_code=exc.status_code,
        content={"code": exc.status_code, "message": str(exc.detail), "data": None},
    )


@app.exception_handler(SQLAlchemyError)
async def db_error_handler(_: Request, exc: SQLAlchemyError) -> JSONResponse:
    """数据库异常统一处理。"""
    logger.error("数据库错误: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"code": ErrorCode.DB_ERROR, "message": "数据库错误", "data": None},
    )


@app.exception_handler(Exception)
async def generic_error_handler(_: Request, exc: Exception) -> JSONResponse:
    """兜底异常处理。"""
    logger.exception("未捕获异常: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"code": ErrorCode.INTERNAL_ERROR, "message": "服务器内部错误", "data": None},
    )


app.include_router(api_router, prefix=settings.API_PREFIX)


@app.get("/", tags=["system"], summary="服务信息")
def root() -> dict:
    """返回服务基本信息与文档地址。"""
    return {
        "message": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": f"{settings.API_PREFIX}/health",
    }
