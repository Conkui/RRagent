export interface StreamMetaPayload {
  conversationId: string;
  taskId: string;
}

export interface AgentMessageDelta {
  type: "answer" | "reasoning" | "error";
  delta: string;
}

export interface AgentToolBlockEvent {
  kind: "tool";
  toolCallId?: string | null;
  name: string;
  displayName: string;
  status:
    | "pending"
    | "running"
    | "awaiting"
    | "done"
    | "failed"
    | "denied"
    | "interrupted";
  result?: string | null;
  durationMs?: number | null;
}

export interface AgentTextBlockSealEvent {
  kind: "answer" | "reasoning" | "error";
  durationMs?: number | null;
}

export type AgentBlockEvent = AgentToolBlockEvent | AgentTextBlockSealEvent;

export interface AgentConfirmField {
  name: string;
  label: string;
  value: string;
}

export interface AgentConfirmCall {
  toolCallId: string;
  name: string;
  displayName?: string | null;
  fields?: AgentConfirmField[] | null;
  arguments?: string | null;
}

export interface AgentConfirmPayload {
  messageId?: string | null;
  title?: string | null;
  calls: AgentConfirmCall[];
  durationMs?: number | null;
}

export interface AgentCompletionPayload {
  messageId?: string | null;
  title?: string | null;
  messageStatus?: "NORMAL" | "INTERRUPTED" | "AWAITING_CONFIRM";
  durationMs?: number | null;
}

export interface AgentStreamHandlers {
  onMeta?: (payload: StreamMetaPayload) => void;
  onMessage?: (payload: AgentMessageDelta) => void;
  onThinking?: (payload: AgentMessageDelta) => void;
  onBlock?: (payload: AgentBlockEvent) => void;
  onHint?: (payload: { code: string; text: string }) => void;
  onConfirm?: (payload: AgentConfirmPayload) => void;
  onFinish?: (payload: AgentCompletionPayload) => void;
  onCancel?: (payload: AgentCompletionPayload) => void;
  onDone?: () => void;
}

export interface WorkflowMessageDelta {
  type?: "think" | "answer" | string;
  delta: string;
}

export interface WorkflowStreamHandlers {
  onMeta?: (payload: StreamMetaPayload) => void;
  onThinking?: (payload: WorkflowMessageDelta) => void;
  onMessage?: (payload: WorkflowMessageDelta) => void;
  onTitle?: (payload: { title: string }) => void;
  onFinish?: (payload: { messageId?: string | null; title?: string | null }) => void;
  onCancel?: (payload: unknown) => void;
  onReject?: (payload: WorkflowMessageDelta) => void;
  onError?: (error: Error) => void;
  onDone?: () => void;
}

function parseSseData(raw: string): unknown {
  if (!raw) return "";
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

async function consumeSse(
  response: Response,
  onEvent: (eventName: string, payload: unknown) => void,
  signal?: AbortSignal,
  requireDone = true
) {
  if (!response.ok) {
    throw new Error(`流式请求失败 (${response.status})`);
  }
  if (!response.body) {
    throw new Error("流式响应为空");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let eventName = "message";
  let dataLines: string[] = [];
  let terminated = false;

  const flush = () => {
    if (dataLines.length === 0) {
      eventName = "message";
      return;
    }
    const payload = parseSseData(dataLines.join("\n"));
    if (eventName === "done") {
      terminated = true;
    }
    onEvent(eventName, payload);
    eventName = "message";
    dataLines = [];
  };

  for (;;) {
    if (signal?.aborted) {
      await reader.cancel();
      break;
    }
    const { value, done } = await reader.read();
    if (done) {
      flush();
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line) {
        flush();
        continue;
      }
      if (line.startsWith(":")) continue;
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
        continue;
      }
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }
  }

  if (requireDone && !terminated && !signal?.aborted) {
    throw new Error("连接已中断，本轮回答未完成");
  }
}

