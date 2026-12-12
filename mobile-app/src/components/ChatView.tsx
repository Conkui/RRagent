import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  BookOpen,
  Box,
  ChevronDown,
  Copy,
  FileText,
  Globe,
  Menu,
  Mic,
  Plus,
  Sparkles,
  Square,
  SquarePen,
  ThumbsDown,
  ThumbsUp
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { runLiveConfirmAction, runLiveOrDemoReply } from "@/services/chatEngine";
import { mobileApi } from "@/services/mobileApi";
import { AgentToolCard } from "./AgentToolCard";
import { ConfirmationCard } from "./ConfirmationCard";
import { CitationItem } from "@/types";

function renderFormattedText(
  text: string,
  citations: CitationItem[] | undefined,
  onOpenCitations: (items: CitationItem[]) => void
) {
  // 支持简单的换行、**粗体** 和 [1] 引用角标
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
        {tokens.map((tok, i) => {
          if (tok.startsWith("**") && tok.endsWith("**")) {
            return (
              <strong key={i} className="font-semibold text-ink-primary">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          const citeMatch = tok.match(/^\[(\d+)\]$/);
          if (citeMatch && citations && citations.length > 0) {
            return (
              <button
                key={i}
                type="button"
                onClick={() => onOpenCitations(citations)}
                className="mx-0.5 inline-flex h-[17px] min-w-[17px] items-center justify-center rounded-[5px] border border-blue-200 bg-brand-soft px-1 align-baseline text-[10px] font-semibold text-brand dark:border-blue-500/30"
              >
                {citeMatch[1]}
              </button>
            );
          }
          return <span key={i}>{tok}</span>;
        })}
      </p>
    );
  });
}

const PROMPT_ICONS = {
  box: Box,
  book: BookOpen,
  globe: Globe,
  file: FileText
};

