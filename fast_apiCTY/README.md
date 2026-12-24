# 小游戏平台（全栈）

包含井字棋、贪吃蛇、连连看三款小游戏的全栈项目。

- **前端**：React 18 + animal-island-ui + TypeScript + Vite（`Web_Fast_api_frontend/`）
- **后端**：Python FastAPI + SQLAlchemy（`Web_Fast_api_backend/`）
- **数据库**：MySQL（初始化脚本在 `steam/`）+ Redis 缓存

## 目录结构

```
fast_apiCTY/
├── Web_Fast_api_frontend/   # 前端（React + animal-island-ui）
├── Web_Fast_api_backend/    # 后端（FastAPI）
│   ├── app/                 # 应用代码
│   ├── requirements.txt
│   └── README.md            # 部署与接口文档
└── steam/                   # MySQL 初始化与优化脚本
    ├── 001_init.sql
    ├── 002_optimize.sql
    └── README.md            # 数据库设计说明
```

## 快速启动（全流程）

### 1. 初始化数据库

```bash
mysql -u root -p < steam/001_init.sql
mysql -u root -p minigame < steam/002_optimize.sql   # 可选
```

### 2. 启动后端

```bash
cd Web_Fast_api_backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env       # 按需修改 MySQL/Redis 连接
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. 启动前端

```bash
cd Web_Fast_api_frontend
npm install
cp .env.example .env
npm run dev
```

访问 http://localhost:5173 ，后端接口文档 http://localhost:8000/docs 。

## 功能概览

- 游戏大厅：三款游戏入口导航、排行榜速览、个人概览
- 井字棋：双人对战、胜负判定
- 贪吃蛇：方向控制、分数统计、碰撞检测
- 连连看：图案匹配、≤2 折连线消除、倒计时
- 排行榜：按游戏查询最高分（Redis 缓存加速）
- 个人战绩：得分记录 + 对局会话

更多细节见各子目录 README。
