import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { useAuth } from "./context/AuthContext";
import Lobby from "./pages/Lobby";
import Leaderboard from "./pages/Leaderboard";
import Records from "./pages/Records";
import Login from "./pages/Login";
import TicTacToe from "./pages/games/TicTacToe";
import Snake from "./pages/games/Snake";
import LinkGame from "./pages/games/LinkGame";

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Lobby />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route
          path="/records"
          element={
            <RequireAuth>
              <Records />
            </RequireAuth>
          }
        />
        <Route
          path="/game/tictactoe"
          element={
            <RequireAuth>
              <TicTacToe />
            </RequireAuth>
          }
        />
        <Route
          path="/game/snake"
          element={
            <RequireAuth>
              <Snake />
            </RequireAuth>
          }
        />
        <Route
          path="/game/linkgame"
          element={
            <RequireAuth>
              <LinkGame />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
      <Route path="/login" element={<Login />} />
    </Routes>
  );
}
