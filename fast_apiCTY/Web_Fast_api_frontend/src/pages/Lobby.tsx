import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Carousel,
  CountUp,
  Divider,
  NoData,
  Table,
  Tabs,
  Tag,
  Time,
  Title,
  Typewriter,
} from "animal-island-ui";
import type { TableColumn } from "animal-island-ui";
import { api } from "../api";
import type { GameType, LeaderboardEntry } from "../api/types";
import { useAuth } from "../context/AuthContext";
import { GAME_META, GAME_ORDER } from "../constants";

function toRows(list: LeaderboardEntry[]): Record<string, unknown>[] {
  return list.map((e) => ({ ...e }) as unknown as Record<string, unknown>);
}

const rankColumns: TableColumn[] = [
  {
    title: "排名",
    dataIndex: "rank",
    width: 70,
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
  { title: "最高分", dataIndex: "score", align: "right" },
];

export default function Lobby() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tops, setTops] = useState<Record<GameType, LeaderboardEntry[]>>({
    tictactoe: [],
    snake: [],
    linkgame: [],
  });
  const [myTotal, setMyTotal] = useState(0);
  const [myBest, setMyBest] = useState(0);

  useEffect(() => {
    let alive = true;
    Promise.all(
      GAME_ORDER.map((g) => api.leaderboard(g, 5).catch(() => [] as LeaderboardEntry[]))
    ).then((res) => {
      if (!alive) return;
      setTops({ tictactoe: res[0], snake: res[1], linkgame: res[2] });
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    api
      .listScores(user.id, { limit: 100 })
      .then((d) => {
        if (!alive) return;
        setMyTotal(d.total);
        setMyBest(d.items.reduce((m, s) => Math.max(m, s.score), 0));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  const tabItems = GAME_ORDER.map((g) => ({
    key: g,
    label: GAME_META[g].label,
    children:
      tops[g].length === 0 ? (
        <NoData size="small" description="暂无得分，快去挑战吧" />
      ) : (
        <Table
          columns={rankColumns}
          dataSource={toRows(tops[g])}
          rowKey="user_id"
          pagination={false}
        />
      ),
  }));

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <Title size="large" color="app-teal">
            游戏大厅
          </Title>
          <Typewriter speed={50}>
            <p className="muted">选择一款游戏开始挑战，得分将实时记录到排行榜与个人战绩。</p>
          </Typewriter>
        </div>
        <Time locale="zh-cn" />
      </div>

      <Carousel autoplay interval={3500} loop showArrows showDots>
        {GAME_ORDER.map((g) => (
          <div key={g} style={{ padding: 4 }}>
            <Card hoverable style={{ textAlign: "center", padding: 24 }}>
              <div style={{ fontSize: 64 }}>{GAME_META[g].emoji}</div>
              <Title size="small" color={GAME_META[g].color}>
                {GAME_META[g].label}
              </Title>
              <p className="muted">{GAME_META[g].description}</p>
              <Button type="primary" onClick={() => navigate(GAME_META[g].path)}>
                开始游戏
              </Button>
            </Card>
          </div>
        ))}
      </Carousel>

      <div className="grid grid-3">
        {GAME_ORDER.map((g) => (
          <Card key={g} hoverable style={{ padding: 20 }}>
            <div style={{ fontSize: 56, textAlign: "center" }}>{GAME_META[g].emoji}</div>
            <Title size="small" color={GAME_META[g].color}>
              {GAME_META[g].label}
            </Title>
            <Tag color={GAME_META[g].color} variant="soft" size="small">
              {GAME_META[g].tag}
            </Tag>
            <p className="muted">{GAME_META[g].description}</p>
            <Button type="primary" block onClick={() => navigate(GAME_META[g].path)}>
              进入游戏
            </Button>
          </Card>
        ))}
      </div>

      <Divider type="wave-yellow" />

      <div className="grid grid-2">
        <Card style={{ padding: 20 }}>
          <Title size="small" color="app-yellow">
            排行榜速览
          </Title>
          <Tabs items={tabItems} />
        </Card>

        <Card style={{ padding: 20 }}>
          <Title size="small" color="app-blue">
            我的概览
          </Title>
          {user ? (
            <div className="grid grid-2">
              <div>
                <p className="muted">累计对局</p>
                <CountUp end={myTotal} duration={1} size="middle" variant="island" />
              </div>
              <div>
                <p className="muted">历史最高分</p>
                <CountUp end={myBest} duration={1} size="middle" variant="island" />
              </div>
            </div>
          ) : (
            <NoData size="medium" description="登录后查看个人数据">
              <Button type="primary" onClick={() => navigate("/login")}>
                立即登录
              </Button>
            </NoData>
          )}
        </Card>
      </div>
    </div>
  );
}
