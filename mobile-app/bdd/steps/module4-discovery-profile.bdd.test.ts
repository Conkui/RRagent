import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHttpClient } from "@/services/httpClient";
import { createMobileApi } from "@/services/mobileApi";
import { useAppStore } from "@/stores/useAppStore";
import { jsonEnvelopeResponse } from "./bddHelpers";

describe("Feature: 模块四 — 智能体发现广场、欢迎页推荐问题与消息反馈联动", () => {
  beforeEach(() => {
    useAppStore.setState({
      dataMode: "live",
      authToken: "tk-live-4",
      engineMode: "agent",
      activeTab: "discover",
      sessions: [
        {
          id: "sess-fb-1",
          title: "测试反馈",
          agentId: "ragent-all",
          engine: "workflow",
          group: "today",
          updatedAtLabel: "10:00",
          badgeLabel: "极速",
          messages: [
            {
              id: "local-m1",
              remoteId: "remote-m1",
              role: "assistant",
              content: "测试内容",
              createdAt: "10:00",
              feedback: null
            }
          ]
        }
      ]
    });
  });

  it("Scenario: 从后端拉取智能体列表、欢迎页推荐问题并激活指定智能体", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/agents")) {
        return jsonEnvelopeResponse({
          mode: "WORKFLOW",
          effectiveSlotTotal: 4,
          agents: [
            {
              id: "ag-1",
              name: "企业知识顾问",
              description: "制度文档精准问答",
              builtin: true,
              active: false
            },
            {
              id: "ag-2",
              name: "比特严选助手",
              description: "订单与售后处理",
              builtin: false,
              active: true
            }
          ]
        });
      }
      if (url.endsWith("/agents/ag-1/activate")) {
        return jsonEnvelopeResponse(null);
      }
      if (url.includes("/sample-questions/random")) {
        return jsonEnvelopeResponse([
          { id: "q1", title: "差旅标准", question: "出差住宿报销上限是多少？" }
        ]);
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createMobileApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-live-4",
        setToken: () => {}
      })
    );

    // When 同步智能体与推荐问题，并激活 ag-1
    await useAppStore.getState().syncAgentsFromBackend(api);
    await useAppStore.getState().syncSampleQuestions(api);

    expect(useAppStore.getState().engineMode).toBe("workflow");
    expect(useAppStore.getState().agents).toHaveLength(2);
    expect(useAppStore.getState().samplePrompts[0].title).toBe("差旅标准");

    await useAppStore.getState().activateAgent("ag-1", api);

    // Then 当前激活智能体切换为 ag-1 并跳转回对话 Tab
    expect(useAppStore.getState().activeAgentId).toBe("ag-1");
    expect(useAppStore.getState().activeTab).toBe("chat");
  });

  it("Scenario: 真实后端模式下对消息点赞与再次点击取消反馈", async () => {
    const methods: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input).endsWith("/conversations/messages/remote-m1/feedback")) {
        methods.push(init?.method ?? "GET");
        return jsonEnvelopeResponse(null);
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createMobileApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-live-4",
        setToken: () => {}
      })
    );

    // When 第一次点赞，第二次取消
    await useAppStore.getState().setMessageFeedback("sess-fb-1", "local-m1", "up", api);
    expect(useAppStore.getState().sessions[0].messages[0].feedback).toBe("up");

    await useAppStore.getState().setMessageFeedback("sess-fb-1", "local-m1", "up", api);
    expect(useAppStore.getState().sessions[0].messages[0].feedback).toBeNull();
    expect(methods).toEqual(["POST", "DELETE"]);
  });
});
