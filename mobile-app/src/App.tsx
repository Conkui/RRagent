import { useEffect } from "react";
import { useAppStore } from "@/stores/useAppStore";
import { ChatView } from "@/components/ChatView";
import { AgentSquareView } from "@/components/AgentSquareView";
import { ProfileSettingsView } from "@/components/ProfileSettingsView";
import { BottomTabBar } from "@/components/BottomTabBar";
import { SessionDrawer } from "@/components/SessionDrawer";
import { CitationDrawer } from "@/components/CitationDrawer";
import { LoginView } from "@/components/LoginView";
import { KnowledgeVaultView } from "@/components/KnowledgeVaultView";
import { TaskInboxView } from "@/components/TaskInboxView";
import { VoiceCompanionOverlay } from "@/components/VoiceCompanionOverlay";
import { EvidenceReaderOverlay } from "@/components/EvidenceReaderOverlay";

export function App() {
  const {
    activeTab,
    setActiveTab,
    dataMode,
    authToken,
    engineMode,
    themeMode,
    citationModalItems,
    openCitations,
    toastMessage,
    hydrateCurrentUser,
    syncSessionsFromBackend,
    syncAgentsFromBackend,
    syncSampleQuestions
  } = useAppStore();

  // 同步深浅色主题至 documentElement
  useEffect(() => {
    const root = document.documentElement;
    const apply = (isDark: boolean) => {
      root.classList.toggle("dark", isDark);
    };

    if (themeMode === "dark") {
      apply(true);
      return;
    }
    if (themeMode === "light") {
      apply(false);
      return;
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    apply(mq.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [themeMode]);

  // 真实后端模式登录后自动拉取用户信息、推荐问题、智能体列表与会话
  useEffect(() => {
    if (dataMode === "live" && authToken) {
      void hydrateCurrentUser().catch(() => {});
      void syncSampleQuestions().catch(() => {});
      void syncAgentsFromBackend().catch(() => {});
      void syncSessionsFromBackend().catch(() => {});
    }
  }, [
    dataMode,
    authToken,
    engineMode,
    hydrateCurrentUser,
    syncSampleQuestions,
    syncAgentsFromBackend,
    syncSessionsFromBackend
  ]);

  const needLogin = dataMode === "live" && !authToken;

  return (
    <div className="flex h-[100dvh] w-full items-center justify-center bg-surface md:p-6">
      {/* 移动端全屏；桌面宽屏居中展示标准 412px 手机容器 */}
      <div className="relative flex h-full w-full flex-col overflow-hidden bg-canvas md:h-[min(852px,94vh)] md:max-w-[412px] md:rounded-[36px] md:border md:border-borderSubtle md:shadow-[0_24px_64px_rgba(15,23,42,0.12)]">
        {needLogin ? (
          <LoginView />
        ) : (
          <>
            {activeTab === "chat" && <ChatView />}
            {activeTab === "discover" && <AgentSquareView />}
            {activeTab === "knowledge" && <KnowledgeVaultView />}
            {activeTab === "tasks" && <TaskInboxView />}
            {activeTab === "profile" && <ProfileSettingsView />}

            <BottomTabBar activeTab={activeTab} onChange={setActiveTab} />

            {/* 左侧滑会话历史抽屉 */}
            <SessionDrawer />

            {/* 底部 RAG 知识库引用溯源抽屉 */}
            <CitationDrawer
              items={citationModalItems}
              onClose={() => openCitations(null)}
            />

            {/* 全屏语音随行 + 实时检索浮层 */}
            <VoiceCompanionOverlay />

            {/* 全屏 RAG 原文证据精读与划词追问浮层 */}
            <EvidenceReaderOverlay />
          </>
        )}

        {/* 轻量居中 Toast 提示 */}
        {toastMessage && (
          <div className="pointer-events-none absolute left-1/2 top-16 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-gray-900/90 px-4 py-1.5 text-[12px] font-medium text-white shadow-lg dark:bg-gray-100/95 dark:text-gray-900">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}
export default App;
