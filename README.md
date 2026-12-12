<div align="center">

# RRagent Mobile

**面向客服与垂直业务场景的智能体移动应用 · 基于 RAgent 二次开发**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest BDD](https://img.shields.io/badge/BDD-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)

</div>

---

## 项目简介

**RRagent** 是基于 RAgent 架构面向垂直客服、企业知识问答与消费级助手场景深度演进的移动端应用。它将后端的 **Agentic RAG 混合检索**、**ReAct 多步推理**、**MCP 外部工具调用**、**写操作人工确认（Human-in-the-Loop）** 与 **知识图谱** 能力，转化为极简、清爽、零学习成本的移动端交互体验。

### 核心特性

- **双引擎自由切换**：支持「智能体模式（Agent）」自主规划与多步工具调用，以及「极速问答（Workflow）」低延迟知识库直出。
- **可信赖的 RAG 原文溯源**：回答内联 `[1][2]` 引用角标，支持底部溯源抽屉与原文高亮精读，并可针对任意命中段落继续追问。
- **安全的写操作人工确认**：在提交售后退货、差旅报销等写操作前自动弹出确认卡片，支持跨会话任务审批中心集中批复。
- **随身知识胶囊与脉络图谱**：支持拍文档、传本地文档、存网页链接一键入库，直观呈现个人知识脉络与分空间定向提问。
- **语音随行与实时检索**：沉浸式语音交互配合实时知识库命中提示，兼顾口语便捷与专业准确。
- **开箱即用与真实联调双模式**：内置完整交互演示模式，并已完成 `/api/ragent` 后端 HTTP/SSE 契约适配与 BDD 自动化验收测试。

---

## 核心界面一览

### 1. 智能对话、推理与发现

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/app/01-chat-welcome.jpg" width="250" alt="对话首页" /><br/>
      <b>对话首页</b><br/>
      <sub>智能体快捷切换与 2×2 场景推荐</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/app/02-chat-agent-detail.png" width="250" alt="Agent 推理与人工确认" /><br/>
      <b>Agent 推理与人工确认</b><br/>
      <sub>工具调用折叠卡、RAG 溯源与写操作确认</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/app/03-agent-square.png" width="250" alt="智能体发现广场" /><br/>
      <b>智能体发现广场</b><br/>
      <sub>按场景分类浏览并一键开启专属助手</sub>
    </td>
  </tr>
</table>

### 2. 会话管理、偏好设置与随身知识

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/app/04-session-drawer.jpg" width="250" alt="会话历史抽屉" /><br/>
      <b>会话历史抽屉</b><br/>
      <sub>按时间分组、关键词检索与置顶/删除</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/app/05-profile-settings.png" width="250" alt="个人中心与引擎设置" /><br/>
      <b>个人中心与设置</b><br/>
      <sub>Agent / Workflow 双引擎、长期记忆与深浅色主题</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/app/06-knowledge-vault.png" width="250" alt="随身知识胶囊" /><br/>
      <b>随身知识胶囊</b><br/>
      <sub>多源快捷入库、知识脉络图谱与空间管理</sub>
    </td>
  </tr>
</table>

### 3. 任务审批、语音随行与原文精读

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/app/07-agent-tasks-inbox.png" width="250" alt="任务与审批中心" /><br/>
      <b>任务与审批中心</b><br/>
      <sub>跨会话写操作集中批复与定时自动化小管家</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/app/08-voice-companion.png" width="250" alt="语音随行与实时检索" /><br/>
      <b>语音随行与实时检索</b><br/>
      <sub>声波呼吸交互与知识库实时命中提示</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/app/09-doc-evidence-reader.png" width="250" alt="原文证据精读" /><br/>
      <b>原文证据精读</b><br/>
      <sub>命中分块荧光高亮与针对段落一键追问</sub>
    </td>
  </tr>
</table>

---

## 目录结构

```text
RRagent/
├── assets/app/               # 移动端界面展示资源
└── mobile-app/               # C 端移动端前端工程（React + TS + Vite + Tailwind）
    ├── bdd/                  # Gherkin .feature 行为规范与 Vitest BDD 验收测试
    ├── src/
    │   ├── components/       # 对话、工具卡、人工确认、溯源抽屉、发现广场、会话抽屉、个人中心、登录页
    │   ├── services/         # HTTP 信封客户端、Agent/Workflow SSE 流式解析、接口适配层与映射器
    │   ├── stores/           # Zustand 全局状态（支持持久化与 Demo/Live 模式切换）
    │   ├── styles/           # 浅色 / 深色语义化主题变量
    │   └── types/            # TypeScript 领域类型定义
    └── vite.config.ts        # 本地开发端口 5174，代理 /api -> http://localhost:9090
```

---

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 本地运行

```bash
cd mobile-app
npm install
npm run dev
```

启动后访问 `http://127.0.0.1:5174/`：
- 默认进入 **演示模式**，无需启动后端即可体验流式对话、工具调用、RAG 溯源抽屉、人工确认与深浅色主题切换；
- 启动后端服务（默认 `http://localhost:9090`）后，可在 **「我的 -> 接口数据源模式」** 切换至 **真实后端** 登录联调。

### 运行 BDD 验收测试与生产构建

```bash
cd mobile-app

# 运行 BDD 行为测试套件
npm run test:bdd

# 类型检查与生产构建
npm run build
```

---

## 开源协议

本项目基于 [LICENSE](./LICENSE) 协议开源。
