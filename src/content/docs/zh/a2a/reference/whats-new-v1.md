---
title: A2A 协议 v1.0 的新功能
---
# A2A 协议 v1.0 的新功能

本文档全面介绍了 A2A 协议从 v0.3.0 到 v1.0 的更改。v1.0 版本代表了协议的重大成熟，具有增强的清晰度、更强大的规范和重要的结构改进。

## 重大主题概述

v1.0 版本专注于四个重大主题：

### 1. **协议成熟度与标准化**

- 尽可能利用正式规范标准（RFC 9457, RFC 8785, RFC 7515）
- 严格遵守 REST、gRPC 和 JSON-RPC 绑定的行业标准模式
- 具有显式向后兼容性规则的增强版本控制策略
- 具有协议特定映射的全面错误分类

### 2. **增强的类型安全性与清晰度**

- 移除判别器 `kind` 字段，转而使用基于 JSON 成员的多态
- **重大更改：** 枚举值从 `kebab-case` 更改为 `SCREAMING_SNAKE_CASE`，以符合 ProtoJSON 规范
- 更严格的字段命名约定（JSON 使用 `camelCase`）
- 更精确的时间戳规范（具有毫秒精度的 ISO 8601）
- 具有更清晰的“可选 (Optional) vs 必填 (Required)”语义的定义更好的数据类型

### 3. **改进的开发者体验**

- 重命名操作以确保一致性和清晰度
- 重新组织了代理卡（Agent Card）结构以实现更好的逻辑分组
- 具有版本控制和要求声明的增强扩展机制
- 更显式的服务参数处理（A2A-Version, A2A-Extensions 标头）
- **简化的 ID 格式** - 移除复杂的复合 ID（例如 `tasks/{id}`），转而使用简单的 UUID
- **每个接口的协议版本控制** - 每个 AgentInterface 指定其自己的协议版本，以实现更好的向后兼容性
- **多租户支持** - gRPC 请求中的原生租户作用域支持

### 4. **企业级特性**

- 使用 JWS 和 JSON 规范化进行代理卡签名验证
- 所有三种协议绑定的正式规范，并提供等效性保证
- 具有双向 TLS (mTLS) 支持的增强安全方案声明
- **现代 OAuth 2.0 流程** - 添加了设备代码流程 (RFC 8628)，移除了已废弃的隐式/密码流程
- **PKCE 支持** - 在授权码流程中添加了 `pkce_required` 字段以增强安全性
- 基于游标的分页，用于可扩展的任务列表

---

## 核心操作的行为更改

### 发送消息 (`message/send` → **`SendMessage`**)

**v0.3.0 行为：**

- 操作名为 `message/send`
- 对于何时返回 `Task` vs `Message` 的规范不够正式

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`SendMessage`**
- **✅ 已澄清：** 更精确地规定了 Task vs Message 的返回语义

### 发送流式消息 (`message/stream` → **`SendStreamingMessage`**)

**v0.3.0 行为：**

- 操作名为 `message/stream`
- 流事件具有 `kind` 判别器字段

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`SendStreamingMessage`**
- **✅ 重大更改：** 流事件不再具有 `kind` 字段
    - 使用 JSON 成员名称来区分 `TaskStatusUpdateEvent` 和 `TaskArtifactUpdateEvent`
- **✅ 已移除：** 从 TaskStatusUpdateEvent 中移除了 `final` 布尔字段。转而利用协议绑定特定的流关闭机制。
- **✅ 已澄清：** 允许并行的多个流；所有流都接收相同的有序事件

### 获取任务 (`tasks/get` → **`GetTask`**)

**v0.3.0 行为：**

