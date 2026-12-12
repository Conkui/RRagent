import { describe, expect, it, vi } from "vitest";
import { runLiveConfirmAction, runLiveOrDemoReply } from "@/services/chatEngine";
import { ChatMessage } from "@/types";
import { sseFramesResponse } from "./bddHelpers";

describe("Feature: 模块三 — AI 对话主页真实双引擎 SSE 与人工确认续跑", () => {
  it("Scenario: 真实后端 Agent 模式流式接收工具块、正文与写操作确认，并在批准后续跑", async () => {
    const messages: ChatMessage[] = [];
    let boundConvId = "";
    let capturedTaskId = "";

    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/agent/v1/chat?")) {
        return sseFramesResponse([
          { event: "meta", data: { conversationId: "srv-conv-9", taskId: "srv-task-9" } },
          {
            event: "block",
            data: {
              kind: "tool",
              toolCallId: "tc-1",
              name: "mall_query_order",
              displayName: "查询订单状态",
              status: "done",
              durationMs: 500
            }
          },
          { event: "message", data: { type: "answer", delta: "符合退货条件，请确认。" } },
          {
            event: "confirm",
            data: {
              messageId: "srv-msg-1",
              durationMs: 1200,
              calls: [
                {
                  toolCallId: "tc-refund",
                  name: "mall_apply_refund",
                  displayName: "提交售后退货申请",
                  fields: [{ name: "orderNo", label: "订单编号", value: "BY20261204" }]
                }
              ]
            }
          },
          { event: "done", data: "[DONE]" }
        ]);
      }
      if (url.endsWith("/agent/v1/chat/confirm") && init?.method === "POST") {
        return sseFramesResponse([
          { event: "message", data: { type: "answer", delta: "退货单已生成。" } },
          { event: "finish", data: { messageId: "srv-msg-2", durationMs: 800 } },
          { event: "done", data: "[DONE]" }
        ]);
      }
      return new Response("Not Found", { status: 404 });
    });

    // When 发起真实后端 Agent 对话
    await runLiveOrDemoReply({
      dataMode: "live",
      engine: "agent",
      prompt: "耳机能退吗？",
      token: "tk-1",
      fetchImpl: mockFetch as typeof fetch,
      onMeta: (convId, taskId) => {
        boundConvId = convId;
        capturedTaskId = taskId;
      },
      onCreateMessage: (msg) => messages.push(msg),
      onUpdateMessage: (updater) => {
        messages[0] = updater(messages[0]);
      }
    });

    // Then 正确绑定会话 ID、工具块、正文与待确认卡片
    expect(boundConvId).toBe("srv-conv-9");
    expect(capturedTaskId).toBe("srv-task-9");
    expect(messages[0].toolSteps?.[0].name).toBe("查询订单状态");
    expect(messages[0].content).toBe("符合退货条件，请确认。");
    expect(messages[0].confirmation?.messageId).toBe("srv-msg-1");
    expect(messages[0].confirmation?.status).toBe("pending");

    // When 用户点击确认提交续跑
    let continuationText = "";
    await runLiveConfirmAction({
      conversationId: boundConvId,
      messageId: "srv-msg-1",
      approved: true,
      token: "tk-1",
      fetchImpl: mockFetch as typeof fetch,
      onDelta: (d) => {
        continuationText += d;
      }
    });

    // Then 续跑正文完整返回
    expect(continuationText).toBe("退货单已生成。");
  });

  it("Scenario: 真实后端 Workflow 模式接收思考、正文与自动生成标题", async () => {
    const messages: ChatMessage[] = [];
    let updatedTitle = "";

    const mockFetch = vi.fn(async () =>
      sseFramesResponse([
        { event: "meta", data: { conversationId: "wf-conv-2", taskId: "wf-task-2" } },
        { event: "message", data: { type: "think", delta: "分析制度条款…" } },
        { event: "message", data: { type: "answer", delta: "住宿上限 550 元/晚。" } },
        { event: "title", data: { title: "差旅报销上限" } },
        { event: "finish", data: { messageId: "wf-msg-2" } },
        { event: "done", data: "[DONE]" }
      ])
    );

    await runLiveOrDemoReply({
      dataMode: "live",
      engine: "workflow",
      prompt: "差旅住宿上限",
      token: "tk-1",
      fetchImpl: mockFetch as typeof fetch,
      onTitle: (t) => {
        updatedTitle = t;
      },
      onCreateMessage: (msg) => messages.push(msg),
      onUpdateMessage: (updater) => {
        messages[0] = updater(messages[0]);
      }
    });

    expect(messages[0].thinking).toBe("分析制度条款…");
    expect(messages[0].content).toBe("住宿上限 550 元/晚。");
    expect(messages[0].remoteId).toBe("wf-msg-2");
    expect(updatedTitle).toBe("差旅报销上限");
  });
});
