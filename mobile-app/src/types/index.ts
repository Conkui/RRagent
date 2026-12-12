export type EngineMode = "agent" | "workflow";
export type ThemeMode = "light" | "dark" | "system";
export type TabKey = "chat" | "discover" | "knowledge" | "tasks" | "profile";
export type DataMode = "demo" | "live";

export interface KnowledgeSpace {
  id: string;
  name: string;
  docCount: number;
  chunkCount: number;
  updatedLabel: string;
  status: "ready" | "syncing";
  color: "blue" | "indigo" | "emerald";
}

export interface TaskApprovalItem {
  id: string;
  conversationId: string;
  messageId: string;
  agentName: string;
  actionTitle: string;
  summary: string;
  detailLine: string;
  status: "pending" | "running" | "done" | "rejected";
  createdAtLabel: string;
}

export interface AutomationRule {
  id: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  color: "blue" | "emerald";
}

export interface EvidenceDetail {
  docId: string;
  chunkId: string;
  docName: string;
  pageLabel: string;
  chapterTitle: string;
  spaceName: string;
  recallChannel: string;
  score: number;
  citationIndex: number;
  prevParagraph: string;
  highlightChunk: string;
  nextParagraph: string;
}

export interface AuthUser {
  userId: string;
  username: string;
  role?: string;
  avatar?: string | null;
}

export interface AgentProfile {
  id: string;
  name: string;
  shortName: string;
  description: string;
  category: "效率办公" | "购物生活" | "知识研究" | "个人成长";
  tags: string[];
  icon: "sparkles" | "shopping" | "book" | "globe" | "calendar" | "lightbulb";
  colorTheme: "blue" | "indigo" | "emerald" | "amber";
  featured?: boolean;
  active?: boolean;
  quickPrompts: {
    title: string;
    prompt: string;
    icon: "box" | "book" | "globe" | "file";
  }[];
}

export interface ToolCallStep {
  id: string;
  toolCallId?: string;
  name: string;
  sourceLabel: "MCP 工具" | "知识库 RAG" | "联网搜索" | "技能加载";
  status: "running" | "done" | "failed" | "denied" | "interrupted";
  detail: string;
  durationMs?: number;
}

export interface CitationItem {
  id: number;
  title: string;
  docName: string;
  snippet: string;
  score: number;
}

export interface ConfirmationAction {
  id: string;
  messageId?: string;
  actionTitle: string;
  actionTypeLabel: string;
  fields: { label: string; value: string }[];
  status: "pending" | "submitting" | "confirmed" | "cancelled";
  resultNote?: string;
}

export interface ChatMessage {
  id: string;
  remoteId?: string;
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  createdAt: string;
  isStreaming?: boolean;
  toolSteps?: ToolCallStep[];
  thinkingDurationSec?: number;
  citations?: CitationItem[];
  confirmation?: ConfirmationAction;
  feedback?: "up" | "down" | null;
}

export interface ChatSession {
  id: string;
  title: string;
  agentId: string;
  engine: EngineMode;
  pinned?: boolean;
  group: "today" | "week" | "earlier";
  updatedAtLabel: string;
  badgeLabel: "Agent" | "极速" | "知识库" | "联网";
  messagesLoaded?: boolean;
  messages: ChatMessage[];
}

export interface MemoryItem {
  id: string;
  content: string;
  category: string;
  createdAt: string;
}
