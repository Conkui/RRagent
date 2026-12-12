import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AgentProfile,
  AuthUser,
  AutomationRule,
  ChatMessage,
  ChatSession,
  CitationItem,
  DataMode,
  EngineMode,
  EvidenceDetail,
  KnowledgeSpace,
  MemoryItem,
  TabKey,
  TaskApprovalItem,
  ThemeMode
} from "@/types";
import {
  AGENT_PROFILES,
  DEFAULT_EVIDENCE_DETAIL,
  INITIAL_AUTOMATIONS,
  INITIAL_KNOWLEDGE_SPACES,
  INITIAL_MEMORIES,
  INITIAL_SESSIONS,
  INITIAL_TASK_APPROVALS
} from "@/data/mockData";
import { mobileApi, createMobileApi } from "@/services/mobileApi";
import { v2UniqueApi } from "@/services/v2UniqueApi";
import { defaultHttpClient } from "@/services/httpClient";
import {
  mapAgentConversations,
  mapAgentMessages,
  mapBackendAgents,
  mapWorkflowConversations,
  mapWorkflowMessages
} from "@/services/mappers";

type MobileApiInstance = ReturnType<typeof createMobileApi>;

interface AppState {
  activeTab: TabKey;
  dataMode: DataMode;
  authToken: string | null;
  authUser: AuthUser | null;
  engineMode: EngineMode;
  themeMode: ThemeMode;
  longTermMemoryEnabled: boolean;
  memories: MemoryItem[];
  agents: AgentProfile[];
  samplePrompts: { title: string; prompt: string; icon: "box" | "book" | "globe" | "file" }[];
  sessions: ChatSession[];
  activeSessionId: string | null;
  activeAgentId: string;
  drawerOpen: boolean;
  isLoadingSessions: boolean;
  isLoadingMessages: boolean;
  citationModalItems: CitationItem[] | null;
  toastMessage: string | null;

  // V2 Unique Features State
  knowledgeSpaces: KnowledgeSpace[];
  taskApprovals: TaskApprovalItem[];
  automations: AutomationRule[];
  voiceOpen: boolean;
  activeEvidence: EvidenceDetail | null;
  pendingFollowUpPrompt: string | null;

  setActiveTab: (tab: TabKey) => void;
  setVoiceOpen: (open: boolean) => void;
  openEvidence: (evidence: EvidenceDetail | null) => void;
  openEvidenceFromCitation: (citation: CitationItem) => void;
  consumePendingFollowUp: () => string | null;
  triggerFollowUpInChat: (prompt: string) => void;
  quickImportDoc: (kbId: string, sourceType: "camera" | "file" | "url", title: string, url?: string) => Promise<void>;
  decideTaskApproval: (taskId: string, decision: "done" | "rejected") => Promise<void>;
  toggleAutomationRule: (id: string) => Promise<void>;
  setDataMode: (mode: DataMode) => void;
  setEngineMode: (mode: EngineMode) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleLongTermMemory: () => void;
  removeMemory: (id: string) => void;
  setDrawerOpen: (open: boolean) => void;
  openCitations: (items: CitationItem[] | null) => void;
  showToast: (msg: string) => void;

  // Module 1: Auth
  loginWithPassword: (
    username: string,
    password: string,
    api?: MobileApiInstance
  ) => Promise<void>;
  logoutAccount: (api?: MobileApiInstance) => Promise<void>;
  hydrateCurrentUser: (api?: MobileApiInstance) => Promise<void>;
  handleAuthExpired: () => void;

  // Module 2: Sessions & Replay
  syncSessionsFromBackend: (api?: MobileApiInstance) => Promise<void>;
  loadSessionMessages: (sessionId: string, api?: MobileApiInstance) => Promise<void>;
  selectSession: (sessionId: string) => void;
  startNewSession: (agentId?: string) => void;
  togglePinSession: (sessionId: string) => void;
  renameSessionTitle: (
    sessionId: string,
    title: string,
    api?: MobileApiInstance
  ) => Promise<void>;
  deleteSession: (sessionId: string, api?: MobileApiInstance) => Promise<void>;
  bindRemoteSessionId: (localId: string, remoteId: string) => void;

