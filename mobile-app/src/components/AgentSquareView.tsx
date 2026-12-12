import { useMemo, useState } from "react";
import {
  BookOpen,
  Calendar,
  Globe,
  Lightbulb,
  Search,
  ShoppingBag,
  Sparkles
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { AgentProfile } from "@/types";

const CATEGORIES = ["全部", "效率办公", "购物生活", "知识研究", "个人成长"] as const;

const ICON_MAP = {
  sparkles: Sparkles,
  shopping: ShoppingBag,
  book: BookOpen,
  globe: Globe,
  calendar: Calendar,
  lightbulb: Lightbulb
};

const ICON_BG_MAP: Record<AgentProfile["colorTheme"], string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
};

export function AgentSquareView() {
  const { agents, activateAgent, showToast } = useAppStore();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState<(typeof CATEGORIES)[number]>("全部");

  const featured = agents.find((a) => a.featured);

  const filteredAgents = useMemo(() => {
    return agents.filter((agent) => {
      if (agent.id === "ragent-all") return false;
      const matchCat =
        activeCategory === "全部" || agent.category === activeCategory;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        agent.name.toLowerCase().includes(q) ||
        agent.description.toLowerCase().includes(q) ||
        agent.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [agents, activeCategory, query]);

  function launchAgent(agent: AgentProfile) {
    void activateAgent(agent.id)
      .then(() => showToast(`已进入「${agent.name}」`))
      .catch((err) =>
        showToast(err instanceof Error ? err.message : "切换智能体失败")
      );
  }

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto bg-canvas px-4 pb-6 pt-4">
      <h1 className="mb-3 text-[22px] font-bold tracking-tight text-ink-primary">
        发现智能体
      </h1>

      {/* Search Box */}
      <div className="mb-3 flex h-10 items-center gap-2 rounded-full border border-borderSubtle bg-surface px-3.5">
        <Search className="h-4 w-4 shrink-0 text-ink-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索智能体或场景技能…"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
        />
      </div>

      {/* Category Filter Pills */}
      <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-0.5">
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] transition ${
                active
                  ? "bg-ink-primary font-semibold text-canvas"
                  : "bg-surface font-medium text-ink-secondary"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Featured Banner */}
      {featured && activeCategory === "全部" && !query.trim() && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-[20px] border border-blue-100 bg-gradient-to-br from-blue-50 via-indigo-50/70 to-violet-50/70 p-4 dark:border-blue-500/20 dark:from-blue-500/15 dark:via-indigo-500/10 dark:to-violet-500/10">
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-elevated px-2.5 py-0.5 text-[10px] font-semibold text-brand shadow-sm">
              官方精选
            </span>
            <h2 className="mt-1.5 text-[16px] font-bold text-ink-primary">
              {featured.name}
            </h2>
            <p className="mt-0.5 text-[12px] text-ink-secondary">
              {featured.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => launchAgent(featured)}
            className="shrink-0 rounded-full bg-brand px-4 py-2 text-[12px] font-semibold text-white shadow-[0_4px_12px_rgba(37,99,235,0.24)] transition active:scale-95"
          >
            立即体验
          </button>
        </div>
      )}

      {/* Agent List */}
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[14px] font-bold text-ink-primary">热门智能体</span>
        <span className="text-[11.5px] text-ink-muted">
          共 {filteredAgents.length} 个
        </span>
      </div>

      {filteredAgents.length === 0 ? (
        <div className="rounded-2xl border border-borderSubtle bg-surface py-10 text-center text-[13px] text-ink-muted">
          未找到匹配的智能体，换个关键词试试
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredAgents.map((agent) => {
            const Icon = ICON_MAP[agent.icon];
            return (
              <div
                key={agent.id}
                onClick={() => launchAgent(agent)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && launchAgent(agent)}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-borderSubtle bg-elevated p-3 transition active:scale-[0.99]"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${
                    ICON_BG_MAP[agent.colorTheme]
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-ink-primary">
                    {agent.name}
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] text-ink-secondary">
                    {agent.description}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {agent.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-surface px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-brand-soft px-3 py-1.5 text-[11.5px] font-semibold text-brand">
                  对话
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
