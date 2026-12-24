import { useCallback, useEffect, useRef } from "react";
import { api } from "../api";
import type { GameResult, GameType } from "../api/types";
import { useAuth } from "../context/AuthContext";

/**
 * 游戏对局记录 Hook：
 * - 进入游戏时自动创建会话；
 * - 结束时提交得分并将会话标记为 finished。
 */
export function useGameRecording(gameType: GameType) {
  const { user } = useAuth();
  const sessionIdRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!user || startedRef.current) return;
    startedRef.current = true;
    api
      .createSession({ user_id: user.id, game_type: gameType })
      .then((s) => {
        sessionIdRef.current = s.id;
      })
      .catch(() => {
        /* 忽略会话创建失败，不影响游戏 */
      });
  }, [user, gameType]);

  const finish = useCallback(
    async (score: number, result: GameResult, extra?: Record<string, unknown>) => {
      if (!user) return;
      try {
        await api.submitScore({
          user_id: user.id,
          game_type: gameType,
          score,
          result,
        });
      } catch {
        /* 得分提交失败不阻塞游戏结束流程 */
      }
      if (sessionIdRef.current) {
        try {
          await api.updateSession(sessionIdRef.current, {
            status: "finished",
            score,
            result,
            extra,
          });
        } catch {
          /* 忽略 */
        }
      }
    },
    [user, gameType]
  );

  return { finish, loggedIn: !!user };
}
