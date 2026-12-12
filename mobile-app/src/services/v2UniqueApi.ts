import { defaultHttpClient, HttpClient } from "@/services/httpClient";
import {
  AutomationRule,
  EvidenceDetail,
  KnowledgeSpace,
  TaskApprovalItem
} from "@/types";

export interface KnowledgeOverviewVO {
  totalDocs: number;
  totalEntities: number;
  spaces: KnowledgeSpace[];
}

export interface QuickImportPayload {
  kbId: string;
  sourceType: "camera" | "file" | "url";
  title: string;
  url?: string;
}

export interface QuickImportResult {
  docId: string;
  status: "INDEXING" | "READY";
}

export function createV2UniqueApi(http: HttpClient = defaultHttpClient) {
  return {
    // 1. 随身知识胶囊（反推聚合接口 + 复用）
    getKnowledgeOverview(): Promise<KnowledgeOverviewVO> {
      return http.get<KnowledgeOverviewVO>("/mobile/v1/knowledge/overview");
    },
    quickImportKnowledge(payload: QuickImportPayload): Promise<QuickImportResult> {
      return http.post<QuickImportResult>(
        "/mobile/v1/knowledge/quick-import",
        payload
      );
    },

    // 2. 智能体任务与审批中心（反推聚合接口）
    listTaskApprovals(
      status: "pending" | "running" | "done" = "pending"
    ): Promise<TaskApprovalItem[]> {
      return http.get<TaskApprovalItem[]>("/mobile/v1/tasks/approvals", {
        status
      });
    },
    listAutomations(): Promise<AutomationRule[]> {
      return http.get<AutomationRule[]>("/mobile/v1/automations");
    },
    toggleAutomation(id: string, enabled: boolean): Promise<void> {
      return http.patch<void>(`/mobile/v1/automations/${id}`, { enabled });
    },

    // 3. RAG 原文证据精读（反推聚合接口）
    getEvidenceDetail(docId: string, chunkId: string): Promise<EvidenceDetail> {
      return http.get<EvidenceDetail>(
        `/mobile/v1/evidence/${docId}/chunk/${chunkId}`
      );
    }
  };
}

export const v2UniqueApi = createV2UniqueApi();
