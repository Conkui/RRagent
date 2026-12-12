import {
  AgentProfile,
  AutomationRule,
  ChatSession,
  EvidenceDetail,
  KnowledgeSpace,
  MemoryItem,
  TaskApprovalItem
} from "@/types";

export const AGENT_PROFILES: AgentProfile[] = [
  {
    id: "ragent-all",
    name: "通用助手",
    shortName: "通用助手",
    description: "支持知识库检索、多步工具调用与智能问答",
    category: "效率办公",
    tags: ["Agent", "知识库", "MCP 工具"],
    icon: "sparkles",
    colorTheme: "blue",
    quickPrompts: [
      {
        title: "查订单与售后",
        prompt: "上周在比特严选买的降噪耳机能退吗？能退就帮我申请。",
        icon: "box"
      },
      {
        title: "制度与知识问答",
        prompt: "2026 Q4 差旅报销标准怎么算？住宿和餐补上限是多少？",
        icon: "book"
      },
      {
        title: "深度联网调研",
        prompt: "对比最新旗舰降噪耳机的降噪深度与续航参数",
        icon: "globe"
      },
      {
        title: "文档要点提炼",
        prompt: "帮我总结本周产品需求评审会议的核心结论和待办",
        icon: "file"
      }
    ]
  },
  {
    id: "bit-mall",
    name: "比特严选购物助手",
    shortName: "比特严选助手",
    description: "查订单、比参数、一键办理售后退换货",
    category: "购物生活",
    tags: ["MCP 工具", "电商售后"],
    icon: "shopping",
    colorTheme: "blue",
    featured: true,
    quickPrompts: [
      {
        title: "申请订单退货",
        prompt: "上周在比特严选买的降噪耳机能退吗？能退就帮我申请。",
        icon: "box"
      },
      {
        title: "查询物流进度",
        prompt: "帮我查一下最近一笔比特严选订单的物流状态",
        icon: "globe"
      },
      {
        title: "退换货运费规则",
        prompt: "七天无理由退货的运费由谁承担？",
        icon: "book"
      },
      {
        title: "商品参数对比",
        prompt: "星云 Pro 和星云 Air 降噪耳机有什么区别？",
        icon: "file"
      }
    ]
  },
  {
    id: "corp-kb",
    name: "企业知识顾问",
    shortName: "企业知识顾问",
    description: "精准检索制度文档，回答附带原文溯源",
    category: "知识研究",
    tags: ["知识库", "原文溯源"],
    icon: "book",
    colorTheme: "blue",
    quickPrompts: [
      {
        title: "差旅报销标准",
        prompt: "2026 Q4 差旅报销标准怎么算？住宿和餐补上限是多少？",
        icon: "book"
      },
      {
        title: "年假与调休政策",
        prompt: "入职满两年的年假天数和跨年结转规则是什么？",
        icon: "file"
      },
      {
        title: "研发发布规范",
        prompt: "生产环境变更需要经过哪些审批与灰度检查？",
        icon: "box"
      },
      {
        title: "新员工入职指引",
        prompt: "帮我整理新员工第一周需要开通的权限清单",
        icon: "globe"
      }
    ]
  },
  {
    id: "web-researcher",
    name: "深度联网研究员",
    shortName: "深度联网研究员",
    description: "多源联网搜索与整合，快速生成研报",
    category: "知识研究",
    tags: ["联网搜索", "Agent"],
    icon: "globe",
    colorTheme: "indigo",
    quickPrompts: [
      {
        title: "降噪耳机横评",
        prompt: "对比最新旗舰降噪耳机的降噪深度与续航参数",
        icon: "globe"
      },
      {
        title: "行业趋势速览",
        prompt: "梳理 2026 年企业级 Agentic RAG 的主流演进方向",
        icon: "file"
      },
      {
        title: "技术框架选型",
        prompt: "AgentScope 2.0 与 LangChain4j 在生产落地上的主要差异",
        icon: "book"
      },
      {
        title: "竞品体验拆解",
        prompt: "对比豆包、Kimi 与 ChatGPT 移动端的交互亮点",
        icon: "box"
      }
    ]
  },
  {
    id: "daily-butler",
    name: "日常效率管家",
    shortName: "日常效率管家",
    description: "查天气、理日程、写周报，一站式处理",
    category: "效率办公",
    tags: ["MCP 工具", "效率"],
    icon: "calendar",
    colorTheme: "emerald",
    quickPrompts: [
      {
        title: "出行天气建议",
        prompt: "帮我查一下本周末上海天气，并给出穿衣与出行建议",
        icon: "globe"
      },
      {
        title: "一键整理周报",
        prompt: "帮我把本周完成的需求和下周计划润色成简洁周报",
        icon: "file"
      },
      {
        title: "会议纪要提炼",
        prompt: "帮我总结本周产品需求评审会议的核心结论和待办",
        icon: "book"
      },
      {
        title: "待办优先级排序",
        prompt: "用四象限法帮我排一下今天下午的 4 项工作任务",
        icon: "box"
      }
    ]
  },
  {
    id: "study-buddy",
    name: "个人学习搭子",
    shortName: "个人学习搭子",
    description: "论文精读、概念拆解与面试模拟辅导",
    category: "个人成长",
    tags: ["知识库", "长记忆"],
    icon: "lightbulb",
    colorTheme: "amber",
    quickPrompts: [
      {
        title: "RAG 面试模拟",
        prompt: "面试官问：混合检索 RRF 融合和 Rerank 为什么不能互相替代？",
        icon: "book"
      },
      {
        title: "ReAct 原理拆解",
        prompt: "用大白话讲清楚 Agent 的 ReAct 循环是怎么控制不死循环的",
        icon: "file"
      },
      {
        title: "技术概念速懂",
        prompt: "MCP 协议和传统 Function Calling 到底有什么本质区别？",
        icon: "globe"
      },
      {
        title: "学习路径规划",
        prompt: "帮我制定一份 2 周掌握 Java Agentic RAG 的实战计划",
        icon: "box"
      }
    ]
  }
];