export function ChatView() {
  const {
    dataMode,
    authToken,
    agents,
    samplePrompts,
    sessions,
    activeSessionId,
    activeAgentId,
    engineMode,
    isLoadingMessages,
    setDrawerOpen,
    startNewSession,
    createSessionWithUserMessage,
    bindRemoteSessionId,
    renameSessionTitle,
    appendMessage,
    updateMessage,
    resolveConfirmation,
    setMessageFeedback,
    openCitations,
    setVoiceOpen,
    pendingFollowUpPrompt,
    consumePendingFollowUp,
    showToast
  } = useAppStore();

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [agentMenuOpen, setAgentMenuOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const activeTaskIdRef = useRef<string | null>(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const currentAgent = useMemo(
    () => agents.find((a) => a.id === activeAgentId) ?? agents[0],
    [agents, activeAgentId]
  );

  const quickPrompts =
    dataMode === "live" && samplePrompts.length > 0
      ? samplePrompts
      : currentAgent.quickPrompts;

  const isWelcome =
    !activeSession || (activeSession.messages.length === 0 && !isLoadingMessages);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession?.messages]);

  // 接收来自「知识胶囊」或「原文证据精读」的定向追问指令
  useEffect(() => {
    if (pendingFollowUpPrompt && !sending) {
      const prompt = consumePendingFollowUp();
      if (prompt) {
        void handleSendPrompt(prompt);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingFollowUpPrompt]);

  function handleStopGeneration() {
    abortRef.current?.abort();
    abortRef.current = null;
    if (dataMode === "live" && activeTaskIdRef.current) {
      const taskId = activeTaskIdRef.current;
      activeTaskIdRef.current = null;
      void (
        engineMode === "agent"
          ? mobileApi.stopAgentTask(taskId)
          : mobileApi.stopWorkflowTask(taskId)
      ).catch(() => {});
    }
    setSending(false);
    showToast("已停止生成");
  }

  async function handleSendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;

    setInput("");
    setSending(true);
    const controller = new AbortController();
    abortRef.current = controller;

    let sessionId = activeSessionId;
    const isExistingBackendSession = Boolean(
      sessionId && !sessionId.startsWith("session-")
    );

    if (!sessionId) {
      sessionId = createSessionWithUserMessage(trimmed, currentAgent.id);
    } else {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      appendMessage(sessionId, {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
        createdAt: timeStr
      });
    }

    let targetSessionId = sessionId;
    let createdMsgId = "";

    try {
      await runLiveOrDemoReply({
        dataMode,
        engine: engineMode,
        prompt: trimmed,
        conversationId: isExistingBackendSession ? targetSessionId : undefined,
        token: authToken,
        signal: controller.signal,
        onMeta: (remoteConvId, taskId) => {
          activeTaskIdRef.current = taskId;
          if (remoteConvId && remoteConvId !== targetSessionId) {
            bindRemoteSessionId(targetSessionId, remoteConvId);
            targetSessionId = remoteConvId;
          }
        },
        onTitle: (title) => {
          void renameSessionTitle(targetSessionId, title).catch(() => {});
        },
        onCreateMessage: (msg) => {
          createdMsgId = msg.id;
          appendMessage(targetSessionId, msg);
        },
        onUpdateMessage: (updater) => {
          if (createdMsgId) {
            updateMessage(targetSessionId, createdMsgId, updater);
          }
        }
      });
    } catch (err) {
      if (!controller.signal.aborted) {
        const msg = err instanceof Error ? err.message : "对话请求失败";
        showToast(msg);
      }
    } finally {
      abortRef.current = null;
      activeTaskIdRef.current = null;
      setSending(false);
    }
  }

  async function handleConfirmDecision(
    sessionId: string,
    msgId: string,
    remoteMessageId: string | undefined,
    decision: "confirmed" | "cancelled"
  ) {
    if (dataMode === "demo" || !remoteMessageId) {
      resolveConfirmation(sessionId, msgId, decision);
      return;
    }

    let continuation = "";
    try {
      await runLiveConfirmAction({
        conversationId: sessionId,
        messageId: remoteMessageId,
        approved: decision === "confirmed",
        token: authToken,
        onDelta: (d) => {
          continuation += d;
        }
      });
      resolveConfirmation(
        sessionId,
        msgId,
        decision,
        continuation || undefined
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "确认提交失败");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void handleSendPrompt(input);
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden bg-canvas">
      {/* Top Navigation Bar */}
      <header className="relative flex h-[52px] shrink-0 items-center justify-between border-b border-borderSubtle/70 px-4">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink-primary transition active:bg-surface"
          aria-label="打开会话历史抽屉"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setAgentMenuOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-borderSubtle bg-canvas px-3 py-1.5 text-[13.5px] font-semibold text-ink-primary shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition active:bg-surface"
        >
          <span className="max-w-[140px] truncate">
            {isWelcome ? currentAgent.shortName : activeSession?.title}
          </span>
          {isWelcome && <ChevronDown className="h-3.5 w-3.5 text-ink-secondary" />}
          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10.5px] font-semibold text-brand">
            {engineMode === "agent" ? "Agent" : "极速"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => startNewSession()}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink-primary transition active:bg-surface"
          aria-label="新建对话"
        >
          <SquarePen className="h-[19px] w-[19px]" />
        </button>

        {/* 快速切换智能体浮层 */}
        {agentMenuOpen && (
          <div className="absolute left-1/2 top-[50px] z-30 w-[230px] -translate-x-1/2 rounded-2xl border border-borderSubtle bg-elevated p-1.5 shadow-xl">
            {agents.slice(0, 4).map((agent) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => {
                  setAgentMenuOpen(false);
                  startNewSession(agent.id);
                  showToast(`已切换为「${agent.name}」`);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition ${
                  agent.id === currentAgent.id
                    ? "bg-brand-soft font-semibold text-brand"
                    : "text-ink-primary hover:bg-surface"
                }`}
              >
                <span className="truncate">{agent.name}</span>
                {agent.id === currentAgent.id && (
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                )}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Scroll Area */}
      <div
        ref={scrollRef}
        className="no-scrollbar flex-1 overflow-y-auto px-4 pb-4 pt-4"
        onClick={() => agentMenuOpen && setAgentMenuOpen(false)}
      >
        {isWelcome ? (
          /* 01 Welcome Screen */
          <div className="flex min-h-full flex-col justify-center pb-4">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-sm">
                <Sparkles className="h-7 w-7" strokeWidth={2} />
              </div>
              <h1 className="text-[21px] font-bold tracking-tight text-ink-primary">
                下午好，今天想处理点什么？
              </h1>
              <p className="mt-1.5 text-[13px] text-ink-secondary">
                {currentAgent.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {quickPrompts.map((item) => {
                const Icon = PROMPT_ICONS[item.icon];
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => void handleSendPrompt(item.prompt)}
                    className="flex flex-col items-start rounded-2xl border border-borderSubtle bg-surface p-3.5 text-left transition active:scale-[0.98]"
                  >
                    <Icon className="mb-2.5 h-[18px] w-[18px] text-brand" />
                    <div className="text-[13.5px] font-semibold text-ink-primary">
                      {item.title}
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-ink-secondary">
                      {item.prompt}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* 02 Conversation Detail Stream */
          <div className="space-y-4 pb-2">
            {activeSession.messages.map((msg) =>
              msg.role === "user" ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-[18px] rounded-br-[4px] bg-brand px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white shadow-[0_2px_10px_rgba(37,99,235,0.18)]">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="space-y-2.5">
                  {msg.toolSteps && msg.toolSteps.length > 0 && (
                    <AgentToolCard
                      steps={msg.toolSteps}
                      durationSec={msg.thinkingDurationSec}
                      isStreaming={msg.isStreaming}
                    />
                  )}

                  {msg.content && (
                    <div className="px-0.5 text-[13.5px] leading-[1.68] text-ink-primary">
                      {renderFormattedText(
                        msg.content,
                        msg.citations,
                        (items) => openCitations(items)
                      )}
                      {msg.isStreaming && (
                        <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse rounded-sm bg-brand align-middle" />
                      )}
                    </div>
                  )}

                  {!msg.isStreaming && (
                    <div className="flex items-center justify-between px-0.5 pt-0.5">
                      {msg.citations && msg.citations.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => openCitations(msg.citations!)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[11.5px] font-medium text-brand transition active:opacity-80"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>参考来源：{msg.citations.length} 篇知识库文档 ›</span>
                        </button>
                      ) : (
                        <div />
                      )}

                      <div className="flex items-center gap-2.5 text-ink-muted">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(msg.content);
                            showToast("已复制到剪贴板");
                          }}
                          className="p-1 transition hover:text-ink-primary"
                          aria-label="复制回答"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMessageFeedback(activeSession.id, msg.id, "up")
                          }
                          className={`p-1 transition ${
                            msg.feedback === "up"
                              ? "text-brand"
                              : "hover:text-ink-primary"
                          }`}
                          aria-label="点赞"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setMessageFeedback(activeSession.id, msg.id, "down")
                          }
                          className={`p-1 transition ${
                            msg.feedback === "down"
                              ? "text-rose-500"
                              : "hover:text-ink-primary"
                          }`}
                          aria-label="点踩"
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {msg.confirmation && (
                    <ConfirmationCard
                      confirmation={msg.confirmation}
                      onConfirm={() =>
                        void handleConfirmDecision(
                          activeSession.id,
                          msg.id,
                          msg.confirmation?.messageId ?? msg.remoteId,
                          "confirmed"
                        )
                      }
                      onCancel={() =>
                        void handleConfirmDecision(
                          activeSession.id,
                          msg.id,
                          msg.confirmation?.messageId ?? msg.remoteId,
                          "cancelled"
                        )
                      }
                    />
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Floating Pill Input Bar */}
      <form
        onSubmit={onSubmit}
        className="shrink-0 bg-canvas px-4 pb-3 pt-1.5"
      >
        <div className="flex h-[46px] items-center gap-2 rounded-full border border-borderSubtle bg-surface pl-3 pr-1.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <button
            type="button"
            onClick={() => showToast("演示模式下暂支持文字与快捷指令")}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-secondary transition active:bg-elevated"
            aria-label="附件"
          >
            <Plus className="h-4 w-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isWelcome
                ? "问点什么，或让我帮你执行任务…"
                : "继续追问或补充说明…"
            }
            className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
          />

          <button
            type="button"
            onClick={() => setVoiceOpen(true)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-secondary transition hover:text-brand"
            aria-label="进入语音随行模式"
          >
            <Mic className="h-4 w-4" />
          </button>

          {sending ? (
            <button
              type="button"
              onClick={handleStopGeneration}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white transition active:scale-95"
              aria-label="停止生成"
            >
              <Square className="h-3 w-3 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-white transition disabled:opacity-40 active:scale-95"
              aria-label="发送"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
