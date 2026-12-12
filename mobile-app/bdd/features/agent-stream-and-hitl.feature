# language: zh-CN
功能: Agent 引擎 SSE 流式对话与写操作人工确认（HITL）

  作为使用智能体模式的 C 端用户
  我希望实时看到思考与 MCP 工具执行进度，并在触发写操作前进行人工确认
  以便安全地完成电商售后、审批提交等真实业务操作

  场景: Agent 推理执行工具后停在写操作人工确认卡片
    假如 用户已登录并处于 Agent 智能体模式
    当 用户发送提问 "上周在比特严选买的降噪耳机能退吗？能退就帮我申请。"
    并且 后端 "/agent/v1/chat" 依次推送 meta、block(tool:running->done)、message(answer)、confirm 与 done 事件
    那么 客户端应记录 conversationId 与 taskId
    并且 应按顺序收到工具调用终态、流式回复正文与包含 messageId 的人工确认载荷

  场景: 用户批准写操作确认后通过 POST 续跑且严禁重复提交
    假如 当前会话停在待确认消息 "msg-hitl-1"
    当 用户点击“确认提交”批准该写操作
    那么 客户端应以 POST JSON 向 "/agent/v1/chat/confirm" 提交 conversationId、messageId 和 approved=true
    并且 完整接收续跑后的正文回复与 finish、done 封尾事件

  场景: 非主动取消情况下缺失 done 封尾帧时明确判定断流异常
    假如 客户端正在消费 Agent SSE 流
    当 连接提前关闭且服务端未发送 event: done
    那么 客户端必须抛出 "连接已中断，本轮回答未完成" 异常
