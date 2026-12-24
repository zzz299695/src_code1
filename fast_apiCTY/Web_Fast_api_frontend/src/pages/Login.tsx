import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  Loading,
  Title,
  notificationOpen,
  useForm,
} from "animal-island-ui";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [form] = useForm();

  const from = (location.state as { from?: string } | null)?.from || "/";

  const onFinish = async (values: Record<string, unknown>) => {
    const username = String(values.username || "").trim();
    if (!username) return;
    setSubmitting(true);
    try {
      await login(username, values.nickname ? String(values.nickname) : undefined);
      notificationOpen({ message: "登录成功", type: "success" });
      navigate(from, { replace: true });
    } catch {
      // 错误提示已由拦截器处理
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="app-main"
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Loading active={submitting} type="circle" tip="登录中…" />
      <Card style={{ width: 420, padding: 24 }}>
        <Title size="middle" color="app-teal">
          登录 / 注册
        </Title>
        <p className="muted">首次输入用户名将自动注册</p>
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <FormItem
            label="用户名"
            name="username"
            rules={[{ required: true, message: "请输入用户名" }]}
          >
            <Input placeholder="请输入用户名" maxLength={64} allowClear />
          </FormItem>
          <FormItem label="昵称（可选）" name="nickname">
            <Input placeholder="展示昵称" maxLength={64} allowClear />
          </FormItem>
          <Button type="primary" block htmlType="submit" loading={submitting}>
            进入游戏
          </Button>
        </Form>
      </Card>
    </div>
  );
}