- 操作名为 `tasks/get`
- 返回带有状态、产物及可选历史记录的任务
- 关于“包含历史记录”的含义不够正式

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`GetTask`**
- **✅ 新增：** Task 对象中添加了 `createdAt` 和 `lastModified` 时间戳字段
- **✅ 已澄清：** 更精确地规定了包含历史记录的行为
- **✅ 新增：** Task 对象现在在消息和产物中包含 `extensions[]` 数组
- **✅ 已澄清：** 身份验证/授权作用域 - 服务器必须仅返回对调用者可见的任务

### 列出任务 (`tasks/list` → **`ListTasks`**)

**v0.3.0 行为：**

- 操作名为 `tasks/list`
- 仅在 gRPC 和 REST 中可用
- 使用页码的简单分页

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`ListTasks`**
- **✅ 重大更改：** 更改为基于游标的分页以提高可扩展性
    - 请求：`cursor`（来自上一次响应的不透明令牌）、`limit`（最大结果数）
    - 响应：`tasks[]`、`nextCursor`（用于下一页）
- **✅ 新增：** 具有更显式规范的增强过滤功能
- **✅ 已澄清：** 任务可见性作用域仅限于经过身份验证的调用者

### 取消任务 (`tasks/cancel` → **`CancelTask`**)

**v0.3.0 行为：**

- 操作名为 `tasks/cancel`
- 带有 taskId 的请求，返回 Task

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`CancelTask`**
- **✅ 已澄清：** 更精确地规定了何时允许取消
- **✅ 已澄清：** 取消场景下的任务状态转换

### 获取代理卡 (Well-known URI 和 **`GetExtendedAgentCard`**)

**v0.3.0 行为：**

- 通过 `/.well-known/agent-card.json` 进行发现
- 通过 `agent/getAuthenticatedExtendedCard` 获取扩展卡
- 顶层具有 `supportsAuthenticatedExtendedCard` 布尔值

**v1.0 更改：**

- **✅ 已重命名：** `agent/getAuthenticatedExtendedCard` → **`GetExtendedAgentCard`**
- **✅ 重大更改：** `supportsAuthenticatedExtendedCard` 移动到 `capabilities.extendedAgentCard`
- **✅ 新增：** 澄清了代理卡签名的规范化 (RFC 8785)
- **✅ 重大更改：** `protocolVersion` 从 AgentCard 移动到各个 AgentInterface 对象中
- **✅ 重大更改：** `preferredTransport` 和 `additionalInterfaces` 合并到 `supportedInterfaces[]` 中
    - 每个接口都有 `url`、`protocolBinding` 和 `protocolVersion`

### 订阅任务 (`tasks/resubscribe` → **`SubscribeToTask`**)

**v0.3.0 行为：**

- 使用 `tasks/resubscribe` 重新连接中断的 SSE 流
- 回填行为取决于具体实现

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`SubscribeToTask`**
- **✅ 已澄清：** 流式订阅生命周期的正式规范
- **✅ 已澄清：** 任务达到终止状态时的流关闭行为
- **✅ 已澄清：** 每个任务支持多个并发订阅

### 推送通知操作

**v0.3.0 操作：**

- `tasks/pushNotificationConfig/set`
- `tasks/pushNotificationConfig/get`
- `tasks/pushNotificationConfig/list`
- `tasks/pushNotificationConfig/delete`

**v1.0 更改：**

- **✅ 已重命名：** 操作现在为 **`CreatePushNotificationConfig`**、**`GetPushNotificationConfig`**、**`ListPushNotificationConfigs`**、**`DeletePushNotificationConfig`**
- **✅ 新增：** PushNotificationConfig 中添加了 `createdAt` 时间戳字段
- **✅ 已澄清：** 推送通知负载现在使用 StreamResponse 格式

### 新增：多租户支持

**v0.3.0：**

- 协议中没有原生的多租户支持
- 租户通过身份验证或 URL 路径隐式处理

**v1.0 更改：**

- **✅ 新增：** 所有 gRPC 请求消息中添加了 `tenant` 字段
- **✅ 新增：** `AgentInterface` 中添加了 `tenant` 字段以指定默认租户
- **✅ 已澄清：** 租户可以按请求提供，也可以从 AgentInterface 继承
- **✅ 用例：** 使代理能够从单个端点为多个组织提供服务

