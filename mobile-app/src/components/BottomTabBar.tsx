import {
  BookOpen,
  CheckSquare,
  Compass,
  MessageCircle,
  User
} from "lucide-react";
import { TabKey } from "@/types";
import { useAppStore } from "@/stores/useAppStore";

interface BottomTabBarProps {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}

const TABS: { key: TabKey; label: string; icon: typeof MessageCircle }[] = [
  { key: "chat", label: "对话", icon: MessageCircle },
  { key: "discover", label: "发现", icon: Compass },
  { key: "knowledge", label: "知识", icon: BookOpen },
  { key: "tasks", label: "任务", icon: CheckSquare },
  { key: "profile", label: "我的", icon: User }
];

export function BottomTabBar({ activeTab, onChange }: BottomTabBarProps) {
  const pendingTasks = useAppStore(
    (s) => s.taskApprovals.filter((t) => t.status === "pending").length
  );

  return (
    <nav className="grid h-[58px] shrink-0 grid-cols-5 items-center border-t border-borderSubtle bg-canvas px-1 pb-[env(safe-area-inset-bottom)]">
      {TABS.map(({ key, label, icon: Icon }) => {
        const active = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
              active ? "text-brand" : "text-ink-secondary"
            }`}
          >
            <div className="relative">
              <Icon
                className="h-[20px] w-[20px]"
                strokeWidth={active ? 2.2 : 1.8}
                fill={active && key === "chat" ? "currentColor" : "none"}
              />
              {key === "tasks" && pendingTasks > 0 && (
                <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                  {pendingTasks}
                </span>
              )}
            </div>
            <span
              className={`text-[10px] ${active ? "font-semibold" : "font-medium"}`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
