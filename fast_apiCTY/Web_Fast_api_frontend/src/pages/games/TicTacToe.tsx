import { useEffect, useRef, useState } from "react";
import {
  Button,
  Card,
  Collapse,
  CountUp,
  Modal,
  Tag,
  Title,
} from "animal-island-ui";
import { useGameRecording } from "../../hooks/useGameRecording";

type Cell = "X" | "O" | null;

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function calcWinner(board: Cell[]): { winner: "X" | "O"; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as "X" | "O", line };
    }
  }
  return null;
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [score, setScore] = useState({ x: 0, o: 0, draw: 0 });
  const { finish } = useGameRecording("tictactoe");
  const finishedRef = useRef(false);

  const win = calcWinner(board);
  const isDraw = !win && board.every(Boolean);

  useEffect(() => {
    if ((win || isDraw) && !finishedRef.current) {
      finishedRef.current = true;
      if (win) {
        setScore((s) =>
          win.winner === "X" ? { ...s, x: s.x + 1 } : { ...s, o: s.o + 1 }
        );
        finish(win.winner === "X" ? 1 : 0, win.winner === "X" ? "win" : "lose");
      } else {
        setScore((s) => ({ ...s, draw: s.draw + 1 }));
        finish(0, "draw");
      }
    }
  }, [win, isDraw, finish]);

  const handleClick = (i: number) => {
    if (board[i] || win || isDraw) return;
    const next = [...board];
    next[i] = xIsNext ? "X" : "O";
    setBoard(next);
    setXIsNext((v) => !v);
  };

  const reset = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    finishedRef.current = false;
  };

  const restart = () => {
    reset();
    setScore({ x: 0, o: 0, draw: 0 });
  };

  const statusText = win
    ? `玩家 ${win.winner} 获胜！`
    : isDraw
    ? "平局！"
    : `当前回合：${xIsNext ? "X" : "O"}`;

  return (
    <div className="stack">
      <div>
        <Title size="large" color="app-red">
          井字棋 · 双人对战
        </Title>
        <p className="muted">玩家 X 与玩家 O 轮流落子，任意三子连成一线即获胜。</p>
      </div>

      <div className="grid grid-2">
        <Card style={{ padding: 24 }}>
          <div className="text-center mb-16">
            <Tag color={win ? "app-green" : "app-yellow"} size="large">
              {statusText}
            </Tag>
          </div>
          <div className="board-center">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 80px)",
                gap: 8,
              }}
            >
              {board.map((cell, i) => {
                const highlighted = win?.line.includes(i);
                return (
                  <Button
                    key={i}
                    size="large"
                    type={highlighted ? "primary" : "default"}
                    style={{ height: 80, width: 80, fontSize: 32, fontWeight: 700 }}
                    onClick={() => handleClick(i)}
                  >
                    {cell || ""}
                  </Button>
                );
              })}
            </div>
          </div>
          <div className="row" style={{ justifyContent: "center", marginTop: 24 }}>
            <Button type="primary" onClick={reset}>
              重新开始
            </Button>
            <Button onClick={restart}>清空比分</Button>
          </div>
        </Card>

        <Card style={{ padding: 24 }}>
          <Title size="small" color="app-red">
            比分
          </Title>
          <div className="grid grid-3">
            <div>
              <p className="muted">X 胜</p>
              <CountUp end={score.x} size="middle" variant="island" />
            </div>
            <div>
              <p className="muted">O 胜</p>
              <CountUp end={score.o} size="middle" variant="island" />
            </div>
            <div>
              <p className="muted">平局</p>
              <CountUp end={score.draw} size="middle" variant="island" />
            </div>
          </div>
          <div className="mt-16">
            <Tag color="app-red">X = 玩家(你)</Tag>
            <Tag color="app-blue">O = 对手</Tag>
          </div>
        </Card>
      </div>

      <Collapse
        question="井字棋规则"
        answer="两名玩家轮流在 3×3 棋盘落子，X 先手。任意一方三子连成横、竖或斜线即获胜；棋盘填满且无人连成则为平局。"
        defaultExpanded
      />

      <Modal
        open={!!win || isDraw}
        typewriter={false}
        title={win ? `玩家 ${win.winner} 获胜` : "平局"}
        footer={null}
        onClose={reset}
      >
        <p>{win ? `${win.winner} 三子连珠，获得本局胜利！` : "双方势均力敌，平局收场。"}</p>
        <div className="row">
          <Button type="primary" onClick={reset}>
            再来一局
          </Button>
        </div>
      </Modal>
    </div>
  );
}