function dispatchAgentEvent(
  eventName: string,
  payload: unknown,
  handlers: AgentStreamHandlers
) {
  switch (eventName) {
    case "meta":
      handlers.onMeta?.(payload as StreamMetaPayload);
      break;
    case "message": {
      const delta = payload as AgentMessageDelta;
      if (delta?.type === "reasoning") {
        handlers.onThinking?.(delta);
      }
      handlers.onMessage?.(delta);
      break;
    }
    case "block":
      handlers.onBlock?.(payload as AgentBlockEvent);
      break;
    case "hint":
      handlers.onHint?.(payload as { code: string; text: string });
      break;
    case "confirm":
      handlers.onConfirm?.(payload as AgentConfirmPayload);
      break;
    case "finish":
      handlers.onFinish?.(payload as AgentCompletionPayload);
      break;
    case "cancel":
      handlers.onCancel?.(payload as AgentCompletionPayload);
      break;
    case "done":
      handlers.onDone?.();
      break;
    default:
      break;
  }
}

export async function streamAgentChat(
  options: {
    baseUrl?: string;
    question: string;
    conversationId?: string;
    token?: string | null;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
  },
  handlers: AgentStreamHandlers
): Promise<void> {
  const baseUrl = (options.baseUrl ?? "/api/ragent").replace(/\/$/, "");
  const search = new URLSearchParams({ question: options.question });
  if (options.conversationId) {
    search.set("conversationId", options.conversationId);
  }
  const headers: Record<string, string> = { Accept: "text/event-stream" };
  if (options.token) {
    headers.Authorization = options.token;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(`${baseUrl}/agent/v1/chat?${search.toString()}`, {
    method: "GET",
    headers,
    signal: options.signal
  });

  await consumeSse(
    response,
    (eventName, payload) => dispatchAgentEvent(eventName, payload, handlers),
    options.signal,
    true
  );
}

/**
 * 写操作人工确认续跑：必须使用 POST JSON，严禁任何自动重试
 */
export async function confirmAgentTool(
  options: {
    baseUrl?: string;
    conversationId: string;
    messageId: string;
    approved: boolean;
    token?: string | null;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
  },
  handlers: AgentStreamHandlers
): Promise<void> {
  const baseUrl = (options.baseUrl ?? "/api/ragent").replace(/\/$/, "");
  const headers: Record<string, string> = {
    Accept: "text/event-stream",
    "Content-Type": "application/json"
  };
  if (options.token) {
    headers.Authorization = options.token;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(`${baseUrl}/agent/v1/chat/confirm`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      conversationId: options.conversationId,
      messageId: options.messageId,
      approved: options.approved
    }),
    signal: options.signal
  });

  await consumeSse(
    response,
    (eventName, payload) => dispatchAgentEvent(eventName, payload, handlers),
    options.signal,
    true
  );
}

export async function streamWorkflowChat(
  options: {
    baseUrl?: string;
    question: string;
    conversationId?: string;
    deepThinking?: boolean;
    token?: string | null;
    signal?: AbortSignal;
    fetchImpl?: typeof fetch;
  },
  handlers: WorkflowStreamHandlers
): Promise<void> {
  const baseUrl = (options.baseUrl ?? "/api/ragent").replace(/\/$/, "");
  const search = new URLSearchParams({
    question: options.question,
    deepThinking: String(Boolean(options.deepThinking))
  });
  if (options.conversationId) {
    search.set("conversationId", options.conversationId);
  }
  const headers: Record<string, string> = { Accept: "text/event-stream" };
  if (options.token) {
    headers.Authorization = options.token;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(`${baseUrl}/rag/v3/chat?${search.toString()}`, {
    method: "GET",
    headers,
    signal: options.signal
  });

  await consumeSse(
    response,
    (eventName, payload) => {
      switch (eventName) {
        case "meta":
          handlers.onMeta?.(payload as StreamMetaPayload);
          break;
        case "message": {
          const msg = payload as WorkflowMessageDelta;
          if (msg?.type === "think") {
            handlers.onThinking?.(msg);
          }
          handlers.onMessage?.(msg);
          break;
        }
        case "title":
          handlers.onTitle?.(payload as { title: string });
          break;
        case "finish":
          handlers.onFinish?.(
            payload as { messageId?: string | null; title?: string | null }
          );
          break;
        case "cancel":
          handlers.onCancel?.(payload);
          break;
        case "reject":
          handlers.onReject?.(payload as WorkflowMessageDelta);
          break;
        case "error":
          handlers.onError?.(
            new Error(String((payload as { error?: string })?.error ?? payload))
          );
          break;
        case "done":
          handlers.onDone?.();
          break;
        default:
          break;
      }
    },
    options.signal,
    false
  );
}
