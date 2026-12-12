import { describe, expect, it, vi } from "vitest";
import { createHttpClient } from "@/services/httpClient";
import { createV2UniqueApi } from "@/services/v2UniqueApi";
import { jsonEnvelopeResponse } from "./bddHelpers";

describe("Feature: 二期 4 大差异化特色功能反推接口契约", () => {
  it("Scenario: 随身知识胶囊 — 获取总览并执行一键网页快捷入库", async () => {
    const calls: string[] = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push(`${init?.method ?? "GET"} ${url}`);

      if (url.endsWith("/mobile/v1/knowledge/overview")) {
        return jsonEnvelopeResponse({
          totalDocs: 46,
          totalEntities: 184,
          spaces: [
            {
              id: "kb-work",
              name: "工作制度与手册",
              docCount: 12,
              chunkCount: 342,
              updatedLabel: "2小时前",
              status: "ready",
              color: "blue"
            }
          ]
        });
      }
      if (url.endsWith("/mobile/v1/knowledge/quick-import")) {
        return jsonEnvelopeResponse({ docId: "doc-new-1", status: "INDEXING" });
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createV2UniqueApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-v2",
        setToken: () => {}
      })
    );

    const overview = await api.getKnowledgeOverview();
    const imported = await api.quickImportKnowledge({
      kbId: "kb-work",
      sourceType: "url",
      title: "2026 年假新规",
      url: "https://intranet.example.com/leave-2026"
    });

    expect(overview.totalDocs).toBe(46);
    expect(overview.spaces[0].name).toBe("工作制度与手册");
    expect(imported.docId).toBe("doc-new-1");
    expect(imported.status).toBe("INDEXING");
    expect(calls).toEqual([
      "GET /api/ragent/mobile/v1/knowledge/overview",
      "POST /api/ragent/mobile/v1/knowledge/quick-import"
    ]);
  });

  it("Scenario: 智能体任务中心 — 拉取待审批任务并切换定时自动化开关", async () => {
    const calls: Array<{ method: string; url: string; body?: string }> = [];
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push({
        method: init?.method ?? "GET",
        url,
        body: init?.body ? String(init.body) : undefined
      });

      if (url.includes("/mobile/v1/tasks/approvals")) {
        return jsonEnvelopeResponse([
          {
            id: "task-1",
            conversationId: "conv-1",
            messageId: "msg-1",
            agentName: "比特严选购物助手",
            actionTitle: "提交售后退货申请",
            summary: "订单 #BY20261204 · 星云 Pro 降噪耳机",
            detailLine: "原因：7 天无理由退货",
            status: "pending",
            createdAtLabel: "2 分钟前"
          }
        ]);
      }
      if (url.endsWith("/mobile/v1/automations")) {
        return jsonEnvelopeResponse([
          {
            id: "auto-1",
            title: "每周五 17:00 汇总周报草稿",
            subtitle: "自动读取本周会话与知识库更新",
            enabled: true,
            color: "blue"
          }
        ]);
      }
      if (url.endsWith("/mobile/v1/automations/auto-1")) {
        return jsonEnvelopeResponse(null);
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createV2UniqueApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-v2",
        setToken: () => {}
      })
    );

    const approvals = await api.listTaskApprovals("pending");
    const autos = await api.listAutomations();
    await api.toggleAutomation("auto-1", false);

    expect(approvals).toHaveLength(1);
    expect(approvals[0].actionTitle).toBe("提交售后退货申请");
    expect(autos[0].enabled).toBe(true);
    expect(calls[2]).toEqual({
      method: "PATCH",
      url: "/api/ragent/mobile/v1/automations/auto-1",
      body: JSON.stringify({ enabled: false })
    });
  });

  it("Scenario: RAG 原文证据精读 — 获取目标高亮分块与前后上下文段落", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith("/mobile/v1/evidence/doc-aftersale/chunk/chunk-14")) {
        return jsonEnvelopeResponse({
          docId: "doc-aftersale",
          chunkId: "chunk-14",
          docName: "比特严选售后政策_v3.2.pdf",
          pageLabel: "第 4 / 18 页",
          chapterTitle: "第二章 退换货与售后受理细则",
          spaceName: "购物与售后凭证",
          recallChannel: "向量 + 关键词 RRF 召回",
          score: 0.96,
          citationIndex: 1,
          prevParagraph: "2.1 平台自营及严选认证商品均遵守国家三包规定。",
          highlightChunk: "2.2 七天无理由退货条款：自物流签收次日零时起 7 日内支持在线发起退货。",
          nextParagraph: "2.3 退款时效说明：仓库质检验收后 24 小时内原路退回。"
        });
      }
      return new Response("Not Found", { status: 404 });
    });

    const api = createV2UniqueApi(
      createHttpClient({
        baseUrl: "/api/ragent",
        fetchImpl: mockFetch as typeof fetch,
        getToken: () => "tk-v2",
        setToken: () => {}
      })
    );

    const evidence = await api.getEvidenceDetail("doc-aftersale", "chunk-14");
    expect(evidence.docName).toBe("比特严选售后政策_v3.2.pdf");
    expect(evidence.score).toBe(0.96);
    expect(evidence.highlightChunk).toContain("七天无理由退货");
  });
});
