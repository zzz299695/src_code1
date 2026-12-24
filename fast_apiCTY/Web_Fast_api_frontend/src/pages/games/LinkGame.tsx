import { useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Collapse,
  Countdown,
  CountUp,
  Modal,
  Progress,
  Tag,
  Title,
  Tooltip,
} from "animal-island-ui";
import { useGameRecording } from "../../hooks/useGameRecording";

const ROWS = 6;
const COLS = 8;
const CELL = 56;
const TIME_LIMIT = 120;

const EMOJIS = [
  "🍎", "🍌", "🍇", "🍓", "🍒", "🍉",
  "🍊", "🥝", "🍍", "🥭", "🍑", "🍋",
];

type Point = { r: number; c: number };
type Status = "ready" | "running" | "won" | "lost";

function genGrid(): number[][] {
  const values: number[] = [];
  for (let i = 0; i < EMOJIS.length; i++) {
    for (let k = 0; k < 4; k++) values.push(i + 1);
  }
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  const grid: number[][] = [];
  for (let r = 0; r < ROWS; r++) {
    grid.push(values.slice(r * COLS, (r + 1) * COLS));
  }
  return grid;
}

function clearLine(grid: number[][], a: Point, b: Point): boolean {
  if (a.r === b.r) {
    const min = Math.min(a.c, b.c);
    const max = Math.max(a.c, b.c);
    for (let c = min + 1; c < max; c++) {
      if (grid[a.r][c] !== 0) return false;
    }
    return true;
  }
  if (a.c === b.c) {
    const min = Math.min(a.r, b.r);
    const max = Math.max(a.r, b.r);
    for (let r = min + 1; r < max; r++) {
      if (grid[r][a.c] !== 0) return false;
    }
    return true;
  }
  return false;
}

function findPath(grid: number[][], a: Point, b: Point): Point[] | null {
  if (a.r === b.r && a.c === b.c) return null;
  if (grid[a.r][a.c] === 0 || grid[a.r][a.c] !== grid[b.r][b.c]) return null;

  if (clearLine(grid, a, b)) return [a, b];

  const corners: Point[] = [
    { r: a.r, c: b.c },
    { r: b.r, c: a.c },
  ];
  for (const c of corners) {
    if (grid[c.r][c.c] === 0 && clearLine(grid, a, c) && clearLine(grid, c, b)) {
      return [a, c, b];
    }
  }

  for (let r = 0; r < ROWS; r++) {
    if (r === a.r || r === b.r) continue;
    const p1: Point = { r, c: a.c };
    const p2: Point = { r, c: b.c };
    if (
      grid[p1.r][p1.c] === 0 &&
      grid[p2.r][p2.c] === 0 &&
      clearLine(grid, a, p1) &&
      clearLine(grid, p1, p2) &&
      clearLine(grid, p2, b)
    ) {
      return [a, p1, p2, b];
    }
  }
  for (let c = 0; c < COLS; c++) {
    if (c === a.c || c === b.c) continue;
    const p1: Point = { r: a.r, c };
    const p2: Point = { r: b.r, c };
    if (
      grid[p1.r][p1.c] === 0 &&
      grid[p2.r][p2.c] === 0 &&
      clearLine(grid, a, p1) &&
      clearLine(grid, p1, p2) &&
      clearLine(grid, p2, b)
    ) {
      return [a, p1, p2, b];
    }
  }
  return null;
}

function findAnyPair(grid: number[][]): [Point, Point] | null {
  const points: Point[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== 0) points.push({ r, c });
    }
  }
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (
        grid[points[i].r][points[i].c] === grid[points[j].r][points[j].c] &&
        findPath(grid, points[i], points[j])
      ) {
        return [points[i], points[j]];
      }
    }
  }
  return null;
}