**示例：**

```protobuf
// 表示 SendMessage 方法的请求。
message SendMessageRequest {
  // 可选租户，作为路径参数提供。
  string tenant = 4;
  // 要发送给代理的消息。
  Message message = 1 [(google.api.field_behavior) = REQUIRED];
  // 发送请求的配置。
  SendMessageConfiguration configuration = 2;
  // 用于传递额外上下文或参数的灵活键值映射。
  google.protobuf.Struct metadata = 3;
}
```

### 协议简化

#### ID 格式简化 (#1389)

**v0.3.0：**

- 某些操作使用复杂的复合 ID，如 `tasks/{taskId}`
- 要求客户端/服务器构造/解析资源名称

**v1.0 更改：**

- **✅ 重大更改：** 所有 ID 现在都是简单的字面量
- **✅ 重大更改：** 之前使用复合 ID 的操作现在将父 ID 和资源 ID 分开
    - 示例：`tasks/{taskId}/pushNotificationConfigs/{configId}` → 分开的 `task_id` 和 `config_id` 字段
- **✅ 益处：** 实施更简单 - ID 直接映射到数据库键

#### HTTP URL 路径简化 (#1269)

**v0.3.0：**

- HTTP+JSON 绑定在 URL 中使用 `/v1/` 前缀
- 示例：`POST /v1/message:send`

**v1.0 更改：**

- **✅ 重大更改：** 从 HTTP+JSON URL 路径中移除了 `/v1` 前缀
- **✅ 新增：** 示例：`POST /message:send`、`GET /tasks/{id}`
- **✅ 理由：** 转而在 `AgentInterface.protocolVersion` 字段中指定版本
- **✅ 益处：** URL 更简洁，在接口级别管理版本

---

## 核心模型对象的结构更改

### Task 对象

**已移除字段：**

- ⛔ `kind`：判别器字段已移除（以前始终为 "task"）

### TaskStatus 对象

**已修改字段：**

- ✅ `state`：**重大更改** - 枚举值从小写更改为带有 `TASK_STATE_` 前缀的 `SCREAMING_SNAKE_CASE`
    - v0.3.0：`"submitted"`, `"working"`, `"completed"`, `"failed"`, `"canceled"`, `"rejected"`, `"input-required"`, `"auth-required"`
    - v1.0：`"TASK_STATE_SUBMITTED"`, `"TASK_STATE_WORKING"`, `"TASK_STATE_COMPLETED"`, `"TASK_STATE_FAILED"`, `"TASK_STATE_CANCELED"`, `"TASK_STATE_REJECTED"`, `"TASK_STATE_INPUT_REQUIRED"`, `"TASK_STATE_AUTH_REQUIRED"`
- ✅ `timestamp`：现在显式规定为具有毫秒精度的 ISO 8601 UTC (YYYY-MM-DDTHH:mm:ss.sssZ)

**已移除字段：**

- 无

**迁移示例：**

```json
// v0.3.0
{
  "status": {
    "state": "completed",
    "timestamp": "2024-03-15T10:15:00Z"
  }
}

// v1.0
{
  "status": {
    "state": "TASK_STATE_COMPLETED",
    "timestamp": "2024-03-15T10:15:00.000Z"
  }
}
```

### Message 对象

**已添加字段：**

- ✅ `extensions[]`：适用于此消息的扩展 URI 数组

**已修改字段：**

- ✅ `role`：**重大更改** - 枚举值从小写更改为带有 `ROLE_` 前缀的 `SCREAMING_SNAKE_CASE`
    - v0.3.0：`"user"`, `"agent"`
    - v1.0：`"ROLE_USER"`, `"ROLE_AGENT"`

**迁移示例：**

