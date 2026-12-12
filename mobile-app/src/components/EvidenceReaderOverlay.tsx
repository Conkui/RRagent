import { ChevronLeft, Copy, Sparkles } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

export function EvidenceReaderOverlay() {
  const {
    activeEvidence,
    openEvidence,
    triggerFollowUpInChat,
    showToast
  } = useAppStore();

  if (!activeEvidence) return null;

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-canvas">
      {/* Top Doc Bar */}
      <header className="flex h-[52px] shrink-0 items-center justify-between border-b border-borderSubtle px-3.5">
        <button
          type="button"
          onClick={() => openEvidence(null)}
          className="flex min-w-0 items-center gap-1.5 text-ink-primary"
        >
          <ChevronLeft className="h-5 w-5 shrink-0" />
          <span className="truncate text-[13.5px] font-bold">
            {activeEvidence.docName}
          </span>
        </button>
        <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-secondary">
          {activeEvidence.pageLabel}
        </span>
      </header>

      {/* Evidence Match Banner */}
      <div className="mx-4 mt-3 flex items-center justify-between rounded-2xl border border-blue-200 bg-brand-soft px-3 py-2 dark:border-blue-500/30">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-brand">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-brand text-[11px] font-bold text-white">
            {activeEvidence.citationIndex}
          </span>
          <span>RAG 混合检索命中片段</span>
        </div>
        <span className="rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
          匹配度 {Math.round(activeEvidence.score * 100)}%
        </span>
      </div>

      {/* Document Reader */}
      <div className="no-scrollbar flex-1 space-y-3.5 overflow-y-auto px-4 pb-6 pt-3.5">
        <h2 className="text-[15.5px] font-bold text-ink-primary">
          {activeEvidence.chapterTitle}
        </h2>

        <p className="text-[12.5px] leading-[1.75] text-ink-muted">
          {activeEvidence.prevParagraph}
        </p>

        <div className="rounded-2xl border border-amber-200 border-l-4 border-l-brand bg-amber-50/80 p-3.5 shadow-[0_4px_14px_rgba(37,99,235,0.06)] dark:border-amber-500/30 dark:border-l-brand dark:bg-amber-500/10">
          <div className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-blue-200 bg-elevated px-2.5 py-0.5 text-[10.5px] font-semibold text-brand dark:border-blue-500/30">
            <span>✨ 本次回答引用原文 · {activeEvidence.chunkId}</span>
          </div>
          <p className="text-[13px] leading-[1.78] text-ink-primary">
            {activeEvidence.highlightChunk}
          </p>
        </div>

        <p className="text-[12.5px] leading-[1.75] text-ink-muted">
          {activeEvidence.nextParagraph}
        </p>

        <div className="flex items-center justify-between pt-1 text-[11px] text-ink-muted">
          <span>来源空间：{activeEvidence.spaceName}</span>
          <span>{activeEvidence.recallChannel}</span>
        </div>
      </div>

      {/* Bottom Floating Follow-up Dock */}
      <div className="mx-4 mb-4 flex items-center justify-between gap-2 rounded-full border border-borderSubtle bg-elevated py-1.5 pl-4 pr-1.5 shadow-[0_10px_28px_rgba(15,23,42,0.09)]">
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(activeEvidence.highlightChunk);
            showToast("已复制引用原文");
          }}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-secondary"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>复制原文</span>
        </button>

        <button
          type="button"
          onClick={() =>
            triggerFollowUpInChat(
              `针对《${activeEvidence.docName}》中的这段条款“${activeEvidence.highlightChunk.slice(0, 32)}…”，请详细解释适用条件和例外情况。`
            )
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-[12.5px] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.25)] transition active:scale-95"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>针对这段继续追问</span>
        </button>
      </div>
    </div>
  );
}
