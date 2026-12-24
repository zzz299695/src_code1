import { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Collapse,
  CountUp,
  Modal,
  Progress,
  Tag,
  Title,
} from "animal-island-ui";
import { useGameRecording } from "../../hooks/useGameRecording";

const BOARD = 20;

type Point = { x: number; y: number };
type Status = "ready" | "running" | "paused" | "over";

const DIRS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

function randomFood(snake: Point[]): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  let p: Point;
  do {
    p = { x: Math.floor(Math.random() * BOARD), y: Math.floor(Math.random() * BOARD) };
  } while (occupied.has(`${p.x},${p.y}`));
  return p;
}

export default function Snake() {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 10 });
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<Status>("ready");

  const snakeRef = useRef(snake);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const scoreRef = useRef(0);
  const statusRef = useRef<Status>("ready");

  const { finish } = useGameRecording("snake");

  useEffect(() => {
    snakeRef.current = snake;
  }, [snake]);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const start = useCallback(() => {
    const initial: Point[] = [{ x: 10, y: 10 }];
    setSnake(initial);
    dirRef.current = { x: 1, y: 0 };
    setScore(0);
    setFood(randomFood(initial));
    setStatus("running");
  }, []);

  const tick = useCallback(() => {
    if (statusRef.current !== "running") return;
    const snake = snakeRef.current;
    const dir = dirRef.current;
    const head = snake[0];
    const newHead = { x: head.x + dir.x, y: head.y + dir.y };

    if (
      newHead.x < 0 ||
      newHead.x >= BOARD ||
      newHead.y < 0 ||
      newHead.y >= BOARD
    ) {
      setStatus("over");
      finish(scoreRef.current, "lose");
      return;
    }

    const eating = newHead.x === food.x && newHead.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (body.some((p) => p.x === newHead.x && p.y === newHead.y)) {
      setStatus("over");
      finish(scoreRef.current, "lose");
      return;
    }

    const nextSnake = [newHead, ...snake];
    if (!eating) nextSnake.pop();

    setSnake(nextSnake);
    if (eating) {
      setScore((s) => s + 1);
      setFood(randomFood(nextSnake));
    }
  }, [food, finish]);

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(tick, 140);
    return () => clearInterval(id);
  }, [status, tick]);

  const changeDir = useCallback((d: Point) => {
    const cur = dirRef.current;
    if (cur.x === -d.x && cur.y === -d.y) return;
    dirRef.current = d;
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const d = DIRS[e.key];
      if (d) {
        e.preventDefault();
        changeDir(d);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [changeDir]);

  const restart = () => {
    setStatus("ready");
    setSnake([{ x: 10, y: 10 }]);
    dirRef.current = { x: 1, y: 0 };
    setScore(0);
  };

  const togglePause = () => {
    if (status === "running") setStatus("paused");
    else if (status === "paused") setStatus("running");
  };

  const snakeSet = new Set(snake.map((p) => `${p.x},${p.y}`));
  const head = snake[0];

  const cells = [];
  for (let y = 0; y < BOARD; y++) {
    for (let x = 0; x < BOARD; x++) {
      const key = `${x},${y}`;
      let bg = "#fff";
      if (x === head.x && y === head.y) bg = "#237804";
      else if (snakeSet.has(key)) bg = "#52c41a";
      else if (x === food.x && y === food.y) bg = "#f5222d";
      cells.push(
        <div
          key={key}
          style={{
            width: 20,
            height: 20,
            background: bg,
            borderRadius: 3,
            border: "1px solid #f0f0f0",
          }}
        />
      );
    }
  }

  return (
    <div className="stack">
      <div>
        <Title size="large" color="app-green">
          贪吃蛇 · 经典街机
        </Title>
        <p className="muted">使用方向键或屏幕按钮控制，吃到食物变长，撞墙或撞到自己则结束。</p>
      </div>

      <div className="grid grid-2">
        <Card style={{ padding: 24 }}>
          <div className="board-center">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${BOARD}, 20px)`,
                gap: 1,
                padding: 8,
                background: "#fafafa",
                borderRadius: 8,
              }}
            >
              {cells}
            </div>
          </div>
        </Card>

        <Card style={{ padding: 24 }}>
          <Title size="small" color="app-green">
            控制
          </Title>
          <p className="muted">当前得分</p>
          <CountUp end={score} size="large" variant="island" />
          <div className="mt-16 mb-16">
            <Progress percent={Math.min(100, Math.round((score / 20) * 100))} tone="green" showInfo />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 48px)",
              gridTemplateRows: "repeat(2, 48px)",
              gap: 8,
              justifyContent: "center",
            }}
          >
            <Button
              style={{ gridColumn: 2, gridRow: 1 }}
              onClick={() => changeDir(DIRS.ArrowUp)}
            >
              ↑
            </Button>
            <Button
              style={{ gridColumn: 1, gridRow: 2 }}
              onClick={() => changeDir(DIRS.ArrowLeft)}
            >
              ←
            </Button>
            <Button
              style={{ gridColumn: 2, gridRow: 2 }}
              onClick={() => changeDir(DIRS.ArrowDown)}
            >
              ↓
            </Button>
            <Button
              style={{ gridColumn: 3, gridRow: 2 }}
              onClick={() => changeDir(DIRS.ArrowRight)}
            >
              →
            </Button>
          </div>

          <div className="stack" style={{ marginTop: 16 }}>
            {status === "ready" && (
              <Button type="primary" block onClick={start}>
                开始游戏
              </Button>
            )}
            {status !== "ready" && (
              <Button
                block
                onClick={togglePause}
                disabled={status === "over"}
              >
                {status === "paused" ? "继续" : "暂停"}
              </Button>
            )}
            <Button block onClick={restart}>
              重新开始
            </Button>
          </div>

          <div className="mt-16">
            <Tag color="app-green">蛇身</Tag>
            <Tag color="app-red">食物</Tag>
          </div>
        </Card>
      </div>

      <Collapse
        question="贪吃蛇规则"
        answer="使用方向键或屏幕按钮控制蛇的移动，吃到红色食物得分并变长；撞到墙壁或自己的身体则游戏结束。"
        defaultExpanded
      />

      <Modal
        open={status === "over"}
        typewriter={false}
        title="游戏结束"
        footer={null}
        onClose={restart}
      >
        <p>本局得分：{score}</p>
        <p>分数已记录到排行榜。</p>
        <div className="row">
          <Button type="primary" onClick={restart}>
            再来一局
          </Button>
        </div>
      </Modal>
    </div>
  );
}
