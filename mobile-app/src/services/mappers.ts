import {
  AgentProfile,
  ChatMessage,
  ChatSession,
  CitationItem,
  ToolCallStep
} from "@/types";
import {
  AgentConversationVO,
  BackendAgentProfileVO,
  WorkflowConversationVO
} from "@/services/mobileApi";
import { AGENT_PROFILES } from "@/data/mockData";

function formatTimeLabel(iso?: string): { label: string; group: "today" | "week" | "earlier" } {
  if (!iso) return { label: "刚刚", group: "today" };
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { label: iso.slice(0, 10), group: "week" };
  }
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (diffDays <= 0) {
    return {
      label: `${String(date.getHours()).padStart(2, "0")}:${String(
        date.getMinutes()
      ).padStart(2, "0")}`,
      group: "today"
    };
  }
  if (diffDays < 7) {
    return { label: `${diffDays}天前`, group: "week" };
  }
  return {
    label: `${date.getMonth() + 1}月${date.getDate()}日`,
    group: "earlier"
  };
}

export function mapAgentConversations(list: AgentConversationVO[]): ChatSession[] {
  return list.map((item) => {
    const { label, group } = formatTimeLabel(item.lastTime);
    return {
      id: item.conversationId,
      title: item.title || "未命名会话",
      agentId: "ragent-all",
      engine: "agent",
      group,
      updatedAtLabel: label,
      badgeLabel: "Agent",
      messagesLoaded: false,
      messages: []
    };
  });
}

export function mapWorkflowConversations(list: WorkflowConversationVO[]): ChatSession[] {
  return list.map((item) => {
    const { label, group } = formatTimeLabel(item.lastTime);
    return {
      id: item.conversationId,
      title: item.title || "未命名会话",
      agentId: "corp-kb",
      engine: "workflow",
      group,
      updatedAtLabel: label,
      badgeLabel: "极速",
      messagesLoaded: false,
      messages: []
    };
  });
}

interface RawAgentBlock {
  kind?: string;
  toolCallId?: string | null;
  name?: string | null;
  displayName?: string | null;
  status?: string | null;
  result?: string | null;
  durationMs?: number | null;
  calls?: Array<{
    toolCallId: string;
    name: string;
    displayName?: string | null;
    fields?: Array<{ label: string; value: string }> | null;
  }> | null;
}

interface RawAgentMessage {
  id: number | string;
  role: string;
  content: string;
  thinkingContent?: string | null;
  blocks?: RawAgentBlock[] | null;
  messageStatus?: string | null;
  durationMs?: number | null;
  createTime?: string;
}

export function mapAgentMessages(rawList: unknown[]): ChatMessage[] {
  return (rawList as RawAgentMessage[]).map((m) => {
    const toolSteps: ToolCallStep[] = [];
    let confirmation: ChatMessage["confirmation"] = undefined;

    for (const block of m.blocks ?? []) {
      if (block.kind === "tool") {
        toolSteps.push({
          id: block.toolCallId || `tool-${toolSteps.length}`,
          toolCallId: block.toolCallId ?? undefined,
          name: block.displayName || block.name || "工具调用",
          sourceLabel: "MCP 工具",
          status:
            block.status === "failed"
              ? "failed"
              : block.status === "denied"
                ? "denied"
                : block.status === "interrupted"
                  ? "interrupted"
                  : block.status === "running" || block.status === "pending"
                    ? "running"
                    : "done",
          detail: block.result || "",
          durationMs: block.durationMs ?? undefined
        });
      } else if (block.kind === "confirm" && block.calls && block.calls.length > 0) {
        const first = block.calls[0];
        confirmation = {
          id: first.toolCallId,
          messageId: String(m.id),
          actionTitle: first.displayName || first.name,
          actionTypeLabel: "写操作",
          fields: (first.fields ?? []).map((f) => ({
            label: f.label,
            value: f.value
          })),
          status:
            block.status === "approved"
              ? "confirmed"
              : block.status === "denied" || block.status === "expired"
                ? "cancelled"
                : m.messageStatus === "AWAITING_CONFIRM"
                  ? "pending"
                  : "confirmed"
        };
      }
    }

    return {
      id: String(m.id),
      remoteId: String(m.id),
      role: m.role === "user" ? "user" : "assistant",
      content: m.content || "",
      thinking: m.thinkingContent ?? undefined,
      createdAt: formatTimeLabel(m.createTime).label,
      thinkingDurationSec: m.durationMs ? Number((m.durationMs / 1000).toFixed(1)) : undefined,
      toolSteps: toolSteps.length > 0 ? toolSteps : undefined,
      confirmation,
      feedback: null
    };
  });
}

interface RawWorkflowMessage {
  id: number | string;
  role: string;
  content: string;
  thinkingContent?: string | null;
  thinkingDuration?: number | null;
  vote?: number | null;
  sources?: Array<{
    documentName?: string;
    title?: string;
    content?: string;
    score?: number;
  }> | null;
  createTime?: string;
}

export function mapWorkflowMessages(rawList: unknown[]): ChatMessage[] {
  return (rawList as RawWorkflowMessage[]).map((m) => {
    const citations: CitationItem[] = (m.sources ?? []).map((src, idx) => ({
      id: idx + 1,
      title: src.title || src.documentName || `参考文档 ${idx + 1}`,
      docName: src.documentName || "知识库文档",
      snippet: src.content || "",
      score: typeof src.score === "number" ? src.score : 0.9
    }));

    return {
      id: String(m.id),
      remoteId: String(m.id),
      role: m.role === "user" ? "user" : "assistant",
      content: m.content || "",
      thinking: m.thinkingContent ?? undefined,
      createdAt: formatTimeLabel(m.createTime).label,
      thinkingDurationSec: m.thinkingDuration ?? undefined,
      citations: citations.length > 0 ? citations : undefined,
      feedback: m.vote === 1 ? "up" : m.vote === -1 ? "down" : null
    };
  });
}

export function mapBackendAgents(list: BackendAgentProfileVO[]): AgentProfile[] {
  const icons: AgentProfile["icon"][] = ["sparkles", "shopping", "book", "globe", "calendar", "lightbulb"];
  const colors: AgentProfile["colorTheme"][] = ["blue", "indigo", "emerald", "amber"];
  const categories: AgentProfile["category"][] = ["效率办公", "购物生活", "知识研究", "个人成长"];

  return list.map((item, idx) => ({
    id: item.id,
    name: item.name,
    shortName: item.name,
    description: item.description || "Ragent 智能体助手",
    category: categories[idx % categories.length],
    tags: [item.builtin ? "内置" : "自定义", item.active ? "当前启用" : "可切换"],
    icon: icons[idx % icons.length],
    colorTheme: colors[idx % colors.length],
    featured: idx === 0,
    active: item.active,
    quickPrompts: AGENT_PROFILES[idx % AGENT_PROFILES.length].quickPrompts
  }));
}