```json
// v0.3.0
{
  "role": "user",
  "parts": [{"kind": "text", "text": "Hello"}]
}

// v1.0
{
  "role": "ROLE_USER",
  "parts": [{"text": "Hello"}],
}
```

**行为更改：**

- Parts 数组现在使用基于成员的判别，而不是 `kind` 字段

### Part 对象

**重大更改 - 完全重新设计：**

Part 结构在 v1.0 中进行了完全重新设计。不再使用单独的 TextPart、FilePart 和 DataPart 消息类型，现在只有一个统一的 `Part` 消息。

**v0.3.0 结构（单独类型）：**

```json
// 文本示例
{
  "kind": "text",
  "text": "Hello world"
}

// 文件示例
{
  "kind": "file",
  "file": {
    "fileWithUri": "https://example.com/doc.pdf",
    "mimeType": "application/pdf"
  }
}

// 数据示例
{
  "kind": "data",
  "data": {"key": "value"}
}
```

**v1.0 结构（统一 Part）：**

```json
// 文本示例
{
  "text": "Hello world",
  "mediaType": "text/plain"
}

// 带有 URL 的文件示例
{
  "url": "https://example.com/doc.pdf",
  "filename": "doc.pdf",
  "mediaType": "application/pdf"
}

// 带有原始字节的文件示例
{
  "raw": "base64encodedcontent==",
  "filename": "image.png",
  "mediaType": "image/png"
}

// 数据示例
{
  "data": {"key": "value"},
  "mediaType": "application/json"
}
```

**更改：**

- ⛔ **已移除：** 单独的 `TextPart`、`FilePart` 和 `DataPart` 类型
- ⛔ **已移除：** `kind` 判别器字段
- ⛔ **已移除：** 嵌套的 `file` 对象结构
- ✅ **新增：** 具有 `oneof content` 字段的单个统一 `Part` 消息
- ✅ **新增：** 内容类型取决于存在的字段：`text`、`raw`、`url` 或 `data`
- ✅ **新增：** `mediaType` 字段（替换 `mimeType`）- 适用于所有部分类型
- ✅ **新增：** `filename` 字段 - 适用于所有部分类型（不仅仅是文件）
- ✅ **新增：** 用于内联二进制内容的 `raw` 字段（JSON 中为 base64）
- ✅ **新增：** 用于文件引用的 `url` 字段（替换 `file.fileWithUri`）

**迁移示例：**

```typescript
// v0.3.0
const textPart = { kind: "text", text: "Hello" };
const filePart = { kind: "file", file: { fileWithUri: "https://...", mimeType: "image/png" } };
const dataPart = { kind: "data", data: { key: "value" } };

// v1.0
const textPart = { text: "Hello", mediaType: "text/plain" };
const filePart = { url: "https://...", mediaType: "image/png", filename: "image.png" };
const dataPart = { data: { key: "value" }, mediaType: "application/json" };

// 判别方式从 kind 字段更改为成员是否存在
if (part.kind === "text") { ... }  // v0.3.0
if ("text" in part) { ... }        // v1.0
```

### Artifact 对象

**已添加字段：**

- ✅ `extensions[]`：扩展 URI 数组

**已修改字段：**

- ✅ `parts[]`：现在使用基于成员的 Part 判别（参见上面的 Part 更改）

### AgentCard 对象

**已添加字段：**

- ✅ `supportedInterfaces[]`：`AgentInterface` 对象数组

**已移除字段：**

- ⛔ `protocolVersion`：从 AgentCard 中移除（现在位于每个 AgentInterface 中）
- ⛔ `preferredTransport`：并入 `supportedInterfaces`
- ⛔ `additionalInterfaces`：并入 `supportedInterfaces`
- ⛔ `supportsAuthenticatedExtendedCard`：移动到 `capabilities.extendedAgentCard`
- ⛔ `url`：主要端点现在位于 `supportedInterfaces[0].url`

**结构示例：**

