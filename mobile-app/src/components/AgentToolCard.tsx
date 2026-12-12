import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Loader2, Sparkles } from "lucide-react";
import { ToolCallStep } from "@/types";

interface AgentToolCardProps {
  steps: ToolCallStep[];
  durationSec?: number;
  isStreaming?: boolean;
}

export function AgentToolCard({
  steps,
  durationSec,
  isStreaming
}: AgentToolCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [showDetailId, setShowDetailId] = useState<string | null>(null);
  const allDone = steps.every((s) => s.status === "done") && !isStreaming;

  return (
    <div className="rounded-2xl border border-borderSubtle bg-surface p-3 transition-colors">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-primary">
          <Sparkles className="h-3.5 w-3.5 text-brand" />
          <span>{allDone ? "已完成思考与工具调用" : "正在思考并调用工具…"}</span>
          {durationSec ? (
            <span className="font-medium text-ink-muted">· {durationSec}s</span>
          ) : null}
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-ink-muted" />
        ) : (
          <ChevronDown className="h-4 w-4 text-ink-muted" />
        )}
      </button>

      {expanded && (
        <div className="mt-2.5 space-y-1.5">
          {steps.map((step) => {
            const isDetailOpen = showDetailId === step.id;
            return (
              <div
                key={step.id}
                className="rounded-xl border border-borderSubtle bg-elevated px-2.5 py-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    setShowDetailId(isDetailOpen ? null : step.id)
                  }
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    {step.status === "done" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand" />
                    )}
                    <span className="truncate text-[12px] font-medium text-ink-primary">
                      {step.name}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                    {step.sourceLabel}
                  </span>
                </button>
                {isDetailOpen && (
                  <p className="mt-1.5 border-t border-borderSubtle pt-1.5 text-[11px] leading-relaxed text-ink-secondary">
                    {step.detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
