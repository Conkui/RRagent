import {
  ChatMessage,
  CitationItem,
  ConfirmationAction,
  DataMode,
  EngineMode,
  ToolCallStep
} from "@/types";
import {
  confirmAgentTool,
  streamAgentChat,
  streamWorkflowChat
} from "@/services/sseClient";

interface SimulatedResponsePlan {
  toolSteps?: ToolCallStep[];
  thinkingDurationSec?: number;
  content: string;
  citations?: CitationItem[];
  confirmation?: ConfirmationAction;
}

function nowTimeStr() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;
}

function buildDemoPlan(prompt: string, engine: EngineMode): SimulatedResponsePlan {
  const lower = prompt.toLowerCase();

  if (
    lower.includes("耳机") ||
    lower.includes("退货") ||
    lower.includes("售后") ||
    lower.includes("订单")
  ) {
    return {
      thinkingDurationSec: 1.8,
      toolSteps:
        engine === "agent"
          ? [
              {
                id: `st-${Date.now()}-1`,
                name: "查询订单状态",
                sourceLabel: "MCP 工具",
                status: "done",
                detail:
                  "调用 mall_query_order -> 命中订单 #BY20261204（星云 Pro 降噪耳机），签收 5 天。",
                durationMs: 620
              },
              {
                id: `st-${Date.now()}-2`,
                name: "检索退换货政策",
                sourceLabel: "知识库 RAG",
                status: "done",
                detail: "混合检索命中 2 篇高相关条款，确认符合 7 天无理由退货规则。",
                durationMs: 1180
              }
            ]
          : undefined,
      content:
        "查询到您的订单 **#BY20261204**（星云 Pro 降噪耳机）签收未满 7 天，且配件完好，符合七天无理由退货条件 [1][2]。已为您整理好退货申请单，请核对下方信息并确认提交。",
      citations: [
        {
          id: 1,
          title: "比特严选七天无理由退货细则",
          docName: "比特严选售后政策_v3.2.pdf · 第 4 页",
          snippet:
            "自物流签收次日零时起 7 日内，商品主体及原厂包装、配件完好无损，支持在线发起七天无理由退货申请。",
          score: 0.96
        },
        {
          id: 2,
          title: "音频数码类售后验收标准",
          docName: "数码品类售后规范.md · §2.1",
          snippet:
            "降噪耳机未发生人为拆解、进水或明显划伤的，适用七天无理由退货，退回运费由运费险自动抵扣。",
          score: 0.91
        }
      ],
      confirmation:
        engine === "agent"
          ? {
              id: `conf-${Date.now()}`,
              actionTitle: "提交售后退货申请",
              actionTypeLabel: "写操作",
              fields: [
                { label: "订单编号", value: "BY20261204" },
                { label: "退货商品", value: "星云 Pro 降噪耳机" },
                { label: "退货原因", value: "7 天无理由退货" }
              ],
              status: "pending"
            }
          : undefined
    };
  }

  if (lower.includes("报销") || lower.includes("差旅") || lower.includes("制度")) {
    return {
      thinkingDurationSec: engine === "agent" ? 1.2 : undefined,
      toolSteps:
        engine === "agent"
          ? [
              {
                id: `st-${Date.now()}-1`,
                name: "检索企业财务制度知识库",
                sourceLabel: "知识库 RAG",
                status: "done",
                detail: "RRF 融合 + Rerank 命中《2026 Q4 员工差旅及费用报销管理办法》。",
                durationMs: 920
              }
            ]
          : undefined,
      content:
        "根据公司 2026 Q4 差旅报销制度，不同城市档位标准如下 [1]：\n- **一线城市**（北上广深）：住宿上限 **550 元/晚**，餐补 **120 元/天**\n- **新一线及省会城市**：住宿上限 **420 元/晚**，餐补 **100 元/天**\n- **其他城市**：住宿上限 **320 元/晚**，餐补 **80 元/天**\n\n如需协助发起出差报销单，随时告诉我行程日期即可。",
      citations: [
        {
          id: 1,
          title: "2026 Q4 员工差旅及费用报销管理办法",
          docName: "财务制度汇编_2026Q4.pdf · 第 12 页",
          snippet:
            "住宿标准按城市等级分档执行：一线城市 550 元/晚，新一线及省会 420 元/晚，其他城市 320 元/晚；伙食补助实行定额包干。",
          score: 0.98
        }
      ]
    };
  }

  return {
    thinkingDurationSec: engine === "agent" ? 1.4 : undefined,
    toolSteps:
      engine === "agent"
        ? [
            {
              id: `st-${Date.now()}-1`,
              name: "意图理解与多路检索",
              sourceLabel: "知识库 RAG",
              status: "done",
              detail: "完成问题重写与混合召回，整合上下文与长期记忆偏好。",
              durationMs: 680
            },
            {
              id: `st-${Date.now()}-2`,
              name: "实时信息补充校验",
              sourceLabel: "联网搜索",
              status: "done",
              detail: "核验最新公开资料并提炼核心结论。",
              durationMs: 720
            }
          ]
        : undefined,
    content:
      engine === "agent"
        ? `已通过 **Agent 智能体引擎**为您完成分析 [1]：\n\n1. **核心结论**：针对「${prompt.slice(0, 20)}${prompt.length > 20 ? "…" : ""}」，建议先明确关键约束与目标指标，再分阶段执行。\n2. **执行建议**：如需我直接调用外部 MCP 工具查询实时数据或生成结构化清单，可以直接告诉我具体对象。`
        : `已通过 **极速问答模式（Workflow）**快速检索知识库为您解答 [1]：\n\n针对「${prompt.slice(0, 20)}${prompt.length > 20 ? "…" : ""}」，为您提炼了最核心的参考要点。如果需要多步推理或自动调用业务工具，可在「我的」页面切换至智能体模式。`,
    citations: [
      {
        id: 1,
        title: "Ragent 知识库精选参考片段",
        docName: "通用知识库索引 · 综合匹配",
        snippet:
          "结合向量检索、关键词匹配与 Rerank 重排，为 C 端移动端问答提供可追溯的参考依据。",
        score: 0.89
      }
    ]
  };
}

