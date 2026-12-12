import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHttpClient } from "@/services/httpClient";
import { createMobileApi } from "@/services/mobileApi";
import { useAppStore } from "@/stores/useAppStore";
import { jsonEnvelopeResponse } from "./bddHelpers";

describe("Feature: 模块二 — 会话历史抽屉与双引擎消息回放", () => {
  beforeEach(() => {
    useAppStore.setState({
      dataMode: "live",
      authToken: "tk-live-1",
      engineMode: "agent",
      sessions: [],
      activeSessionId: null
    });
  });

  it("Scenario: Agent 模式下同步会话列表并回放包含工具块与待确认写操作的历史消息", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/agent/v1/conversations")) {
        return jsonEnvelopeResponse([
          {
            conversationId: "conv-a-1",
            title: "比特严选耳机退货",
            lastTime: new Date().toISOString(),
            turns: 1
          }
        ]);
      }
      if (url.endsWith("/agent/v1/conversations/conv-a-1/messages")) {
        return jsonEnvelopeResponse([
          { id: 1, role: "user", content: "耳机能退吗？" },
          {
            id: 2,
            role: "assistant",
            content: "符合条件，请确认提交。",
            messageStatus: "AWAITING_CONFIRM",
            durationMs: 1800,
            blocks: [
              {
                kind: "tool",
                toolCallId: "tc-1",
                name: "mall_query_order",
                displayName: "查询订单状态",
                status: "done",
                result: "已签收 5 天",
                durationMs: 620
              },
              {
                kind: "confirm",
                status: "pending",
                calls: [
                  {
                    toolCallId: "tc-w-1",
                    name: "mall_apply_refund",
                    displayName: "提交售后退货申请",
                    fields: [{ label: "订单编号", value: "BY20261204" }]
                  }
                ]
              }
            ]
          }
        ]);
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createMobileApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-live-1",
        setToken: () => {}
      })
    );

    // When 同步 Agent 会话并回放消息
    await useAppStore.getState().syncSessionsFromBackend(api);
    await useAppStore.getState().loadSessionMessages("conv-a-1", api);

    // Then 会话列表、工具调用块与待确认卡片完整映射
    const sess = useAppStore.getState().sessions.find((s) => s.id === "conv-a-1");
    expect(sess?.title).toBe("比特严选耳机退货");
    expect(sess?.messages).toHaveLength(2);
    expect(sess?.messages[1].toolSteps?.[0].name).toBe("查询订单状态");
    expect(sess?.messages[1].confirmation?.status).toBe("pending");
    expect(sess?.messages[1].confirmation?.actionTitle).toBe("提交售后退货申请");
  });

  it("Scenario: Workflow 模式下回放知识库溯源与反馈状态，并支持重命名和删除会话", async () => {
    useAppStore.setState({ engineMode: "workflow" });
    const actions: string[] = [];

    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      actions.push(`${init?.method ?? "GET"} ${url}`);

      if (url.endsWith("/conversations")) {
        return jsonEnvelopeResponse([
          {
            conversationId: "conv-w-1",
            title: "差旅报销",
            lastTime: new Date().toISOString()
          }
        ]);
      }
      if (url.endsWith("/conversations/conv-w-1/messages")) {
        return jsonEnvelopeResponse([
          {
            id: 10,
            role: "assistant",
            content: "一线城市住宿上限 550 元/晚。",
            vote: 1,
            sources: [
              {
                title: "差旅制度",
                documentName: "财务制度.pdf",
                content: "一线城市 550 元/晚",
                score: 0.97
              }
            ]
          }
        ]);
      }
      if (url.endsWith("/conversations/conv-w-1")) {
        return jsonEnvelopeResponse(null);
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createMobileApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-live-1",
        setToken: () => {}
      })
    );

    // When 同步、回放、重命名并删除会话
    await useAppStore.getState().syncSessionsFromBackend(api);
    await useAppStore.getState().loadSessionMessages("conv-w-1", api);

    const loaded = useAppStore.getState().sessions[0];
    expect(loaded.messages[0].citations?.[0].title).toBe("差旅制度");
    expect(loaded.messages[0].feedback).toBe("up");

    await useAppStore.getState().renameSessionTitle("conv-w-1", "2026 差旅标准", api);
    expect(useAppStore.getState().sessions[0].title).toBe("2026 差旅标准");

    await useAppStore.getState().deleteSession("conv-w-1", api);
    expect(useAppStore.getState().sessions).toHaveLength(0);
    expect(actions).toContain("PUT /api/ragent/conversations/conv-w-1");
    expect(actions).toContain("DELETE /api/ragent/conversations/conv-w-1");
  });
});
