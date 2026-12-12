import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "@/services/httpClient";
import { createMobileApi } from "@/services/mobileApi";
import { streamWorkflowChat } from "@/services/sseClient";
import { jsonEnvelopeResponse, sseFramesResponse } from "./bddHelpers";

describe("Feature: 发现广场、Workflow 极速问答与会话反馈接口", () => {
  it("Scenario: 加载欢迎页推荐问题与智能体广场列表并激活智能体", async () => {
    // Given 后端返回推荐问题、智能体列表并接受激活请求
    const calls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(`${init?.method ?? "GET"} ${url}`);

      if (url.includes("/sample-questions/random")) {
        return jsonEnvelopeResponse([
          { id: "sq-1", title: "差旅报销", question: "2026 Q4 差旅报销标准怎么算？" }
        ]);
      }
      if (url.endsWith("/api/ragent/agents")) {
        return jsonEnvelopeResponse({
          mode: "AGENT",
          effectiveSlotTotal: 5,
          agents: [
            { id: "bit-mall", name: "比特严选购物助手", builtin: true, active: false }
          ]
        });
      }
      if (url.endsWith("/api/ragent/agents/bit-mall/activate")) {
        return jsonEnvelopeResponse(null);
      }
      return new Response("Not Found", { status: 404 });
    });

    const http = createHttpClient({
      baseUrl: "/api/ragent",
      fetchImpl: mockFetch as typeof fetch,
      getToken: () => "tk-001",
      setToken: () => {}
    });
    const api = createMobileApi(http);

    // When 拉取推荐问题、智能体列表并激活 bit-mall
    const questions = await api.listSampleQuestions(4);
    const agentList = await api.listAgentProfiles();
    await api.activateAgentProfile("bit-mall");

    // Then 返回结果解包正确且调用路径与方法完全符合契约
    expect(questions).toHaveLength(1);
    expect(questions[0].title).toBe("差旅报销");
    expect(agentList.mode).toBe("AGENT");
    expect(agentList.agents[0].id).toBe("bit-mall");
    expect(calls).toEqual([
      "GET /api/ragent/sample-questions/random?limit=4",
      "GET /api/ragent/agents",
      "POST /api/ragent/agents/bit-mall/activate"
    ]);
  });

  it("Scenario: 消费 Workflow 极速问答 SSE（含思考、正文、标题与完成事件）", async () => {
    // Given 后端 /rag/v3/chat 推送完整 Workflow SSE 事件流
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      expect(url).toContain("/api/ragent/rag/v3/chat?");
      expect(url).toContain("deepThinking=true");

      return sseFramesResponse([
        { event: "meta", data: { conversationId: "wf-1", taskId: "wf-task-1" } },
        { event: "message", data: { type: "think", delta: "检索财务制度…" } },
        { event: "message", data: { type: "answer", delta: "一线城市住宿上限 550 元/晚。" } },
        { event: "title", data: { title: "2026 Q4 差旅报销标准查询" } },
        { event: "finish", data: { messageId: "wf-msg-1" } },
        { event: "done", data: "[DONE]" }
      ]);
    });

    let thinking = "";
    let answer = "";
    let generatedTitle = "";
    let doneCalled = false;

    // When 发起 Workflow SSE 对话
    await streamWorkflowChat(
      {
        baseUrl: "/api/ragent",
        question: "差旅报销标准",
        deepThinking: true,
        token: "tk-001",
        fetchImpl: mockFetch as typeof fetch
      },
      {
        onThinking: (p) => {
          thinking += p.delta;
        },
        onMessage: (p) => {
          if (p.type !== "think") answer += p.delta;
        },
        onTitle: (p) => {
          generatedTitle = p.title;
        },
        onDone: () => {
          doneCalled = true;
        }
      }
    );

    // Then 思考、正文、标题与完成回调全部正确触发
    expect(thinking).toBe("检索财务制度…");
    expect(answer).toBe("一线城市住宿上限 550 元/晚。");
    expect(generatedTitle).toBe("2026 Q4 差旅报销标准查询");
    expect(doneCalled).toBe(true);
  });

  it("Scenario: 加载双引擎历史会话并对消息提交或取消反馈", async () => {
    // Given 后端提供 Agent/Workflow 会话列表与消息反馈接口
    const recorded: Array<{ method: string; url: string; body?: string }> = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      recorded.push({
        method: init?.method ?? "GET",
        url,
        body: init?.body ? String(init.body) : undefined
      });

      if (url.endsWith("/agent/v1/conversations")) {
        return jsonEnvelopeResponse([
          { conversationId: "ac-1", title: "比特严选耳机退货咨询", turns: 1 }
        ]);
      }
      if (url.endsWith("/conversations")) {
        return jsonEnvelopeResponse([
          { conversationId: "wc-1", title: "2026 Q4 差旅报销标准查询" }
        ]);
      }
      if (url.includes("/conversations/messages/msg-100/feedback")) {
        return jsonEnvelopeResponse(null);
      }
      return new Response("Not Found", { status: 404 });
    });

    const http = createHttpClient({
      baseUrl: "/api/ragent",
      fetchImpl: mockFetch as typeof fetch,
      getToken: () => "tk-001",
      setToken: () => {}
    });
    const api = createMobileApi(http);

    // When 拉取两套会话列表并对消息 msg-100 点赞与取消反馈
    const agentSessions = await api.listAgentConversations();
    const workflowSessions = await api.listWorkflowConversations();
    await api.submitFeedback("msg-100", 1);
    await api.cancelFeedback("msg-100");

    // Then 接口路径、方法与请求体完全符合后端契约
    expect(agentSessions[0].conversationId).toBe("ac-1");
    expect(workflowSessions[0].conversationId).toBe("wc-1");
    expect(recorded).toEqual([
      { method: "GET", url: "/api/ragent/agent/v1/conversations", body: undefined },
      { method: "GET", url: "/api/ragent/conversations", body: undefined },
      {
        method: "POST",
        url: "/api/ragent/conversations/messages/msg-100/feedback",
        body: JSON.stringify({ vote: 1 })
      },
      {
        method: "DELETE",
        url: "/api/ragent/conversations/messages/msg-100/feedback",
        body: undefined
      }
    ]);
  });
});