export const INITIAL_SESSIONS: ChatSession[] = [
  {
    id: "session-aftersale",
    title: "比特严选耳机退货咨询",
    agentId: "bit-mall",
    engine: "agent",
    pinned: true,
    group: "today",
    updatedAtLabel: "15:20",
    badgeLabel: "Agent",
    messages: [
      {
        id: "m-1",
        role: "user",
        content: "上周在比特严选买的降噪耳机能退吗？能退就帮我申请。",
        createdAt: "15:19"
      },
      {
        id: "m-2",
        role: "assistant",
        content:
          "查询到您的订单 **#BY20261204**（星云 Pro 降噪耳机）签收未满 7 天，且配件完好，符合七天无理由退货条件 [1][2]。已为您整理好退货申请单，请核对下方信息并确认提交。",
        createdAt: "15:20",
        thinkingDurationSec: 1.8,
        toolSteps: [
          {
            id: "step-1",
            name: "查询订单状态",
            sourceLabel: "MCP 工具",
            status: "done",
            detail: "调用 mall_query_order(userId=current) -> 命中订单 #BY20261204，签收时间 2026-12-06（已签收 5 天）。",
            durationMs: 620
          },
          {
            id: "step-2",
            name: "检索退换货政策",
            sourceLabel: "知识库 RAG",
            status: "done",
            detail: "混合检索命中 2 篇高相关条款：《比特严选七天无理由退货细则》《音频数码类售后验收标准》。",
            durationMs: 1180
          }
        ],
        citations: [
          {
            id: 1,
            title: "比特严选七天无理由退货细则",
            docName: "比特严选售后政策_v3.2.pdf · 第 4 页",
            snippet:
              "自物流签收次日零时起 7 日内，商品主体及原厂包装、配件完好无损，支持在线发起七天无理由退货申请。",
            score: 0.96
          },
          {
            id: 2,
            title: "音频数码类售后验收标准",
            docName: "数码品类售后规范.md · §2.1",
            snippet:
              "头戴式及入耳式降噪耳机未发生人为拆解、进水或外观明显划伤的，均适用七天无理由退货；退回运费由运费险自动抵扣。",
            score: 0.91
          }
        ],
        confirmation: {
          id: "conf-by20261204",
          actionTitle: "提交售后退货申请",
          actionTypeLabel: "写操作",
          fields: [
            { label: "订单编号", value: "BY20261204" },
            { label: "退货商品", value: "星云 Pro 降噪耳机" },
            { label: "退货原因", value: "7 天无理由退货" }
          ],
          status: "pending"
        },
        feedback: null
      }
    ]
  },
  {
    id: "session-expense",
    title: "2026 Q4 差旅报销标准查询",
    agentId: "corp-kb",
    engine: "workflow",
    group: "today",
    updatedAtLabel: "11:05",
    badgeLabel: "极速",
    messages: [
      {
        id: "m-e1",
        role: "user",
        content: "2026 Q4 差旅报销标准怎么算？住宿和餐补上限是多少？",
        createdAt: "11:05"
      },
      {
        id: "m-e2",
        role: "assistant",
        content:
          "根据 2026 年 Q4 财务制度，普通员工出差住宿与餐补标准如下 [1]：\n- **一线城市**（北上广深）：住宿上限 **550 元/晚**，餐补 **120 元/天**\n- **新一线及省会城市**：住宿上限 **420 元/晚**，餐补 **100 元/天**\n- **其他城市**：住宿上限 **320 元/晚**，餐补 **80 元/天**\n\n如因展会或旺季导致超标，需提前在 OA 发起超标备案审批。",
        createdAt: "11:05",
        citations: [
          {
            id: 1,
            title: "2026 Q4 员工差旅及费用报销管理办法",
            docName: "财务制度汇编_2026Q4.pdf · 第 12 页",
            snippet:
              "住宿标准按城市等级分档执行：一线城市 550 元/晚，新一线及省会 420 元/晚，其他城市 320 元/晚；伙食补助实行定额包干。",
            score: 0.98
          }
        ],
        feedback: "up"
      }
    ]
  },
  {
    id: "session-weather",
    title: "周末上海天气与出行建议",
    agentId: "daily-butler",
    engine: "agent",
    group: "today",
    updatedAtLabel: "09:40",
    badgeLabel: "Agent",
    messages: [
      {
        id: "m-w1",
        role: "user",
        content: "帮我查一下本周末上海天气，并给出穿衣与出行建议",
        createdAt: "09:40"
      },
      {
        id: "m-w2",
        role: "assistant",
        content:
          "本周末上海以多云转晴为主，气温 **7℃ ~ 14℃**，微风 2-3 级，空气质量良。白天阳光充足适合户外散步，早晚体感偏凉，建议采用「打底衫 + 轻薄羽绒服/风衣」叠穿。",
        createdAt: "09:40",
        thinkingDurationSec: 1.1,
        toolSteps: [
          {
            id: "step-w1",
            name: "查询城市实时与预报天气",
            sourceLabel: "MCP 工具",
            status: "done",
            detail: "调用 weather_forecast(city=上海, days=3) 成功返回周末逐日预报。",
            durationMs: 480
          }
        ],
        feedback: null
      }
    ]
  },
  {
    id: "session-sb4",
    title: "Spring Boot 4 升级注意事项",
    agentId: "corp-kb",
    engine: "workflow",
    group: "week",
    updatedAtLabel: "周三",
    badgeLabel: "知识库",
    messages: [
      {
        id: "m-s1",
        role: "user",
        content: "团队项目升级 Spring Boot 4 有哪些需要提前排查的改动？",
        createdAt: "周三 16:10"
      },
      {
        id: "m-s2",
        role: "assistant",
        content:
          "结合内部技术升级清单 [1]，建议重点排查三项：\n1. **JDK 基线**：确认编译与运行时均升级至目标 LTS 版本。\n2. **自动装配与依赖对齐**：检查第三方 Starter 是否兼容新包路径与 Jackson 版本。\n3. **观测与健康探针**：验证 Actuator 指标端点和链路追踪拦截器是否正常工作。",
        createdAt: "周三 16:10",
        citations: [
          {
            id: 1,
            title: "工作台架构升级与依赖治理纪要",
            docName: "架构升级手册.md · §3.2",
            snippet:
              "升级 Spring Boot 4.x 前需完成依赖收敛、移除已废弃配置项，并在灰度环境验证 SSE 流式接口与连接池行为。",
            score: 0.93
          }
        ],
        feedback: null
      }
    ]
  },
  {
    id: "session-meeting",
    title: "产品需求评审会议纪要整理",
    agentId: "ragent-all",
    engine: "agent",
    group: "week",
    updatedAtLabel: "周一",
    badgeLabel: "Agent",
    messages: []
  },
  {
    id: "session-headphone",
    title: "降噪耳机横评参数对比",
    agentId: "web-researcher",
    engine: "agent",
    group: "week",
    updatedAtLabel: "12月6日",
    badgeLabel: "联网",
    messages: []
  }
];

