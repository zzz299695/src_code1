import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Avatar,
  BackTop,
  Background,
  Badge,
  Button,
  Footer,
} from "animal-island-ui";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { key: "/", label: "游戏大厅" },
  { key: "/leaderboard", label: "排行榜" },
  { key: "/records", label: "我的战绩" },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const selected = location.pathname.startsWith("/game")
    ? "/"
    : location.pathname;

  return (
    <Background type="default">
      <div className="app-shell">
        <header className="app-header">
          <div className="app-brand">
            <span style={{ fontSize: 26 }}>🏝️</span>
            <span>动物岛游戏厅</span>
          </div>

          <nav className="app-nav">
            {NAV.map((n) => (
              <Button
                key={n.key}
                type="link"
                className={`nav-link${selected === n.key ? " active" : ""}`}
                onClick={() => navigate(n.key)}
              >
                {n.label}
              </Button>
            ))}
          </nav>

          <div className="row" style={{ gap: 8 }}>
            {user ? (
              <>
                <Badge dot color="app-teal">
                  <Avatar size="small" shape="circle">
                    {(user.nickname || user.username).charAt(0)}
                  </Avatar>
                </Badge>
                <span>{user.nickname || user.username}</span>
                <Button
                  size="small"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  退出
                </Button>
              </>
            ) : (
              <Button
                size="small"
                type="primary"
                onClick={() => navigate("/login")}
              >
                登录 / 注册
              </Button>
            )}
          </div>
        </header>

        <main className="app-main">
          <Outlet />
        </main>

        <footer className="app-footer text-center">
          <Footer text="动物岛游戏厅 · React + animal-island-ui + FastAPI" />
        </footer>

        <BackTop />
      </div>
    </Background>
  );
}
