import { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  Keyboard,
  Mic,
  MicOff,
  Volume2,
  X
} from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";
import { DEFAULT_EVIDENCE_DETAIL } from "@/data/mockData";

const VOICE_SAMPLES = [
  {
    user: "“下周去北京出差两天，住宿和餐补能报多少？”",
    ai: "一线城市住宿上限 550 元每晚，餐补 120 元每天，需要我顺便帮你草拟出差申请吗？",
    docName: "财务制度汇编_2026Q4.pdf",
    score: 0.98
  },
  {
    user: "“上周在比特严选买的降噪耳机能七天无理由退货吗？”",
    ai: "您的订单签收未满 7 天且配件完好，支持七天无理由退货，退回运费由运费险自动抵扣。",
    docName: "比特严选售后政策_v3.2.pdf",
    score: 0.96
  }
];

export function VoiceCompanionOverlay() {
  const { voiceOpen, setVoiceOpen, engineMode, openEvidence, showToast } =
    useAppStore();
  const [muted, setMuted] = useState(false);
  const [sampleIdx, setSampleIdx] = useState(0);

  if (!voiceOpen) return null;

  const sample = VOICE_SAMPLES[sampleIdx];

  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-gradient-to-b from-blue-50/70 via-canvas to-canvas">
      {/* Top Bar */}
      <div className="flex h-[54px] items-center justify-between px-4 pt-2">
        <button
          type="button"
          onClick={() => setVoiceOpen(false)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-borderSubtle bg-surface text-ink-primary"
          aria-label="收起语音随行"
        >
          <ChevronDown className="h-4 w-4" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full border border-borderSubtle bg-elevated px-3.5 py-1.5 text-[12px] font-semibold text-ink-primary shadow-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
          <span>语音随行 · {engineMode === "agent" ? "Agent 模式" : "极速模式"}</span>
        </div>

        <button
          type="button"
          onClick={() => showToast("当前音色：柔和自然女声")}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-borderSubtle bg-surface text-ink-primary"
          aria-label="音色设置"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>

      {/* Center Breathing Orb */}
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <button
          type="button"
          onClick={() => setSampleIdx((i) => (i + 1) % VOICE_SAMPLES.length)}
          className="relative mb-8 flex h-[180px] w-[180px] items-center justify-center"
          title="点击模拟下一轮语音问答"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-brand/10 [animation-duration:3s]" />
          <span className="absolute inset-4 rounded-full border border-blue-400/25 bg-blue-500/10" />
          <div className="relative flex h-[108px] w-[108px] items-center justify-center gap-1 rounded-full bg-gradient-to-br from-blue-400 via-blue-600 to-indigo-600 shadow-[0_18px_42px_rgba(37,99,235,0.34)]">
            <span className="h-4 w-1 animate-pulse rounded-full bg-white/90" />
            <span className="h-8 w-1 animate-pulse rounded-full bg-white/90 [animation-delay:120ms]" />
            <span className="h-11 w-1 animate-pulse rounded-full bg-white/90 [animation-delay:240ms]" />
            <span className="h-6 w-1 animate-pulse rounded-full bg-white/90 [animation-delay:360ms]" />
            <span className="h-4 w-1 animate-pulse rounded-full bg-white/90 [animation-delay:480ms]" />
          </div>
        </button>

        <p className="mb-2.5 text-center text-[16.5px] font-semibold leading-relaxed text-ink-primary">
          {sample.user}
        </p>
        <p className="max-w-[290px] text-center text-[13px] leading-relaxed text-ink-secondary">
          {sample.ai}
        </p>
        <span className="mt-3 text-[11px] text-ink-muted">
          点击光球可切换语音问答示例
        </span>
      </div>

      {/* Live RAG Hit Pill */}
      <button
        type="button"
        onClick={() => {
          setVoiceOpen(false);
          openEvidence({
            ...DEFAULT_EVIDENCE_DETAIL,
            docName: sample.docName,
            score: sample.score
          });
        }}
        className="mx-4 mb-6 flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-elevated px-3.5 py-2.5 text-left shadow-[0_8px_24px_rgba(37,99,235,0.08)] dark:border-blue-500/30"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[12px] font-semibold text-ink-primary">
              实时命中：{sample.docName}
            </div>
            <div className="text-[10.5px] font-semibold text-emerald-600 dark:text-emerald-400">
              ● 混合检索 {Math.round(sample.score * 100)}% 匹配 · 点击查看原文
            </div>
          </div>
        </div>
        <span className="text-ink-muted">›</span>
      </button>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between px-10 pb-8">
        <button
          type="button"
          onClick={() => setVoiceOpen(false)}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-borderSubtle bg-surface text-ink-primary"
          aria-label="切回文字输入"
        >
          <Keyboard className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setVoiceOpen(false)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500 text-white shadow-[0_10px_24px_rgba(239,68,68,0.3)] transition active:scale-95"
          aria-label="结束语音"
        >
          <X className="h-6 w-6" strokeWidth={2.4} />
        </button>

        <button
          type="button"
          onClick={() => {
            setMuted((m) => !m);
            showToast(muted ? "已取消静音" : "麦克风已静音");
          }}
          className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
            muted
              ? "border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-500/30 dark:bg-rose-500/15"
              : "border-borderSubtle bg-surface text-ink-primary"
          }`}
          aria-label="静音切换"
        >
          {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
