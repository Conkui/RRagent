import { FormEvent, useState } from "react";
import {
  BookOpen,
  Camera,
  FileText,
  Link2,
  Plus,
  Share2,
  ShoppingBag,
  X
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { KnowledgeSpace } from "@/types";

const SPACE_ICON_BG: Record<KnowledgeSpace["color"], string> = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
  indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
};

export function KnowledgeVaultView() {
  const { knowledgeSpaces, quickImportDoc, triggerFollowUpInChat, showToast } =
    useAppStore();
  const [importModalType, setImportModalType] = useState<
    "camera" | "file" | "url" | null
  >(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [selectedKbId, setSelectedKbId] = useState(
    knowledgeSpaces[0]?.id ?? "kb-work"
  );

  const totalDocs = knowledgeSpaces.reduce((acc, s) => acc + s.docCount, 0);

  async function handleImportSubmit(e: FormEvent) {
    e.preventDefault();
    if (!importModalType || !title.trim()) return;
    try {
      await quickImportDoc(
        selectedKbId,
        importModalType,
        title.trim(),
        url.trim() || undefined
      );
      setTitle("");
      setUrl("");
      setImportModalType(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "导入失败");
    }
  }

  return (
    <div className="no-scrollbar relative flex-1 overflow-y-auto bg-canvas px-4 pb-6 pt-4">
      <div className="mb-3.5 flex items-center justify-between">
        <h1 className="text-[22px] font-bold tracking-tight text-ink-primary">
          知识胶囊
        </h1>
        <button
          type="button"
          onClick={() => setImportModalType("file")}
          className="inline-flex items-center gap-1 rounded-full bg-brand px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-[0_4px_10px_rgba(37,99,235,0.22)] transition active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>导入</span>
        </button>
      </div>

      {/* Quick Import 3-col */}
      <div className="mb-3.5 grid grid-cols-3 gap-2.5">
        {[
          { key: "camera" as const, label: "拍文档", icon: Camera },
          { key: "file" as const, label: "传本地文档", icon: FileText },
          { key: "url" as const, label: "存网页链接", icon: Link2 }
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setImportModalType(key)}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-borderSubtle bg-surface py-3 transition active:scale-[0.98]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-elevated text-brand shadow-sm">
              <Icon className="h-4 w-4" />
            </div>
            <span className="text-[11.5px] font-semibold text-ink-primary">
              {label}
            </span>
          </button>
        ))}
      </div>

      {/* Knowledge Graph Preview Card */}
      <div className="mb-4 rounded-[20px] border border-blue-100 bg-gradient-to-br from-blue-50/90 via-indigo-50/60 to-slate-50/70 p-3.5 dark:border-blue-500/20 dark:from-blue-500/15 dark:via-indigo-500/10 dark:to-slate-900/40">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[13.5px] font-bold text-ink-primary">
            <Share2 className="h-4 w-4 text-brand" />
            <span>我的知识脉络图谱</span>
          </div>
          <button
            type="button"
            onClick={() =>
              triggerFollowUpInChat("结合我的知识图谱，梳理差旅制度与售后规则的关联要点")
            }
            className="text-[11.5px] font-semibold text-brand"
          >
            图谱问答 ›
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-blue-100/80 bg-elevated/80 dark:border-blue-500/20">
          <svg className="h-[112px] w-full" viewBox="0 0 278 112" fill="none">
            <line x1="136" y1="54" x2="54" y2="30" stroke="#93C5FD" strokeWidth="1.5" />
            <line x1="136" y1="54" x2="222" y2="28" stroke="#A5B4FC" strokeWidth="1.5" />
            <line x1="136" y1="54" x2="62" y2="86" stroke="#6EE7B7" strokeWidth="1.5" />
            <line x1="136" y1="54" x2="220" y2="86" stroke="#93C5FD" strokeWidth="1.5" />
            <circle cx="136" cy="54" r="19" fill="#2563EB" fillOpacity="0.14" />
            <circle cx="136" cy="54" r="13" fill="#2563EB" />
            <text x="136" y="57.5" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="700">
              大脑
            </text>
            <rect x="16" y="18" width="76" height="22" rx="11" fill="#FFFFFF" stroke="#BFDBFE" />
            <circle cx="27" cy="29" r="3.5" fill="#2563EB" />
            <text x="35" y="32.5" fill="#1F2937" fontSize="9.5" fontWeight="600">
              差旅制度
            </text>
            <rect x="182" y="16" width="82" height="22" rx="11" fill="#FFFFFF" stroke="#C7D2FE" />
            <circle cx="193" cy="27" r="3.5" fill="#4F46E5" />
            <text x="201" y="30.5" fill="#1F2937" fontSize="9.5" fontWeight="600">
              Spring Boot
            </text>
            <rect x="20" y="74" width="84" height="22" rx="11" fill="#FFFFFF" stroke="#A7F3D0" />
            <circle cx="31" cy="85" r="3.5" fill="#10B981" />
            <text x="39" y="88.5" fill="#1F2937" fontSize="9.5" fontWeight="600">
              比特严选售后
            </text>
            <rect x="180" y="74" width="78" height="22" rx="11" fill="#FFFFFF" stroke="#BFDBFE" />
            <circle cx="191" cy="85" r="3.5" fill="#3B82F6" />
            <text x="199" y="88.5" fill="#1F2937" fontSize="9.5" fontWeight="600">
              会议纪要
            </text>
          </svg>
        </div>

        <div className="mt-2 flex items-center justify-between text-[11px] text-ink-secondary">
          <span>已关联 {totalDocs} 篇文档 · 184 个知识实体</span>
          <span>混合检索就绪</span>
        </div>
      </div>

      {/* Knowledge Spaces */}
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[14px] font-bold text-ink-primary">知识空间</span>
        <span className="text-[11.5px] text-ink-muted">
          共 {knowledgeSpaces.length} 个空间
        </span>
      </div>

      <div className="space-y-2.5">
        {knowledgeSpaces.map((sp) => (
          <div
            key={sp.id}
            className="flex items-center gap-3 rounded-2xl border border-borderSubtle bg-elevated p-3"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                SPACE_ICON_BG[sp.color]
              }`}
            >
              {sp.color === "emerald" ? (
                <ShoppingBag className="h-5 w-5" />
              ) : (
                <BookOpen className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13.5px] font-semibold text-ink-primary">
                  {sp.name}
                </span>
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold ${
                    sp.status === "ready"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
                      : "bg-brand-soft text-brand"
                  }`}
                >
                  {sp.status === "ready" ? "已索引" : "同步中"}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-ink-secondary">
                {sp.docCount} 篇文档 · {sp.chunkCount} 个分块 · {sp.updatedLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerFollowUpInChat(`基于「${sp.name}」知识库，帮我总结最常用的核心规则`)
              }
              className="shrink-0 rounded-full bg-brand-soft px-3 py-1.5 text-[11.5px] font-semibold text-brand transition active:scale-95"
            >
              去提问
            </button>
          </div>
        ))}
      </div>

      {/* Quick Import Bottom Sheet */}
      {importModalType && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/30 backdrop-blur-[1px] md:absolute">
          <form
            onSubmit={handleImportSubmit}
            className="w-full max-w-[412px] rounded-t-[24px] border-t border-borderSubtle bg-canvas px-4 pb-6 pt-3 shadow-2xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-borderSubtle" />
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-ink-primary">
                {importModalType === "url"
                  ? "存网页链接到知识胶囊"
                  : importModalType === "camera"
                    ? "拍文档快速入库"
                    : "上传本地文档"}
              </h3>
              <button
                type="button"
                onClick={() => setImportModalType(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-ink-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-ink-secondary">
                  目标知识空间
                </label>
                <select
                  value={selectedKbId}
                  onChange={(e) => setSelectedKbId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-borderSubtle bg-surface px-3 text-[13px] text-ink-primary focus:outline-none"
                >
                  {knowledgeSpaces.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11.5px] font-medium text-ink-secondary">
                  文档名称
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="例如：2026 Q4 报销细则补充说明"
                  className="h-10 w-full rounded-xl border border-borderSubtle bg-surface px-3 text-[13px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
                />
              </div>
              {importModalType === "url" && (
                <div>
                  <label className="mb-1 block text-[11.5px] font-medium text-ink-secondary">
                    网页链接
                  </label>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    className="h-10 w-full rounded-xl border border-borderSubtle bg-surface px-3 text-[13px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
                  />
                </div>
              )}
              <button
                type="submit"
                className="h-10 w-full rounded-full bg-brand text-[13.5px] font-semibold text-white shadow-md transition active:scale-[0.98]"
              >
                立即导入并向量化
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
