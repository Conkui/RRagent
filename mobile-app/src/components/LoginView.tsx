import { FormEvent, useState } from "react";
import { ArrowRight, Loader2, Lock, Sparkles, User } from "lucide-react";
import { useAppStore } from "@/stores/useAppStore";

export function LoginView() {
  const { loginWithPassword, setDataMode, showToast } = useAppStore();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password.trim() || submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await loginWithPassword(username.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "登录失败，请检查后端服务是否启动";
      setErrorMsg(msg);
      showToast(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-between bg-canvas px-6 pb-8 pt-14">
      <div>
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-sm">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-[22px] font-bold tracking-tight text-ink-primary">
            登录 Ragent 智能助手
          </h1>
          <p className="mt-1.5 text-[13px] text-ink-secondary">
            当前为真实后端联调模式（/api/ragent）
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1.5 block pl-1 text-[12px] font-medium text-ink-secondary">
              账号
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-borderSubtle bg-surface px-3.5">
              <User className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入账号"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block pl-1 text-[12px] font-medium text-ink-secondary">
              密码
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-borderSubtle bg-surface px-3.5">
              <Lock className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="min-w-0 flex-1 bg-transparent text-[14px] text-ink-primary placeholder:text-ink-muted focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !username.trim() || !password.trim()}
            className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand text-[14px] font-semibold text-white shadow-[0_6px_16px_rgba(37,99,235,0.24)] transition active:scale-[0.98] disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>登录并连接后端</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>

      <div className="space-y-2 text-center">
        <button
          type="button"
          onClick={() => {
            setDataMode("demo");
            showToast("已切换回本地演示模式");
          }}
          className="text-[13px] font-medium text-brand hover:underline"
        >
          暂未启动后端？切换回演示模式体验
        </button>
        <p className="text-[11px] text-ink-muted">
          本地联调默认代理至 http://localhost:9090
        </p>
      </div>
    </div>
  );
}
