import { useEffect, useState } from "react";
import { Card, CountUp, Table, Tabs, Title } from "animal-island-ui";
import type { TableColumn } from "animal-island-ui";
import { api } from "../api";
import type { GameType, LeaderboardEntry } from "../api/types";
import { GAME_META, GAME_ORDER } from "../constants";

function toRows(list: LeaderboardEntry[]): Record<string, unknown>[] {
  return list.map((e) => ({ ...e }) as unknown as Record<string, unknown>);
}

export default function Leaderboard() {
  const [game, setGame] = useState<GameType>("tictactoe");
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .leaderboard(game, 10)
      .then((d) => {
        if (alive) setData(d);
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [game]);

  const columns: TableColumn[] = [
    {
      title: "排名",
      dataIndex: "rank",
      width: 80,
      align: "center",
      render: (v) => {
        const r = v as number;
        return r <= 3 ? ["🥇", "🥈", "🥉"][r - 1] : String(r);
      },
    },
    {
      title: "玩家",
      dataIndex: "username",
      render: (_, r) => String((r.nickname as string) || (r.username as string)),
    },
    {
      title: "最高分",
      dataIndex: "score",
      align: "right",
      render: (v) => <strong>{String(v)}</strong>,
    },
    {
      title: "更新时间",
      dataIndex: "created_at",
      render: (v) => (v ? new Date(v as string).toLocaleString() : "-"),
    },
  ];

  const best = data.length ? data[0].score : 0;

  const tabItems = GAME_ORDER.map((g) => ({
    key: g,
    label: GAME_META[g].label,
    children: (
      <Table
        columns={columns}
        dataSource={toRows(data)}
        rowKey="user_id"
        loading={loading}
        pagination={false}
      />
    ),
  }));

  return (
    <div className="stack">
      <div>
        <Title size="large" color="app-teal">
          🏆 排行榜
        </Title>
        <p className="muted">展示各游戏玩家历史最高分，数据经 Redis 缓存加速查询。</p>
      </div>

      <Card style={{ padding: 20 }}>
        <Tabs
          activeKey={game}
          onChange={(k) => setGame(k as GameType)}
          items={tabItems}
        />
      </Card>

      <div className="grid grid-2">
        <Card style={{ padding: 20, textAlign: "center" }}>
          <p className="muted">当前榜首最高分</p>
          <CountUp end={best} duration={1.2} size="large" variant="island" suffix=" 分" />
        </Card>
        <Card style={{ padding: 20, textAlign: "center" }}>
          <p className="muted">上榜人数</p>
          <CountUp end={data.length} duration={1.2} size="large" variant="island" suffix=" 人" />
        </Card>
      </div>
    </div>
  );
}