**v0.3.0：**

```json
{
  "protocolVersion": "0.3",
  "url": "https://agent.example.com/a2a",
  "preferredTransport": "JSONRPC",
  "supportsAuthenticatedExtendedCard": true,
  "additionalInterfaces": [...]
}
```

**v1.0：**

```json
{
  "supportedInterfaces": [
    {
      "url": "https://agent.example.com/a2a",
      "protocolBinding": "JSONRPC",
      "protocolVersion": "1.0"
    }
  ],
  "capabilities": {
    "extendedAgentCard": true
  },
  "signatures": [...]
}
```

### AgentCapabilities 对象

**已移除字段：**

- ⛔ `stateTransitionHistory` - 已移除，因为尚无为此功能提供 API 实现

**理由：**

`stateTransitionHistory` 能力标志具有误导性，因为 v1.0 没有相应的 API 来：

- 在 Task 对象中存储状态历史记录
- 通过 Get/List 操作检索状态历史记录
- 查询历史状态转换

此能力可能会在具有适当实现的未来版本中重新引入。

**已修改字段：**

- ✅ `extendedAgentCard`：从顶层 `supportsAuthenticatedExtendedCard` 字段移动至此

### PushNotificationConfig 对象

**已添加字段：**

- ✅ `configId`：配置的唯一标识符
- ✅ `createdAt`：时间戳 - 配置创建时间

**已修改字段：**

- ✅ `authentication`：增强的 PushNotificationAuthenticationInfo 结构

### 流事件对象

**TaskStatusUpdateEvent：**

**v0.3.0：**

```json
{
  "kind": "taskStatusUpdate",
  "taskId": "...",
  "contextId": "...",
  "status": {...},
  "final": true
}
```

**v1.0：**

```json
{
  "taskStatusUpdate": {
    "taskId": "...",
    "contextId": "...",
    "status": {...}
  }
}
```

**更改：**

- ⛔ **已移除：** `kind` 判别器
- ⛔ **已移除：** `final` 布尔字段（流关闭即表示完成）
- ✅ **新模式：** 事件类型由 JSON 成员名称决定（`taskStatusUpdate` 或 `taskArtifactUpdate`）
- ✅ **已澄清：** 终止状态由协议特定的流关闭机制指示

**TaskArtifactUpdateEvent：**

**v0.3.0：**

```json
{
  "kind": "taskArtifactUpdate",
  "taskId": "...",
  "contextId": "...",
  "artifact": {...}
}
```

**v1.0：**

```json
{
  "taskArtifactUpdate": {
    "taskId": "...",
    "contextId": "...",
    "artifact": {...},
    "index": 0
  }
}
```

**更改：**

- ⛔ **已移除：** `kind` 判别器
- ✅ **新模式：** 封装在 `taskArtifactUpdate` 对象中
- ✅ **新增：** `index` 字段指示产物在任务产物数组中的位置

### OAuth 2.0 安全更新 (#1303)

v1.0 根据 OAuth 2.0 安全最佳当前实践 (BCP) 对 OAuth 2.0 支持进行了现代化改造。

**已移除流程（OAuth BCP 已弃用）：**

- ⛔ `ImplicitOAuthFlow` - 由于浏览器历史记录/日志中的令牌泄露风险而被弃用
- ⛔ `PasswordOAuthFlow` - 由于凭证暴露风险而被弃用

**新增流程：**

- ✅ `DeviceCodeOAuthFlow` (RFC 8628) - 适用于 CLI 工具、IoT 设备和输入受限的场景
    - 提供 `device_authorization_url` 端点
    - 支持 `verification_uri`、`user_code` 模式
    - 非常适合无头环境

**增强安全性：**

- ✅ 向 `AuthorizationCodeOAuthFlow` (RFC 7636) 添加了 `pkce_required` 字段
    - 指示是否强制要求 PKCE (Proof Key for Code Exchange)
    - 防止授权码拦截攻击
    - 建议所有 OAuth 客户端使用，公共客户端必须使用

