# language: zh-CN
功能: C 端移动 App 鉴权与统一信封解包

  作为 RagentV2 C 端 App 客户端
  我需要在所有后端接口调用中统一附加鉴权 Token 并按标准信封解包数据
  以便安全、一致地处理成功响应、业务异常和登录态过期

  场景: 用户登录后自动保存 Token 并在后续请求携带 Authorization 头
    假如 客户端当前未登录且本地无 Token
    当 用户使用账号 "linzhixia" 和密码 "secret123" 调用登录接口
    并且 后端返回 code 为 "0" 且包含 token "tk-mobile-001"
    那么 本地 Token 应被更新为 "tk-mobile-001"
    并且 随后调用获取当前用户接口 "/user/me" 时请求头应携带原始 "Authorization: tk-mobile-001"

  场景: 后端返回非 "0" 业务错误码时抛出明确的业务异常
    假如 客户端已持有有效 Token "tk-mobile-001"
    当 调用接口时后端返回 HTTP 200 但信封 code 为 "B0001" 且 message 为 "会话不存在"
    那么 客户端应拒绝该请求并抛出错误信息 "会话不存在"

  场景: 后端返回 HTTP 401 或“未登录”消息时自动清空本地登录态
    假如 客户端已持有过期 Token "tk-expired"
    当 调用 "/user/me" 时后端返回 HTTP 401 或业务消息 "用户未登录"
    那么 客户端应自动清空本地 Token 并触发登录态过期回调
