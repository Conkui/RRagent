import { defaultHttpClient, HttpClient } from "@/services/httpClient";

export interface LoginResult {
  token: string;
  userId: string;
  username: string;
  role?: string;
  avatar?: string | null;
}

export interface CurrentUserVO {
  userId: string;
  username: string;
  role?: string;
  avatar?: string | null;
}

export interface SampleQuestionVO {
  id: string;
  title?: string | null;
  description?: string | null;
  question: string;
}

export interface BackendAgentProfileVO {
  id: string;
  name: string;
  description?: string | null;
  avatar?: string | null;
  builtin: boolean;
  active: boolean;
}

export interface BackendAgentProfileList {
  mode: "WORKFLOW" | "AGENT";
  effectiveSlotTotal: number;
  agents: BackendAgentProfileVO[];
}

export interface AgentConversationVO {
  conversationId: string;
  title: string;
  lastTime?: string;
  turns?: number;
}

export interface WorkflowConversationVO {
  conversationId: string;
  title: string;
  lastTime?: string;
}

export function createMobileApi(http: HttpClient = defaultHttpClient) {
  return {
    // 1. 认证与用户
    async login(username: string, password: string): Promise<LoginResult> {
      const res = await http.post<LoginResult>("/auth/login", {
        username,
        password
      });
      if (res?.token) {
        http.setToken(res.token);
      }
      return res;
    },
    async logout(): Promise<void> {
      await http.post<void>("/auth/logout");
      http.setToken(null);
    },
    getCurrentUser(): Promise<CurrentUserVO> {
      return http.get<CurrentUserVO>("/user/me");
    },

    // 2. 欢迎页推荐问题与智能体广场
    listSampleQuestions(limit = 4): Promise<SampleQuestionVO[]> {
      return http.get<SampleQuestionVO[]>("/sample-questions/random", {
        limit
      });
    },
    listAgentProfiles(): Promise<BackendAgentProfileList> {
      return http.get<BackendAgentProfileList>("/agents");
    },
    activateAgentProfile(id: string): Promise<void> {
      return http.post<void>(`/agents/${id}/activate`);
    },

    // 3. Agent 引擎会话与控制
    listAgentConversations(): Promise<AgentConversationVO[]> {
      return http.get<AgentConversationVO[]>("/agent/v1/conversations");
    },
    listAgentMessages(conversationId: string): Promise<unknown[]> {
      return http.get<unknown[]>(
        `/agent/v1/conversations/${conversationId}/messages`
      );
    },
    renameAgentConversation(conversationId: string, title: string): Promise<void> {
      return http.put<void>(`/agent/v1/conversations/${conversationId}/title`, {
        title
      });
    },
    deleteAgentConversation(conversationId: string): Promise<void> {
      return http.delete<void>(`/agent/v1/conversations/${conversationId}`);
    },
    stopAgentTask(taskId: string): Promise<void> {
      return http.post<void>("/agent/v1/stop", undefined, { taskId });
    },

    // 4. Workflow / RAG 引擎会话、控制与反馈
    listWorkflowConversations(): Promise<WorkflowConversationVO[]> {
      return http.get<WorkflowConversationVO[]>("/conversations");
    },
    listWorkflowMessages(conversationId: string): Promise<unknown[]> {
      return http.get<unknown[]>(`/conversations/${conversationId}/messages`);
    },
    renameWorkflowConversation(
      conversationId: string,
      title: string
    ): Promise<void> {
      return http.put<void>(`/conversations/${conversationId}`, { title });
    },
    deleteWorkflowConversation(conversationId: string): Promise<void> {
      return http.delete<void>(`/conversations/${conversationId}`);
    },
    stopWorkflowTask(taskId: string): Promise<void> {
      return http.post<void>("/rag/v3/stop", undefined, { taskId });
    },
    submitFeedback(messageId: string, vote: 1 | -1): Promise<void> {
      return http.post<void>(
        `/conversations/messages/${messageId}/feedback`,
        { vote }
      );
    },
    cancelFeedback(messageId: string): Promise<void> {
      return http.delete<void>(
        `/conversations/messages/${messageId}/feedback`
      );
    }
  };
}

export const mobileApi = createMobileApi();