**迁移指南：**

```typescript
// v0.3.0 - 隐式流程 (现已移除)
{
  "implicitFlow": {
    "authorizationUrl": "https://auth.example.com/authorize",
    "scopes": {"read": "Read access"}
  }
}

// v1.0 - 改为使用带有 PKCE 的授权码流程
{
  "authorizationCodeFlow": {
    "authorizationUrl": "https://auth.example.com/authorize",
    "tokenUrl": "https://auth.example.com/token",
    "pkceRequired": true,
    "scopes": {"read": "Read access"}
  }
}
```

---

## 对其他规范的新依赖项

v1.0 引入了对行业标准规范的几项新正式依赖：

### 新增规范

#### ✅ RFC 9457 - HTTP API 问题详情 (Problem Details)

- **目的：** 标准化错误响应格式
- **用法：** HTTP+JSON 绑定的错误响应
- **影响：** REST API 中更一致、机器可读的错误处理

#### ✅ RFC 8785 - JSON 规范化方案 (JCS)

- **目的：** 用于签名的确定性 JSON 序列化
- **用法：** 代理卡签名验证
- **影响：** 支持代理卡完整性的加密验证
- **详情：** 在 JWS 签名之前使用的规范形式（排除 `signatures` 字段）

#### ✅ RFC 7515 - JSON Web Signature (JWS)

- **目的：** 加密签名标准
- **用法：** 代理卡 `signatures` 字段
- **影响：** 用于信任验证的行业标准签名格式
- **详情：** 支持通过 `jku` 或受信任密钥库进行公钥检索的分离签名

#### ✅ Google API 设计指南

- **目的：** gRPC 最佳实践和惯例
- **用法：** gRPC 绑定设计模式
- **影响：** 更好地符合 gRPC 生态系统预期

#### ✅ ISO 8601

- **目的：** 时间戳格式标准
- **用法：** 所有时间戳字段 (createdAt, lastModified, timestamp)
- **影响：** 显式格式要求：具有毫秒精度的 UTC (YYYY-MM-DDTHH:mm:ss.sssZ)

### 现有依赖项（保留自 v0.3.0）

- JSON-RPC 2.0
- gRPC / Protocol Buffers 3
- HTTP/HTTPS (各种 RFC)
- 服务器发送事件 (SSE) - W3C 规范
- RFC 8615 - Well-known URI
- OAuth 2.0, OpenID Connect (用于身份验证)
- TLS (建议使用 RFC 8446)

### 互补协议

**模型上下文协议 (Model Context Protocol, MCP)：**

- 关系澄清：MCP 处理工具/资源集成，A2A 处理代理间协作
- 协议是互补的，而非竞争关系
- 代理可以针对不同用例支持这两种协议

---

## 对开发者的影响

### 需要更新代码的重大更改

#### 1. 部分类型统一 (关键影响)

最重要的重大更改：TextPart、FilePart 和 DataPart 类型已被移除，取而代之的是单个统一的 Part 结构。

**之前 (v0.3.0)：**

```typescript
// 带有 kind 判别器的单独类型
if (part.kind === "text") {
  return part.text;
} else if (part.kind === "file") {
  if (part.file.fileWithUri) {
    return fetchFile(part.file.fileWithUri);
  } else {
    return part.file.fileWithBytes;
  }
} else if (part.kind === "data") {
  return part.data;
}
```

**之后 (v1.0)：**

```typescript
// 带有 oneof content 的统一 Part
if ("text" in part) {
  return part.text;
} else if ("url" in part) {
  return fetchFile(part.url);
} else if ("raw" in part) {
  return decodeBase64(part.raw);
} else if ("data" in part) {
  return part.data;
}
```

#### 2. 流事件判别模式 (高影响)

流事件从基于 kind 的判别更改为基于封装对象的判别：