export async function runStreamingReply(params: {
  prompt: string;
  engine: EngineMode;
  signal?: AbortSignal;
  onCreateMessage: (msg: ChatMessage) => void;
  onUpdateMessage: (updater: (prev: ChatMessage) => ChatMessage) => void;
}) {
  const { prompt, engine, signal, onCreateMessage, onUpdateMessage } = params;
  const plan = buildDemoPlan(prompt, engine);
  const msgId = `a-${Date.now()}`;

  const initialTools = plan.toolSteps?.map((step) => ({
    ...step,
    status: "running" as const
  }));

  onCreateMessage({
    id: msgId,
    role: "assistant",
    content: "",
    createdAt: nowTimeStr(),
    isStreaming: true,
    toolSteps: initialTools,
    feedback: null
  });

  if (plan.toolSteps && plan.toolSteps.length > 0) {
    for (let i = 0; i < plan.toolSteps.length; i++) {
      if (signal?.aborted) break;
      await new Promise((r) => setTimeout(r, 380));
      onUpdateMessage((prev) => ({
        ...prev,
        toolSteps: prev.toolSteps?.map((s, idx) =>
          idx <= i ? { ...s, status: "done" } : s
        )
      }));
    }
    onUpdateMessage((prev) => ({
      ...prev,
      thinkingDurationSec: plan.thinkingDurationSec
    }));
  }

  const fullText = plan.content;
  const chunkSize = 4;
  for (let i = chunkSize; i <= fullText.length + chunkSize; i += chunkSize) {
    if (signal?.aborted) break;
    const slice = fullText.slice(0, Math.min(i, fullText.length));
    onUpdateMessage((prev) => ({ ...prev, content: slice }));
    await new Promise((r) => setTimeout(r, 22));
  }

  onUpdateMessage((prev) => ({
    ...prev,
    isStreaming: false,
    citations: signal?.aborted ? prev.citations : plan.citations,
    confirmation: signal?.aborted ? undefined : plan.confirmation
  }));
}

/**
 * 统一对话执行入口：自动根据 dataMode 走真实后端 SSE（/agent/v1/chat 或 /rag/v3/chat）或本地演示流
 */