  // Module 3: Chat & Feedback
  appendMessage: (sessionId: string, msg: ChatMessage) => void;
  updateMessage: (
    sessionId: string,
    messageId: string,
    updater: (prev: ChatMessage) => ChatMessage
  ) => void;
  resolveConfirmation: (
    sessionId: string,
    messageId: string,
    decision: "confirmed" | "cancelled",
    customNote?: string
  ) => void;
  setMessageFeedback: (
    sessionId: string,
    messageId: string,
    feedback: "up" | "down",
    api?: MobileApiInstance
  ) => Promise<void>;
  createSessionWithUserMessage: (prompt: string, agentId?: string) => string;

  // Module 4: Discovery & Welcome Prompts
  syncAgentsFromBackend: (api?: MobileApiInstance) => Promise<void>;
  activateAgent: (agentId: string, api?: MobileApiInstance) => Promise<void>;
  syncSampleQuestions: (api?: MobileApiInstance) => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeTab: "chat",
      dataMode: "demo",
      authToken: null,
      authUser: null,
      engineMode: "agent",
      themeMode: "light",
      longTermMemoryEnabled: true,
      memories: INITIAL_MEMORIES,
      agents: AGENT_PROFILES,
      samplePrompts: AGENT_PROFILES[0].quickPrompts,
      sessions: INITIAL_SESSIONS,
      activeSessionId: null,
      activeAgentId: "ragent-all",
      drawerOpen: false,
      isLoadingSessions: false,
      isLoadingMessages: false,
      citationModalItems: null,
      toastMessage: null,

      // V2 Unique Features Initial State
      knowledgeSpaces: INITIAL_KNOWLEDGE_SPACES,
      taskApprovals: INITIAL_TASK_APPROVALS,
      automations: INITIAL_AUTOMATIONS,
      voiceOpen: false,
      activeEvidence: null,
      pendingFollowUpPrompt: null,

