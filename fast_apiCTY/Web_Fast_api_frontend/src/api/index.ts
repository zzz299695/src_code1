import client, { type ApiRequestConfig } from "./client";
import type {
  GameResult,
  GameSession,
  GameType,
  LeaderboardEntry,
  PageResult,
  ScoreRecord,
  User,
} from "./types";

function get<T>(url: string, config?: ApiRequestConfig): Promise<T> {
  return client.get(url, config) as unknown as Promise<T>;
}

function post<T>(url: string, data?: unknown, config?: ApiRequestConfig): Promise<T> {
  return client.post(url, data, config) as unknown as Promise<T>;
}

function patch<T>(url: string, data?: unknown, config?: ApiRequestConfig): Promise<T> {
  return client.patch(url, data, config) as unknown as Promise<T>;
}

export interface SubmitScorePayload {
  user_id: number;
  game_type: GameType;
  score: number;
  result: GameResult;
  play_time?: number;
}

export const api = {
  health: () => get<{ status: string; app: string; version: string }>("/health"),

  createUser: (data: { username: string; nickname?: string }) =>
    post<User>("/users", data),
  getUser: (id: number) => get<User>(`/users/${id}`),
  findUser: (username: string, config?: ApiRequestConfig) =>
    get<User>("/users", { ...config, params: { username } }),

  submitScore: (data: SubmitScorePayload) => post<ScoreRecord>("/scores", data),
  listScores: (userId: number, params?: { game_type?: GameType; limit?: number; offset?: number }) =>
    get<PageResult<ScoreRecord>>(`/scores/user/${userId}`, { params }),

  leaderboard: (gameType: GameType, limit = 10) =>
    get<LeaderboardEntry[]>(`/leaderboard/${gameType}`, { params: { limit } }),

  createSession: (data: { user_id: number; game_type: GameType }) =>
    post<GameSession>("/sessions", data),
  getSession: (id: number) => get<GameSession>(`/sessions/${id}`),
  updateSession: (id: number, data: Partial<GameSession>) =>
    patch<GameSession>(`/sessions/${id}`, data),
  listSessions: (userId: number, params?: { game_type?: GameType; limit?: number; offset?: number }) =>
    get<PageResult<GameSession>>(`/sessions/user/${userId}`, { params }),
};