**之前 (v0.3.0)：**

```typescript
if (event.kind === "taskStatusUpdate") {
  handleStatusUpdate(event);
} else if (event.kind === "taskArtifactUpdate") {
  handleArtifactUpdate(event);
}
```

**之后 (v1.0)：**

```typescript
if ("taskStatusUpdate" in event) {
  handleStatusUpdate(event.taskStatusUpdate);
} else if ("taskArtifactUpdate" in event) {
  handleArtifactUpdate(event.taskArtifactUpdate);
}
```

#### 3. 代理卡结构 (高影响)

代理发现和能力检查需要更新：

**之前 (v0.3.0)：**

```typescript
const endpoint = agentCard.url;
const transport = agentCard.preferredTransport;
const supportsExtended = agentCard.supportsAuthenticatedExtendedCard;
```

**之后 (v1.0)：**

```typescript
const primaryInterface = agentCard.supportedInterfaces[0];
const endpoint = primaryInterface.url;
const transport = primaryInterface.protocolBinding;
const supportsExtended = agentCard.capabilities.extendedAgentCard;
```

#### 4. 分页 (中影响)

列出任务 (List Tasks) 的实现必须从基于页码切换到基于游标：

**之前 (v0.3.0)：**

```typescript
const response = await listTasks({ page: 1, perPage: 50 });
```

**之后 (v1.0)：**

```typescript
let cursor = undefined;
do {
  const response = await listTasks({ cursor, limit: 50 });
  // 处理 response.tasks
  cursor = response.nextCursor;
} while (cursor);
```

#### 5. 枚举值更改 (高影响)

所有枚举值现在都使用带有类型前缀的 SCREAMING_SNAKE_CASE：

**TaskState：**

```typescript
// v0.3.0
if (task.status.state === "completed") { ... }
if (task.status.state === "input-required") { ... }

// v1.0
if (task.status.state === "TASK_STATE_COMPLETED") { ... }
if (task.status.state === "TASK_STATE_INPUT_REQUIRED") { ... }
```

**MessageRole：**

```typescript
// v0.3.0
const message = { role: "user", parts: [...] };

// v1.0
const message = { role: "ROLE_USER", parts: [...] };
```

**完整映射：**

- `"submitted"` → `"TASK_STATE_SUBMITTED"`
- `"working"` → `"TASK_STATE_WORKING"`
- `"completed"` → `"TASK_STATE_COMPLETED"`
- `"failed"` → `"TASK_STATE_FAILED"`
- `"canceled"` → `"TASK_STATE_CANCELED"`
- `"rejected"` → `"TASK_STATE_REJECTED"`
- `"input-required"` → `"TASK_STATE_INPUT_REQUIRED"`
- `"auth-required"` → `"TASK_STATE_AUTH_REQUIRED"`
- `"user"` → `"ROLE_USER"`
- `"agent"` → `"ROLE_AGENT"`

#### 6. 字段名称更改 (低影响)

- `file.mimeType` → `mediaType`
- 操作名称（在过渡期间提供别名）

### 可利用的新能力

#### 1. 执行模式控制

```typescript
// 等待任务完成 (默认)
const result = await sendMessage(message, { returnImmediately: false });

// 立即返回，稍后轮询
const task = await sendMessage(message, { returnImmediately: true });
```

#### 2. 代理卡签名验证

```typescript
if (agentCard.signatures && agentCard.signatures.length > 0) {
  const verified = await verifyAgentCardSignature(agentCard);
  if (!verified) {
    throw new Error("Agent Card signature verification failed");
  }
}
```

#### 3. 扩展要求

```typescript
const requiredExtensions = agentCard.extensions
  .filter(ext => ext.required)
  .map(ext => ext.uri);

// 检查客户端是否支持所有必填扩展
if (!clientSupportsAll(requiredExtensions)) {
  throw new Error("Missing required extension support");
}
```

#### 4. 增强的时间戳跟踪

