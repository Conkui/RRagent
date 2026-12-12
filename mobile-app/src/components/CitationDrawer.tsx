import { BookOpen, X } from "lucide-react";
import { CitationItem } from "@/types";
import { useAppStore } from "@/stores/useAppStore";

interface CitationDrawerProps {
  items: CitationItem[] | null;
  onClose: () => void;
}

export function CitationDrawer({ items, onClose }: CitationDrawerProps) {
  const openEvidenceFromCitation = useAppStore(
    (s) => s.openEvidenceFromCitation
  );
  if (!items) return null;

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/30 backdrop-blur-[1px]">
      <div className="flex-1" onClick={onClose} />
      <div className="max-h-[72%] rounded-t-[24px] border-t border-borderSubtle bg-canvas px-4 pb-6 pt-3 shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-borderSubtle" />
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-brand" />
            <h3 className="text-[15px] font-bold text-ink-primary">
              知识库参考来源（{items.length}）
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-ink-secondary"
            aria-label="关闭溯源抽屉"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="no-scrollbar max-h-[380px] space-y-2.5 overflow-y-auto pb-2">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openEvidenceFromCitation(item)}
              className="block w-full rounded-2xl border border-borderSubtle bg-surface p-3 text-left transition active:scale-[0.99]"
            >
              <div className="mb-1 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-soft text-[11px] font-bold text-brand">
                    {item.id}
                  </span>
                  <span className="text-[13px] font-semibold text-ink-primary">
                    {item.title}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-elevated px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                  匹配 {Math.round(item.score * 100)}%
                </span>
              </div>
              <p className="mb-1.5 pl-7 text-[11px] text-ink-muted">
                {item.docName} · 点击精读原文 ›
              </p>
              <p className="rounded-xl bg-elevated p-2.5 text-[12px] leading-relaxed text-ink-secondary">
                “{item.snippet}”
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
