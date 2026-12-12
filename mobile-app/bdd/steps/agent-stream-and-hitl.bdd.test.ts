import { describe, expect, it, vi } from "vitest";
import { confirmAgentTool, streamAgentChat } from "@/services/sseClient";
import { sseFramesResponse } from "./bddHelpers";

describe("Feature: Agent 引擎 SSE 流式对话与写操作人工确认（HITL）", () => {
  it("Scenario: Agent 推理执行工具后停在写操作人工确认卡片", async () => {
    // Given 后端 /agent/v1/chat 依次推送 meta -> block(tool) -> message(answer) -> confirm -> done
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toContain("/api/ragent/agent/v1/chat?");
      expect(String(input)).toContain("question=");
      expect((init?.headers as Record<string, string>)?.Authorization).toBe("tk-001");
      expect(init?.method).toBe("GET");

      return sseFramesResponse([
        { event: "meta", data: { conversationId: "conv-agent-1", taskId: "task-1" } },
        {
          event: "block",
          data: {
            kind: "tool",
            toolCallId: "tc-1",
            name: "mall_query_order",
            displayName: "查询订单状态",
            status: "running"
          }
        },
        {
          event: "block",
          data: {
            kind: "tool",
            toolCallId: "tc-1",
            name: "mall_query_order",
            displayName: "查询订单状态",
            status: "done",
            durationMs: 620
          }
        },
        {
          event: "message",
          data: { type: "answer", delta: "符合七天无理由退货条件，请确认提交。" }
        },
        {
          event: "confirm",
          data: {
            messageId: "msg-hitl-1",
            title: "比特严选耳机退货咨询",
            durationMs: 1800,
            calls: [
              {
                toolCallId: "tc-write-1",
                name: "mall_apply_refund",
                displayName: "提交售后退货申请",
                fields: [
                  { name: "orderNo", label: "订单编号", value: "BY20261204" }
                ]
              }
            ]
          }
        },
        { event: "done", data: "[DONE]" }
      ]);
    });

    const timeline: string[] = [];
    let confirmMessageId = "";

    // When 发起 Agent SSE 对话
    await streamAgentChat(
      {
        baseUrl: "/api/ragent",
        question: "上周在比特严选买的降噪耳机能退吗？能退就帮我申请。",
        token: "tk-001",
        fetchImpl: mockFetch as typeof fetch
      },
      {
        onMeta: (p) => timeline.push(`meta:${p.conversationId}:${p.taskId}`),
        onBlock: (b) => {
          if (b.kind === "tool") timeline.push(`tool:${b.name}:${b.status}`);
        },
        onMessage: (m) => timeline.push(`msg:${m.type}:${m.delta}`),
        onConfirm: (c) => {
          confirmMessageId = c.messageId ?? "";
          timeline.push(`confirm:${c.calls[0].displayName}`);
        },
        onDone: () => timeline.push("done")
      }
    );

    // Then 客户端按顺序收到全部事件且捕获待确认 messageId
    expect(confirmMessageId).toBe("msg-hitl-1");
    expect(timeline).toEqual([
      "meta:conv-agent-1:task-1",
      "tool:mall_query_order:running",
      "tool:mall_query_order:done",
      "msg:answer:符合七天无理由退货条件，请确认提交。",
      "confirm:提交售后退货申请",
      "done"
    ]);
  });

  it("Scenario: 用户批准写操作确认后通过 POST 续跑且严禁重复提交", async () => {
    // Given 当前会话停在待确认消息 msg-hitl-1
    let receivedBody: unknown = null;
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("/api/ragent/agent/v1/chat/confirm");
      expect(init?.method).toBe("POST");
      receivedBody = JSON.parse(String(init?.body));

      return sseFramesResponse([
        { event: "message", data: { type: "answer", delta: "退货申请已提交，单号 #AS2026121108。" } },
        { event: "finish", data: { messageId: "msg-hitl-2", messageStatus: "NORMAL", durationMs: 950 } },
        { event: "done", data: "[DONE]" }
      ]);
    });

    let finalAnswer = "";
    let finishedId = "";

    // When 用户点击确认提交
    await confirmAgentTool(
      {
        baseUrl: "/api/ragent",
        conversationId: "conv-agent-1",
        messageId: "msg-hitl-1",
        approved: true,
        token: "tk-001",
        fetchImpl: mockFetch as typeof fetch
      },
      {
        onMessage: (m) => {
          finalAnswer += m.delta;
        },
        onFinish: (f) => {
          finishedId = f.messageId ?? "";
        }
      }
    );

    // Then 仅调用一次 POST（无重发），载荷准确且收到续跑结果
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(receivedBody).toEqual({
      conversationId: "conv-agent-1",
      messageId: "msg-hitl-1",
      approved: true
    });
    expect(finalAnswer).toContain("#AS2026121108");
    expect(finishedId).toBe("msg-hitl-2");
  });

  it("Scenario: 非主动取消情况下缺失 done 封尾帧时明确判定断流异常", async () => {
    // Given 服务端只推送了部分正文就关闭连接，未下发 event: done
    const mockFetch = vi.fn(async () =>
      sseFramesResponse([
        { event: "meta", data: { conversationId: "conv-x", taskId: "t-x" } },
        { event: "message", data: { type: "answer", delta: "半截回答…" } }
      ])
    );

    // When & Then 必须明确抛出断流错误
    await expect(
      streamAgentChat(
        {
          baseUrl: "/api/ragent",
          question: "测试断流",
          fetchImpl: mockFetch as typeof fetch
        },
        {}
      )
    ).rejects.toThrow("连接已中断，本轮回答未完成");
  });
});
