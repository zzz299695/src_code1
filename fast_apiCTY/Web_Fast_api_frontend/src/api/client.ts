import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import { notificationOpen } from "animal-island-ui";

/** 扩展请求配置，支持跳过全局错误提示。 */
export interface ApiRequestConfig extends AxiosRequestConfig {
  skipErrorToast?: boolean;
}

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

const client = axios.create({
  baseURL,
  timeout: 10000,
});

// 统一解包后端响应结构 { code, message, data }
client.interceptors.response.use(
  (resp): any => {
    const body = resp.data;
    if (body && typeof body === "object" && "code" in body) {
      if (body.code === 0) {
        return body.data;
      }
      const cfg = resp.config as ApiRequestConfig;
      if (!cfg.skipErrorToast) {
        notificationOpen({
          message: "请求失败",
          description: body.message || "未知错误",
          type: "error",
        });
      }
      return Promise.reject(new Error(body.message || "请求失败"));
    }
    return body;
  },
  (error) => {
    const cfg = error?.config as ApiRequestConfig | undefined;
    const msg = error?.response?.data?.message || error?.message || "网络错误";
    if (!cfg?.skipErrorToast) {
      notificationOpen({
        message: "网络错误",
        description: msg,
        type: "error",
      });
    }
    return Promise.reject(error);
  }
);

export default client;