export const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: "mem-1",
    content: "偏好简洁分点输出，先给结论再展开细节",
    category: "表达偏好",
    createdAt: "2026-12-08"
  },
  {
    id: "mem-2",
    content: "主要使用 Java / Spring Boot 技术栈，关注 Agentic RAG 生产实践",
    category: "技术背景",
    createdAt: "2026-12-05"
  },
  {
    id: "mem-3",
    content: "常驻城市：上海，差旅以华东和北京为主",
    category: "生活偏好",
    createdAt: "2026-12-02"
  },
  {
    id: "mem-4",
    content: "在比特严选商城常用默认收货地址与电子发票",
    category: "购物偏好",
    createdAt: "2026-11-29"
  }
];

export const INITIAL_KNOWLEDGE_SPACES: KnowledgeSpace[] = [
  {
    id: "kb-work",
    name: "工作制度与手册",
    docCount: 12,
    chunkCount: 342,
    updatedLabel: "2小时前",
    status: "ready",
    color: "blue"
  },
  {
    id: "kb-study",
    name: "个人学习笔记",
    docCount: 28,
    chunkCount: 890,
    updatedLabel: "昨天",
    status: "ready",
    color: "indigo"
  },
  {
    id: "kb-shopping",
    name: "购物与售后凭证",
    docCount: 6,
    chunkCount: 128,
    updatedLabel: "同步中",
    status: "syncing",
    color: "emerald"
  }
];