```typescript
const taskAge = Date.now() - new Date(task.createdAt).getTime();
const timeSinceUpdate = Date.now() - new Date(task.lastModified).getTime();
```

#### 5. 版本协商

```typescript
// 客户端发送 A2A-Version 标头
headers["A2A-Version"] = "1.0";

// 服务器验证，如果不支持则拒绝
if (!supportedVersions.includes(requestedVersion)) {
  throw new VersionNotSupportedError();
}
```

### 建议的迁移策略

#### 第一阶段：兼容层

1. 添加对解析旧版和新版判别器模式的支持
2. 实现基于协议版本的版本检测
3. 在过渡期间支持两种代理卡结构

#### 第二阶段：双重支持

1. 更新所有 API 以发出 v1.0 格式
2. 为 v0.3.0 维护向后兼容的读取器
3. 添加 A2A-Version 标头处理
4. 在旧版基于页码的分页旁实现基于游标的分页

#### 第三阶段：仅支持 v1.0

1. 弃用 v0.3.0 兼容性代码
2. 移除旧版判别器解析
3. 移除基于页码的分页
4. 清理双格式支持代码

#### 向后兼容策略 (#1401)

v1.0 引入了一种正式的协议版本控制方法，支持 SDK 向后兼容。

**每个接口的协议版本：**

- 每个 `AgentInterface` 现在指定其自己的 `protocolVersion` 字段
- 代理可以通过暴露多个接口来同时支持多个协议版本
- 客户端通过从代理卡中选择合适的接口来协商版本

**SDK 实现模式：**

```typescript
// SDK 可以支持多个协议版本
class A2AClient {
  async connect(agentCardUrl: string) {
    const card = await this.getAgentCard(agentCardUrl);

    // 找到最佳匹配的接口
    const interface = card.supportedInterfaces.find(i =>
      this.supportedVersions.includes(i.protocolVersion)
    );

    if (!interface) {
      throw new Error("No compatible protocol version");
    }

    // 使用特定版本的适配器
    return this.createAdapter(interface.protocolVersion, interface);
  }
}
```

**益处：**

- SDK 可以维持对多个协议版本的支持
- 代理可以通过同时支持新旧版本来逐步迁移
- 客户端自动选择最佳兼容版本
- 支持平滑弃用旧协议版本

### 测试注意事项

- 使用 v0.3.0 和 v1.0 格式的数据进行测试
- 验证代理卡签名验证
- 测试基于游标分页的边缘情况（空结果、单页等）
- 验证对新错误类型的正确处理
- 测试扩展要求验证

### 建议优先级

#### 关键 (立即执行)

- 更新 Part 和流事件解析（判别器模式）
- 更新代理卡解析（结构更改）
- 向所有请求添加 A2A-Version 标头

#### 高 (1 个月内)

- 实现基于游标的分页
- 更新枚举值处理（state 字段）
- 添加对 `return_immediately` 参数的支持

#### 中 (3 个月内)

- 实现代理卡签名验证
- 添加扩展要求检查
- 将时间戳处理更新为 ISO 8601 格式
- 实现新的错误类型

#### 低 (可选)

- 添加 `createdAt`/`lastModified` 时间戳跟踪
- 利用增强的元数据能力
- 实现双向 TLS 身份验证支持

---

## 结论

A2A 协议 v1.0 在保持 v0.3.0 核心架构原则的同时，在协议成熟度方面迈出了重要一步。这些更改专注于标准化、类型安全和企业就绪，虽然要求开发者更新其实施，但作为回报，提供了更清晰的规范和更好的开发者体验。

重大更改虽然需要更新代码，但实施起来非常直接，并能提高代码清晰度。围绕版本控制、签名和增强扩展的新能力为 v1.x 系列的未来协议演进提供了坚实的基础。

开发者应规划分阶段迁移策略，优先处理关键的重大更改，同时逐步采用新能力。
