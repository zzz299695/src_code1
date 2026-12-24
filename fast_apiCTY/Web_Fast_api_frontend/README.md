# 小游戏平台前端（React + Animal Island UI）

基于 React 18 + TypeScript + Vite + [animal-island-ui](https://github.com/guokaigdg/animal-island-ui) 实现的小游戏平台前端，包含游戏大厅、井字棋、贪吃蛇、连连看、排行榜与个人战绩。

## 技术栈

- React 18 + TypeScript
- Vite 5
- animal-island-ui 4.x（严格仅使用该 UI 组件库，未引入其他 UI 库）
- React Router 6（路由，非 UI 组件库）
- Axios

## 目录结构

```
Web_Fast_api_frontend/
├── src/
│   ├── api/            # axios 封装、类型定义、接口函数
│   ├── components/     # 公共布局（AppLayout）
│   ├── context/        # 用户登录态（AuthContext）
│   ├── hooks/          # 游戏对局记录 Hook
│   ├── pages/          # 大厅/排行榜/战绩/登录 + games/ 三款游戏
│   ├── styles/         # 全局样式（布局/栅格/棋盘辅助类）
│   ├── App.tsx         # 路由
│   └── main.tsx        # 入口（引入 animal-island-ui/style）
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 安装与启动

```bash
# 1. 进入前端目录
cd Web_Fast_api_frontend

# 2. 安装依赖（需 Node.js 18+）
npm install

# 3. 配置后端地址（可选，默认 http://localhost:8000/api/v1）
cp .env.example .env

# 4. 启动开发服务器
npm run dev
```

启动后访问 http://localhost:5173 。

> 开发环境已在 `vite.config.ts` 配置 `/api` 代理到 `http://localhost:8000`，
> 如使用相对路径 `/api/v1` 可免跨域；使用绝对地址时后端已开启 CORS。

## 生产构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建产物
```

## 页面说明

| 路由 | 说明 |
| --- | --- |
| `/` | 游戏大厅（入口导航 + 排行榜速览 + 我的概览） |
| `/leaderboard` | 排行榜（按游戏切换，Redis 缓存加速） |
| `/records` | 我的战绩（得分记录 + 对局会话） |
| `/login` | 登录 / 注册（用户名自动注册） |
| `/game/tictactoe` | 井字棋（双人对战） |
| `/game/snake` | 贪吃蛇（方向控制、分数统计、碰撞检测） |
| `/game/linkgame` | 连连看（图案匹配、连线消除、倒计时） |

进入游戏需先登录，得分与对局会话会自动写入后端。

## 使用的 animal-island-ui 组件

- 布局/容器：`Background` `Card` `Divider` `Footer` `BackTop`
- 导航/展示：`Tabs` `Carousel` `Title` `Typewriter` `Avatar` `Badge` `Tag` `NoData` `Time`
- 表单：`Form` `FormItem` `useForm` `Input` `Radio`
- 数据/反馈：`Table` `Progress` `CountUp` `Countdown` `Loading` `Notification` `Modal` `Tooltip` `Collapse`
- 通用：`Button`
