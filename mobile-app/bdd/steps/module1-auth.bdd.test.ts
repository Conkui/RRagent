import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHttpClient } from "@/services/httpClient";
import { createMobileApi } from "@/services/mobileApi";
import { useAppStore } from "@/stores/useAppStore";
import { jsonEnvelopeResponse } from "./bddHelpers";

describe("Feature: 模块一 — 登录认证与数据源模式切换", () => {
  beforeEach(() => {
    useAppStore.setState({
      dataMode: "demo",
      authUser: null,
      authToken: null
    });
  });

  it("Scenario: 切换至真实后端模式并完成账号登录与登出", async () => {
    // Given 应用当前处于演示模式，未登录
    let tokenStore: string | null = null;
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/auth/login")) {
        return jsonEnvelopeResponse({
          token: "tk-live-999",
          userId: "u-99",
          username: "linzhixia",
          role: "user"
        });
      }
      if (url.endsWith("/auth/logout")) {
        return jsonEnvelopeResponse(null);
      }
      return new Response("Not Found", { status: 404 });
    });

    const http = createHttpClient({
      baseUrl: "/api/ragent",
      fetchImpl: mockFetch as typeof fetch,
      getToken: () => tokenStore,
      setToken: (t) => {
        tokenStore = t;
      }
    });
    const api = createMobileApi(http);

    // When 切换为真实后端模式并登录
    useAppStore.getState().setDataMode("live");
    await useAppStore.getState().loginWithPassword("linzhixia", "123456", api);

    // Then 登录态与 Token 写入全局状态
    expect(useAppStore.getState().dataMode).toBe("live");
    expect(useAppStore.getState().authToken).toBe("tk-live-999");
    expect(useAppStore.getState().authUser?.username).toBe("linzhixia");

    // When 退出登录
    await useAppStore.getState().logoutAccount(api);

    // Then 登录态与 Token 被清空
    expect(useAppStore.getState().authToken).toBeNull();
    expect(useAppStore.getState().authUser).toBeNull();
  });

  it("Scenario: 收到登录态过期通知时自动清空用户状态", () => {
    // Given 已登录状态
    useAppStore.setState({
      dataMode: "live",
      authToken: "tk-old",
      authUser: { userId: "u-1", username: "linzhixia" }
    });

    // When 触发会话过期处理
    useAppStore.getState().handleAuthExpired();

    // Then Token 与用户信息清空并给出提示
    expect(useAppStore.getState().authToken).toBeNull();
    expect(useAppStore.getState().authUser).toBeNull();
    expect(useAppStore.getState().toastMessage).toContain("登录");
  });
});