export default function LinkGame() {
  const [grid, setGrid] = useState<number[][]>(() => genGrid());
  const [selected, setSelected] = useState<Point | null>(null);
  const [matched, setMatched] = useState(0);
  const [status, setStatus] = useState<Status>("ready");
  const [path, setPath] = useState<Point[] | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(TIME_LIMIT * 1000);

  const matchedRef = useRef(0);
  const finishedRef = useRef(false);
  const { finish } = useGameRecording("linkgame");

  useEffect(() => {
    matchedRef.current = matched;
  }, [matched]);

  const handleTimeout = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setStatus("lost");
    finish(matchedRef.current * 10, "lose");
  };

  const reset = () => {
    setGrid(genGrid());
    setSelected(null);
    setMatched(0);
    setPath(null);
    setDeadline(0);
    setRemaining(TIME_LIMIT * 1000);
    setStatus("ready");
    finishedRef.current = false;
  };

  const start = () => {
    setDeadline(Date.now() + TIME_LIMIT * 1000);
    setRemaining(TIME_LIMIT * 1000);
    setStatus("running");
  };

  const handleClick = (r: number, c: number) => {
    if (status !== "running" || grid[r][c] === 0) return;

    if (!selected) {
      setSelected({ r, c });
      return;
    }
    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }

    const p = findPath(grid, selected, { r, c });
    if (p) {
      const nextGrid = grid.map((row) => [...row]);
      nextGrid[selected.r][selected.c] = 0;
      nextGrid[r][c] = 0;
      setGrid(nextGrid);
      setPath(p);
      setSelected(null);
      const newMatched = matched + 1;
      setMatched(newMatched);
      matchedRef.current = newMatched;

      window.setTimeout(() => setPath(null), 300);

      if (nextGrid.flat().every((v) => v === 0) && !finishedRef.current) {
        finishedRef.current = true;
        setStatus("won");
        finish(newMatched * 10, "win");
      }
    } else {
      setSelected({ r, c });
    }
  };

  const hint = () => {
    if (status !== "running") return;
    const pair = findAnyPair(grid);
    if (pair) setSelected(pair[0]);
    else shuffleRemaining();
  };

  const shuffleRemaining = () => {
    const values: number[] = [];
    const positions: Point[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] !== 0) {
          values.push(grid[r][c]);
          positions.push({ r, c });
        }
      }
    }
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }
    const next = grid.map((row) => [...row]);
    positions.forEach((p, idx) => {
      next[p.r][p.c] = values[idx];
    });
    setGrid(next);
    setSelected(null);
  };

  const pathPoints = path
    ? path.map((p) => `${p.c * CELL + CELL / 2},${p.r * CELL + CELL / 2}`).join(" ")
    : "";

  const totalPairs = (ROWS * COLS) / 2;
  const remainingPairs = grid.flat().filter((v) => v !== 0).length / 2;

  return (
    <div className="stack">
      <div>
        <Title size="large" color="app-blue">
          连连看 · 限时挑战
        </Title>
        <p className="muted">
          点击两个相同图案，若能用不超过两个转折的直线相连即可消除，限时 {TIME_LIMIT} 秒。
        </p>
      </div>

      <div className="grid grid-2">
        <Card style={{ padding: 24 }}>
          <div className="board-center">
            <div style={{ position: "relative", width: COLS * CELL, height: ROWS * CELL }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: `repeat(${COLS}, ${CELL}px)`,
                  gridTemplateRows: `repeat(${ROWS}, ${CELL}px)`,
                  gap: 2,
                }}
              >
                {grid.flat().map((v, idx) => {
                  const r = Math.floor(idx / COLS);
                  const c = idx % COLS;
                  const isSelected = selected?.r === r && selected?.c === c;
                  const inPath = path?.some((p) => p.r === r && p.c === c) ?? false;
                  const cls =
                    v === 0
                      ? "game-tile empty"
                      : inPath
                      ? "game-tile path"
                      : isSelected
                      ? "game-tile selected"
                      : "game-tile";
                  return (
                    <div
                      key={idx}
                      className={cls}
                      style={{ width: CELL, height: CELL, fontSize: 32 }}
                      onClick={() => handleClick(r, c)}
                    >
                      {v === 0 ? "" : EMOJIS[v - 1]}
                    </div>
                  );
                })}
              </div>
              {path && (
                <svg
                  width={COLS * CELL}
                  height={ROWS * CELL}
                  style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
                >
                  <polyline
                    points={pathPoints}
                    fill="none"
                    stroke="#13c2c2"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </div>
        </Card>

        <Card style={{ padding: 24 }}>
          <Title size="small" color="app-blue">
            状态
          </Title>
          <p className="muted">已消除</p>
          <CountUp end={matched} size="middle" variant="island" suffix={` / ${totalPairs}`} />
          <div className="mt-16 mb-16">
            <Progress
              percent={Math.round((matched / totalPairs) * 100)}
              tone="mint"
              showInfo
              infoFormat={(p) => `${matched}/${totalPairs}`}
            />
          </div>

          <p className="muted">剩余时间</p>
          {status === "running" ? (
            <Countdown
              value={deadline}
              format="mm:ss"
              size="middle"
              variant="island"
              bordered
              onChange={(r) => setRemaining(r)}
              onFinish={handleTimeout}
            />
          ) : (
            <div style={{ fontSize: 24, fontWeight: 700 }}>
              {Math.ceil(remaining / 1000)} 秒
            </div>
          )}

          <div className="stack" style={{ marginTop: 16 }}>
            {status === "ready" && (
              <Button type="primary" block onClick={start}>
                开始游戏
              </Button>
            )}
            {status === "running" && (
              <div className="row">
                <Tooltip title="高亮一对可消除的图案">
                  <Button onClick={hint}>提示</Button>
                </Tooltip>
                <Tooltip title="重新排列剩余图案">
                  <Button onClick={shuffleRemaining}>重排</Button>
                </Tooltip>
              </div>
            )}
            <Button block onClick={reset}>
              重新开始
            </Button>
          </div>

          <div className="mt-16">
            <Tag color="app-orange">已选中</Tag>
            <Tag color="app-teal">可连线</Tag>
          </div>
        </Card>
      </div>

      <Collapse
        question="连连看规则"
        answer={`点击两个相同图案，若两者之间能用不超过两个转折的直线相连即可消除；限时 ${TIME_LIMIT} 秒内消除全部图案即通关。`}
        defaultExpanded
      />

      <Modal
        open={status === "won" || status === "lost"}
        typewriter={false}
        title={status === "won" ? "恭喜通关！" : "时间到"}
        footer={null}
        onClose={reset}
      >
        <p>消除数量：{matched} 对</p>
        <p>得分：{matched * 10}</p>
        {remainingPairs === 0 && <p>全部图案已消除！</p>}
        <div className="row">
          <Button type="primary" onClick={reset}>
            再来一局
          </Button>
        </div>
      </Modal>
    </div>
  );
}
