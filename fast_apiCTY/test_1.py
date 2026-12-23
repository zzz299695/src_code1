from fastapi import FastAPI
from fastapi.testclient import TestClient

app_basic = FastAPI(
    title="Task API",
    description="用于学习 FastAPI 常用功能",
    version="1.0.0",
)

@app_basic.get("/", tags=["system"], summary="欢迎接口")
def root() -> dict[str, str]:
    return {"message": "Hello FastAPI"}

@app_basic.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}

# 测试连接
basic_client = TestClient(app_basic)
assert basic_client.get("/").json() == {"message": "Hello FastAPI"}
schema = basic_client.get("/openapi.json").json()
print(schema["info"])
print("paths:", list(schema["paths"]))