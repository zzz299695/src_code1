import { useEffect, useState } from "react";
import {
  Avatar,
  Card,
  CountUp,
  NoData,
  Radio,
  Table,
  Tabs,
  Tag,
  Title,
} from "animal-island-ui";
import type { TableColumn } from "animal-island-ui";
import { api } from "../api";
import type { GameSession, GameType, ScoreRecord } from "../api/types";
import { useAuth } from "../context/AuthContext";
import { GAME_META, GAME_ORDER, GAME_TYPE_LABEL, RESULT_META } from "../constants";

type FilterValue = GameType | "all";

function toRows<T>(list: T[]): Record<string, unknown>[] {
  return list.map((e) => ({ ...e }) as unknown as Record<string, unknown>);
}

export default function Records() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<FilterValue>("all");
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const gameType = filter === "all" ? undefined : filter;

  useEffect(() => {
    if (!user) return;
    let alive = true;
    setLoading(true);
    api
      .listScores(user.id, { game_type: gameType, limit: 100 })
      .then((d) => {
        if (!alive) return;
        setScores(d.items);
        setTotal(d.total);
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [user, gameType]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    api
      .listSessions(user.id, { game_type: gameType, limit: 50 })
      .then((d) => {
        if (alive) setSessions(d.items);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user, gameType]);

  if (!user) {
    return (
      <Card style={{ padding: 24 }}>
        <NoData size="large" description="请先登录后查看战绩" />
      </Card>
    );
  }

  const best = scores.reduce((m, s) => Math.max(m, s.score), 0);
  const wins = scores.filter((s) => s.result === "win").length;
  const avg = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length)
    : 0;

  const scoreColumns: TableColumn[] = [
    {
      title: "游戏",
      dataIndex: "game_type",
      render: (v) => (
        <Tag color={GAME_META[v as GameType].color} variant="soft" size="small">
          {GAME_TYPE_LABEL[v as GameType]}
        </Tag>
      ),
    },
    { title: "得分", dataIndex: "score", align: "right" },
    {
      title: "结果",
      dataIndex: "result",
      render: (v) => (
        <Tag color={RESULT_META[String(v)]?.color || "default"} size="small">
          {RESULT_META[String(v)]?.text || String(v)}
        </Tag>
      ),
    },
    { title: "时长(秒)", dataIndex: "play_time", align: "right", width: 90 },
    {
      title: "时间",
      dataIndex: "created_at",
      render: (v) => new Date(v as string).toLocaleString(),
    },
  ];

  const sessionColumns: TableColumn[] = [
    { title: "会话ID", dataIndex: "id", width: 90 },
    {
      title: "游戏",
      dataIndex: "game_type",
      render: (v) => GAME_TYPE_LABEL[v as GameType],
    },
    {
      title: "状态",
      dataIndex: "status",
      render: (v) =>
        v === "active" ? (
          <Tag color="app-teal" size="small">
            进行中
          </Tag>
        ) : (
          <Tag size="small">已结束</Tag>
        ),
    },
    { title: "得分", dataIndex: "score", align: "right" },
    {
      title: "开始时间",
      dataIndex: "started_at",
      render: (v) => new Date(v as string).toLocaleString(),
    },
  ];

  const filterOptions = [
    { label: "全部", value: "all" },
    ...GAME_ORDER.map((g) => ({ label: GAME_META[g].label, value: g })),
  ];

  const tabItems = [
    {
      key: "scores",
      label: "得分记录",
      children: (
        <Table
          columns={scoreColumns}
          dataSource={toRows(scores)}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      ),
    },
    {
      key: "sessions",
      label: "对局会话",
      children: (
        <Table
          columns={sessionColumns}
          dataSource={toRows(sessions)}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      ),
    },
  ];

  return (
    <div className="stack">
      <Title size="large" color="app-teal">
        我的战绩
      </Title>

      <Card style={{ padding: 20 }}>
        <div className="row">
          <Avatar size="large" shape="circle">
            {(user.nickname || user.username).charAt(0)}
          </Avatar>
          <div>
            <Title size="small">{user.nickname || user.username}</Title>
            <span className="muted">@{user.username}</span>
          </div>
        </div>
      </Card>

      <div className="grid grid-4">
        <Card style={{ padding: 16, textAlign: "center" }}>
          <p className="muted">总对局</p>
          <CountUp end={total} size="middle" variant="island" />
        </Card>
        <Card style={{ padding: 16, textAlign: "center" }}>
          <p className="muted">历史最高分</p>
          <CountUp end={best} size="middle" variant="island" />
        </Card>
        <Card style={{ padding: 16, textAlign: "center" }}>
          <p className="muted">平均分</p>
          <CountUp end={avg} size="middle" variant="island" />
        </Card>
        <Card style={{ padding: 16, textAlign: "center" }}>
          <p className="muted">胜场</p>
          <CountUp end={wins} size="middle" variant="island" />
        </Card>
      </div>

      <Card style={{ padding: 20 }}>
        <div className="mb-16">
          <Radio
            options={filterOptions}
            value={filter}
            onChange={(v) => setFilter(v as FilterValue)}
          />
        </div>
        <Tabs items={tabItems} />
      </Card>
    </div>
  );
}
