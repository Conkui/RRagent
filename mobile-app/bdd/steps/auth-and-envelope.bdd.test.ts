import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "@/services/httpClient";
import { createMobileApi } from "@/services/mobileApi";
import { jsonEnvelopeResponse } from "./bddHelpers";

describe("Feature: C 端移动 App 鉴权与统一信封解包", () => {
  it("Scenario: 用户登录后自动保存 Token 并在后续请求携带 Authorization 头", async () => {
    // Given 客户端当前未登录且本地无 Token
    let storedToken: string | null = null;
    const capturedHeaders: Record<string, string>[] = [];

    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      capturedHeaders.push((init?.headers as Record<string, string>) ?? {});

      if (url.endsWith("/api/ragent/auth/login")) {
        return jsonEnvelopeResponse({
          token: "tk-mobile-001",
          userId: "u-1001",
          username: "linzhixia",
          role: "user"
        });
      }
      if (url.endsWith("/api/ragent/user/me")) {
        return jsonEnvelopeResponse({
          userId: "u-1001",
          username: "linzhixia",
          role: "user"
        });
      }
      return new Response("Not Found", { status: 404 });
    });

    const http = createHttpClient({
      baseUrl: "/api/ragent",
      fetchImpl: mockFetch as typeof fetch,
      getToken: () => storedToken,
      setToken: (t) => {
        storedToken = t;
      }
    });
    const api = createMobileApi(http);

    // When 用户使用账号密码登录，随后调用 /user/me
    const loginRes = await api.login("linzhixia", "secret123");
    const me = await api.getCurrentUser();

    // Then 本地 Token 更新为 tk-mobile-001，且 /user/me 携带原始 Authorization 头（无 Bearer 前缀）
    expect(loginRes.token).toBe("tk-mobile-001");
    expect(storedToken).toBe("tk-mobile-001");
    expect(me.username).toBe("linzhixia");
    expect(capturedHeaders[1]?.Authorization).toBe("tk-mobile-001");
  });

  it("Scenario: 后端返回非 0 业务错误码时抛出明确的业务异常", async () => {
    // Given 客户端已持有有效 Token
    const mockFetch = vi.fn(async () =>
      jsonEnvelopeResponse(null, { code: "B0001", message: "会话不存在" })
    );

    const http = createHttpClient({
      baseUrl: "/api/ragent",
      fetchImpl: mockFetch as typeof fetch,
      getToken: () => "tk-mobile-001",
      setToken: () => {}
    });

    // When & Then 调用接口应拒绝并抛出业务错误消息
    await expect(http.get("/conversations")).rejects.toThrow("会话不存在");
  });

  it("Scenario: 后端返回 HTTP 401 或“未登录”消息时自动清空本地登录态", async () => {
    // Given 客户端已持有过期 Token
    let storedToken: string | null = "tk-expired";
    const onAuthExpired = vi.fn();

    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce(
        jsonEnvelopeResponse(null, {
          code: "A0001",
          message: "用户未登录",
          status: 200
        })
      )
      .mockResolvedValueOnce(new Response("Unauthorized", { status: 401 }));

    const http = createHttpClient({
      baseUrl: "/api/ragent",
      fetchImpl: mockFetch as typeof fetch,
      getToken: () => storedToken,
      setToken: (t) => {
        storedToken = t;
      },
      onAuthExpired
    });

    // When 收到业务“未登录”响应
    await expect(http.get("/user/me")).rejects.toThrow("用户未登录");
    // Then Token 被清空并触发过期回调
    expect(storedToken).toBeNull();
    expect(onAuthExpired).toHaveBeenCalledTimes(1);

    // When 重新写入 Token 并收到 HTTP 401
    storedToken = "tk-expired-2";
    await expect(http.get("/user/me")).rejects.toThrow();
    // Then Token 再次被清空并触发过期回调
    expect(storedToken).toBeNull();
    expect(onAuthExpired).toHaveBeenCalledTimes(2);
  });
});
