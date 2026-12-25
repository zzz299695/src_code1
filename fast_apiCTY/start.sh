#!/usr/bin/env bash
# ============================================================
# 小游戏平台一键启动脚本
# 用法：bash start.sh
# 依次启动：MySQL -> Redis -> 后端(8000) -> 前端(5173)
# ============================================================

set -e

# ---- 路径配置（均为持久目录，重启不丢） ----
MYSQL_HOME=/home/zyx/.local/mysql
MYSQL_DATA=/home/zyx/mysql-data
NODE_BIN=/home/zyx/.local/node-v18.20.4-linux-x64/bin
REDIS_BIN=/home/zyx/anaconda3/bin/redis-server
REDIS_CLI=/home/zyx/anaconda3/bin/redis-cli
BACKEND_DIR=/home/zyx/src_code/fast_apiCTY/Web_Fast_api_backend
FRONTEND_DIR=/home/zyx/src_code/fast_apiCTY/Web_Fast_api_frontend

export LD_LIBRARY_PATH=/home/zyx/anaconda3/lib:$LD_LIBRARY_PATH
export PATH=$NODE_BIN:$PATH

echo "========== 1/4 启动 MySQL =========="
if (ss -tln 2>/dev/null | grep -q ':3306'); then
  echo "MySQL 已在运行，跳过"
else
  rm -f "$MYSQL_DATA/mysqld.pid"
  "$MYSQL_HOME/bin/mysqld" --daemonize \
    --basedir="$MYSQL_HOME" \
    --datadir="$MYSQL_DATA" \
    --port=3306 \
    --socket=/tmp/mysql.sock \
    --pid-file="$MYSQL_DATA/mysqld.pid" \
    --bind-address=127.0.0.1 \
    --log-error="$MYSQL_DATA/mysqld.log"
  echo "MySQL 已启动"
fi

echo "========== 2/4 启动 Redis =========="
if "$REDIS_CLI" -h 127.0.0.1 -p 6379 ping >/dev/null 2>&1; then
  echo "Redis 已在运行，跳过"
else
  "$REDIS_BIN" --port 6379 --bind 127.0.0.1 --daemonize yes --pidfile /tmp/redis.pid --logfile /tmp/redis.log
  echo "Redis 已启动"
fi

echo "========== 3/4 启动后端(8000) =========="
if curl -s -m 2 http://localhost:8000/api/v1/health >/dev/null 2>&1; then
  echo "后端已在运行，跳过"
else
  cd "$BACKEND_DIR"
  setsid nohup python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000 \
    > /tmp/uvicorn.log 2>&1 < /dev/null &
  echo "后端已启动"
fi

echo "========== 4/4 启动前端(5173) =========="
if curl -s -m 2 -o /dev/null http://localhost:5173/ 2>/dev/null; then
  echo "前端已在运行，跳过"
else
  cd "$FRONTEND_DIR"
  setsid nohup npm run dev > /tmp/vite.log 2>&1 < /dev/null &
  echo "前端已启动"
fi

sleep 6
echo ""
echo "========== 状态检查 =========="
echo -n "MySQL  : "; (ss -tln 2>/dev/null | grep -q ':3306' && echo "OK") || echo "FAIL"
echo -n "Redis  : "; ("$REDIS_CLI" -h 127.0.0.1 -p 6379 ping 2>/dev/null | grep -q PONG && echo "OK") || echo "FAIL"
echo -n "后端   : "; (curl -s -m 3 http://localhost:8000/api/v1/health 2>/dev/null | grep -q '"code":0' && echo "OK") || echo "FAIL"
echo -n "前端   : "; (curl -s -m 3 -o /dev/null -w "%{http_code}" http://localhost:5173/ 2>/dev/null | grep -q 200 && echo "OK") || echo "FAIL"

echo ""
echo "访问地址："
echo "  前端  http://localhost:5173"
echo "  后端  http://localhost:8000/docs"