      setActiveTab: (tab) => set({ activeTab: tab }),
      setVoiceOpen: (open) => set({ voiceOpen: open }),
      openEvidence: (evidence) => set({ activeEvidence: evidence }),
      openEvidenceFromCitation: (citation) =>
        set({
          citationModalItems: null,
          activeEvidence: {
            ...DEFAULT_EVIDENCE_DETAIL,
            citationIndex: citation.id,
            docName: citation.docName,
            chapterTitle: citation.title,
            highlightChunk: citation.snippet,
            score: citation.score
          }
        }),
      consumePendingFollowUp: () => {
        const prompt = get().pendingFollowUpPrompt;
        if (prompt) set({ pendingFollowUpPrompt: null });
        return prompt;
      },
      triggerFollowUpInChat: (prompt) =>
        set({
          activeEvidence: null,
          voiceOpen: false,
          activeTab: "chat",
          pendingFollowUpPrompt: prompt
        }),
      async quickImportDoc(kbId, sourceType, title, url) {
        if (get().dataMode === "live") {
          await v2UniqueApi.quickImportKnowledge({ kbId, sourceType, title, url });
        }
        set((s) => ({
          knowledgeSpaces: s.knowledgeSpaces.map((sp) =>
            sp.id === kbId
              ? {
                  ...sp,
                  docCount: sp.docCount + 1,
                  chunkCount: sp.chunkCount + 18,
                  updatedLabel: "刚刚",
                  status: "ready"
                }
              : sp
          )
        }));
        get().showToast(`已将「${title}」导入知识胶囊`);
      },
      async decideTaskApproval(taskId, decision) {
        set((s) => ({
          taskApprovals: s.taskApprovals.map((t) =>
            t.id === taskId ? { ...t, status: decision } : t
          )
        }));
        get().showToast(
          decision === "done" ? "已批准执行该写操作" : "已驳回该任务申请"
        );
      },
      async toggleAutomationRule(id) {
        const target = get().automations.find((a) => a.id === id);
        if (!target) return;
        const nextEnabled = !target.enabled;
        if (get().dataMode === "live") {
          await v2UniqueApi.toggleAutomation(id, nextEnabled);
        }
        set((s) => ({
          automations: s.automations.map((a) =>
            a.id === id ? { ...a, enabled: nextEnabled } : a
          )
        }));
        get().showToast(nextEnabled ? "已开启定时自动化" : "已暂停定时自动化");
      },
      setDataMode: (mode) => {
        set({
          dataMode: mode,
          activeSessionId: null,
          sessions: mode === "demo" ? INITIAL_SESSIONS : [],
          agents: mode === "demo" ? AGENT_PROFILES : get().agents
        });
        get().showToast(
          mode === "live" ? "已切换至真实后端模式" : "已切换至本地演示模式"
        );
      },
      setEngineMode: (mode) => {
        set({ engineMode: mode });
        get().showToast(
          mode === "agent"
            ? "已切换为智能体模式 (Agent)"
            : "已切换为极速问答模式 (Workflow)"
        );
      },
      setThemeMode: (mode) => set({ themeMode: mode }),
      toggleLongTermMemory: () =>
        set((s) => ({ longTermMemoryEnabled: !s.longTermMemoryEnabled })),
      removeMemory: (id) =>
        set((s) => ({ memories: s.memories.filter((m) => m.id !== id) })),
      setDrawerOpen: (open) => set({ drawerOpen: open }),
      openCitations: (items) => set({ citationModalItems: items }),
      showToast: (msg) => {
        set({ toastMessage: msg });
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            set((s) => (s.toastMessage === msg ? { toastMessage: null } : s));
          }, 2200);
        }
      },

      // Module 1: Auth
      async loginWithPassword(username, password, api = mobileApi) {
        const res = await api.login(username, password);
        defaultHttpClient.setToken(res.token);
        set({
          authToken: res.token,
          authUser: {
            userId: res.userId,
            username: res.username,
            role: res.role,
            avatar: res.avatar
          }
        });
        get().showToast(`欢迎回来，${res.username}`);
      },

      async logoutAccount(api = mobileApi) {
        try {
          if (get().dataMode === "live" && get().authToken) {
            await api.logout();
          }
        } catch {
          // 忽略网络错误，确保本地态一定清理
        } finally {
          defaultHttpClient.setToken(null);
          set({
            authToken: null,
            authUser: null,
            activeSessionId: null
          });
          get().showToast("已退出登录");
        }
      },

      async hydrateCurrentUser(api = mobileApi) {
        if (get().dataMode !== "live" || !get().authToken) return;
        defaultHttpClient.setToken(get().authToken);
        const me = await api.getCurrentUser();
        set({ authUser: me });
      },

      handleAuthExpired() {
        defaultHttpClient.setToken(null);
        set({ authToken: null, authUser: null });
        get().showToast("登录态已过期，请重新登录");
      },

      // Module 2: Sessions & Replay
      async syncSessionsFromBackend(api = mobileApi) {
        const { dataMode, engineMode } = get();
        if (dataMode !== "live") return;
        set({ isLoadingSessions: true });
        try {
          const list =
            engineMode === "agent"
              ? mapAgentConversations(await api.listAgentConversations())
              : mapWorkflowConversations(await api.listWorkflowConversations());
          set({ sessions: list });
        } finally {
          set({ isLoadingSessions: false });
        }
      },

      async loadSessionMessages(sessionId, api = mobileApi) {
        const { dataMode, sessions } = get();
        if (dataMode !== "live") return;
        const target = sessions.find((s) => s.id === sessionId);
        if (!target) return;
        set({ isLoadingMessages: true });
        try {
          const msgs =
            target.engine === "agent"
              ? mapAgentMessages(await api.listAgentMessages(sessionId))
              : mapWorkflowMessages(await api.listWorkflowMessages(sessionId));
          set((s) => ({
            sessions: s.sessions.map((item) =>
              item.id === sessionId
                ? { ...item, messages: msgs, messagesLoaded: true }
                : item
            )
          }));
        } finally {
          set({ isLoadingMessages: false });
        }
      },

      selectSession: (sessionId) => {
        const target = get().sessions.find((s) => s.id === sessionId);
        if (!target) return;
        set({
          activeSessionId: sessionId,
          activeAgentId: target.agentId,
          activeTab: "chat",
          drawerOpen: false
        });
        if (get().dataMode === "live" && !target.messagesLoaded) {
          void get().loadSessionMessages(sessionId);
        }
      },

      startNewSession: (agentId) => {
        set((s) => ({
          activeSessionId: null,
          activeAgentId: agentId ?? s.activeAgentId,
          activeTab: "chat",
          drawerOpen: false
        }));
      },

      togglePinSession: (sessionId) =>
        set((s) => ({
          sessions: s.sessions.map((item) =>
            item.id === sessionId ? { ...item, pinned: !item.pinned } : item
          )
        })),

      async renameSessionTitle(sessionId, title, api = mobileApi) {
        const trimmed = title.trim();
        if (!trimmed) return;
        const target = get().sessions.find((s) => s.id === sessionId);
        if (get().dataMode === "live" && target) {
          if (target.engine === "agent") {
            await api.renameAgentConversation(sessionId, trimmed);
          } else {
            await api.renameWorkflowConversation(sessionId, trimmed);
          }
        }
        set((s) => ({
          sessions: s.sessions.map((item) =>
            item.id === sessionId ? { ...item, title: trimmed } : item
          )
        }));
      },

      async deleteSession(sessionId, api = mobileApi) {
        const target = get().sessions.find((s) => s.id === sessionId);
        if (get().dataMode === "live" && target) {
          if (target.engine === "agent") {
            await api.deleteAgentConversation(sessionId);
          } else {
            await api.deleteWorkflowConversation(sessionId);
          }
        }
        set((s) => ({
          sessions: s.sessions.filter((item) => item.id !== sessionId),
          activeSessionId:
            s.activeSessionId === sessionId ? null : s.activeSessionId
        }));
      },

      bindRemoteSessionId: (localId, remoteId) => {
        if (!remoteId || localId === remoteId) return;
        set((s) => ({
          activeSessionId:
            s.activeSessionId === localId ? remoteId : s.activeSessionId,
          sessions: s.sessions.map((sess) =>
            sess.id === localId ? { ...sess, id: remoteId } : sess
          )
        }));
      },

      createSessionWithUserMessage: (prompt, agentId) => {
        const state = get();
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
          now.getMinutes()
        ).padStart(2, "0")}`;
        const newId = `session-${Date.now()}`;
        const chosenAgentId = agentId ?? state.activeAgentId;
        const cleanTitle =
          prompt.length > 14 ? `${prompt.slice(0, 14)}…` : prompt;

        const newSession: ChatSession = {
          id: newId,
          title: cleanTitle,
          agentId: chosenAgentId,
          engine: state.engineMode,
          group: "today",
          updatedAtLabel: timeStr,
          badgeLabel: state.engineMode === "agent" ? "Agent" : "极速",
          messagesLoaded: true,
          messages: [
            {
              id: `u-${Date.now()}`,
              role: "user",
              content: prompt,
              createdAt: timeStr
            }
          ]
        };

        set((s) => ({
          sessions: [newSession, ...s.sessions],
          activeSessionId: newId,
          activeAgentId: chosenAgentId,
          activeTab: "chat"
        }));

        return newId;
      },

      appendMessage: (sessionId, msg) =>
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === sessionId
              ? {
                  ...sess,
                  updatedAtLabel: msg.createdAt,
                  messages: [...sess.messages, msg]
                }
              : sess
          )
        })),

      updateMessage: (sessionId, messageId, updater) =>
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === sessionId
              ? {
                  ...sess,
                  messages: sess.messages.map((m) =>
                    m.id === messageId ? updater(m) : m
                  )
                }
              : sess
          )
        })),

      resolveConfirmation: (sessionId, messageId, decision, customNote) => {
        set((s) => ({
          sessions: s.sessions.map((sess) =>
            sess.id === sessionId
              ? {
                  ...sess,
                  messages: sess.messages.map((m) =>
                    m.id === messageId && m.confirmation
                      ? {
                          ...m,
                          confirmation: {
                            ...m.confirmation,
                            status: decision,
                            resultNote:
                              customNote ??
                              (decision === "confirmed"
                                ? "已为您提交售后单 #AS2026121108，预计 2 小时内由快递员上门取件。"
                                : "已取消本次写操作，未对您的订单做任何修改。")
                          }
                        }
                      : m
                  )
                }
              : sess
          )
        }));
        get().showToast(
          decision === "confirmed" ? "已确认并提交执行" : "已取消操作"
        );
      },

      async setMessageFeedback(sessionId, messageId, feedback, api = mobileApi) {
        const sess = get().sessions.find((s) => s.id === sessionId);
        const msg = sess?.messages.find((m) => m.id === messageId);
        const nextFeedback = msg?.feedback === feedback ? null : feedback;

        if (get().dataMode === "live" && msg) {
          const targetId = msg.remoteId ?? msg.id;
          if (nextFeedback === null) {
            await api.cancelFeedback(targetId);
          } else {
            await api.submitFeedback(targetId, nextFeedback === "up" ? 1 : -1);
          }
        }

        set((s) => ({
          sessions: s.sessions.map((item) =>
            item.id === sessionId
              ? {
                  ...item,
                  messages: item.messages.map((m) =>
                    m.id === messageId ? { ...m, feedback: nextFeedback } : m
                  )
                }
              : item
          )
        }));
        get().showToast(
          nextFeedback === null
            ? "已取消反馈"
            : nextFeedback === "up"
              ? "感谢您的正向反馈"
              : "已记录您的反馈"
        );
      },

      // Module 4: Discovery & Welcome Prompts
      async syncAgentsFromBackend(api = mobileApi) {
        if (get().dataMode !== "live") return;
        const res = await api.listAgentProfiles();
        const mapped = mapBackendAgents(res.agents);
        const active = mapped.find((a) => a.active);
        set({
          agents: mapped.length > 0 ? mapped : AGENT_PROFILES,
          engineMode: res.mode === "WORKFLOW" ? "workflow" : "agent",
          activeAgentId: active?.id ?? mapped[0]?.id ?? get().activeAgentId
        });
      },

      async activateAgent(agentId, api = mobileApi) {
        if (get().dataMode === "live") {
          await api.activateAgentProfile(agentId);
        }
        set((s) => ({
          activeAgentId: agentId,
          activeSessionId: null,
          activeTab: "chat",
          agents: s.agents.map((a) => ({ ...a, active: a.id === agentId }))
        }));
      },

      async syncSampleQuestions(api = mobileApi) {
        if (get().dataMode !== "live") return;
        const list = await api.listSampleQuestions(4);
        if (list.length > 0) {
          const icons: Array<"box" | "book" | "globe" | "file"> = [
            "box",
            "book",
            "globe",
            "file"
          ];
          set({
            samplePrompts: list.slice(0, 4).map((q, idx) => ({
              title: q.title || `推荐提问 ${idx + 1}`,
              prompt: q.question,
              icon: icons[idx % icons.length]
            }))
          });
        }
      }
    }),
    {
      name: "ragent-mobile-app-storage",
      partialize: (state) => ({
        dataMode: state.dataMode,
        authToken: state.authToken,
        authUser: state.authUser,
        engineMode: state.engineMode,
        themeMode: state.themeMode,
        longTermMemoryEnabled: state.longTermMemoryEnabled,
        memories: state.memories
      })
    }
  )
);
