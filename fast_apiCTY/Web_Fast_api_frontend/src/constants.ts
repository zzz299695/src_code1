import type { GameType } from "./api/types";

/** animal-island-ui 的调色板颜色名（与 Title/Tag/Card/Badge 一致）。 */
export type IslandColor =
  | "default"
  | "app-pink"
  | "purple"
  | "app-blue"
  | "app-yellow"
  | "app-orange"
  | "app-teal"
  | "app-green"
  | "app-red"
  | "lime-green"
  | "yellow-green"
  | "brown"
  | "warm-peach-pink";

export interface GameMeta {
  label: string;
  emoji: string;
  path: string;
  description: string;
  color: IslandColor;
  tag: string;
}

export const GAME_META: Record<GameType, GameMeta> = {
  tictactoe: {
    label: "井字棋",
    emoji: "⭕",
    path: "/game/tictactoe",
    description: "双人对战，三子连珠即获胜",
    color: "app-red",
    tag: "双人对战",
  },
  snake: {
    label: "贪吃蛇",
    emoji: "🐍",
    path: "/game/snake",
    description: "方向控制，吃豆变长别撞墙",
    color: "app-green",
    tag: "经典街机",
  },
  linkgame: {
    label: "连连看",
    emoji: "🔗",
    path: "/game/linkgame",
    description: "图案匹配，两折连线消除",
    color: "app-blue",
    tag: "限时挑战",
  },
};

export const GAME_ORDER: GameType[] = ["tictactoe", "snake", "linkgame"];

export const GAME_TYPE_LABEL: Record<GameType, string> = {
  tictactoe: "井字棋",
  snake: "贪吃蛇",
  linkgame: "连连看",
};

export const RESULT_META: Record<string, { text: string; color: IslandColor }> = {
  win: { text: "胜", color: "app-green" },
  lose: { text: "负", color: "app-red" },
  draw: { text: "平", color: "app-yellow" },
};
