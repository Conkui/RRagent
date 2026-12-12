import { useMemo, useState } from "react";
import {
  Pin,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { ChatSession } from "@/types";

export function SessionDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    dataMode,
    authUser,
    isLoadingSessions,
    sessions,
    activeSessionId,
    selectSession,
    startNewSession,
    togglePinSession,
    deleteSession,
    syncSessionsFromBackend,
    setActiveTab,
    showToast
  } = useAppStore();

  const [search, setSearch] = useState("");
  const [actionSessionId, setActionSessionId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, search]);

  const pinnedList = filtered.filter((s) => s.pinned);
  const todayList = filtered.filter((s) => !s.pinned && s.group === "today");
  const weekList = filtered.filter((s) => !s.pinned && s.group !== "today");

  if (!drawerOpen) return null;

  function renderSessionRow(session: ChatSession) {
    const isActive = session.id === activeSessionId;
    const isActionOpen = actionSessionId === session.id;

    return (
      <div
        key={session.id}
        className={`group relative rounded-xl transition ${
          isActive ? "bg-brand-soft" : "hover:bg-surface"
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <button
            type="button"
            onClick={() => selectSession(session.id)}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex items-center gap-1.5">
              {session.pinned && (
                <Pin className="h-3.5 w-3.5 shrink-0 fill-brand text-brand" />
              )}
              <span
                className={`truncate text-[13.5px] ${
                  isActive
                    ? "font-semibold text-ink-primary"
                    : "font-medium text-ink-primary"
                }`}
              >
                {session.title}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  session.badgeLabel === "Agent"
                    ? "bg-brand-soft text-brand"
                    : "bg-surface text-ink-secondary"
                }`}
              >
                {session.badgeLabel}
              </span>
              <span className="text-[11px] text-ink-muted">
                {session.updatedAtLabel}
              </span>
            </div>
          </button>

          <div className="flex shrink-0 items-center gap-1">
            {isActionOpen ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    togglePinSession(session.id);
                    setActionSessionId(null);
                    showToast(session.pinned ? "已取消置顶" : "已置顶会话");
                  }}
                  className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                >
                  {session.pinned ? "取消置顶" : "置顶"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void deleteSession(session.id)
                      .then(() => {
                        setActionSessionId(null);
                        showToast("已删除会话");
                      })
                      .catch((err) => {
                        showToast(err instanceof Error ? err.message : "删除失败");
                      });
                  }}
                  className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:bg-rose-500/20 dark:text-rose-300"
                >
                  删除
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setActionSessionId(isActionOpen ? null : session.id)
                }
                className="flex h-7 w-7 items-center justify-center rounded-full text-ink-muted hover:bg-elevated hover:text-ink-primary"
                aria-label="管理会话"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-30 flex">
      {/* Left 82% Drawer */}
      <aside className="flex h-full w-[82%] max-w-[330px] flex-col bg-canvas shadow-2xl">
        {/* Brand Header */}
        <div className="flex items-center gap-2 px-4 pb-3 pt-5">
          <span className="text-[19px] font-bold tracking-tight text-brand">
            智能体工作台
          </span>
          <span className="inline-flex items-center gap-0.5 rounded-md border border-blue-200 bg-brand-soft px-1.5 py-0.5 text-[10px] font-bold text-brand dark:border-blue-500/30">
            <Sparkles className="h-2.5 w-2.5" />
            AI
          </span>
        </div>

        {/* New Chat Button */}
        <div className="px-4 pb-3">
          <button
            type="button"
            onClick={() => startNewSession()}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand text-[13.5px] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.24)] transition active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            <span>新建对话</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="px-4 pb-3">
          <div className="flex h-9 items-center gap-2 rounded-xl bg-surface px-3">
            <Search className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索历史对话…"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
            />
          </div>
        </div>

        {/* Grouped Sessions */}
        <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-3 pb-4">
          {isLoadingSessions ? (
            <div className="py-10 text-center text-[12.5px] text-ink-muted">
              正在同步历史会话…
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-ink-muted">
              {dataMode === "live" ? (
                <button
                  type="button"
                  onClick={() => void syncSessionsFromBackend().catch(() => {})}
                  className="text-brand hover:underline"
                >
                  暂无历史会话，点击刷新
                </button>
              ) : (
                "暂无匹配的历史对话"
              )}
            </div>
          ) : (
            <>
              {pinnedList.length > 0 && (
                <div>
                  <div className="mb-1.5 px-2 text-[11px] font-semibold text-ink-muted">
                    置顶
                  </div>
                  <div className="space-y-1">
                    {pinnedList.map(renderSessionRow)}
                  </div>
                </div>
              )}

              {todayList.length > 0 && (
                <div>
                  <div className="mb-1.5 px-2 text-[11px] font-semibold text-ink-muted">
                    今天
                  </div>
                  <div className="space-y-1">
                    {todayList.map(renderSessionRow)}
                  </div>
                </div>
              )}

              {weekList.length > 0 && (
                <div>
                  <div className="mb-1.5 px-2 text-[11px] font-semibold text-ink-muted">
                    近 7 天
                  </div>
                  <div className="space-y-1">
                    {weekList.map(renderSessionRow)}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom User Footer */}
        <div className="flex items-center justify-between border-t border-borderSubtle px-4 py-3">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setActiveTab("profile");
            }}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand">
              {(authUser?.username ?? "林知夏").slice(0, 1)}
            </div>
            <span className="text-[13.5px] font-semibold text-ink-primary">
              {authUser?.username ?? "林知夏"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              setActiveTab("profile");
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary hover:bg-surface"
            aria-label="前往个人设置"
          >
            <Settings className="h-[18px] w-[18px]" />
          </button>
        </div>
      </aside>

      {/* Right Translucent Backdrop */}
      <div
        className="flex-1 bg-black/25 backdrop-blur-[1px]"
        onClick={() => setDrawerOpen(false)}
      />
    </div>
  );
}
