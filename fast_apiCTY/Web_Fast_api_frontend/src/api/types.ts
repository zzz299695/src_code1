export type GameType = "tictactoe" | "snake" | "linkgame";
export type GameResult = "win" | "lose" | "draw";

export interface User {
  id: number;
  username: string;
  nickname?: string | null;
  created_at: string;
}

export interface ScoreRecord {
  id: number;
  user_id: number;
  game_type: GameType;
  score: number;
  result: GameResult;
  play_time: number;
  created_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username: string;
  nickname?: string | null;
  score: number;
  created_at?: string | null;
}

export interface GameSession {
  id: number;
  user_id: number;
  game_type: GameType;
  status: string;
  score: number;
  result?: string | null;
  extra?: Record<string, unknown> | null;
  started_at: string;
  ended_at?: string | null;
}

export interface PageResult<T> {
  total: number;
  items: T[];
}
