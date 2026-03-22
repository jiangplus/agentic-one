---
title: 针对长时间运行任务的流式传输与异步操作
---
# 针对长时间运行任务的流式传输与异步操作

Agent2Agent (A2A) 协议在设计上明确考虑了处理可能无法立即完成的任务。许多由 AI 驱动的操作通常是长时间运行的，涉及多个步骤，产生增量结果，或需要人工干预。A2A 提供了管理此类异步交互的机制，确保客户端能够有效地接收更新，无论它们是保持持续连接还是以更离线的方式运行。

## 使用服务器发送事件 (SSE) 进行流式传输

对于产生增量结果（如生成长文档或流媒体）或提供持续状态更新的任务，A2A 支持使用服务器发送事件 (SSE) 进行实时通信。当客户端能够与 A2A 服务器保持活动的 HTTP 连接时，这种方法是理想的。

以下关键特性详细说明了如何在 A2A 协议中实现和管理 SSE 流式传输：

- **服务器能力 (Server Capability)：** A2A 服务器必须通过在其智能体卡片中设置 `capabilities.streaming: true` 来指示其对流式传输的支持。

- **发起流 (Initiating a Stream)：** 客户端使用 `SendStreamingMessage` RPC 方法发送初始消息（例如，提示或命令），并同时订阅该任务的更新。

- **服务器响应与连接：** 如果订阅成功，服务器将响应 HTTP 200 OK 状态和 `Content-Type: text/event-stream`。此 HTTP 连接保持打开状态，以便服务器向客户端推送事件。

