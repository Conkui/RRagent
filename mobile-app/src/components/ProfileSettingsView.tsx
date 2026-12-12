import { useState } from "react";
import {
  Brain,
  ChevronRight,
  Info,
  List,
  LogOut,
  Moon,
  Server,
  Sparkles,
  Sun,
  Trash2,
  X,
  Zap
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { ThemeMode } from "@/types";

const THEME_LABELS: Record<ThemeMode, string> = {
  light: "浅色模式",
  dark: "深色模式",
  system: "跟随系统"
};

export function ProfileSettingsView() {
  const {
    dataMode,
    setDataMode,
    authUser,
    logoutAccount,
    engineMode,
    setEngineMode,
    themeMode,
    setThemeMode,
    longTermMemoryEnabled,
    toggleLongTermMemory,
    memories,
    removeMemory,
    showToast
  } = useAppStore();

  const [memoryModalOpen, setMemoryModalOpen] = useState(false);
  const [cacheSize, setCacheSize] = useState("24.6 MB");
  const displayName = authUser?.username ?? "林知夏";

  function cycleTheme() {
    const order: ThemeMode[] = ["light", "dark", "system"];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next);
    showToast(`外观已切换为「${THEME_LABELS[next]}」`);
  }

  return (
    <div className="relative flex-1 overflow-y-auto bg-surface px-4 pb-6 pt-4 no-scrollbar">
      <h1 className="mb-3.5 pl-0.5 text-[22px] font-bold tracking-tight text-ink-primary">
        我的
      </h1>

      {/* Profile Card */}
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-borderSubtle bg-elevated p-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-blue-200 text-[18px] font-bold text-blue-700 dark:from-blue-500/30 dark:to-indigo-500/30 dark:text-blue-300">
            {displayName.slice(0, 1)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold text-ink-primary">
                {displayName}
              </span>
              <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">
                {dataMode === "live" ? "真实后端" : "演示模式"}
              </span>
            </div>
            <div className="mt-0.5 text-[12px] text-ink-secondary">
              {dataMode === "live"
                ? `用户 ID: ${authUser?.userId ?? "-"}`
                : "linzhixia@ragent.ai"}
            </div>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-ink-muted" />
      </div>

      {/* Section 1: Dual Engine Preference */}
      <div className="mb-1.5 pl-1 text-[12px] font-semibold text-ink-secondary">
        智能引擎偏好
      </div>
      <div className="mb-4 rounded-2xl border border-borderSubtle bg-elevated p-3.5">
        <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl bg-surface p-1">
          <button
            type="button"
            onClick={() => setEngineMode("agent")}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] transition ${
              engineMode === "agent"
                ? "bg-elevated font-semibold text-brand shadow-sm"
                : "font-medium text-ink-secondary"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>智能体 (Agent)</span>
          </button>
          <button
            type="button"
            onClick={() => setEngineMode("workflow")}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-lg text-[12.5px] transition ${
              engineMode === "workflow"
                ? "bg-elevated font-semibold text-brand shadow-sm"
                : "font-medium text-ink-secondary"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span>极速问答 (Workflow)</span>
          </button>
        </div>
        <p className="text-[11.5px] leading-relaxed text-ink-secondary">
          智能体模式支持自主规划、多步检索与 MCP 工具调用；极速模式适合日常知识库快速问答。
        </p>
      </div>

      {/* Section 2: Personalization & Long-Term Memory */}
      <div className="mb-1.5 pl-1 text-[12px] font-semibold text-ink-secondary">
        个性与记忆
      </div>
      <div className="mb-4 divide-y divide-borderSubtle rounded-2xl border border-borderSubtle bg-elevated px-3.5">
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Brain className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[13.5px] font-medium text-ink-primary">
                跨会话长期记忆
              </div>
              <div className="text-[11px] text-ink-muted">
                自动记住您的偏好与常用背景
              </div>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={longTermMemoryEnabled}
            onClick={() => {
              toggleLongTermMemory();
              showToast(
                longTermMemoryEnabled ? "已暂停跨会话长期记忆" : "已开启跨会话长期记忆"
              );
            }}
            className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
              longTermMemoryEnabled ? "bg-brand justify-end" : "bg-borderSubtle justify-start"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMemoryModalOpen(true)}
          className="flex w-full items-center justify-between py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-ink-secondary">
              <List className="h-4 w-4" />
            </div>
            <span className="text-[13.5px] font-medium text-ink-primary">
              管理已记住的偏好
            </span>
          </div>
          <div className="flex items-center gap-1 text-[12px] text-ink-secondary">
            <span>{memories.length} 条</span>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          </div>
        </button>
      </div>

      {/* Section 3: Appearance & General */}
      <div className="mb-1.5 pl-1 text-[12px] font-semibold text-ink-secondary">
        外观与通用
      </div>
      <div className="divide-y divide-borderSubtle rounded-2xl border border-borderSubtle bg-elevated px-3.5">
        <button
          type="button"
          onClick={cycleTheme}
          className="flex w-full items-center justify-between py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-ink-secondary">
              {themeMode === "dark" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </div>
            <span className="text-[13.5px] font-medium text-ink-primary">
              外观主题
            </span>
          </div>
          <div className="flex items-center gap-1 text-[12px] text-ink-secondary">
            <span>{THEME_LABELS[themeMode]}</span>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setCacheSize("0 MB");
            showToast("本地缓存已清空");
          }}
          className="flex w-full items-center justify-between py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-ink-secondary">
              <Trash2 className="h-4 w-4" />
            </div>
            <span className="text-[13.5px] font-medium text-ink-primary">
              清除本地缓存
            </span>
          </div>
          <div className="flex items-center gap-1 text-[12px] text-ink-secondary">
            <span>{cacheSize}</span>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setDataMode(dataMode === "demo" ? "live" : "demo")}
          className="flex w-full items-center justify-between py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[13.5px] font-medium text-ink-primary">
                接口数据源模式
              </div>
              <div className="text-[11px] text-ink-muted">
                {dataMode === "live"
                  ? "已连接 /api/ragent 真实后端"
                  : "本地交互演示，点击切换真实后端"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[12px] font-medium text-brand">
            <span>{dataMode === "live" ? "真实后端" : "演示模式"}</span>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => showToast("Ragent C 端移动应用 v2.0")}
          className="flex w-full items-center justify-between py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface text-ink-secondary">
              <Info className="h-4 w-4" />
            </div>
            <span className="text-[13.5px] font-medium text-ink-primary">
              关于 Ragent
            </span>
          </div>
          <div className="flex items-center gap-1 text-[12px] text-ink-secondary">
            <span>v2.0</span>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          </div>
        </button>

        {dataMode === "live" && (
          <button
            type="button"
            onClick={() => void logoutAccount()}
            className="flex w-full items-center justify-between py-3 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500 dark:bg-rose-500/15">
                <LogOut className="h-4 w-4" />
              </div>
              <span className="text-[13.5px] font-medium text-rose-600 dark:text-rose-400">
                退出当前账号
              </span>
            </div>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
          </button>
        )}
      </div>

      {/* Long-Term Memory Management Sheet */}
      {memoryModalOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/30 backdrop-blur-[1px] md:absolute">
          <div className="w-full max-w-[430px] rounded-t-[24px] border-t border-borderSubtle bg-canvas px-4 pb-6 pt-3 shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-borderSubtle" />
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-ink-primary">
                已记住的偏好（{memories.length}）
              </h3>
              <button
                type="button"
                onClick={() => setMemoryModalOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-ink-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="no-scrollbar max-h-[300px] space-y-2 overflow-y-auto">
              {memories.length === 0 ? (
                <div className="py-8 text-center text-[12.5px] text-ink-muted">
                  暂无长期记忆条目
                </div>
              ) : (
                memories.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start justify-between gap-2 rounded-2xl border border-borderSubtle bg-surface p-3"
                  >
                    <div>
                      <span className="inline-block rounded-md bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-brand">
                        {m.category}
                      </span>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-primary">
                        {m.content}
                      </p>
                      <span className="mt-1 block text-[10.5px] text-ink-muted">
                        记录于 {m.createdAt}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeMemory(m.id);
                        showToast("已删除该条记忆");
                      }}
                      className="p-1 text-ink-muted hover:text-rose-500"
                      aria-label="删除记忆"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
