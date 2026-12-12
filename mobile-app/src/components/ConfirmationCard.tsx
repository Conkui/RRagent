import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { ConfirmationAction } from "@/types";

interface ConfirmationCardProps {
  confirmation: ConfirmationAction;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationCard({
  confirmation,
  onConfirm,
  onCancel
}: ConfirmationCardProps) {
  const isPending = confirmation.status === "pending";
  const isConfirmed = confirmation.status === "confirmed";

  return (
    <div className="rounded-[20px] border border-borderSubtle bg-elevated p-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.06)]">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-amber-600 dark:text-amber-400">
          {isPending ? (
            <ShieldAlert className="h-4 w-4" />
          ) : isConfirmed ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : (
            <XCircle className="h-4 w-4 text-ink-muted" />
          )}
          <span
            className={
              isPending
                ? "text-amber-700 dark:text-amber-400"
                : isConfirmed
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-ink-secondary"
            }
          >
            {isPending
              ? "需要您的人工确认"
              : isConfirmed
                ? "已确认并执行完成"
                : "已取消本次操作"}
          </span>
        </div>
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
          {confirmation.actionTypeLabel}
        </span>
      </div>

      <h4 className="mb-2.5 text-[14.5px] font-bold text-ink-primary">
        {confirmation.actionTitle}
      </h4>

      <div className="mb-3 space-y-1.5 rounded-xl border border-borderSubtle bg-surface px-3 py-2.5">
        {confirmation.fields.map((field) => (
          <div
            key={field.label}
            className="flex items-center justify-between text-[12px]"
          >
            <span className="text-ink-secondary">{field.label}</span>
            <span className="font-medium text-ink-primary">{field.value}</span>
          </div>
        ))}
      </div>

      {isPending ? (
        <div className="grid grid-cols-[1fr_1.35fr] gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-9 rounded-full bg-surface text-[13px] font-semibold text-ink-secondary transition active:scale-[0.98]"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-9 rounded-full bg-brand text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.25)] transition active:scale-[0.98]"
          >
            确认提交
          </button>
        </div>
      ) : (
        confirmation.resultNote && (
          <p className="rounded-xl bg-surface px-3 py-2 text-[12px] leading-relaxed text-ink-secondary">
            {confirmation.resultNote}
          </p>
        )
      )}
    </div>
  );
}