- **事件结构与类型：** 服务器通过此流发送事件。每个事件的 `data` 字段包含一个 JSON-RPC 2.0 响应对象，通常是一个 `SendStreamingMessageResponse`。`SendStreamingMessageResponse` 的 `result` 字段包含：

    - [`Task`](../4-reference/specification.md#61-task-object)：代表当前的工作状态。
    - [`TaskStatusUpdateEvent`](../4-reference/specification.md#taskstatusupdateevent)：传达任务生命周期状态的变化（例如，从 `working` 到 `input-required` 或 `completed`）。它还提供来自智能体的中间消息。
    - [`TaskArtifactUpdateEvent`](../4-reference/specification.md#taskartifactupdateevent)：交付由任务生成的新产物或更新产物。这用于以分块形式传输大型文件或数据结构，并带有 `append` 和 `lastChunk` 等字段以帮助重新组装。

- **流终止：** 当任务达到终端或中断状态（例如 `COMPLETED`, `FAILED`, `CANCELED`, `REJECTED`, 或 `INPUT_REQUIRED`）时，服务器将关闭流且不再发送更新。

- **重新订阅：** 如果客户端的 SSE 连接在任务仍处于活动状态时过早断开，客户端能够尝试使用 `SubscribeToTask` RPC 方法重新连接到流。

### 何时使用流式传输

使用 SSE 进行流式传输最适合以下场景：

- 对长时间运行的任务进行实时进度监控。
- 增量接收大型结果（产物）。
- 交互式、对话式交换，其中即时反馈或部分响应是有益的。
- 要求从智能体获取低延迟更新的应用程序。

### 协议规范参考

请参考协议规范以了解详细结构：

- [`SendStreamingMessage`](../4-reference/specification.md#72-messagestream)
- [`SubscribeToTask`](../4-reference/specification.md#79-taskssubscribe)

## 针对离线场景的推送通知 (Push Notifications)

对于运行时间非常长的任务（例如持续数分钟、数小时甚至数天），或者当客户端无法或不愿保持持久连接时（如移动客户端或无服务器函数），A2A 支持使用推送通知进行异步更新。这允许 A2A 服务器在发生重大任务更新时主动通知客户端提供的 Webhook。

以下关键特性详细说明了如何在 A2A 协议中实现和管理推送通知：

- **服务器能力：** A2A 服务器必须通过在其智能体卡片中设置 `capabilities.pushNotifications: true` 来指示支持此功能。
- **配置：** 客户端向服务器提供一个 [`PushNotificationConfig`](../4-reference/specification.md#pushnotificationconfig)。此配置通过以下方式提供：
    - 在初始的 `SendMessage` 或 `SendStreamingMessage` 请求中提供，或者
    - 对于现有任务，使用 `CreateTaskPushNotificationConfig` RPC 方法单独提供。
    `PushNotificationConfig` 包括 `url`（HTTPS Webhook URL）、一个可选的 `token`（用于客户端验证）以及可选的 `authentication` 详细信息（用于 A2A 服务器向 Webhook 进行身份验证）。
- **通知触发：** A2A 服务器决定何时发送推送通知，通常是在任务达到重大状态更改时（例如，终端状态、`input-required` 或 `auth-required`）。
- **通知有效载荷：** A2A 协议将 HTTP 正文有效载荷定义为 [`StreamResponse`](../4-reference/specification.md#323-stream-response) 对象，与流式操作中使用的格式匹配。有效载荷包含以下之一：`task`, `message`, `statusUpdate`, 或 `artifactUpdate`。详细结构见 [推送通知有效载荷](../4-reference/specification.md#pushnotificationpayload)。
- **客户端操作：** 在接收到推送通知（并成功验证其真实性）后，客户端通常使用 `GetTask` RPC 方法配合通知中的 `taskId` 来检索完整的、已更新的 `Task` 对象，包括任何新产物。

### 何时使用推送通知

推送通知最适合以下场景：

- 可能需要数分钟、数小时或数天才能完成的运行时间极长的任务。
- 无法或不愿保持持久连接的客户端，如移动应用程序或无服务器函数。
- 客户端仅需要获知重大状态更改而非连续更新的场景。

### 协议规范参考

请参考协议规范以了解详细结构：

- [`CreateTaskPushNotificationConfig`](../4-reference/specification.md#317-create-push-notification-config)
- [`GetTask`](../4-reference/specification.md#76-taskspushnotificationconfigget)

### 客户端推送通知服务

`PushNotificationConfig.url` 中指定的 `url` 指向客户端的推送通知服务。该服务负责接收来自 A2A 服务器的 HTTP POST 通知。其职责包括对传入通知进行身份验证、验证其相关性，并将通知或其内容转发到适当的客户端应用程序逻辑或系统中。

### 推送通知的安全考量

由于推送通知具有异步性和由服务器发起的出站性质，其安全性至关重要。A2A 服务器（发送通知方）和客户端的 Webhook 接收方都负有关键责任。

#### A2A 服务器安全（向客户端 Webhook 发送通知时）

- **Webhook URL 验证：** 服务器不应盲目信任并向客户端提供的任何 URL 发送 POST 请求。恶意客户端可能会提供指向内部服务或无关第三方系统的 URL，从而导致服务器端请求伪造 (SSRF) 攻击，或充当分布式拒绝服务 (DDoS) 放大器。
    - **缓解策略：** 允许列表受信任的域、所有权验证（例如挑战-响应机制）以及网络控制（例如出站防火墙）。
- **向客户端 Webhook 进行身份验证：** A2A 服务器必须按照 `PushNotificationConfig.authentication` 中指定的方案向客户端的 Webhook URL 进行身份验证。常见方案包括持有者令牌 (Bearer Tokens/OAuth 2.0)、API 密钥、HMAC 签名或双向 TLS (mTLS)。

#### 客户端 Webhook 接收方安全（从 A2A 服务器接收通知时）

- **对 A2A 服务器进行身份验证：** Webhook 端点必须严格验证传入通知请求的真实性，以确保它们起源于合法的 A2A 服务器而非冒充者。
    - **验证方法：** 验证签名/令牌（例如，对照 A2A 服务器受信的公钥验证 JWT 签名、HMAC 签名或 API 密钥验证）。此外，如果提供了 `PushNotificationConfig.token`，也要进行验证。
- **防止重放攻击：**
    - **时间戳：** 通知应当包含时间戳。Webhook 应当拒绝过旧的通知。
    - **随机数/唯一 ID：** 对于关键通知，考虑使用唯一的、单次使用的标识符（例如 JWT 的 `jti` 声明或事件 ID）来防止处理重复通知。
- **安全的密钥管理和轮换：** 实施安全的密钥管理实践，包括定期轮换密钥，特别是对于加密密钥。JWKS (JSON Web Key Set) 等协议促进了非对称密钥的密钥轮换。

#### 非对称密钥流程示例 (JWT + JWKS)

1. 客户端创建一个 `PushNotificationConfig`，指定 `authentication.scheme: "Bearer"`，并可能指定预期的 `issuer`（发行者）或 `audience`（受众）用于 JWT。
2. A2A 服务器在发送通知时：
    - 生成一个 JWT，并使用其私钥对其进行签名。JWT 包括 `iss` (issuer), `aud` (audience), `iat` (issued at), `exp` (expires), `jti` (JWT ID) 和 `taskId` 等声明。
    - JWT 标头指示签名算法和密钥 ID (`kid`)。
    - A2A 服务器通过 JWKS 端点使其公钥可用。
3. 客户端 Webhook 在收到通知时：
    - 从 Authorization 标头中提取 JWT。
    - 检查 JWT 标头中的 `kid`（密钥 ID）。
    - 从 A2A 服务器的 JWKS 端点获取相应的公钥（建议缓存密钥）。
    - 使用公钥验证 JWT 签名。
    - 验证声明 (`iss`, `aud`, `iat`, `exp`, `jti`)。
    - 如果提供了 `PushNotificationConfig.token`，则进行检查。

这种针对推送通知的全面的、分层的安全方法有助于确保消息是真实、完整且及时的，从而保护发送方 A2A 服务器和接收方客户端 Webhook 基础设施。
