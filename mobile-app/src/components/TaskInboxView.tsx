import { useState } from "react";
import { Calendar, CheckCircle2, Clock, ShoppingBag, Sun, XCircle } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

type TaskFilter = "pending" | "running" | "done";

export function TaskInboxView() {
  const { taskApprovals, automations, decideTaskApproval, toggleAutomationRule } =
    useAppStore();
  const [filter, setFilter] = useState<TaskFilter>("pending");

  const pendingCount = taskApprovals.filter((t) => t.status === "pending").length;
  const runningCount = taskApprovals.filter((t) => t.status === "running").length;

  const visibleTasks = taskApprovals.filter((t) => {
    if (filter === "done") return t.status === "done" || t.status === "rejected";
    return t.status === filter;
  });

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-surface px-4 pb-6 pt-4">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-[22px] font-bold tracking-tight text-ink-primary">
          任务中心
        </h1>
        {pendingCount > 0 && (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
            {pendingCount} 项写操作待确认
          </span>
        )}
      </div>

      {/* 3-Segment Filter */}
      <div className="mb-3.5 grid grid-cols-3 gap-1 rounded-xl bg-borderSubtle/70 p-1">
        {(
          [
            { key: "pending", label: "待我确认", badge: pendingCount },
            { key: "running", label: `执行中${runningCount ? ` · ${runningCount}` : ""}` },
            { key: "done", label: "已完成" }
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`flex h-8 items-center justify-center gap-1 rounded-lg text-[12px] transition ${
                active
                  ? "bg-elevated font-semibold text-ink-primary shadow-sm"
                  : "font-medium text-ink-secondary"
              }`}
            >
              <span>{tab.label}</span>
              {"badge" in tab && tab.badge > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[9.5px] font-bold text-white">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Task Approval Cards */}
      <div className="mb-4 space-y-2.5">
        {visibleTasks.length === 0 ? (
          <div className="rounded-2xl border border-borderSubtle bg-elevated py-8 text-center text-[12.5px] text-ink-muted">
            当前分类下暂无任务
          </div>
        ) : (
          visibleTasks.map((task) => (
            <div
              key={task.id}
              className="rounded-2xl border border-borderSubtle bg-elevated p-3.5 shadow-[0_4px_14px_rgba(15,23,42,0.03)]"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-brand">
                  {task.agentName.includes("购物") ? (
                    <ShoppingBag className="h-3.5 w-3.5" />
                  ) : (
                    <Calendar className="h-3.5 w-3.5" />
                  )}
                  <span>{task.agentName}</span>
                </div>
                <span className="text-[11px] text-ink-muted">
                  {task.createdAtLabel}
                </span>
              </div>

              <div className="mb-2 text-[14px] font-bold text-ink-primary">
                {task.actionTitle}
              </div>

              <div className="mb-2.5 rounded-xl border border-borderSubtle bg-surface px-3 py-2 text-[11.5px] leading-relaxed text-ink-secondary">
                <div className="font-medium text-ink-primary">{task.summary}</div>
                <div>{task.detailLine}</div>
              </div>

              {task.status === "pending" ? (
                <div className="grid grid-cols-[1fr_1.4fr] gap-2">
                  <button
                    type="button"
                    onClick={() => void decideTaskApproval(task.id, "rejected")}
                    className="h-8 rounded-full bg-surface text-[12px] font-semibold text-ink-secondary transition active:scale-[0.98]"
                  >
                    驳回
                  </button>
                  <button
                    type="button"
                    onClick={() => void decideTaskApproval(task.id, "done")}
                    className="h-8 rounded-full bg-brand text-[12px] font-semibold text-white shadow-[0_3px_10px_rgba(37,99,235,0.22)] transition active:scale-[0.98]"
                  >
                    批准执行
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                  {task.status === "done" ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">
                        已批准并执行完成
                      </span>
                    </>
                  ) : task.status === "rejected" ? (
                    <>
                      <XCircle className="h-4 w-4 text-ink-muted" />
                      <span className="text-ink-muted">已驳回</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 text-brand" />
                      <span className="text-brand">Agent 后台执行中…</span>
                    </>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Scheduled Automations */}
      <div className="mb-1.5 pl-1 text-[12px] font-bold text-ink-secondary">
        定时自动化小管家
      </div>
      <div className="divide-y divide-borderSubtle rounded-2xl border border-borderSubtle bg-elevated px-3.5">
        {automations.map((rule) => (
          <div
            key={rule.id}
            className="flex items-center justify-between gap-2 py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  rule.color === "emerald"
                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "bg-brand-soft text-brand"
                }`}
              >
                {rule.color === "emerald" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-ink-primary">
                  {rule.title}
                </div>
                <div className="truncate text-[10.5px] text-ink-muted">
                  {rule.subtitle}
                </div>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={rule.enabled}
              onClick={() => void toggleAutomationRule(rule.id)}
              className={`flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                rule.enabled
                  ? "justify-end bg-brand"
                  : "justify-start bg-borderSubtle"
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
