# language: zh-CN
功能: 发现广场、Workflow 极速问答与会话反馈接口

  作为 RagentV2 C 端用户
  我希望拉取欢迎页推荐问题、浏览并切换智能体、管理双引擎历史会话并对回答点赞点踩
  以便在移动端获得完整的知识库问答与个性化体验

  场景: 加载欢迎页推荐问题与智能体广场列表并激活智能体
    假如 用户已登录
    当 客户端请求随机推荐问题 "/sample-questions/random?limit=4" 与智能体列表 "/agents"
    并且 用户点击激活智能体 "bit-mall"
    那么 客户端应正确解包推荐问题数组与智能体列表，并向 "/agents/bit-mall/activate" 发送 POST 请求

  场景: 消费 Workflow 极速问答 SSE（含思考、正文、标题与完成事件）
    假如 用户切换至 Workflow 极速问答模式
    当 用户向 "/rag/v3/chat" 发起提问且开启 deepThinking=true
    并且 服务端推送 meta、message(think)、message(answer)、title、finish 与 done
    那么 客户端应分别回调思考增量、正文增量、会话标题与完成载荷

  场景: 加载双引擎历史会话并对消息提交或取消反馈
    假如 用户打开会话历史抽屉与消息详情
    当 客户端分别请求 Agent 会话列表与 Workflow 会话列表，并对消息 "msg-100" 先点赞再取消反馈
    那么 客户端应依次调用 "/agent/v1/conversations"、"/conversations"、POST 与 DELETE "/conversations/messages/msg-100/feedback"