export const INITIAL_TASK_APPROVALS: TaskApprovalItem[] = [
  {
    id: "task-refund-1",
    conversationId: "session-aftersale",
    messageId: "m-2",
    agentName: "比特严选购物助手",
    actionTitle: "提交售后退货申请",
    summary: "订单 #BY20261204 · 星云 Pro 降噪耳机",
    detailLine: "原因：7 天无理由退货（运费险自动抵扣）",
    status: "pending",
    createdAtLabel: "2 分钟前"
  },
  {
    id: "task-expense-2",
    conversationId: "session-expense",
    messageId: "m-e2",
    agentName: "日常效率管家",
    actionTitle: "发起 12 月上海-北京差旅报销单",
    summary: "住宿 2 晚 + 餐补 3 天 · 合计 ¥1,680.00",
    detailLine: "已核验符合 2026 Q4 一线城市报销标准",
    status: "pending",
    createdAtLabel: "18 分钟前"
  },
  {
    id: "task-weekly-3",
    conversationId: "session-meeting",
    messageId: "m-w3",
    agentName: "深度联网研究员",
    actionTitle: "生成《2026 旗舰降噪耳机横评》报告",
    summary: "已完成 12 篇评测检索，正在汇总参数对比表",
    detailLine: "预计 30 秒内完成并写入个人知识库",
    status: "running",
    createdAtLabel: "进行中"
  }
];

export const INITIAL_AUTOMATIONS: AutomationRule[] = [
  {
    id: "auto-weekly-report",
    title: "每周五 17:00 汇总周报草稿",
    subtitle: "自动读取本周会话与知识库更新",
    enabled: true,
    color: "blue"
  },
  {
    id: "auto-morning-brief",
    title: "每日 08:30 晨间天气与日程简报",
    subtitle: "调用天气 MCP 工具 · 上海",
    enabled: true,
    color: "emerald"
  }
];

export const DEFAULT_EVIDENCE_DETAIL: EvidenceDetail = {
  docId: "doc-aftersale",
  chunkId: "chunk-14",
  docName: "比特严选售后政策_v3.2.pdf",
  pageLabel: "第 4 / 18 页",
  chapterTitle: "第二章 退换货与售后受理细则",
  spaceName: "购物与售后凭证",
  recallChannel: "向量 + 关键词 RRF 召回",
  score: 0.96,
  citationIndex: 1,
  prevParagraph:
    "2.1 平台自营及严选认证商品均遵守国家三包规定。用户在签收商品前建议当面核验外包装完整性；如存在明显破损，可直接拒收并联系在线客服补发。",
  highlightChunk:
    "2.2 七天无理由退货条款：自物流签收次日零时起 7 日内，商品主体及原厂包装、配件完好无损，支持在线发起七天无理由退货申请。音频数码类耳机未发生人为拆解、进水或明显划伤的，退回运费由运费险自动抵扣。",
  nextParagraph:
    "2.3 退款时效说明：仓库完成质检验收后，款项将于 24 小时内原路退回至用户原支付账户；使用优惠券抵扣的部分按平台规则同步返还或作废。"
};