export async function runLiveOrDemoReply(params: {
  dataMode: DataMode;
  engine: EngineMode;
  prompt: string;
  conversationId?: string;
  token?: string | null;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  onMeta?: (conversationId: string, taskId: string) => void;
  onTitle?: (title: string) => void;
  onCreateMessage: (msg: ChatMessage) => void;
  onUpdateMessage: (updater: (prev: ChatMessage) => ChatMessage) => void;
}) {
  if (params.dataMode === "demo") {
    return runStreamingReply(params);
  }

  const msgId = `a-${Date.now()}`;
  params.onCreateMessage({
    id: msgId,
    role: "assistant",
    content: "",
    createdAt: nowTimeStr(),
    isStreaming: true,
    feedback: null
  });

  try {
    if (params.engine === "agent") {
      await streamAgentChat(
        {
          question: params.prompt,
          conversationId: params.conversationId,
          token: params.token,
          signal: params.signal,
          fetchImpl: params.fetchImpl
        },
        {
          onMeta: (m) => params.onMeta?.(m.conversationId, m.taskId),
          onThinking: (d) =>
            params.onUpdateMessage((prev) => ({
              ...prev,
              thinking: (prev.thinking ?? "") + d.delta
            })),
          onMessage: (d) => {
            if (d.type === "reasoning") return;
            params.onUpdateMessage((prev) => ({
              ...prev,
              content: prev.content + d.delta
            }));
          },
          onBlock: (b) => {
            if (b.kind !== "tool") return;
            params.onUpdateMessage((prev) => {
              const list = [...(prev.toolSteps ?? [])];
              const stepId = b.toolCallId || b.name;
              const idx = list.findIndex((s) => (s.toolCallId || s.id) === stepId);
              const mapped: ToolCallStep = {
                id: stepId,
                toolCallId: b.toolCallId ?? undefined,
                name: b.displayName || b.name,
                sourceLabel: "MCP 工具",
                status:
                  b.status === "failed"
                    ? "failed"
                    : b.status === "denied"
                      ? "denied"
                      : b.status === "interrupted"
                        ? "interrupted"
                        : b.status === "running" || b.status === "pending"
                          ? "running"
                          : "done",
                detail: b.result ?? "",
                durationMs: b.durationMs ?? undefined
              };
              if (idx >= 0) list[idx] = mapped;
              else list.push(mapped);
              return { ...prev, toolSteps: list };
            });
          },
          onConfirm: (c) => {
            const first = c.calls?.[0];
            if (!first) return;
            params.onUpdateMessage((prev) => ({
              ...prev,
              remoteId: c.messageId ?? prev.remoteId,
              thinkingDurationSec: c.durationMs
                ? Number((c.durationMs / 1000).toFixed(1))
                : prev.thinkingDurationSec,
              confirmation: {
                id: first.toolCallId,
                messageId: c.messageId ?? undefined,
                actionTitle: first.displayName || first.name,
                actionTypeLabel: "写操作",
                fields: (first.fields ?? []).map((f) => ({
                  label: f.label,
                  value: f.value
                })),
                status: "pending"
              }
            }));
          },
          onFinish: (f) => {
            if (f.title) params.onTitle?.(f.title);
            params.onUpdateMessage((prev) => ({
              ...prev,
              remoteId: f.messageId ?? prev.remoteId,
              thinkingDurationSec: f.durationMs
                ? Number((f.durationMs / 1000).toFixed(1))
                : prev.thinkingDurationSec
            }));
          }
        }
      );
    } else {
      await streamWorkflowChat(
        {
          question: params.prompt,
          conversationId: params.conversationId,
          deepThinking: false,
          token: params.token,
          signal: params.signal,
          fetchImpl: params.fetchImpl
        },
        {
          onMeta: (m) => params.onMeta?.(m.conversationId, m.taskId),
          onThinking: (d) =>
            params.onUpdateMessage((prev) => ({
              ...prev,
              thinking: (prev.thinking ?? "") + d.delta
            })),
          onMessage: (d) => {
            if (d.type === "think") return;
            params.onUpdateMessage((prev) => ({
              ...prev,
              content: prev.content + d.delta
            }));
          },
          onTitle: (t) => params.onTitle?.(t.title),
          onFinish: (f) => {
            if (f.title) params.onTitle?.(f.title);
            params.onUpdateMessage((prev) => ({
              ...prev,
              remoteId: f.messageId ?? prev.remoteId
            }));
          }
        }
      );
    }
  } finally {
    params.onUpdateMessage((prev) => ({ ...prev, isStreaming: false }));
  }
}

export async function runLiveConfirmAction(params: {
  conversationId: string;
  messageId: string;
  approved: boolean;
  token?: string | null;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  onDelta?: (delta: string) => void;
}) {
  await confirmAgentTool(
    {
      conversationId: params.conversationId,
      messageId: params.messageId,
      approved: params.approved,
      token: params.token,
      signal: params.signal,
      fetchImpl: params.fetchImpl
    },
    {
      onMessage: (d) => {
        if (d.type !== "reasoning") {
          params.onDelta?.(d.delta);
        }
      }
    }
  );
}
