---
title: Agent2Agent (A2A) 协议规范 (发布候选版 v1.0)
---
# Agent2Agent (A2A) 协议规范 (发布候选版 v1.0)

??? note "**最新发布版本** [`0.3.0`](https://a2a-protocol.org/v0.3.0/specification)"

    **历史版本**

    - [`0.2.6`](https://a2a-protocol.org/v0.2.6/specification)
    - [`0.2.5`](https://a2a-protocol.org/v0.2.5/specification)
    - [`0.2.4`](https://a2a-protocol.org/v0.2.4/specification)
    - [`0.2.0`](https://a2a-protocol.org/v0.2.0/specification)
    - [`0.1.0`](https://a2a-protocol.org/v0.1.0/specification)

有关版本之间的更改，请参阅 [发布说明](https://github.com/a2aproject/A2A/releases)。

## 1. 简介

Agent2Agent (A2A) 协议是一个开放标准，旨在促进独立的、潜在不透明的 AI 智能体（Agent）系统之间的通信和互操作性。在智能体可能使用不同框架、语言或由不同供应商构建的生态系统中，A2A 提供了一种通用的语言和交互模型。

本文档提供了 A2A 协议的详细技术规范。其主要目标是使智能体能够：

- 发现彼此的能力。
- 协商交互模式（文本、文件、结构化数据）。
- 管理协作任务。
- 安全地交换信息以实现用户目标，**而无需访问彼此的内部状态、内存或工具。**

### 1.1. A2A 的关键目标

- **互操作性：** 弥合不同智能体系统之间的通信鸿沟。
- **协作：** 使智能体能够委派任务、交换上下文并共同处理复杂的用户请求。
- **发现：** 允许智能体动态发现并理解其他智能体的能力。
- **灵活性：** 支持多种交互模式，包括同步请求/响应、实时更新流以及用于长时间运行任务的异步推送通知。
- **安全：** 促进适用于企业环境的安全通信模式，依赖标准 Web 安全实践。
- **异步性：** 原生支持长时间运行的任务以及可能涉及人机交互（human-in-the-loop）场景的交互。

### 1.2. 指导原则

- **简单：** 重用现有的、易于理解的标准（HTTP、JSON-RPC 2.0、Server-Sent Events）。
- **企业就绪：** 通过与既有的企业实践保持一致，解决身份验证、授权、安全、隐私、追踪和监控问题。
- **异步优先：** 专为（潜在的）长时间运行任务和人机交互而设计。
- **模式无关：** 支持交换多种内容类型，包括文本、音频/视频（通过文件引用）、结构化数据/表单，以及潜在的嵌入式 UI 组件（例如，部分引用的 iframe）。
- **不透明执行：** 智能体基于声明的能力和交换的信息进行协作，而无需共享其内部思想、计划或工具实现。

要更广泛地了解 A2A 的目的和好处，请参阅 [什么是 A2A？](../1-getting-started/what-is-a2a.zh.md)。

### 1.3. 规范结构

本规范组织为三个不同的层，共同提供完整的协议定义：

```mermaid
graph TB
    subgraph L1 ["A2A 数据模型"]
        direction LR
        A[Task] ~~~ B[Message] ~~~ C[AgentCard] ~~~ D[Part] ~~~ E[Artifact] ~~~ F[Extension]
    end

    subgraph L2 ["A2A 操作"]
        direction LR
        G[Send Message] ~~~ H[Stream Message] ~~~ I[Get Task] ~~~ J[List Tasks] ~~~ K[Cancel Task] ~~~ L[Get Agent Card]
    end

    subgraph L3 ["协议绑定"]
        direction LR
        M[JSON-RPC Methods] ~~~ N[gRPC RPCs] ~~~ O[HTTP/REST Endpoints] ~~~ P[Custom Bindings]
    end

    %% 层级间依赖
    L1 --> L2
    L2 --> L3


    style A fill:#e1f5fe
    style B fill:#e1f5fe
    style C fill:#e1f5fe
    style D fill:#e1f5fe
    style E fill:#e1f5fe
    style F fill:#e1f5fe

    style G fill:#f3e5f5
    style H fill:#f3e5f5
    style I fill:#f3e5f5
    style J fill:#f3e5f5
    style K fill:#f3e5f5
    style L fill:#f3e5f5

    style M fill:#e8f5e8
    style N fill:#e8f5e8
    style O fill:#e8f5e8

    style L1 fill:#f0f8ff,stroke:#333,stroke-width:2px
    style L2 fill:#faf0ff,stroke:#333,stroke-width:2px
    style L3 fill:#f0fff0,stroke:#333,stroke-width:2px
```

**第 1 层：规范数据模型 (Canonical Data Model)** 定义了所有 A2A 实现必须理解的核心数据结构和消息格式。这些是表达为 Protocol Buffer 消息的协议无关定义。

**第 2 层：抽象操作 (Abstract Operations)** 描述了 A2A 智能体必须支持的基本能力和行为，与其在特定协议上的暴露方式无关。

**第 3 层：协议绑定 (Protocol Bindings)** 提供了抽象操作和数据结构到特定协议绑定（JSON-RPC、gRPC、HTTP/REST）的具体映射，包括方法名称、端点模式和协议特定的行为。

这种分层方法确保了：

- 核心语义在所有协议绑定中保持一致
- 可以添加新的协议绑定而无需更改基本数据模型
- 开发人员可以独立于绑定关注点来思考 A2A 操作
- 通过对规范数据模型的共同理解来维持互操作性

### 1.4 规范内容

除了本文档中定义的协议要求外，文件 `spec/a2a.proto` 是所有协议数据对象和请求/响应消息的唯一权威规范定义。为了方便工具和网站使用，可能会发布生成的 JSON 产物（`spec/a2a.json`，在构建时产生且不提交），但它是非规范的构建产物。SDK 语言绑定、架构和任何其他派生形式**必须**从 proto 重新生成（直接或通过代码生成），而不是手动编辑。

**变更控制和弃用生命周期：**

- 引入：当重命名 proto 消息或字段时，将添加新名称，而现有已发布的名称仍可使用，但标记为弃用，直到下一个主要版本发布。
- 文档：引入重大中断性变更时，必须通过辅助文档提供迁移指南。
- 锚点：必须保留旧版文档锚点（作为隐藏的 HTML 锚点），以避免破坏入站链接。
- SDK/架构别名：SDK 和 JSON 架构应提供弃用的别名类型/定义，以保持向后兼容性。
- 移除：弃用的名称在引入其替代品后的下一个主要版本之前不应移除。

**自动化生成：**

文档构建过程会即时生成 `specification/json/a2a.json`（该文件不在源控制中跟踪）。未来的改进可能会发布 OpenAPI v3 + JSON 架构包以增强工具支持。

**基本理由：**

以 proto 文件作为规范源可确保协议中立性，减少规范偏差，并为生态系统提供确定性的演进路径。

## 2. 术语

### 2.1. 要求语言

本文档中的关键字 "MUST"（必须）、"MUST NOT"（绝不）、"REQUIRED"（必需）、"SHALL"（应）、"SHALL NOT"（不应）、"SHOULD"（应该）、"SHOULD NOT"（不应该）、"RECOMMENDED"（推荐）、"MAY"（可以）和 "OPTIONAL"（可选）应按照 [RFC 2119](https://tools.ietf.org/html/rfc2119) 中的描述进行解释。

### 2.2. 核心概念

A2A 围绕几个关键概念展开。有关详细说明，请参阅 [关键概念指南](../2-concepts/key-concepts.zh.md)。

- **A2A Client (A2A 客户端)：** 代表用户或其他系统向 A2A Server 发起请求的应用程序或智能体。
- **A2A Server (Remote Agent, 远程智能体)：** 暴露符合 A2A 规范的端点、处理任务并提供响应的智能体或智能体系统。
- **Agent Card (智能体卡片)：** 由 A2A Server 发布的 JSON 元数据文档，描述其身份、能力、技能、服务端点和身份验证要求。
- **Message (消息)：** 客户端与远程智能体之间的一轮通信，具有 `role`（"user" 或 "agent"）并包含一个或多个 `Parts`。
- **Task (任务)：** 由 A2A 管理的基本工作单元，由唯一的 ID 标识。任务是有状态的，并在定义的生命周期内演进。
- **Part (部分)：** Message 或 Artifact 中的最小内容单元。Parts 可以包含文本、文件引用或结构化数据。
- **Artifact (产物/产物)：** 智能体作为任务结果生成的输出（例如文档、图像、结构化数据），由 `Parts` 组成。
- **Streaming (流式传输)：** 任务的实时、增量更新（状态更改、产物分块），通过协议特定的流机制交付。
- **Push Notifications (推送通知)：** 通过服务器发起的对客户端提供的 webhook URL 的 HTTP POST 请求交付的异步任务更新，适用于长时间运行或离线场景。
- **Context (上下文)：** 用于逻辑上对相关任务和消息进行分组的可选标识符。
- **Extension (扩展)：** 智能体提供超出核心 A2A 规范的其他功能或数据的机制。

## 3. A2A 协议操作

本节以绑定无关的方式描述 A2A 协议的核心操作。这些操作定义了所有 A2A 实现必须支持的基本能力，无论底层绑定机制如何。

### 3.1. 核心操作

以下操作定义了所有 A2A 实现必须支持的基本能力，与所使用的特定协议绑定无关。有关这些操作到协议特定方法名称和端点的快速参考映射，请参阅 [第 5.3 节（方法映射参考）](#53-method-mapping-reference)。有关详细的协议特定实现细节，请参阅：

- [第 9 节：JSON-RPC 协议绑定](#9-json-rpc-protocol-binding)
- [第 10 节：gRPC 协议绑定](#10-grpc-protocol-binding)
- [第 11 节：HTTP+JSON/REST 协议绑定](#11-httpjsonrest-protocol-binding)

#### 3.1.1. Send Message (发送消息)

发起智能体交互的主要操作。客户端向智能体发送消息，并接收跟踪处理的任务或直接响应消息。

**输入：**

- [`SendMessageRequest`](#321-sendmessagerequest)：包含消息、配置和元数据的请求对象

**输出：**

- [`Task`](#411-task)：代表消息处理的任务对象，或者
- [`Message`](#414-message)：直接响应消息（适用于不需要任务跟踪的简单交互）

**错误：**

- [`ContentTypeNotSupportedError`](#332-error-handling)：请求的消息部分中提供的媒体类型不受智能体支持。
- [`UnsupportedOperationError`](#332-error-handling)：发送到处于终端状态（例如已完成、已取消、已拒绝）的任务的消息不能再接受更多消息。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。

**行为：**

智能体可以（MAY）创建一个新的 `Task` 来异步处理提供的消息，也可以（MAY）为简单的交互返回直接的 `Message` 响应。操作必须（MUST）立即返回任务信息或响应消息。当返回 [`Task`](#411-task) 时，任务处理可以（MAY）在响应后异步继续。

#### 3.1.2. Send Streaming Message (发送流式消息)

类似于发送消息，但在处理期间实时流式传输更新。

**输入：**

- [`SendMessageRequest`](#321-sendmessagerequest)：包含消息、配置和元数据的请求对象

**输出：**

- [`Stream Response`](#323-stream-response) 对象，包含：
    - 初始响应：[`Task`](#411-task) 对象或 [`Message`](#414-message) 对象
    - 紧随 `Task` 之后的事件可以包括 [`TaskStatusUpdateEvent`](#421-taskstatusupdateevent) 和 [`TaskArtifactUpdateEvent`](#422-taskartifactupdateevent) 对象的流
- 最终完成指示符

**错误：**

- [`UnsupportedOperationError`](#332-error-handling)：智能体不支持流式传输（见 [能力验证](#334-capability-validation)）。
- [`UnsupportedOperationError`](#332-error-handling)：发送到处于终端状态（例如已完成、已取消、已拒绝）的任务的消息不能再接受更多消息。
- [`ContentTypeNotSupportedError`](#332-error-handling)：请求的消息部分中提供的媒体类型不受智能体支持。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。

**行为：**

操作必须（MUST）建立一个流式连接以进行实时更新。流必须（MUST）遵循以下模式之一：

1. **仅消息流：** 如果智能体返回 [`Message`](#414-message)，流必须（MUST）包含且仅包含一个 `Message` 对象，然后立即关闭。不提供任务跟踪或更新。

2. **任务生命周期流：** 如果智能体返回 [`Task`](#411-task)，流必须（MUST）以 Task 对象开始，随后是零个或多个 [`TaskStatusUpdateEvent`](#421-taskstatusupdateevent) 或 [`TaskArtifactUpdateEvent`](#422-taskartifactupdateevent) 对象。当任务达到终端状态（例如已完成、失败、已取消、已拒绝）时，流必须（MUST）关闭。

智能体可以（MAY）为带有状态/产物更新的复杂处理返回 `Task`，也可以（MAY）为无任务开销的直接流式响应返回 `Message` 响应。实现必须（MUST）提供关于进度和中间结果的即时反馈。

#### 3.1.3. Get Task (获取任务)

检索先前发起的任务的当前状态（包括状态、产物以及可选的历史记录）。这通常用于轮询通过 message/send 发起的任务状态，或在通过推送通知收到通知或流结束后获取任务的最终状态。

**输入：**

{{ proto_to_table("GetTaskRequest") }}

有关 `historyLength` 的详细信息，请参阅 [历史记录长度语义](#324-history-length-semantics)。

**输出：**

- [`Task`](#411-task)：所请求任务的当前状态和产物

**错误：**

- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。

#### 3.1.4. List Tasks (列出任务)

检索具有可选过滤和分页能力的任务列表。此方法允许客户端跨不同上下文或使用特定状态标准来发现和管理多个任务。

**输入：**

{{ proto_to_table("ListTasksRequest") }}

当 `includeArtifacts` 为 false（默认值）时，响应中每个 Task 对象的 artifacts 字段必须（MUST）完全省略。该字段不应以空数组或 null 值的形式存在。当 `includeArtifacts` 为 true 时，artifacts 字段应包含其实际内容（如果任务没有产物，则可能为空数组）。

**输出：**

{{ proto_to_table("ListTasksResponse") }}

关于 `nextPageToken` 的说明：响应中必须（MUST）始终存在 `nextPageToken` 字段。当没有更多结果可检索时（即这是最后一页），该字段必须（MUST）设置为空字符串 ("")。客户端应通过检查空字符串来确定是否有更多页面可用。

**错误：**

除标准协议错误外，此操作无特定错误。

**行为：**

操作必须（MUST）仅返回对经过身份验证的客户端可见的任务，并且为了性能和一致性，必须（MUST）使用基于游标的分页。任务必须（MUST）按最后更新时间降序排列。实现必须（MUST）实现适当的授权范围限定，以确保客户端只能访问授权的任务。有关详细的安全要求，请参阅 [第 13.1 节 数据访问和授权范围限定](#131-data-access-and-authorization-scoping)。

***分页策略：***

此方法使用基于游标的分页（通过 `pageToken`/`nextPageToken`）而不是基于偏移量的分页，以获得更好的性能和一致性，特别是在处理大型数据集时。基于游标的分页避免了“深度分页问题”，即对于数据库而言，跳过大量记录会变得低效。这种方法与 gRPC 规范一致，后者也使用基于游标的分页（page_token/next_page_token）。

***排序：***

实现必须（MUST）按任务的状态时间戳降序排列返回任务（最近更新的任务排在最前）。这确保了分页的一致性，并允许客户端有效地监控最近的任务活动。

#### 3.1.5. Cancel Task (取消任务)

请求取消正在进行的任务。服务器将尝试取消任务，但不保证成功（例如，任务可能已经完成或失败，或者在其当前阶段可能不支持取消）。

**输入：**

{{ proto_to_table("CancelTaskRequest") }}

**输出：**

- 带有取消状态的更新后的 [`Task`](#411-task)

**错误：**

- [`TaskNotCancelableError`](#332-error-handling)：任务不处于可取消状态（例如已完成、失败或已取消）。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。

**行为：**

操作尝试取消指定的任务并返回其更新后的状态。

#### 3.1.6. Subscribe to Task (订阅任务)

<span id="79-taskssubscribe"></span>

建立流式连接以接收现有任务的更新。

**输入：**

{{ proto_to_table("SubscribeToTaskRequest") }}

**输出：**

- [`Stream Response`](#323-stream-response) 对象，包含：
    - 初始响应：包含当前状态的 [`Task`](#411-task) 对象
    - [`TaskStatusUpdateEvent`](#421-taskstatusupdateevent) 和 [`TaskArtifactUpdateEvent`](#422-taskartifactupdateevent) 对象的流

**错误：**

- [`UnsupportedOperationError`](#332-error-handling)：智能体不支持流式传输（见 [能力验证](#334-capability-validation)）。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。
- [`UnsupportedOperationError`](#332-error-handling)：对处于终端状态（`completed`、`failed`、`canceled` 或 `rejected`）的任务尝试该操作。

**行为：**

该操作支持对任务进度进行实时监控，并可用于任何非终端状态的任务。当任务达到终端状态（`completed`、`failed`、`canceled` 或 `rejected`）时，流必须（MUST）终止。

操作必须（MUST）返回一个 `Task` 对象作为流中的第一个事件，代表订阅时任务的当前状态。这防止了在调用 `GetTask` 和调用 `SubscribeToTask` 之间可能发生的信息丢失。

#### 3.1.7. Create Push Notification Config (创建推送通知配置)

<span id="75-taskspushnotificationconfigset"></span>
<span id="317-create-push-notification-config"></span>

为任务创建推送通知配置，以便通过 webhook 接收异步更新。

**输入：**

{{ proto_to_table("CreateTaskPushNotificationConfigRequest") }}

**输出：**

- [`PushNotificationConfig`](#431-pushnotificationconfig)：创建的配置及分配的 ID

**错误：**

- [`PushNotificationNotSupportedError`](#332-error-handling)：智能体不支持推送通知（见 [能力验证](#334-capability-validation)）。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。

**行为：**

操作必须（MUST）为任务更新通知建立一个 webhook 端点。当任务更新发生时，智能体将使用 [`StreamResponse`](#323-stream-response) 负载向配置的 webhook URL 发送 HTTP POST 请求（详情见 [推送通知负载](#433-push-notification-payload)）。仅当智能体支持推送通知能力时，此操作才可用。配置必须（MUST）持续到任务完成或显式删除。

 <span id="tasks-push-notification-config-operations"></span><span id="grpc-push-notification-operations"></span><span id="push-notification-operations"></span>

#### 3.1.8. Get Push Notification Config (获取推送通知配置)

<span id="76-taskspushnotificationconfigget"></span>

检索任务的现有推送通知配置。

**输入：**

{{ proto_to_table("GetTaskPushNotificationConfigRequest") }}

**输出：**

- [`PushNotificationConfig`](#431-pushnotificationconfig)：所请求的配置

**错误：**

- [`PushNotificationNotSupportedError`](#332-error-handling)：智能体不支持推送通知（见 [能力验证](#334-capability-validation)）。
- [`TaskNotFoundError`](#332-error-handling)：推送通知配置不存在。

**行为：**

操作必须（MUST）返回配置详情，包括 webhook URL 和通知设置。如果配置不存在或客户端缺乏访问权限，操作必须（MUST）失败。

#### 3.1.9. List Push Notification Configs (列出推送通知配置)

检索任务的所有推送通知配置。

**输入：**

{{ proto_to_table("ListTaskPushNotificationConfigsRequest") }}

**输出：**

{{ proto_to_table("ListTaskPushNotificationConfigsResponse") }}

**错误：**

- [`PushNotificationNotSupportedError`](#332-error-handling)：智能体不支持推送通知（见 [能力验证](#334-capability-validation)）。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在或不可访问。

**行为：**

操作必须（MUST）返回指定任务的所有活动推送通知配置，并且对于具有许多配置的任务可以支持分页。

#### 3.1.10. Delete Push Notification Config (删除推送通知配置)

移除任务的推送通知配置。

**输入：**

{{ proto_to_table("DeleteTaskPushNotificationConfigRequest") }}

**输出：**

- 删除确认（具体取决于实现）

**错误：**

- [`PushNotificationNotSupportedError`](#332-error-handling)：智能体不支持推送通知（见 [能力验证](#334-capability-validation)）。
- [`TaskNotFoundError`](#332-error-handling)：taskId 不存在。

**行为：**

操作必须（MUST）永久移除指定的推送通知配置。删除后，将不再向配置的 webhook 发送进一步的通知。此操作必须（MUST）是幂等的——多次删除同一配置具有相同的效果。

#### 3.1.11. Get Extended Agent Card (获取扩展智能体卡片)

在客户端通过身份验证后，检索可能更详细的智能体卡片版本。仅当 `AgentCard.capabilities.extendedAgentCard` 为 `true` 时，此端点才可用。

**输入：**

{{ proto_to_table("GetExtendedAgentCardRequest") }}

**输出：**

- [`AgentCard`](#441-agentcard)：一个完整的 Agent Card 对象，可能包含公共卡片中不存在的其他细节或技能

**错误：**

- [`UnsupportedOperationError`](#332-error-handling)：智能体不支持经过身份验证的扩展卡片（见 [能力验证](#334-capability-validation)）。
- [`ExtendedAgentCardNotConfiguredError`](#332-error-handling)：智能体声明支持但未配置扩展智能体卡片。

**行为：**

- **身份验证**：客户端必须（MUST）使用公共 `AgentCard.securitySchemes` 和 `AgentCard.security` 字段中声明的方案之一对请求进行身份验证。
- **扩展信息**：操作可以（MAY）根据客户端身份验证级别返回不同的详细信息，包括公共 Agent Card 中不可用的其他技能、能力或配置。
- **卡片替换**：获取此扩展卡片的客户端应（SHOULD）在经过身份验证的会话期间或直到卡片版本更改之前，将其缓存的公共 Agent Card 替换为从此端点接收的内容。
- **可用性**：仅当公共 Agent Card 声明 `capabilities.extendedAgentCard: true` 时，此操作才可用。

有关扩展智能体卡片访问控制的详细安全指南，请参阅 [第 13.3 节 扩展智能体卡片访问控制](#133-extended-agent-card-access-control)。

### 3.2. 操作参数对象

本节定义跨多个操作使用的通用参数对象。

#### 3.2.1. SendMessageRequest

{{ proto_to_table("SendMessageRequest") }}

#### 3.2.2. SendMessageConfiguration

{{ proto_to_table("SendMessageConfiguration") }}

**执行模式：**

[`SendMessageConfiguration`](#322-sendmessageconfiguration) 中的 `return_immediately` 字段控制操作是立即返回还是等待任务完成。操作默认是阻塞的：

- **阻塞 (`return_immediately: false` 或未设置)**：操作必须（MUST）等待任务达到终端状态（`COMPLETED`、`FAILED`、`CANCELED`、`REJECTED`）或中断状态（`INPUT_REQUIRED`、`AUTH_REQUIRED`）后才返回。响应必须（MUST）包括带有所有产物和状态信息的最新任务状态。这是默认行为。

- **非阻塞 (`return_immediately: true`)**：操作必须（MUST）在创建任务后立即返回，即使处理仍在进行中。返回的任务将具有进行中状态（例如 `working`、`input_required`）。调用者负责使用 [Get Task](#313-get-task) 轮询更新、通过 [Subscribe to Task](#316-subscribe-to-task) 订阅或通过推送通知接收更新。

`return_immediately` 字段在以下情况下无效：

- 当操作返回直接的 [`Message`](#414-message) 响应而不是任务时。
- 对于始终实时返回更新的流式操作。
- 对于已配置的推送通知配置，其独立于执行模式运行。

#### 3.2.3. Stream Response

<span id="323-stream-response"></span>
<span id="72-messagestream"></span>

{{ proto_to_table("StreamResponse") }}

此包装器允许流式端点通过单个响应流返回不同类型的更新，同时保持类型安全。

#### 3.2.4. 历史记录长度语义

`historyLength` 参数出现在多个操作中，控制响应中返回多少任务历史记录。此参数在所有操作中遵循一致的语义：

- **未设置/未定义**：不设限制；服务器返回其默认的历史记录量（由实现定义，可能是全部历史记录）
- **0**：不应返回任何历史记录；应省略 `history` 字段
- **> 0**：最多返回任务历史记录中最近的这么多条消息

#### 3.2.5. 元数据 (Metadata)

一个灵活的键位对映射，用于随操作传递额外的上下文或参数。元数据键是字符串，值可以是 JSON 中表示的任何有效值。[`Extensions`](#46-extensions) 可用于为特定用例提供强类型的元数据值。

#### 3.2.6 服务参数 (Service Parameters)

一个键值对映射，用于传递水平适用的上下文或参数，键不区分大小写，值为区分大小写的字符串。这些服务参数键值对的传输机制由特定的协议绑定定义（例如，基于 HTTP 绑定的 HTTP 标头，gRPC 绑定的 gRPC 元数据）。自定义协议绑定**必须**在其绑定规范中指定服务参数如何传输。

**标准 A2A 服务参数：**

| 名称             | 描述                                                                                                                                             | 示例值                                                                                 |
| :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------- |
| `A2A-Extensions` | 客户端希望在该请求中使用的扩展 URI 的逗号分隔列表                                                                     | `https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1` |
| `A2A-Version`    | 客户端正在使用的 A2A 协议版本。如果该版本不受支持，智能体将返回 [`VersionNotSupportedError`](#332-error-handling) | `0.3`                                                                                         |

由于服务参数名称可能需要与底层传输协议或基础设施定义的其他参数共存，因此本规范定义的所有服务参数都将以 `a2a-` 为前缀。

### 3.3. 操作语义

#### 3.3.1. 幂等性

- **获取操作**（Get Task、List Tasks、Get Extended Agent Card）自然是幂等的。
- **发送消息**操作可以是幂等的。智能体可以利用 messageId 来检测重复消息。
- **取消任务**操作是幂等的——多次取消请求具有相同的效果。如果任务已被取消并清除，重复的取消请求可以（MAY）返回 `TaskNotFoundError`。

#### 3.3.2. 错误处理

所有操作都可能返回以下类别的错误。服务器**必须**返回适当的错误，并**应**提供可操作的信息以帮助客户端解决问题。

**错误类别和服务器要求：**

- **身份验证错误 (Authentication Errors)**：无效或缺失的凭据
    - 服务器**必须**拒绝具有无效或缺失身份验证凭据的请求
    - 服务器**应**在错误响应中包含身份验证质询信息
    - 服务器**应**指定需要哪种身份验证方案
    - 示例错误代码：HTTP `401 Unauthorized`，gRPC `UNAUTHENTICATED`，JSON-RPC 自定义错误
    - 示例场景：缺失 Bearer 令牌、API 密钥过期、无效的 OAuth 令牌

- **授权错误 (Authorization Errors)**：所请求操作的权限不足
    - 当经过身份验证的客户端缺乏所需权限时，服务器**必须**返回授权错误
    - 服务器**应**指出缺少哪些权限或范围（在不泄露客户端无法访问的资源的敏感信息的前提下）
    - 服务器**绝不能**透露客户端未获授权访问的资源的存在
    - 示例错误代码：HTTP `403 Forbidden`，gRPC `PERMISSION_DENIED`，JSON-RPC 自定义错误
    - 示例场景：尝试访问由其他用户创建的任务，OAuth 范围不足

- **验证错误 (Validation Errors)**：无效的输入参数或消息格式
    - 服务器在处理前**必须**验证所有输入参数
    - 服务器**应**指定哪些参数未通过验证以及原因
    - 服务器**应**提供有关有效参数值或格式的指导
    - 示例错误代码：HTTP `400 Bad Request`，gRPC `INVALID_ARGUMENT`，JSON-RPC `-32602 Invalid params`
    - 示例场景：无效的任务 ID 格式、缺失必需的消息部分、不支持的内容类型

- **资源错误 (Resource Errors)**：找不到请求的任务或不可访问
    - 当请求的资源不存在或对经过身份验证的客户端不可访问时，服务器**必须**返回找不到错误
    - 服务器**不应**区分“不存在”和“未授权”，以防止信息泄露
    - 示例错误代码：HTTP `404 Not Found`，gRPC `NOT_FOUND`，JSON-RPC 自定义错误（见 A2A 特定错误）
    - 示例场景：任务 ID 不存在、任务已被删除、找不到配置

- **系统错误 (System Errors)**：内部智能体故障或暂时不可用
    - 对于临时故障与永久性错误，服务器**应**返回适当的错误代码
    - 服务器可以（MAY）包含重试指导（例如 HTTP 中的 Retry-After 标头）
    - 服务器**应**记录系统错误以用于诊断目的
    - 示例错误代码：HTTP `500 Internal Server Error` 或 `503 Service Unavailable`，gRPC `INTERNAL` 或 `UNAVAILABLE`，JSON-RPC `-32603 Internal error`
    - 示例场景：数据库连接失败、下游服务超时、超过速率限制

**错误负载结构：**

A2A 协议中的所有错误响应，无论绑定如何，都**必须**传达以下信息：

1. **错误代码 (Error Code)**：错误类型的机器可读标识符（例如字符串代码、数字代码或协议特定状态）
2. **错误消息 (Error Message)**：错误的人类可读描述
3. **错误详情 (Error Details)**（可选）：关于错误的额外结构化信息，例如：
    - 受影响的字段或参数
    - 上下文信息（例如任务 ID、时间戳）
    - 解决建议

协议绑定**必须**在保持语义含义的同时，将这些元素映射到其原生错误表示。有关具体的错误格式示例，请参阅绑定特定章节：[JSON-RPC 错误处理](#95-error-handling)、[gRPC 错误处理](#106-error-handling) 和 [HTTP/REST 错误处理](#116-error-handling)。

**A2A 特定错误：**

| 错误名称                            | 描述                                                                                                                                                       |
| :------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TaskNotFoundError`                   | 指定的任务 ID 不对应于现有或可访问的任务。它可能无效、已过期或已完成并被清除。                       |
| `TaskNotCancelableError`              | 尝试取消不处于可取消状态的任务（例如，它已经达到终端状态，如 `completed`、`failed` 或 `canceled`）。 |
| `PushNotificationNotSupportedError`   | 客户端尝试使用推送通知功能，但服务器智能体不支持（即 `AgentCard.capabilities.pushNotifications` 为 `false`）。      |
| `UnsupportedOperationError`           | 此服务器智能体实现不支持所请求的操作或其特定方面。                                                          |
| `ContentTypeNotSupportedError`        | 请求的消息部分中提供或产物暗指的媒体类型不受智能体或调用的特定技能支持。                |
| `InvalidAgentResponseError`           | 智能体返回了不符合当前方法规范的响应。                                                                   |
| `ExtendedAgentCardNotConfiguredError` | 当请求的操作需要时，智能体未配置扩展智能体卡片。                                                       |
| `ExtensionSupportRequiredError`       | 服务器请求使用在 Agent Card 中标记为 `required: true` 的扩展，但客户端未在请求中声明支持。                   |
| `VersionNotSupportedError`            | 请求中指定的 A2A 协议版本（通过 `A2A-Version` 服务参数）不受智能体支持。                                           |

#### 3.3.3. 异步处理

A2A 操作设计为异步任务执行。操作立即返回 [`Task`](#411-task) 对象或 [`Message`](#414-message) 对象，当返回 Task 时，处理在后台继续。客户端通过轮询、流式传输或推送通知检索任务更新（见 [第 3.5 节](#35-task-update-delivery-mechanisms)）。智能体可以接受处于非终端状态任务的其他消息，以实现多轮交互（见 [第 3.4 节](#34-multi-turn-interactions)）。

#### 3.3.4. 能力验证

智能体在其 [`AgentCard`](#441-agentcard) 中声明可选能力。当客户端尝试使用需要 Agent Card 中未声明为支持的能力的操作或功能时，智能体**必须**返回适当的错误响应：

- **推送通知**：如果 `AgentCard.capabilities.pushNotifications` 为 `false` 或不存在，则与推送通知配置相关的操作（创建、获取、列出、删除）**必须**返回 [`PushNotificationNotSupportedError`](#332-error-handling)。
- **流式传输**：如果 `AgentCard.capabilities.streaming` 为 `false` 或不存在，则尝试使用 `SendStreamingMessage` 或 `SubscribeToTask` 操作**必须**返回 [`UnsupportedOperationError`](#332-error-handling)。
- **扩展智能体卡片**：如果 `AgentCard.capabilities.extendedAgentCard` 为 `false` 或不存在，则尝试调用获取扩展智能体卡片操作**必须**返回 [`UnsupportedOperationError`](#332-error-handling)。如果智能体声明支持但未配置扩展卡片，则**必须**返回 [`ExtendedAgentCardNotConfiguredError`](#332-error-handling)。
- **扩展 (Extensions)**：当服务器请求使用在 Agent Card 中标记为 `required: true` 的扩展，但客户端未声明支持时，智能体**必须**返回 [`ExtensionSupportRequiredError`](#332-error-handling)。

客户端在尝试需要可选能力的操作之前，**应**通过检查 Agent Card 来验证能力支持。

### 3.4. 多轮交互

A2A 协议通过上下文标识符和任务引用支持多轮对话，使智能体能够在多次交互中保持对话连续性。

#### 3.4.1. 上下文标识符语义

`contextId` 是一个逻辑上将多个相关的 [`Task`](#411-task) 和 [`Message`](#414-message) 对象分组的标识符，提供跨一系列交互的连续性。

**生成与分配：**

- 智能体在处理不包含 `contextId` 字段的 [`Message`](#414-message) 时，可以（MAY）生成一个新的 `contextId`
- 如果智能体生成了新的 `contextId`，它必须（MUST）包含在响应中（[`Task`](#411-task) 或 [`Message`](#414-message)）
- 智能体可以（MAY）接受并保留客户端提供的 `contextId` 值
- 如果智能体不能接受客户端提供的 `contextId`，它必须（MUST）以错误拒绝请求，并且绝不能（MUST NOT）为响应生成新的 `contextId`
- 客户端不应（SHOULD NOT）向服务器提供客户端生成的 `contextId`，除非他们了解服务器将如何处理该 `contextId`
- 服务器生成的 `contextId` 值应被客户端视为不透明标识符

**分组与范围：**

- `contextId` 逻辑上将属于同一对话上下文的多个 [`Task`](#411-task) 对象和 [`Message`](#414-message) 对象分组
- 具有相同 `contextId` 的所有任务和消息应被视为同一对话会话的一部分
- 智能体可以（MAY）使用 `contextId` 跨多次交互维护内部状态、对话历史记录或 LLM 上下文
- 智能体可以实现上下文过期或清理策略，并应记录任何此类策略

#### 3.4.2. 任务标识符语义

`taskId` 是 [`Task`](#411-task) 对象的唯一标识符，代表具有定义生命周期的有状态工作单元。

**生成与分配：**

- 响应 [`Message`](#414-message) 而创建新任务时，任务 ID 是**服务器生成**的
- 智能体必须（MUST）为其创建的每个新任务生成唯一的 `taskId`
- 生成的 `taskId` 必须（MUST）包含在返回给客户端的 [`Task`](#411-task) 对象中
- 当客户端在 [`Message`](#414-message) 中包含 `taskId` 时，它必须引用现有任务
- 如果提供的 `taskId` 不对应于现有任务，智能体必须（MUST）返回 [`TaskNotFoundError`](#332-error-handling)
- **不支持**用于创建新任务的客户端提供 `taskId` 值

#### 3.4.3. 多轮对话模式

A2A 协议支持多种多轮交互模式：

**上下文连续性：**

- [`Task`](#411-task) 对象通过 `contextId` 字段维护对话上下文
- 客户端可以在随后的消息中包含 `contextId`，以指示上一次交互的延续
- 客户端可以使用 `taskId`（带有或不带有 `contextId`）来继续或细化特定任务
- 客户端可以使用不带 `taskId` 的 `contextId` 在现有对话上下文中启动新任务
- 如果仅提供 `taskId`，智能体必须（MUST）从任务中推断 `contextId`
- 智能体必须（MUST）拒绝包含不匹配 `contextId` 和 `taskId` 的消息（即提供的 `contextId` 与引用的 [`Task`](#411-task) 的不同）。

**需要输入状态：**

- 智能体可以通过将任务转换到 `input-required` 状态，在处理中期请求额外输入
- 客户端通过发送具有相同 `taskId` 和 `contextId` 的新消息来继续交互

**后续消息：**

- 客户端可以发送带有 `taskId` 引用的其他消息，以继续或细化现有任务
- 客户端应使用 [`Message`](#414-message) 中的 `referenceTaskIds` 字段来明确引用相关的任务
- 智能体应使用引用的任务来理解后续请求的上下文和意图

**上下文继承：**

- 在同一 `contextId` 内创建的新任务可以继承之前交互的上下文
- 智能体应利用共享的 `contextId` 来提供上下文相关的响应

### 3.5. 任务更新交付机制

A2A 协议提供了三种互补的机制，供客户端接收有关任务进度和完成情况的更新。

#### 3.5.1. 更新机制概述

**轮询 (Polling, Get Task)：**

- 客户端定期调用 Get Task ([第 3.1.3 节](#313-get-task)) 以检查任务状态
- 实现简单，适用于所有协议绑定
- 延迟较高，可能产生不必要的请求
- 最适用于：简单的集成、不频繁的更新、处于受限防火墙后的客户端

**流式传输 (Streaming)：**

- 事件发生时实时交付
- 操作：Stream Message ([第 3.1.2 节](#312-send-streaming-message)) 和 Subscribe to Task ([第 3.1.6 节](#316-subscribe-to-task))
- 延迟低，对于频繁更新效率高
- 需要持久连接支持
- 最适用于：交互式应用程序、实时仪表板、实时进度监控
- 需要 `AgentCard.capabilities.streaming` 为 `true`

**推送通知 (Push Notifications, WebHooks)：**

- 当任务状态更改时，智能体向客户端注册的端点发送 HTTP POST 请求
- 客户端不维持持久连接
- 异步交付，客户端必须可通过 HTTP 访问
- 最适用于：服务器到服务器的集成、长时间运行的任务、事件驱动架构
- 操作：Create ([第 3.1.7 节](#317-create-push-notification-config))、Get ([第 3.1.8 节](#76-taskspushnotificationconfigget))、List ([第 3.1.9 节](#319-list-push-notification-configs))、Delete ([第 3.1.10 节](#3110-delete-push-notification-config))
- 事件类型：TaskStatusUpdateEvent ([第 4.2.1 节](#421-taskstatusupdateevent))、TaskArtifactUpdateEvent ([第 4.2.2 节](#422-taskartifactupdateevent))、WebHook 负载 ([第 4.3 节](#43-push-notification-objects))
- 需要 `AgentCard.capabilities.pushNotifications` 为 `true`
- 无论智能体使用的是哪种协议绑定，WebHook 调用都使用纯 HTTP 和 HTTP 协议绑定中定义的 JSON 负载

#### 3.5.2. 流式事件交付

**事件排序：**

所有实现必须（MUST）按事件生成的顺序交付事件。无论何种协议绑定，在传输过程中绝不能（MUST NOT）对事件重新排序。

**每个任务多个流：**

智能体可以（MAY）为同一个任务向一个或多个客户端提供多个并发流。这允许多个客户端（或具有多个连接的同一客户端）独立订阅并接收有关任务进度的更新。

当一个任务有多个活动流时：

- 事件必须（MUST）广播到该任务的所有活动流
- 每个流必须（MUST）以相同的顺序接收相同的事件
- 关闭一个流绝不能（MUST NOT）影响该任务的其他活动流
- 任务生命周期独立于任何单个流的生命周期

这种能力支持以下场景：

- 多个团队成员监控同一个长时间运行的任务
- 客户端在网络中断后通过打开新流重新连接到任务
- 不同的应用程序或仪表板显示同一任务的实时更新

#### 3.5.3. 推送通知交付

推送通知通过 HTTP POST 交付到客户端注册的 webhook 端点。交付语义和可靠性保证在 [第 4.3 节](#43-push-notification-objects) 中定义。

### 3.6 版本控制

正在使用的 A2A 协议的具体版本通过相应的 A2A 规范版本的 `Major.Minor` 元素（例如 `1.0`）来标识。规范使用的修订号 (Patch version numbers) 不影响协议兼容性。在请求、响应和 Agent Card 中不应（SHOULD NOT）使用修订号，并且在客户端和服务器协商协议版本时绝不能（MUST NOT）考虑修订号。

#### 3.6.1 客户端责任

在智能体升级到协议的新版本后，客户端必须（MUST）在每个请求中发送 `A2A-Version` 标头以维持兼容性（0.3 客户端除外——对于空标头将假定为 0.3）。发送 `A2A-Version` 标头还可以让智能体了解生态系统中的版本使用情况，这有助于评估原地版本升级的风险。

**带有版本标头的 HTTP GET 请求示例：**

```http
GET /tasks/task-123 HTTP/1.1
Host: agent.example.com
A2A-Version: 1.0
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

客户端可以提供 `A2A-Version` 作为请求参数而不是标头。

**带有版本请求参数的 HTTP GET 请求示例：**

```http
GET /tasks/task-123?A2A-Version=1.0 HTTP/1.1
Host: agent.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
```

#### 3.6.2 服务器责任

智能体必须（MUST）使用所请求的 `A2A-Version`（匹配 `Major.Minor`）的语义来处理请求。如果接口不支持该版本，智能体必须（MUST）返回一个 [`VersionNotSupportedError`](#332-error-handling)。

智能体必须将空值解释为 0.3 版本。

智能体可以在相同或不同的 URL 下为同一传输协议暴露具有不同版本的多个接口。

#### 3.6.3 工具支持

实现 A2A 协议的工具库和 SDK 必须（MUST）提供机制来帮助客户端管理协议版本控制，例如协商所使用的传输和协议版本。需要协议最新功能的客户端智能体应配置为请求特定版本，并避免自动回退到旧版本，以防止静默丢失功能。

### 3.7 消息 (Messages) 与产物 (Artifacts)

消息和产物在 A2A 协议中具有不同的用途。A2A 定义的核心交互模型是客户端发送消息以发起产生一个或多个产物的任务。

消息扮演几个关键角色：

- **任务发起**：客户端向智能体发送消息以发起新任务。
- **澄清消息**：智能体在发起任务之前，可能会向客户端发送消息以请求澄清。
- **状态消息**：智能体在状态更新事件中附带消息，以通知客户端任务进度、请求额外输入或提供信息更新。
- **任务交互**：客户端发送消息以提供正在进行任务的其他输入或指令。

消息不应（SHOULD NOT）用于交付任务输出。结果应（SHOULD）使用与任务关联的产物（Artifacts）返回。这种分离使得通信（消息）和数据输出（产物）之间有明确的区别。

任务历史记录字段包含任务执行期间交换的消息。然而，并非所有消息都保证持久化在任务历史记录中；例如，瞬时信息消息可能不会被存储。任务创建之前交换的消息可能不会被存储在任务历史记录中。智能体负责确定哪些消息持久化在任务历史记录中。

如果客户端断开连接然后重新连接，使用流式传输检索任务更新的客户端可能无法接收到所有的状态更新消息。绝不能将消息视为关键信息的可靠交付机制。

智能体可以选择在任务历史记录中持久化所有包含重要信息的消息，以确保客户端以后可以检索。然而，除非经过带外协商，否则客户端绝不能依赖此行为。

## 4. 协议数据模型 (Protocol Data Model)

A2A 协议使用 Protocol Buffers 定义规范数据模型。所有协议绑定**必须**提供这些数据结构的等效表示。

### 4.1. 核心对象

<a id="Task"></a>

#### 4.1.1. Task

{{ proto_to_table("Task") }}

<a id="TaskStatus"></a>

#### 4.1.2. TaskStatus

{{ proto_to_table("TaskStatus") }}

<a id="TaskState"></a>

#### 4.1.3. TaskState

{{ proto_enum_to_table("TaskState") }}

<a id="Message"></a>

#### 4.1.4. Message

{{ proto_to_table("Message") }}

<a id="Role"></a>

#### 4.1.5. Role

{{ proto_enum_to_table("Role") }}

<a id="Part"></a>

#### 4.1.6. Part

{{ proto_to_table("Part") }}

<a id="Artifact"></a>

#### 4.1.7. Artifact

{{ proto_to_table("Artifact") }}

### 4.2. 流式事件

<a id="TaskStatusUpdateEvent"></a>

#### 4.2.1. TaskStatusUpdateEvent

{{ proto_to_table("TaskStatusUpdateEvent") }}

<a id="TaskArtifactUpdateEvent"></a>

#### 4.2.2. TaskArtifactUpdateEvent

{{ proto_to_table("TaskArtifactUpdateEvent") }}

### 4.3. 推送通知对象

<a id="PushNotificationConfig"></a>

#### 4.3.1. PushNotificationConfig

{{ proto_to_table("PushNotificationConfig") }}

<a id="PushNotificationAuthenticationInfo"></a>

#### 4.3.2. AuthenticationInfo

{{ proto_to_table("AuthenticationInfo") }}

#### 4.3.3. 推送通知负载 (Push Notification Payload)

当任务更新发生时，智能体向配置的 webhook URL 发送 HTTP POST 请求。负载使用与流式操作相同的 [`StreamResponse`](#323-stream-response) 格式，允许推送通知交付与实时流相同的事件类型。

**请求格式：**

```http
POST {webhook_url}
Authorization: {authentication_scheme} {credentials}
Content-Type: application/json

{
  /* StreamResponse 对象 - 以下之一： */
  "task": { /* Task 对象 */ },
  "message": { /* Message 对象 */ },
  "statusUpdate": { /* TaskStatusUpdateEvent 对象 */ },
  "artifactUpdate": { /* TaskArtifactUpdateEvent 对象 */ }
}
```

**负载结构：**

Webhook 负载是一个 [`StreamResponse`](#323-stream-response) 对象，包含且仅包含以下之一：

- **task**：包含当前任务状态的 [`Task`](#411-task) 对象
- **message**：包含消息响应的 [`Message`](#414-message) 对象
- **statusUpdate**：指示状态更改的 [`TaskStatusUpdateEvent`](#421-taskstatusupdateevent)
- **artifactUpdate**：指示产物更新的 [`TaskArtifactUpdateEvent`](#422-taskartifactupdateevent)

**身份验证：**

智能体必须（MUST）按照 [`PushNotificationConfig.authentication`](#432-authenticationinfo) 字段中的指定，在请求标头中包含身份验证凭据。格式遵循标准 HTTP 身份验证模式（Bearer 令牌、Basic 认证等）。

**客户端责任：**

- 客户端必须（MUST）以 HTTP 2xx 状态码响应以确认成功接收
- 客户端应（SHOULD）幂等地处理通知，因为可能会发生重复交付
- 客户端必须（MUST）验证任务 ID 是否与预期的任务匹配
- 客户端应（SHOULD）实施适当的安全措施以验证通知源

**服务器保证：**

- 智能体必须（MUST）为每个配置的 webhook 至少尝试交付一次
- 智能体可以（MAY）为失败的交付实现带有指数退避的重试逻辑
- 智能体应对 webhook 请求包含合理的超时（推荐：10-30 秒）
- 智能体可以在发生配置次数的连续失败后停止尝试交付

有关推送通知的详细安全指南，请参阅 [第 13.2 节 推送通知安全](#132-push-notification-security)。

### 4.4. 智能体发现对象

<a id="AgentCard"></a>

#### 4.4.1. AgentCard

{{ proto_to_table("AgentCard") }}

<a id="AgentProvider"></a>

#### 4.4.2. AgentProvider

{{ proto_to_table("AgentProvider") }}

<a id="AgentCapabilities"></a>

#### 4.4.3. AgentCapabilities

{{ proto_to_table("AgentCapabilities") }}

<a id="AgentExtension"></a>

#### 4.4.4. AgentExtension

{{ proto_to_table("AgentExtension") }}

<a id="AgentSkill"></a>

#### 4.4.5. AgentSkill

{{ proto_to_table("AgentSkill") }}

<a id="AgentInterface"></a>

#### 4.4.6. AgentInterface

{{ proto_to_table("AgentInterface") }}

<a id="AgentCardSignature"></a>

#### 4.4.7. AgentCardSignature

{{ proto_to_table("AgentCardSignature") }}

### 4.5. 安全对象

<a id="Security"></a>
<a id="SecurityScheme"></a>

#### 4.5.1. SecurityScheme

{{ proto_to_table("SecurityScheme") }}

<a id="APIKeySecurityScheme"></a>

#### 4.5.2. APIKeySecurityScheme

{{ proto_to_table("APIKeySecurityScheme") }}

<a id="HTTPAuthSecurityScheme"></a>

#### 4.5.3. HTTPAuthSecurityScheme

{{ proto_to_table("HTTPAuthSecurityScheme") }}

<a id="OAuth2SecurityScheme"></a>

#### 4.5.4. OAuth2SecurityScheme

{{ proto_to_table("OAuth2SecurityScheme") }}

<a id="OpenIdConnectSecurityScheme"></a>

#### 4.5.5. OpenIdConnectSecurityScheme

{{ proto_to_table("OpenIdConnectSecurityScheme") }}

<a id="MutualTlsSecurityScheme"></a>

#### 4.5.6. MutualTlsSecurityScheme

{{ proto_to_table("MutualTlsSecurityScheme") }}

<a id="OAuthFlows"></a>

#### 4.5.7. OAuthFlows

{{ proto_to_table("OAuthFlows") }}

<a id="AuthorizationCodeOAuthFlow"></a>

#### 4.5.8. AuthorizationCodeOAuthFlow

{{ proto_to_table("AuthorizationCodeOAuthFlow") }}

<a id="ClientCredentialsOAuthFlow"></a>

#### 4.5.9. ClientCredentialsOAuthFlow

{{ proto_to_table("ClientCredentialsOAuthFlow") }}

<a id="DeviceCodeOAuthFlow"></a>

#### 4.5.10. DeviceCodeOAuthFlow

{{ proto_to_table("DeviceCodeOAuthFlow") }}

### 4.6. 扩展 (Extensions)

A2A 协议支持扩展，以提供超出核心规范的其他功能或数据，同时保持向后兼容性和互操作性。扩展允许智能体声明额外的能力，如协议增强或供应商特定功能；保持与不支持特定扩展的客户端的兼容性；通过实验性或特定领域的功能实现创新，而无需修改核心协议；并通过为社区开发的功能成为核心规范的一部分提供路径，从而促进标准化。

#### 4.6.1. 扩展声明

智能体在 [`AgentCard`](#441-agentcard) 中使用 `extensions` 字段声明其支持的扩展，该字段包含一个 [`AgentExtension`](#444-agentextension) 对象数组。

*示例：智能体在 AgentCard 中声明扩展支持：*

```json
{
  "name": "Research Assistant Agent",
  "description": "AI agent for academic research and fact-checking",
  "supportedInterfaces": [
    {
      "url": "https://research-agent.example.com/a2a/v1",
      "protocolBinding": "HTTP+JSON",
      "protocolVersion": "0.3",
    }
  ],
  "capabilities": {
    "streaming": false,
    "pushNotifications": false,
    "extensions": [
      {
        "uri": "https://standards.org/extensions/citations/v1",
        "description": "Provides citation formatting and source verification",
        "required": false
      },
      {
        "uri": "https://example.com/extensions/geolocation/v1",
        "description": "Location-based search capabilities",
        "required": false
      }
    ]
  },
  "defaultInputModes": ["text/plain"],
  "defaultOutputModes": ["text/plain"],
  "skills": [
    {
      "id": "academic-research",
      "name": "Academic Research Assistant",
      "description": "Provides research assistance with citations and source verification",
      "tags": ["research", "citations", "academic"],
      "examples": ["Find peer-reviewed articles on climate change"],
      "inputModes": ["text/plain"],
      "outputModes": ["text/plain"]
    }
  ]
}
```

客户端通过绑定特定机制（如 HTTP 标头、gRPC 元数据或 JSON-RPC 请求参数）指示其希望选择使用哪些扩展，这些标识符标识了其在交互过程中希望利用的扩展标识符。

*示例：HTTP 客户端使用标头选择加入扩展：*

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/json
Authorization: Bearer token
A2A-Extensions: https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "Find restaurants near me"}],
    "extensions": ["https://example.com/extensions/geolocation/v1"],
    "metadata": {
      "https://example.com/extensions/geolocation/v1": {
        "latitude": 37.7749,
        "longitude": -122.4194
      }
    }
  }
}
```

#### 4.6.2. 扩展点

扩展可以在几个定义良好的扩展点集成到 A2A 协议中：

**消息扩展 (Message Extensions)：**

可以扩展消息，以允许客户端提供与发送的消息相关的额外的强类型上下文或参数，或允许 TaskStatus 消息包含关于任务进度的额外信息。

*示例：使用 extensions 和 metadata 数组的位置扩展：*

```json
{
  "role": "ROLE_USER",
  "parts": [
    {"text": "Find restaurants near me"}
  ],
  "extensions": ["https://example.com/extensions/geolocation/v1"],
  "metadata": {
    "https://example.com/extensions/geolocation/v1": {
      "latitude": 37.7749,
      "longitude": -122.4194,
      "accuracy": 10.0,
      "timestamp": "2025-10-21T14:30:00Z"
    }
  }
}
```

**产物扩展 (Artifact Extensions)：**

产物可以包含扩展数据，以提供关于生成的强类型上下文或元数据。

*示例：带有研究源引用扩展的产物：*

```json
{
  "artifactId": "research-summary-001",
  "name": "Climate Change Summary",
  "parts": [
    {
      "text": "Global temperatures have risen by 1.1°C since pre-industrial times, with significant impacts on weather patterns and sea levels."
    }
  ],
  "extensions": ["https://standards.org/extensions/citations/v1"],
  "metadata": {
    "https://standards.org/extensions/citations/v1": {
      "sources": [
        {
          "title": "Global Temperature Anomalies - 2023 Report",
          "authors": ["Smith, J.", "Johnson, M."],
          "url": "https://climate.gov/reports/2023-temperature",
          "accessDate": "2025-10-21",
          "relevantText": "Global temperatures have risen by 1.1°C"
        }
      ]
    }
  }
}
```

#### 4.6.3. 扩展版本控制与兼容性

扩展在其 URI 标识符中**应（SHOULD）**包含版本信息。这允许客户端和智能体在交互期间协商兼容的扩展版本。对于扩展的中断性变更，**必须（MUST）**创建一个新的 URI。

如果客户端请求了智能体不支持的扩展版本，智能体**应（SHOULD）**在该交互中忽略该扩展并在没有它的情况下继续进行，除非该扩展在 AgentCard 中被标记为 `required`（必需），在这种情况下，智能体**必须（MUST）**返回一个指示不支持该扩展的错误。它**绝不能（MUST NOT）**自动回退到扩展的先前版本。

## 5. 协议绑定要求与互操作性 (Protocol Binding Requirements and Interoperability)

### 5.1. 功能等效性要求

当智能体支持多种协议时，所有支持的协议**必须（MUST）**：

- **功能完全一致**：提供相同的操作和能力集
- **行为一致**：对于相同的请求返回语义等效的结果
- **相同的错误处理**：使用适当的协议特定代码一致地映射错误
- **等效的身份验证**：支持 AgentCard 中声明的相同身份验证方案

### 5.2. 协议选择与协商

- **智能体声明**：智能体**必须（MUST）**在 AgentCard 中声明所有支持的协议
- **客户端选择**：客户端可以（MAY）选择智能体声明的任何协议
- **回退行为**：客户端应（SHOULD）为备选协议实现回退逻辑

### 5.3. 方法映射参考

| 功能                   | JSON-RPC 方法                    | gRPC 方法                        | REST 端点                                           |
| :------------------------------ | :--------------------------------- | :--------------------------------- | :------------------------------------------------------ |
| 发送消息 (Send message)                    | `SendMessage`                      | `SendMessage`                      | `POST /message:send`                                    |
| 流式发送消息 (Stream message)                  | `SendStreamingMessage`             | `SendStreamingMessage`             | `POST /message:stream`                                  |
| 获取任务 (Get task)                        | `GetTask`                          | `GetTask`                          | `GET /tasks/{id}`                                       |
| 列出任务 (List tasks)                      | `ListTasks`                        | `ListTasks`                        | `GET /tasks`                                            |
| 取消任务 (Cancel task)                     | `CancelTask`                       | `CancelTask`                       | `POST /tasks/{id}:cancel`                               |
| 订阅任务 (Subscribe to task)               | `SubscribeToTask`                  | `SubscribeToTask`                  | `POST /tasks/{id}:subscribe`                            |
| 创建推送通知配置 (Create push config) | `CreateTaskPushNotificationConfig` | `CreateTaskPushNotificationConfig` | `POST /tasks/{id}/pushNotificationConfigs`              |
| 获取推送通知配置 (Get push config)    | `GetTaskPushNotificationConfig`    | `GetTaskPushNotificationConfig`    | `GET /tasks/{id}/pushNotificationConfigs/{configId}`    |
| 列出推送通知配置 (List push configs)  | `ListTaskPushNotificationConfigs`  | `ListTaskPushNotificationConfigs`  | `GET /tasks/{id}/pushNotificationConfigs`               |
| 删除推送通知配置 (Delete push config) | `DeleteTaskPushNotificationConfig` | `DeleteTaskPushNotificationConfig` | `DELETE /tasks/{id}/pushNotificationConfigs/{configId}` |
| 获取扩展智能体卡片 (Get extended Card)         | `GetExtendedAgentCard`             | `GetExtendedAgentCard`             | `GET /extendedAgentCard`                                |

### 5.4. 错误代码映射

[第 3.3.2 节](#332-error-handling) 中定义的所有 A2A 特定错误**必须（MUST）**映射到绑定特定的错误表示。下表提供了每个标准协议绑定的规范映射：

| A2A 错误类型                        | JSON-RPC 代码 | gRPC 状态           | HTTP 状态                  | HTTP 类型 URI                                                        |
| :------------------------------------ | :------------ | :-------------------- | :--------------------------- | :------------------------------------------------------------------- |
| `TaskNotFoundError`                   | `-32001`      | `NOT_FOUND`           | `404 Not Found`              | `https://a2a-protocol.org/errors/task-not-found`                     |
| `TaskNotCancelableError`              | `-32002`      | `FAILED_PRECONDITION` | `409 Conflict`               | `https://a2a-protocol.org/errors/task-not-cancelable`                |
| `PushNotificationNotSupportedError`   | `-32003`      | `UNIMPLEMENTED`       | `400 Bad Request`            | `https://a2a-protocol.org/errors/push-notification-not-supported`    |
| `UnsupportedOperationError`           | `-32004`      | `UNIMPLEMENTED`       | `400 Bad Request`            | `https://a2a-protocol.org/errors/unsupported-operation`              |
| `ContentTypeNotSupportedError`        | `-32005`      | `INVALID_ARGUMENT`    | `415 Unsupported Media Type` | `https://a2a-protocol.org/errors/content-type-not-supported`         |
| `InvalidAgentResponseError`           | `-32006`      | `INTERNAL`            | `502 Bad Gateway`            | `https://a2a-protocol.org/errors/invalid-agent-response`             |
| `ExtendedAgentCardNotConfiguredError` | `-32007`      | `FAILED_PRECONDITION` | `400 Bad Request`            | `https://a2a-protocol.org/errors/extended-agent-card-not-configured` |
| `ExtensionSupportRequiredError`       | `-32008`      | `FAILED_PRECONDITION` | `400 Bad Request`            | `https://a2a-protocol.org/errors/extension-support-required`         |
| `VersionNotSupportedError`            | `-32009`      | `UNIMPLEMENTED`       | `400 Bad Request`            | `https://a2a-protocol.org/errors/version-not-supported`              |

**自定义绑定要求：**

自定义协议绑定**必须（MUST）**定义等效的错误代码映射，以保持每个 A2A 错误类型的语义含义。绑定规范应（SHOULD）提供类似的映射表，显示每个 A2A 错误类型如何在自定义绑定的原生错误格式中表示。

有关绑定特定错误结构和示例，请参阅：

- [JSON-RPC 错误处理](#95-error-handling)
- [gRPC 错误处理](#106-error-handling)
- [HTTP/REST 错误处理](#116-error-handling)

### 5.5. JSON 字段命名约定

A2A 协议数据模型的所有 JSON 序列化**必须（MUST）**使用 **camelCase** 命名（小驼峰式），而不是 Protocol Buffer 定义中使用的 snake_case 约定。

**命名约定：**

- Protocol Buffer 字段：`protocol_version` → JSON 字段：`protocolVersion`
- Protocol Buffer 字段：`context_id` → JSON 字段：`contextId`
- Protocol Buffer 字段：`default_input_modes` → JSON 字段：`defaultInputModes`
- Protocol Buffer 字段：`push_notification_config` → JSON 字段：`pushNotificationConfig`

**枚举值 (Enum Values)：**

- 枚举值**必须（MUST）**根据 [ProtoJSON 规范](https://protobuf.dev/programming-guides/json/) 进行表示，该规范将枚举序列化为**在 Protocol Buffer 定义中定义**的字符串名称（通常为 SCREAMING_SNAKE_CASE）。

**示例：**

- Protocol Buffer 枚举：`TASK_STATE_INPUT_REQUIRED` → JSON 值：`"TASK_STATE_INPUT_REQUIRED"`
- Protocol Buffer 枚举：`ROLE_USER` → JSON 值：`"ROLE_USER"`

**注：** 这遵循了 [ADR-001](../5-project/adrs/adr-001-protojson-serialization.md) 中采用的 ProtoJSON 规范。

### 5.6. 数据类型约定

本节记录了 A2A 协议中常用的数据类型约定，特别是它们如何应用于协议绑定。

#### 5.6.1. 时间戳 (Timestamps)

A2A 协议在 Protocol Buffer 定义中为所有时间戳字段使用 [`google.protobuf.Timestamp`](https://protobuf.dev/reference/protobuf/google.protobuf/#timestamp)。当序列化为 JSON 时（在 JSON-RPC、HTTP/REST 或其他基于 JSON 的绑定中），这些时间戳**必须（MUST）**表示为 UTC 时区的 ISO 8601 格式字符串。

**格式要求：**

- **格式**：ISO 8601 组合日期和时间表示
- **时区**：UTC（由后缀 'Z' 表示）
- **精度**：在可用时应使用（SHOULD）毫秒精度
- **模式**：`YYYY-MM-DDTHH:mm:ss.sssZ`

**示例：**

```json
{
  "timestamp": "2025-10-28T10:30:00.000Z",
  "createdAt": "2025-10-28T14:25:33.142Z",
  "lastModified": "2025-10-31T17:45:22.891Z"
}
```

**实现说明：**

- Protocol Buffer 的 `google.protobuf.Timestamp` 将时间表示为自 Unix 纪元（1970 年 1 月 1 日 00:00:00 UTC）以来的秒数加上纳秒。
- 使用标准 Protocol Buffer JSON 编码时，JSON 序列化会自动将其转换为 ISO 8601 格式。
- 客户端和服务器必须（MUST）正确解析和生成 ISO 8601 时间戳。
- 当无法提供毫秒精度时，秒的小数部分可以（MAY）省略或补零。
- 时间戳绝不能（MUST NOT）包含 'Z' 以外的时区偏移量（所有时间均为 UTC）。

### 5.7. 字段存在与可选性

`specification/a2a.proto` 中的 Protocol Buffer 定义使用 [`google.api.field_behavior`](https://github.com/googleapis/googleapis/blob/master/google/api/field_behavior.proto) 注解来指示字段是否为 `REQUIRED`（必需）。这些注解既作为文档，也作为实现的验证提示。

**必填字段：**

标有 `[(google.api.field_behavior) = REQUIRED]` 的字段表示该字段在有效消息中必须（MUST）存在并设置。实现应（SHOULD）验证这些要求，并拒绝缺少必填字段的消息。标记为必需的数组必须（MUST）至少包含一个元素。

**可选字段存在性：**

Protocol Buffer 的 `optional` 关键字用于区分字段是显式设置还是被省略。这种区别对于以下两种场景至关重要：

1. **显式默认值**：规范中的某些字段定义的默认值与 Protocol Buffer 的隐式默认值不同。当未显式提供字段时，实现应应用默认值。

2. **智能体卡片规范化**：在创建智能体卡片的加密签名时，需要生成规范的 JSON 表示。`optional` 关键字使实现能够区分显式设置的字段（应包含在规范形式中）与被省略的字段（应从规范化中排除）。这确保了智能体卡片可以被重建以准确匹配其签名。

**无法识别的字段：**

实现应（SHOULD）忽略消息中无法识别的字段，以便随着协议的演进实现前向兼容性。

## 6. 通用工作流与示例 (Common Workflows & Examples)

本节提供了跨不同绑定的一些通用 A2A 交互示例。

### 6.1. 基本任务执行

**场景**：客户端提问并收到已完成的任务响应。

**请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "今天天气怎么样？"}],
    "messageId": "msg-uuid"
  }
}
```

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "task": {
    "id": "task-uuid",
    "contextId": "context-uuid",
    "status": {"state": "TASK_STATE_COMPLETED"},
    "artifacts": [{
      "artifactId": "artifact-uuid",
      "name": "Weather Report",
      "parts": [{"text": "今天天气晴朗，最高气温 75°F"}]
    }]
  }
}
```

### 6.2. 流式任务执行

**场景**：客户端请求具有实时更新的长时间运行任务。

**请求：**

```http
POST /message:stream HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "撰写一份关于气候变化的详细报告"}],
    "messageId": "msg-uuid"
  }
}
```

**SSE 响应流：**

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream

data: {"task": {"id": "task-uuid", "status": {"state": "TASK_STATE_WORKING"}}}

data: {"artifactUpdate": {"taskId": "task-uuid", "artifact": {"parts": [{"text": "# 气候变化报告\n\n"}]}}}

data: {"statusUpdate": {"taskId": "task-uuid", "status": {"state": "TASK_STATE_COMPLETED"}}}
```

### 6.3. 多轮交互

**场景**：智能体需要额外输入才能完成任务。

**初始请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "帮我订张机票"}],
    "messageId": "msg-1"
  }
}
```

**响应 (需要输入)：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "task": {
    "id": "task-uuid",
    "status": {
      "state": "TASK_STATE_INPUT_REQUIRED",
      "message": {
        "role": "ROLE_AGENT",
        "parts": [{"text": "我需要更多细节。您想从哪儿飞到哪儿？"}]
      }
    }
  }
}
```

**后续请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "taskId": "task-uuid",
    "role": "ROLE_USER",
    "parts": [{"text": "从旧金山飞往纽约"}],
    "messageId": "msg-2"
  }
}
```

### 6.4. 版本协商错误

**场景**：客户端请求了不受支持的协议版本。

**请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token
A2A-Version: 0.5

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "你好"}],
    "messageId": "msg-uuid"
  }
}
```

**响应：**

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{
  "type": "https://a2a-protocol.org/errors/version-not-supported",
  "title": "Protocol Version Not Supported",
  "status": 400,
  "detail": "此智能体不支持所请求的 A2A 协议版本 0.5",
  "supportedVersions": ["0.3"]
}
```

### 6.5. 任务列表与管理

**场景**：客户端希望查看特定上下文中的所有任务，或具有特定状态的所有任务。

#### 请求：特定上下文中的所有任务

**请求：**

```http
POST /tasks/list HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
  "pageSize": 10,
  "historyLength": 3
}
```

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "tasks": [
    {
      "id": "3f36680c-7f37-4a5f-945e-d78981fafd36",
      "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
      "status": {
        "state": "TASK_STATE_COMPLETED",
        "timestamp": "2024-03-15T10:15:00Z"
      }
    }
  ],
  "totalSize": 5,
  "pageSize": 10,
  "nextPageToken": ""
}
```

#### 请求：所有上下文中的正在进行中的任务

**请求：**

```http
POST /tasks/list HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "status": "TASK_STATE_WORKING",
  "pageSize": 20
}
```

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "tasks": [
    {
      "id": "789abc-def0-1234-5678-9abcdef01234",
      "contextId": "another-context-id",
      "status": {
        "state": "TASK_STATE_WORKING",
        "message": {
          "role": "ROLE_AGENT",
          "parts": [
            {
              "text": "正在处理您的文档分析..."
            }
          ],
          "messageId": "msg-status-update"
        },
        "timestamp": "2024-03-15T10:20:00Z"
      }
    }
  ],
  "totalSize": 1,
  "pageSize": 20,
  "nextPageToken": ""
}
```

#### 分页示例

**请求：**

```http
POST /tasks/list HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
  "pageSize": 10,
  "pageToken": "base64-encoded-cursor-token"
}
```

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "tasks": [
    /* ... 更多任务 */
  ],
  "totalSize": 15,
  "pageSize": 10,
  "nextPageToken": "base64-encoded-next-cursor-token"
}
```

#### 验证错误示例

**请求：**

```http
POST /tasks/list HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "pageSize": 150,
  "historyLength": -5,
  "status": "running"
}
```

**响应：**

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json

{
  "status": 400,
  "detail": "无效参数",
  "errors": [
    {
      "field": "pageSize",
      "message": "必须在 1 到 100 之间（含），实际为 150"
    },
    {
      "field": "historyLength",
      "message": "必须为非负整数，实际为 -5"
    },
    {
      "field": "status",
      "message": "无效的状态值 'running'。必须是以下之一：pending, working, completed, failed, canceled"
    }
  ]
}
```

### 6.6. 推送通知设置与使用

**场景**：客户端请求生成一个长时间运行的报告，并希望在完成后通过 webhook 收到通知。

**带有推送通知配置的初始请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "role": "ROLE_USER",
    "parts": [
      {
        "text": "生成第一季度销售报告。这通常需要一段时间。准备好后通知我。"
      }
    ],
    "messageId": "6dbc13b5-bd57-4c2b-b503-24e381b6c8d6"
  },
  "configuration": {
    "pushNotificationConfig": {
      "url": "https://client.example.com/webhook/a2a-notifications",
      "token": "secure-client-token-for-task-aaa",
      "authentication": {
        "schemes": ["Bearer"]
      }
    }
  }
}
```

**响应 (任务已提交)：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "task": {
    "id": "43667960-d455-4453-b0cf-1bae4955270d",
    "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
    "status": {
      "state": "submitted",
      "timestamp": "2024-03-15T11:00:00Z"
    }
  }
}
```

**稍后：服务器将通知发送到 Webhook：**

```http
POST /webhook/a2a-notifications HTTP/1.1
Host: client.example.com
Authorization: Bearer server-generated-jwt
Content-Type: application/a2a+json
X-A2A-Notification-Token: secure-client-token-for-task-aaa

{
  "statusUpdate": {
    "taskId": "43667960-d455-4453-b0cf-1bae4955270d",
    "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
    "status": {
      "state": "TASK_STATE_COMPLETED",
      "timestamp": "2024-03-15T18:30:00Z"
    }
  }
}
```

### 6.7. 文件交换（上传与下载）

**场景**：客户端发送一张图片进行分析，智能体返回一张修改过的图片。

**带有文件上传的请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "role": "ROLE_USER",
    "parts": [
      {
        "text": "分析这张图片并标出任何人脸。"
      },
      {
        "raw": "iVBORw0KGgoAAAANSUhEUgAAAAUA..."
        "filename": "input_image.png",
        "mediaType": "image/png",
      }
    ],
    "messageId": "6dbc13b5-bd57-4c2b-b503-24e381b6c8d6"
  }
}
```

**带有文件引用的响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "task": {
    "id": "43667960-d455-4453-b0cf-1bae4955270d",
    "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
    "status": {
      "state": "TASK_STATE_COMPLETED",
      "timestamp": "2024-03-15T12:05:00Z"
    },
    "artifacts": [
      {
        "artifactId": "9b6934dd-37e3-4eb1-8766-962efaab63a1",
        "name": "processed_image_with_faces.png",
        "parts": [
          {
            "url": "https://storage.example.com/processed/task-bbb/output.png?token=xyz",
            "filename": "output.png",
            "mediaType": "image/png"
          }
        ]
      }
    ]
  }
}
```

### 6.8. 结构化数据交换

**场景**：客户端请求以特定的 JSON 格式列出未处理的支持工单。

**请求：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/a2a+json
Authorization: Bearer token

{
  "message": {
    "role": "ROLE_USER",
    "parts": [
      {
        "text": "显示我的未处理 IT 工单列表",
        "metadata": {
          "mediaType": "application/json",
          "schema": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "ticketNumber": { "type": "string" },
                "description": { "type": "string" }
              }
            }
          }
        }
      }
    ],
    "messageId": "85b26db5-ffbb-4278-a5da-a7b09dea1b47"
  }
}
```

**带有结构化数据的响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "task": {
    "id": "d8c6243f-5f7a-4f6f-821d-957ce51e856c",
    "contextId": "c295ea44-7543-4f78-b524-7a38915ad6e4",
    "status": {
      "state": "TASK_STATE_COMPLETED",
      "timestamp": "2025-04-17T17:47:09.680794Z"
    },
    "artifacts": [
      {
        "artifactId": "c5e0382f-b57f-4da7-87d8-b85171fad17c",
        "parts": [
          {
            "text": "[{\"ticketNumber\":\"REQ12312\",\"description\":\"request for VPN access\"},{\"ticketNumber\":\"REQ23422\",\"description\":\"Add to DL - team-gcp-onboarding\"}]"
          }
        ]
      }
    ]
  }
}
```

### 6.9. 获取经过身份验证的扩展智能体卡片

**场景**：客户端发现一个公共 Agent Card 指示支持经过身份验证的扩展卡片，并希望检索完整细节。

**步骤 1：客户端获取公共 Agent Card：**

```http
GET /.well-known/agent-card.json HTTP/1.1
Host: example.com
```

**响应包括：**

```json
{
  "capabilities": {
    "extendedAgentCard": true
  },
  "securitySchemes": {
    "google": {
      "openIdConnectSecurityScheme": {
        "openIdConnectUrl": "https://accounts.google.com/.well-known/openid-configuration"
      }
    }
  }
}
```

### 步骤 2：客户端获得凭据（带外 OAuth 2.0 流程）

### 步骤 3：客户端获取经过身份验证的扩展 Agent Card

```http
GET /extendedAgentCard HTTP/1.1
Host: agent.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/a2a+json

{
  "name": "具有额外技能的扩展智能体",
  "skills": [
    /* 供经过身份验证的用户使用的扩展技能 */
  ]
}
```

## 7. 身份验证与授权 (Authentication and Authorization)

A2A 将智能体视为标准的企业应用程序，依靠建立的 Web 安全实践。身份信息在协议层处理，而不是在 A2A 语义内处理。

有关企业安全方面的综合指南，请参阅 [企业就绪特性](../3-how-to/enterprise-ready.zh.md)。

### 7.1. 协议安全

生产部署**必须（MUST）**使用加密通信（基于 HTTP 绑定的 HTTPS，gRPC 的 TLS）。实现应（SHOULD）使用现代 TLS 配置（推荐 TLS 1.3+）和强密码套件。

### 7.2. 服务器身份验证

A2A Client 应（SHOULD）在 TLS 握手期间通过对照受信任的证书颁发机构 (CA) 验证 A2A Server 的 TLS 证书来验证其身份。

### 7.3. 客户端身份验证过程

1. **发现要求**：客户端通过 AgentCard 中的 `securitySchemes` 字段发现服务器要求的身份验证方案。
2. **凭据获取 (带外)**：客户端通过特定于所需身份验证方案的带外过程获取必要的凭据。
3. **凭据传输**：客户端在每个 A2A 请求的协议适当标头或元数据中包含这些凭据。

### 7.4. 服务器身份验证责任

A2A Server：

- **必须（MUST）**根据提供的凭据及其声明的身份验证要求对每个传入请求进行身份验证。
- **应（SHOULD）**为身份验证质询或拒绝使用适当的绑定特定错误代码。
- **应（SHOULD）**随错误响应提供相关的身份验证质询信息。

### 7.5. 服务器授权责任

一旦通过身份验证，A2A Server 就会根据经过身份验证的身份及其自身策略授权请求。授权逻辑是实现特定的，并且可以（MAY）考虑：

- 请求的特定技能
- 在任务中尝试的操作
- 数据访问策略
- OAuth 范围（如果适用）

### 7.6. 任务中授权 (In-Task Authorization)

在执行任务的过程中，智能体可能需要执行某些操作的授权。示例包括：

- 智能体需要 OAuth 访问令牌来调用 API 或另一个智能体
- 智能体在采取破坏性操作之前需要人工批准

在以下部分中，我们将代表批准授权的对象称为凭据 (Credential)。

智能体可能有多种检索此授权的方法，例如通过直接向人类发送消息。

A2A 使智能体能够通过 `TASK_STATE_AUTH_REQUIRED` 任务状态将此授权的履行委托给客户端。这为智能体提供了一个通过将责任传递给客户端来请求授权的回退路径。

#### 7.6.1 任务中授权智能体责任

要请求客户端履行授权请求，智能体：

1. 必须（MUST）使用 Task 来跟踪其正在执行的操作
2. 必须（MUST）将 TaskState 转换为 `TASK_STATE_AUTH_REQUIRED`
3. 必须（MUST）包含一条解释所需授权的 TaskStatus 消息，除非授权的详细信息已通过带外或扩展协商

智能体必须（MUST）安排通过带外方式接收凭据，除非已通过带外或扩展协商了带内机制。

如果凭据是通过带外接收的，智能体在将 TaskState 设置为 `TASK_STATE_AUTH_REQUIRED` 后，应（SHOULD）维持与客户端的任何活动响应流。智能体可以在接收凭据后立即继续任务处理，而无需客户端发送后续消息。

智能体应（SHOULD）支持在任务保持 `TASK_STATE_AUTH_REQUIRED` 状态时接收针对该任务的消息。这使客户端能够协商、纠正或拒绝授权请求。

#### 7.6.2 任务中授权客户端责任

在收到处于 `TASK_STATE_AUTH_REQUIRED` 的任务后，预计客户端将采取某种行动来解决智能体的授权请求。

客户端可以：

- 向任务发送响应消息以协商、纠正或拒绝授权请求。
- 联系另一位人类、智能体或服务以履行授权请求
- 直接通过带外或扩展协商的方式履行授权请求

如果客户端本身是一个正在积极处理任务的 A2A 智能体，客户端可以通过将其自己的任务转换为 `TASK_STATE_AUTH_REQUIRED` 来进一步将授权请求委托给其客户端。客户端应遵循所有 [任务中授权智能体责任](#761-in-task-authorization-agent-responsibilities)。这能够形成 `TASK_STATE_AUTH_REQUIRED` 任务链。

客户端可能不知道智能体何时在带外接收凭据并随后继续任务处理。如果客户端没有与智能体打开活动的响应流，客户端可能会错过任务更新。为了避免这种情况，客户端应执行以下操作之一：

- 使用 [Subscribe to Task](#316-subscribe-to-task) 操作订阅任务事件流
- 如果智能体支持，使用 [Create Push Notification Config](#317-create-push-notification-config) 操作注册 webhook 以接收事件
- 开始使用 [Get Task](#313-get-task) 操作轮询任务

#### 7.6.3 任务中授权安全注意事项

智能体应通过安全通道（如 HTTPS）在带外接收任务中授权请求的凭据。这确保了凭据直接提供给智能体。

带内凭据交换可以通过带外手段或使用扩展进行协商。带内凭据交换可以允许凭据跨多个 A2A 智能体链传递，从而使这些凭据暴露给参与链的每个智能体。

如果使用带内凭据交换，我们建议遵循以下安全实践：

- 凭据应（SHOULD）绑定到发起请求的智能体，以便只有该智能体能够使用这些凭据。这确保了通过 A2A 请求链传播的凭据仅供发起请求的智能体使用。
- 包含敏感信息的凭据应（SHOULD）仅对发起请求的智能体可见，例如通过对凭据进行加密。

## 8. 智能体发现：智能体卡片 (Agent Card)

<span id="5-agent-discovery-the-agent-card"></span>

### 8.1. 目的

A2A Server **必须（MUST）**提供 Agent Card。Agent Card 描述了服务器的身份、能力、技能和交互要求。客户端使用此信息来发现合适的智能体并配置交互。

有关发现策略的更多信息，请参阅 [智能体发现指南](../3-how-to/agent-discovery.zh.md)。

### 8.2. 发现机制

客户端可以通过以下方式找到 Agent Card：

- **Well-Known URI**：访问 `https://{server_domain}/.well-known/agent-card.json`
- **注册表/目录**：查询经过策划的智能体目录
- **直接配置**：预先配置的 Agent Card URL 或内容

### 8.3. 协议声明要求

AgentCard **必须（MUST）**正确声明支持的协议：

#### 8.3.1. 支持的接口声明

- `supportedInterfaces` 字段应（SHOULD）按优先级顺序声明所有支持的协议组合
- `supportedInterfaces` 中的第一个条目代表首选接口
- 每个接口必须（MUST）准确声明其传输协议和 URL
- 如果同一端点有多种传输方式可用，URL 可以（MAY）重复使用

#### 8.3.2. 客户端协议选择

客户端必须（MUST）遵循以下规则：

1. 如果存在 `supportedInterfaces`，请对其进行解析，并选择第一个受支持的传输协议
2. 当支持多个选项时，优先选择有序列表中的较早条目
3. 为选定的传输协议使用正确的 URL

### 8.4. Agent Card 签名 (Agent Card Signing)

Agent Card **可以（MAY）** 使用 [RFC 7515](https://tools.ietf.org/html/rfc7515) 中定义的 JSON Web Signature (JWS) 进行数字签名，以确保真实性和完整性。签名允许客户端验证 Agent Card 未被篡改且来源于声称的提供者。

#### 8.4.1. 规范化要求 (Canonicalization Requirements)

在签名之前，Agent Card 内容 **必须（MUST）** 使用 [RFC 8785](https://tools.ietf.org/html/rfc8785) 中定义的 JSON 规范化方案 (JCS) 进行规范化。这确保了在不同 JSON 实现中签名生成和验证的一致性。

**规范化规则：**

1. **字段存在性和默认值处理**：在规范化之前，JSON 表示 **必须（MUST）** 遵循 [5.7 节](#57-field-presence-and-optionality) 中定义的 Protocol Buffer 字段存在语义。这确保了规范形式准确反映了哪些字段是显式提供的，哪些是被省略的，从而在重建 Agent Card 时能够进行签名验证：
    - **未显式设置的可选字段**：使用 `optional` 关键字标记但未显式设置的字段 **必须（MUST）** 从 JSON 对象中省略
    - **显式设置为默认值的可选字段**：标记为 `optional` 且被显式设置为某个值（即使该值与默认值匹配）的字段 **必须（MUST）** 包含在 JSON 对象中
    - **必选字段**：标记为 `REQUIRED` 的字段 **必须（MUST）** 始终存在，即使字段值与默认值匹配。
    - **默认值**：带有默认值的字段 **必须（MUST）** 省略，除非该字段被标记为 `REQUIRED` 或具有 `optional` 关键字。

2. **符合 RFC 8785**：Agent Card JSON **必须（MUST）** 根据 RFC 8785 进行规范化，该规范规定：
    - 对象属性的可预测排序（按键的字典序）
    - 数字、字符串和其他原始值的一致表示
    - 删除无意义的空白字符

3. **签名字段排除**：`signatures` 字段本身 **必须（MUST）** 从被签名的内容中排除，以避免循环依赖。

**默认值移除示例：**

原始 Agent Card 片段：

```json
{
  "name": "Example Agent",
  "description": "",
  "capabilities": {
    "streaming": false,
    "pushNotifications": false,
    "extensions": []
  },
  "skills": []
}
```

应用规范化规则：

- `name`: "Example Agent" - REQUIRED 字段 → **包含**
- `description`: "" - REQUIRED 字段 → **包含**
- `capabilities`: object - REQUIRED 字段 → **包含** (处理子项后)
    - `streaming`: false - optional 字段，存在于 JSON 中 (显式设置) → **包含**
    - `pushNotifications`: false - optional 字段，存在于 JSON 中 (显式设置) → **包含**
    - `extensions`: [] - repeated 字段 (非 REQUIRED) 且为空数组 → **省略**
- `skills`: [] - REQUIRED 字段 → **包含**

应用 RFC 8785 后：

```json
{"capabilities":{"pushNotifications":false,"streaming":false},"description":"","name":"Example Agent","skills":[]}
```

#### 8.4.2. 签名格式 (Signature Format)

签名使用 [RFC 7515](https://tools.ietf.org/html/rfc7515) 中定义的 JSON Web Signature (JWS) 格式。[`AgentCardSignature`](#447-agentcardsignature) 对象使用三个字段表示 JWS 组件：

- **`protected`** (必选，字符串)：包含 JWS 受保护标头的 Base64url 编码 JSON 对象
- **`signature`** (必选，字符串)：Base64url 编码的签名值
- **`header`** (可选，对象)：作为 JSON 对象的 JWS 未保护标头 (未进行 base64url 编码)

**JWS 受保护标头参数：**

受保护标头 **必须（MUST）** 包含：

- `alg`：用于签名的算法 (例如 "ES256", "RS256")
- `typ`：对于 JWS，**应（SHOULD）** 设置为 "JOSE"
- `kid`：用于识别签名密钥的密钥 ID

受保护标头 **可以（MAY）** 包含：

- `jku`：指向包含公钥的 JSON Web Key Set (JWKS) 的 URL

**签名生成过程：**

1. **准备载荷 (Payload)：**
    - 从 Agent Card 中移除具有默认值的属性
    - 排除 `signatures` 字段
    - 使用 RFC 8785 对生成的 JSON 进行规范化，以产生规范载荷

2. **创建受保护标头：**
    - 构建一个包含必需标头参数 (`alg`, `typ`, `kid`) 和任何可选参数 (`jku`) 的 JSON 对象
    - 将标头序列化为 JSON
    - 对序列化后的标头进行 Base64url 编码，以生成 `protected` 字段值

3. **计算签名：**
    - 构建 JWS 签名输入：`ASCII(BASE64URL(UTF8(JWS Protected Header)) || '.' || BASE64URL(JWS Payload))`
    - 使用 `alg` 标头参数中指定的算法和私钥对 JWS 签名输入进行签名
    - 对生成的签名字节进行 Base64url 编码，以生成 `signature` 字段值

4. **组装 AgentCardSignature：**
    - 将 `protected` 设置为第 2 步中经过 base64url 编码的受保护标头
    - 将 `signature` 设置为第 3 步中经过 base64url 编码的签名值
    - (可选) 将 `header` 设置为一个包含任何未受保护标头参数的 JSON 对象。

**示例：**

给定一个规范 Agent Card 载荷和签名密钥，生成的签名如下：

```json
{
  "protected": "eyJhbGciOiJFUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJrZXktMSIsImprdSI6Imh0dHBzOi8vZXhhbXBsZS5jb20vYWdlbnQvandrcy5qc29uIn0",
  "signature": "QFdkNLNszlGj3z3u0YQGt_T9LixY3qtdQpZmsTdDHDe3fXV9y9-B3m2-XgCpzuhiLt8E0tV6HXoZKHv4GtHgKQ"
}
```

其中 `protected` 值解码为：

```json
{"alg":"ES256","typ":"JOSE","kid":"key-1","jku":"https://example.com/agent/jwks.json"}
```

#### 8.4.3. 签名验证 (Signature Verification)

验证 Agent Card 签名的客户端 **必须（MUST）**：

1. 从 `signatures` 数组中提取签名
2. 使用 `kid` 和 `jku` (或从受信任的密钥库) 获取公钥
3. 从接收到的 Agent Card 中移除具有默认值的属性
4. 排除 `signatures` 字段
5. 使用 RFC 8785 对生成的 JSON 进行规范化
6. 根据规范化后的载荷验证签名

**安全考虑：**

- 客户端在信任 Agent Card 之前 **应（SHOULD）** 验证至少一个签名
- 公钥 **应（SHOULD）** 通过安全通道 (HTTPS) 获取
- 客户端 **可以（MAY）** 为已知的智能体提供者维护一个受信任的密钥库
- **不得（MUST NOT）** 使用过期或吊销的密钥进行验证
- **可以（MAY）** 存在多个签名以支持密钥轮换

### 8.5. Agent Card 示例

```json
{
  "name": "GeoSpatial Route Planner Agent",
  "description": "提供先进的路线规划、交通分析和自定义地图生成服务。该智能体可以计算最优路线，考虑实时交通估算旅行时间，并创建包含兴趣点的个性化地图。",
  "supportedInterfaces": [
    {"url": "https://georoute-agent.example.com/a2a/v1", "protocolBinding": "JSONRPC", "protocolVersion": "1.0"},
    {"url": "https://georoute-agent.example.com/a2a/grpc", "protocolBinding": "GRPC", "protocolVersion": "1.0"},
    {"url": "https://georoute-agent.example.com/a2a/json", "protocolBinding": "HTTP+JSON", "protocolVersion": "1.0"}
  ],
  "provider": {
    "organization": "Example Geo Services Inc.",
    "url": "https://www.examplegeoservices.com"
  },
  "iconUrl": "https://georoute-agent.example.com/icon.png",
  "version": "1.2.0",
  "documentationUrl": "https://docs.examplegeoservices.com/georoute-agent/api",
  "capabilities": {
    "streaming": true,
    "pushNotifications": true,
    "stateTransitionHistory": false,
    "extendedAgentCard": true
  },
  "securitySchemes": {
    "google": {
      "openIdConnectSecurityScheme": {
        "openIdConnectUrl": "https://accounts.google.com/.well-known/openid-configuration"
      }
    }
  },
  "security": [{ "google": ["openid", "profile", "email"] }],
  "defaultInputModes": ["application/json", "text/plain"],
  "defaultOutputModes": ["application/json", "image/png"],
  "skills": [
    {
      "id": "route-optimizer-traffic",
      "name": "交通感知路线优化器",
      "description": "计算两个或多个地点之间的最优驾驶路线，考虑实时交通状况、道路封闭和用户偏好 (例如，避开收费站，优先选择高速公路)。",
      "tags": ["maps", "routing", "navigation", "directions", "traffic"],
      "examples": [
        "Plan a route from '1600 Amphitheatre Parkway, Mountain View, CA' to 'San Francisco International Airport' avoiding tolls.",
        "{\"origin\": {\"lat\": 37.422, \"lng\": -122.084}, \"destination\": {\"lat\": 37.7749, \"lng\": -122.4194}, \"preferences\": [\"avoid_ferries\"]}"
      ],
      "inputModes": ["application/json", "text/plain"],
      "outputModes": [
        "application/json",
        "application/vnd.geo+json",
        "text/html"
      ]
    },
    {
      "id": "custom-map-generator",
      "name": "个性化地图生成器",
      "description": "根据用户定义的兴趣点、路线和样式偏好创建自定义地图图像或交互式地图视图。可以叠加数据层。",
      "tags": ["maps", "customization", "visualization", "cartography"],
      "examples": [
        "Generate a map of my upcoming road trip with all planned stops highlighted.",
        "Show me a map visualizing all coffee shops within a 1-mile radius of my current location."
      ],
      "inputModes": ["application/json"],
      "outputModes": [
        "image/png",
        "image/jpeg",
        "application/json",
        "text/html"
      ]
    }
  ],
  "signatures": [
    {
      "protected": "eyJhbGciOiJFUzI1NiIsInR5cCI6IkpPU0UiLCJraWQiOiJrZXktMSIsImprdSI6Imh0dHBzOi8vZXhhbXBsZS5jb20vYWdlbnQvandrcy5qc29uIn0",
      "signature": "QFdkNLNszlGj3z3u0YQGt_T9LixY3qtdQpZmsTdDHDe3fXV9y9-B3m2-XgCpzuhiLt8E0tV6HXoZKHv4GtHgKQ"
    }
  ]
}
```

## 9. JSON-RPC 协议绑定 (JSON-RPC Protocol Binding)

JSON-RPC 协议绑定提供了一个简单的、基于 HTTP 的接口，使用 JSON-RPC 2.0 进行方法调用，并使用 Server-Sent Events (SSE) 进行流式传输。

### 9.1. 协议要求 (Protocol Requirements)

- **协议 (Protocol)**: 基于 HTTP(S) 的 JSON-RPC 2.0
- **内容类型 (Content-Type)**: 请求和响应均为 `application/json`
- **方法命名 (Method Naming)**: 遵循 gRPC 约定的 PascalCase 方法名 (例如 `SendMessage`, `GetTask`)
- **流式传输 (Streaming)**: Server-Sent Events (`text/event-stream`)

### 9.2. 服务参数传输 (Service Parameter Transmission)

[3.2.6 节](#326-service-parameters) 中定义的 A2A 服务参数 **必须（MUST）** 使用标准 HTTP 请求头传输，因为 JSON-RPC 2.0 运行在 HTTP(S) 之上。

**服务参数要求：**

- 服务参数名称 **必须（MUST）** 作为 HTTP 标头字段传输
- 根据 HTTP 规范 (RFC 7230)，服务参数键不区分大小写
- 同一服务参数的多个值 (例如 `A2A-Extensions`) **应（SHOULD）** 在单个标头字段中以逗号分隔

**包含 A2A 服务参数的请求示例：**

```http
POST /rpc HTTP/1.1
Host: agent.example.com
Content-Type: application/json
Authorization: Bearer token
A2A-Version: 0.3
A2A-Extensions: https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "SendMessage",
  "params": { /* SendMessageRequest */ }
}
```

### 9.3. 基础请求结构 (Base Request Structure)

所有 JSON-RPC 请求 **必须（MUST）** 遵循标准的 JSON-RPC 2.0 格式：

```json
{
  "jsonrpc": "2.0",
  "id": "unique-request-id",
  "method": "category/action",
  "params": { /* 方法特定参数 */ }
}
```

### 9.4. 核心方法 (Core Methods)

#### 9.4.1. `SendMessage`

发送消息以启动或继续任务。

**请求：**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "SendMessage",
  "params": { /* SendMessageRequest 对象 */ }
}
```

**引用对象：** [`SendMessageRequest`](#321-sendmessagerequest), [`Message`](#414-message)

**响应：**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    /* SendMessageResponse 对象，包含以下之一：
     * "task": { Task 对象 }
     * "message": { Message 对象 }
    */
  }
}
```

**引用对象：** [`Task`](#411-task), [`Message`](#414-message)

#### 9.4.2. `SendStreamingMessage`

发送消息并通过 Server-Sent Events 订阅实时更新。

**请求：** 与 `SendMessage` 相同

**响应：** HTTP 200，`Content-Type: text/event-stream`

```text
data: {"jsonrpc": "2.0", "id": 1, "result": { /* StreamResponse 对象 */ }}

data: {"jsonrpc": "2.0", "id": 1, "result": { /* StreamResponse 对象 */ }}
```

**引用对象：** [`StreamResponse`](#323-stream-response)

#### 9.4.3. `GetTask`

检索任务的当前状态。

**请求：**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "GetTask",
  "params": {
    "id": "task-uuid",
    "historyLength": 10
  }
}
```

#### 9.4.4. `ListTasks`

列出任务，支持可选的过滤和分页。

**请求：**

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "ListTasks",
  "params": {
    "contextId": "context-uuid",
    "status": "TASK_STATE_WORKING",
    "pageSize": 50,
    "pageToken": "cursor-token"
  }
}
```

#### 9.4.5. `CancelTask`

取消正在进行的任务。

**请求：**

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "CancelTask",
  "params": {
    "id": "task-uuid"
  }
}
```

#### 9.4.6. `SubscribeToTask`

<span id="936-taskssubscribe"></span>

订阅任务流，以接收未处于终态的任务更新。

**请求：**

```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "SubscribeToTask",
  "params": {
    "id": "task-uuid"
  }
}
```

**响应：** SSE 流 (格式与 `SendStreamingMessage` 相同)

**错误：** 如果任务处于终态 (`completed`, `failed`, `canceled`, 或 `rejected`)，则返回 `UnsupportedOperationError`。

#### 9.4.7. 推送通知配置方法 (Push Notification Configuration Methods)

- `CreateTaskPushNotificationConfig` - 创建推送通知配置
- `GetTaskPushNotificationConfig` - 获取推送通知配置
- `ListTaskPushNotificationConfigs` - 列出推送通知配置
- `DeleteTaskPushNotificationConfig` - 删除推送通知配置

#### 9.4.8. `GetExtendedAgentCard`

检索扩展 Agent Card。

**请求：**

```json
{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "GetExtendedAgentCard"
}
```

### 9.5. 错误处理 (Error Handling)

JSON-RPC 错误响应使用标准的 [JSON-RPC 2.0 错误对象](https://www.jsonrpc.org/specification#error_object) 结构，其映射到 [3.3.2 节](#332-error-handling) 中定义的通用 A2A 错误模型如下：

- **错误代码 (Error Code)**: 映射到 `error.code` (数字型 JSON-RPC 错误代码)
- **错误消息 (Error Message)**: 映射到 `error.message` (人类可读字符串)
- **错误详情 (Error Details)**: 映射到 `error.data` (可选的结构化对象)

**标准 JSON-RPC 错误代码：**

| JSON-RPC 错误代码 | 错误名称               | 标准消息                           | 描述                                     |
| :---------------- | :--------------------- | :--------------------------------- | :--------------------------------------- |
| `-32700`          | `JSONParseError`       | "Invalid JSON payload"             | 服务器接收到无效的 JSON                  |
| `-32600`          | `InvalidRequestError`  | "Request payload validation error" | 发送的 JSON 不是有效的 Request 对象      |
| `-32601`          | `MethodNotFoundError`  | "Method not found"                 | 请求的方法不存在或不可用                 |
| `-32602`          | `InvalidParamsError`   | "Invalid parameters"               | 方法参数无效                             |
| `-32603`          | `InternalError`        | "Internal error"                   | 服务器发生内部错误                       |

**A2A 特定错误代码：**

A2A 特定错误使用 `-32001` 到 `-32099` 范围内的代码。有关 A2A 错误类型到 JSON-RPC 错误代码的完整映射，请参阅 [5.4 节 (错误代码映射)](#54-error-code-mappings)。

**错误响应结构：**

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32601,
    "message": "Method not found",
    "data": {
      "method": "invalid/method"
    }
  }
}
```

**A2A 特定错误响应示例：**

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "error": {
    "code": -32001,
    "message": "Task not found",
    "data": {
      "taskId": "nonexistent-task-id",
      "timestamp": "2025-11-09T10:30:00.000Z"
    }
  }
}
```

`data` 字段 **可以（MAY）** 包含其他特定于上下文的信息，以帮助客户端诊断和解决错误。

## 10. gRPC 协议绑定 (gRPC Protocol Binding)

gRPC 协议绑定提供了一个高性能、强类型的接口，使用 HTTP/2 上的 Protocol Buffers。gRPC 协议绑定利用 [API 指南](https://google.aip.dev/general) 来简化 gRPC 到 HTTP 的映射。

### 10.1. 协议要求 (Protocol Requirements)

- **协议 (Protocol)**: 基于 HTTP/2 和 TLS 的 gRPC
- **定义 (Definition)**: 使用 `specification/a2a.proto` 中的规范 Protocol Buffers 定义
- **序列化 (Serialization)**: Protocol Buffers 第 3 版
- **服务 (Service)**: 实现 `A2AService` gRPC 服务

### 10.2. 服务参数传输 (Service Parameter Transmission)

[3.2.6 节](#326-service-parameters) 中定义的 A2A 服务参数 **必须（MUST）** 使用 gRPC 元数据 (metadata/headers) 传输。

**服务参数要求：**

- 服务参数名称 **必须（MUST）** 作为 gRPC 元数据键传输
- 元数据键不区分大小写，并由 gRPC 自动转换为小写
- 同一服务参数的多个值 (例如 `A2A-Extensions`) **应（SHOULD）** 在单个元数据条目中以逗号分隔

**包含 A2A 服务参数的 gRPC 请求示例：**

```go
// 使用 gRPC 元数据的 Go 示例
md := metadata.Pairs(
    "authorization", "Bearer token",
    "a2a-version", "0.3",
    "a2a-extensions", "https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1",
)
ctx := metadata.NewOutgoingContext(context.Background(), md)

// 使用包含元数据的上下文进行 RPC 调用
response, err := client.SendMessage(ctx, request)
```

**元数据处理：**

- 实现 **必须（MUST）** 从 gRPC 元数据中提取 A2A 服务参数进行处理
- 服务器 **应（SHOULD）** 从元数据中验证必需的服务参数 (例如 `A2A-Version`)
- 根据 gRPC 约定，元数据中的服务参数键被规范化为小写

### 10.3. 服务定义 (Service Definition)

{{ proto_service_to_table("A2AService") }}

### 10.4. 核心方法 (Core Methods)

#### 10.4.1. SendMessage

向智能体发送消息。

**请求：**

{{ proto_to_table("SendMessageRequest") }}

**响应：**

{{ proto_to_table("SendMessageResponse") }}

#### 10.4.2. SendStreamingMessage

发送带有流式更新的消息。

**请求：**

{{ proto_to_table("SendMessageRequest") }}

**响应：** 服务器流式 [`StreamResponse`](#stream-response) 对象。

#### 10.4.3. GetTask

检索任务状态。

**请求：**

{{ proto_to_table("GetTaskRequest") }}

**响应：** 参见 [`Task`](#411-task) 对象定义。

#### 10.4.4. ListTasks

列出经过过滤的任务。

**请求：**

{{ proto_to_table("ListTasksRequest") }}

**响应：**

{{ proto_to_table("ListTasksResponse") }}

#### 10.4.5. CancelTask

取消运行中的任务。

**请求：**

{{ proto_to_table("CancelTaskRequest") }}

**响应：** 参见 [`Task`](#411-task) 对象定义。

#### 10.4.6. SubscribeToTask

通过流式传输订阅任务更新。如果任务处于终态，则返回 `UnsupportedOperationError`。

**请求：**

{{ proto_to_table("SubscribeToTaskRequest") }}

**响应：** 服务器流式 [`StreamResponse`](#stream-response) 对象。

#### 10.4.7. CreateTaskPushNotificationConfig

为任务创建推送通知配置。

**请求：**

{{ proto_to_table("CreateTaskPushNotificationConfigRequest") }}

**响应：** 参见 [`PushNotificationConfig`](#431-pushnotificationconfig) 对象定义。

#### 10.4.8. GetTaskPushNotificationConfig

检索任务现有的推送通知配置。

**请求：**

{{ proto_to_table("GetTaskPushNotificationConfigRequest") }}

**响应：** 参见 [`PushNotificationConfig`](#431-pushnotificationconfig) 对象定义。

#### 10.4.9. ListTaskPushNotificationConfigs

列出任务的所有推送通知配置。

**请求：**

{{ proto_to_table("ListTaskPushNotificationConfigsRequest") }}

**响应：**

{{ proto_to_table("ListTaskPushNotificationConfigsResponse") }}

#### 10.4.10. DeleteTaskPushNotificationConfig

移除任务的推送通知配置。

**请求：**

{{ proto_to_table("DeleteTaskPushNotificationConfigRequest") }}

**响应：** `google.protobuf.Empty`

#### 10.4.11. GetExtendedAgentCard

身份验证后检索智能体的扩展能力卡片。

**请求：**

{{ proto_to_table("GetExtendedAgentCardRequest") }}

**响应：** 参见 [`AgentCard`](#441-agentcard) 对象 definition。

### 10.5. gRPC 特定数据类型 (gRPC-Specific Data Types)

#### 10.5.1. TaskPushNotificationConfig

推送通知配置的资源包装器。这是一个特定于 gRPC 的类型，用于面向资源的操中，以提供完整的资源名称以及配置数据。

{{ proto_to_table("TaskPushNotificationConfig") }}

**字段：**

{{ proto_to_table("TaskPushNotificationConfig") }}

### 10.6. 错误处理 (Error Handling)

gRPC 错误响应使用标准的 [gRPC 状态](https://grpc.io/docs/guides/error/) 结构和 [google.rpc.Status](https://github.com/googleapis/googleapis/blob/master/google/rpc/status.proto)，其映射到 [3.3.2 节](#332-error-handling) 中定义的通用 A2A 错误模型如下：

- **错误代码 (Error Code)**: 映射到 `status.code` (gRPC 状态代码枚举)
- **错误消息 (Error Message)**: 映射到 `status.message` (人类可读字符串)
- **错误详情 (Error Details)**: 映射到 `status.details` (重复的 google.protobuf.Any 消息)

**A2A 错误表示：**

对于 A2A 特定错误，实现 **必须（MUST）** 在 `status.details` 数组中包含一个 `google.rpc.ErrorInfo` 消息，其中包含：

- `reason`：UPPER_SNAKE_CASE 格式的 A2A 错误类型，不带 "Error" 后缀 (例如 `TASK_NOT_FOUND`)
- `domain`：设置为 `"a2a-protocol.org"`
- `metadata`：包含其他错误上下文的可选 map

有关 A2A 错误类型到 gRPC 状态代码的完整映射，请参阅 [5.4 节 (错误代码映射)](#54-error-code-mappings)。

**错误响应示例：**

```proto
// 标准 gRPC 无效参数错误
status {
  code: INVALID_ARGUMENT
  message: "Invalid request parameters"
  details: [
    {
      type: "type.googleapis.com/google.rpc.BadRequest"
      field_violations: [
        {
          field: "message.parts"
          description: "At least one part is required"
        }
      ]
    }
  ]
}
```

**A2A 特定错误响应示例：**

```proto
// A2A 特定任务未找到错误
status {
  code: NOT_FOUND
  message: "Task with ID 'task-123' not found"
  details: [
    {
      type: "type.googleapis.com/google.rpc.ErrorInfo"
      reason: "TASK_NOT_FOUND"
      domain: "a2a-protocol.org"
      metadata: {
        task_id: "task-123"
        timestamp: "2025-11-09T10:30:00Z"
      }
    }
  ]
}
```

### 10.7. 流式传输 (Streaming)

gRPC 流式传输使用服务器流式 RPC 进行实时更新。`StreamResponse` 消息提供了可能的流式事件的联合：

{{ proto_to_table("StreamResponse") }}

## 11. HTTP+JSON/REST 协议绑定 (HTTP+JSON/REST Protocol Binding)

HTTP+JSON 协议绑定提供了一个 RESTful 接口，使用标准 HTTP 方法和 JSON 载荷。

### 11.1. 协议要求 (Protocol Requirements)

- **协议 (Protocol)**: 基于 HTTP(S) 的 JSON 载荷
- **内容类型 (Content-Type)**: 请求和响应均为 `application/json`
- **方法 (Methods)**: 标准 HTTP 动词 (GET, POST, PUT, DELETE)
- **URL 模式 (URL Patterns)**: RESTful 基于资源的 URL
- **流式传输 (Streaming)**: 用于实时更新的 Server-Sent Events

### 11.2. 服务参数传输 (Service Parameter Transmission)

[3.2.6 节](#326-service-parameters) 中定义的 A2A 服务参数 **必须（MUST）** 使用标准 HTTP 请求头传输。

**服务参数要求：**

- 服务参数名称 **必须（MUST）** 作为 HTTP 标头字段传输
- 根据 HTTP 规范 (RFC 9110)，服务参数键不区分大小写
- 同一服务参数的多个值 (例如 `A2A-Extensions`) **应（SHOULD）** 在单个标头字段中以逗号分隔

**包含 A2A 服务参数的请求示例：**

```http
POST /message:send HTTP/1.1
Host: agent.example.com
Content-Type: application/json
Authorization: Bearer token
A2A-Version: 0.3
A2A-Extensions: https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1

{
  "message": {
    "role": "ROLE_USER",
    "parts": [{"text": "Find restaurants near me"}]
  }
}
```

### 11.3. URL 模式和 HTTP 方法 (URL Patterns and HTTP Methods)

#### 11.3.1. 消息操作 (Message Operations)

- `POST /message:send` - 发送消息
- `POST /message:stream` - 带流式传输的消息发送 (SSE 响应)

#### 11.3.2. 任务操作 (Task Operations)

- `GET /tasks/{id}` - 获取任务状态
- `GET /tasks` - 列出任务 (带查询参数)
- `POST /tasks/{id}:cancel` - 取消任务
- `POST /tasks/{id}:subscribe` - 订阅任务更新 (SSE 响应，对于终态任务返回错误)

#### 11.3.3. 推送通知配置 (Push Notification Configuration)

- `POST /tasks/{id}/pushNotificationConfigs` - 创建配置
- `GET /tasks/{id}/pushNotificationConfigs/{configId}` - 获取配置
- `GET /tasks/{id}/pushNotificationConfigs` - 列出配置
- `DELETE /tasks/{id}/pushNotificationConfigs/{configId}` - 删除配置

#### 11.3.4. Agent Card

- `GET /extendedAgentCard` - 获取经过身份验证的扩展 Agent Card

### 11.4. 请求/响应格式 (Request/Response Format)

所有请求和响应均使用与 Protocol Buffer 定义在结构上等效的 JSON 对象。

**发送消息示例：**

```http
POST /message:send
Content-Type: application/json

{
  "message": {
    "messageId": "uuid",
    "role": "ROLE_USER",
    "parts": [{"text": "Hello"}]
  },
  "configuration": {
    "acceptedOutputModes": ["text/plain"]
  }
}
```

**引用对象：** [`SendMessageRequest`](#321-sendmessagerequest), [`Message`](#414-message)

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "task": {
    "id": "task-uuid",
    "contextId": "context-uuid",
    "status": {
      "state": "TASK_STATE_COMPLETED"
    }
  }
}
```

**引用对象：** [`Task`](#411-task)

### 11.5. 请求参数的查询参数命名 (Query Parameter Naming for Request Parameters)

不支持请求体 (Body) 的 HTTP 方法 (GET, DELETE) **必须（MUST）** 将操作请求参数作为路径参数或查询参数传输。本节定义了如何将 Protocol Buffer 字段名映射到查询参数名。

**命名约定：**

查询参数名称 **必须（MUST）** 使用 `camelCase` (小驼峰命名法)，以匹配 Protocol Buffer 字段名的 JSON 序列化。这确保了与 POST 操作中使用的请求体的一致性。

**映射示例：**

| Protocol Buffer 字段 | 查询参数名称 | 示例用法            |
| -------------------- | ------------ | ------------------- |
| `context_id`         | `contextId`  | `?contextId=uuid`   |
| `page_size`          | `pageSize`   | `?pageSize=50`      |
| `page_token`         | `pageToken`  | `?pageToken=cursor` |
| `task_id`            | `taskId`     | `?taskId=uuid`      |

**用法示例：**

带过滤功能的任务列表：

```http
GET /tasks?contextId=uuid&status=working&pageSize=50&pageToken=cursor
```

获取带历史记录的任务：

```http
GET /tasks/{id}?historyLength=10
```

**字段类型处理：**

- **字符串 (Strings)**: 直接作为查询参数值传递
- **布尔值 (Booleans)**: 表示为小写字符串 (`true`, `false`)
- **数字 (Numbers)**: 表示为十进制字符串
- **枚举 (Enums)**: 使用其字符串值表示 (例如 `status=working`)
- **重复字段 (Repeated Fields)**: 可以通过重复参数名 (例如 `?tag=value1&tag=value2`) 或使用逗号分隔值 (例如 `?tag=value1,value2`) 来传递多个值
- **嵌套对象 (Nested Objects)**: 查询参数中不支持；需要嵌套对象的操作 **必须（MUST）** 使用带请求体的 POST
- **日期时间/时间戳 (Datetimes/Timestamps)**: 表示为 ISO 8601 字符串 (例如 `2025-11-09T10:30:00Z`)

**URL 编码：**

所有查询参数值 **必须（MUST）** 根据 [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986.html) 进行适当的 URL 编码。

### 11.6. 错误处理 (Error Handling)

HTTP 错误响应使用 [RFC 9457 问题细节 (Problem Details)](https://www.rfc-editor.org/rfc/rfc9457.html) 格式，其映射到 [3.3.2 节](#332-error-handling) 中定义的通用 A2A 错误模型如下：

- **错误代码 (Error Code)**: 映射到 `status` (HTTP 状态码) 和 `type` (URI 标识符)
- **错误消息 (Error Message)**: 映射到 `detail` (人类可读字符串)
- **错误详情 (Error Details)**: 映射到问题细节对象中的扩展字段

**A2A 错误表示：**

对于 A2A 特定错误，`type` 字段 **必须（MUST）** 使用 [5.4 节 (错误代码映射)](#54-error-code-mappings) 映射表中的 URI。其他错误上下文 **可以（MAY）** 作为问题细节对象中的扩展字段包含。

**错误响应示例：**

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json

{
  "type": "https://a2a-protocol.org/errors/task-not-found",
  "title": "Task Not Found",
  "status": 404,
  "detail": "The specified task ID does not exist or is not accessible",
  "taskId": "task-123",
  "timestamp": "2025-11-09T10:30:00.000Z"
}
```

`taskId` 和 `timestamp` 等扩展字段提供了额外的上下文，有助于诊断错误。

### 11.7. 流式传输 (Streaming)

<span id="stream-response"></span>

REST 流式传输使用 Server-Sent Events，`data` 字段包含协议数据对象的 JSON 序列化：

```http
POST /message:stream
Content-Type: application/json

{ /* SendMessageRequest 对象 */ }
```

**引用对象：** [`SendMessageRequest`](#321-sendmessagerequest)

**响应：**

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream

data: { /* StreamResponse 对象 */ }

data: { /* StreamResponse 对象 */ }
```

**引用对象：** [`StreamResponse`](#323-stream-response)

流式响应是简单的线性有序序列：首先是一个 `Task` (或单个 `Message`)，然后是零个或多个状态或构件 (artifact) 更新事件，直到任务达到终态或中断状态，此时流关闭。实现 **应（SHOULD）** 避免重新排序事件，并且 **可以（MAY）** 选择在关闭前重新发送最终的 `Task` 快照。

## 12. 自定义绑定指南 (Custom Binding Guidelines)

虽然 A2A 协议提供了三种标准绑定 (JSON-RPC, gRPC 和 HTTP+JSON/REST)，但实现者 **可以（MAY）** 创建自定义协议绑定以支持其他的传输机制或通信模式。自定义绑定 **必须（MUST）** 符合 [第 5 节 (协议绑定要求和互操作性)](#5-protocol-binding-requirements-and-interoperability) 中定义的所有要求。本节提供了特定于开发自定义绑定的其他指南。

### 12.1. 绑定要求 (Binding Requirements)

自定义协议绑定 **必须（MUST）**：

1. **实现所有核心操作**：支持 [第 3 节 (A2A 协议操作)](#3-a2a-protocol-operations) 中定义的所有操作
2. **保留数据模型**：使用与 [第 4 节 (协议数据模型)](#4-protocol-data-model) 中定义的结构在功能上等效的数据结构
3. **保持语义**：确保操作行为与抽象操作定义保持一致
4. **完整文档化**：提供绑定规范的全面文档

### 12.2. 数据类型映射 (Data Type Mappings)

自定义绑定 **必须（MUST）** 为以下内容提供明确的映射：

- **Protocol Buffer 类型**：定义每种 Protocol Buffer 消息类型的表示方式
- **时间戳 (Timestamps)**：遵循 [5.6.1 节 (时间戳)](#561-timestamps) 中的约定
- **二进制数据 (Binary Data)**：指定二进制内容的编码方式 (例如，对于基于文本的协议使用 base64)
- **枚举 (Enumerations)**：定义枚举值的表示方式 (例如字符串、整数)

### 12.3. 服务参数传输 (Service Parameter Transmission)

如 [3.2.6 节 (服务参数)](#326-service-parameters) 所述，自定义协议绑定 **必须（MUST）** 记录服务参数是如何传输的。绑定规范 **必须（MUST）** 解决以下问题：

1. **传输机制**：用于传输服务参数键值对的协议特定方法
2. **值约束**：对服务参数值的任何限制 (例如字符编码、大小限制)
3. **保留名称**：绑定本身保留的任何服务参数名称
4. **备选策略**：当协议缺乏原生标头支持时发生的情况 (例如在元数据中传递服务参数)

**示例文档要求：**

- **对于原生标头支持**："服务参数使用 HTTP 请求头传输。服务参数键不区分大小写，且必须符合 RFC 7230。服务参数值必须是 UTF-8 字符串。"
- **对于不带标头的协议**："服务参数被序列化为 JSON 对象，并在请求元数据字段 `a2a-service-parameters` 中传输。"

### 12.4. 错误映射 (Error Mapping)

自定义绑定 **必须（MUST）**：

1. **映射标准错误**：为 [3.3.2 节 (错误处理)](#332-error-handling) 中定义的所有 A2A 特定错误类型提供映射
2. **保留错误信息**：确保客户端可以访问错误详情
3. **使用适当的代码**：在适用时映射到协议原生的错误代码
4. **记录错误格式**：指定错误响应的结构

### 12.5. 流式传输支持 (Streaming Support)

如果绑定支持流式操作：

1. **定义流机制**：记录流是如何实现的 (例如 WebSockets, 长轮询, 分块编码)
2. **事件排序**：指定流事件的排序保证
3. **重新连接**：定义连接中断和恢复时的行为
4. **流终止**：指定如何发出流完成信号

如果不支持流式传输，则绑定 **必须（MUST）** 在 Agent Card 中明确记录此限制。

### 12.6. 身份验证和授权 (Authentication and Authorization)

自定义绑定 **必须（MUST）**：

1. **支持标准方案**：实现 Agent Card 中声明的身份验证方案
2. **记录集成方式**：指定凭据如何在协议中传输
3. **处理质询 (Challenges)**：定义身份验证质询是如何沟通的
4. **维护安全性**：遵循传输协议的安全最佳实践

### 12.7. Agent Card 声明 (Agent Card Declaration)

自定义绑定 **必须（MUST）** 在 Agent Card 中声明：

1. **传输标识符 (Transport Identifier)**：使用清晰、描述性的传输名称
2. **端点 URL (Endpoint URL)**：提供绑定可用的完整 URL
3. **文档链接 (Documentation Link)**：包含指向完整绑定规范的 URL

**示例：**

```json
{
  "supportedInterfaces": [
    {
      "url": "wss://agent.example.com/a2a/websocket",
      "protocolBinding": "WEBSOCKET"
    }
  ]
}
```

### 12.8. 互操作性测试 (Interoperability Testing)

自定义绑定实现者 **应（SHOULD）**：

1. **根据参考实现进行测试**：验证行为是否与标准绑定匹配
2. **记录差异**：清楚地记录与标准绑定行为的任何偏差
3. **提供示例**：包含请求和响应示例
4. **测试边缘情况**：验证对错误条件、大载荷和长期任务的处理

## 13. 安全考虑 (Security Considerations)

本节汇总了实施和运行 A2A 智能体的安全指南和最佳实践。有关其他企业安全注意事项，请参阅 [企业级特性](../3-how-to/enterprise-ready.zh.md)。

### 13.1. 数据访问和授权范围 (Data Access and Authorization Scoping)

实现 **必须（MUST）** 确保根据经过身份验证的调用者的授权边界进行适当的范围限制。这适用于访问或列出任务及其他资源的所有操作。

**授权原则：**

- 服务器 **必须（MUST）** 对每个 [A2A 协议操作](#3-a2a-protocol-operations) 请求执行授权检查
- 实现 **必须（MUST）** 根据智能体的授权模型，将结果限制在调用者授权的访问边界内
- 即使请求中未指定 `contextId` 或其他过滤参数，实现也 **必须（MUST）** 将结果限制在调用者授权的访问边界内
- 授权模型由智能体定义，并且 **可以（MAY）** 基于：
    - 用户身份 (基于用户的授权)
    - 组织角色或组 (基于角色的授权)
    - 项目或工作区成员身份 (基于项目的授权)
    - 组织或租户边界 (多租户授权)
    - 特定于智能体领域的自定义授权逻辑

**需要范围限制的操作：**

- [`List Tasks`](#314-list-tasks)：根据智能体的授权模型，**必须（MUST）** 仅返回经过身份验证的客户端可见的任务
- [`Get Task`](#313-get-task)：根据智能体的授权模型，**必须（MUST）** 验证经过身份验证的客户端是否有权访问请求的任务
- 任务相关操作 (取消、订阅、推送通知配置)：根据智能体的授权模型，**必须（MUST）** 验证客户端具有适当的访问权限

**实现要求：**

- 授权边界由每个智能体的授权模型定义，而非协议规定
- 授权检查 **必须（MUST）** 发生在任何数据库查询或可能导致调用者授权范围之外资源存在信息泄露的操作之前
- 智能体 **应（SHOULD）** 记录其授权模型和访问控制策略

另请参阅：[3.1.4 节 列出任务 (安全说明)](#314-list-tasks) 以获取特定于操作的要求。

### 13.2. 推送通知安全 (Push Notification Security)

在实现推送通知时，智能体 (作为 Webhook 调用者) 和客户端 (作为 Webhook 接收者) 均负有安全责任。

**智能体 (Webhook 调用者) 要求：**

- 智能体 **必须（MUST）** 按照 [`PushNotificationConfig.authentication`](#432-authenticationinfo) 的规定在 Webhook 请求中包含身份验证凭据
- 智能体 **应（SHOULD）** 为 Webhook 请求设置合理的超时时间 (推荐 10-30 秒)
- 智能体 **应（SHOULD）** 为失败的交付实现带有指数退避的重试逻辑
- 智能体 **可以（MAY）** 在连续失败达到配置次数后停止尝试交付
- 智能体 **应（SHOULD）** 验证 Webhook URL 以防止 SSRF (服务器端请求伪造) 攻击：
    - 拒绝私有 IP 范围 (127.0.0.0/8, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16)
    - 拒绝本地主机 (localhost) 和链路本地 (link-local) 地址
    - 在适当的情况下实施 URL 允许列表

**客户端 (Webhook 接收者) 要求：**

- 客户端 **必须（MUST）** 使用提供的身份验证凭据验证 Webhook 的真实性
- 客户端 **应（SHOULD）** 验证载荷中的任务 ID 是否与其创建的预期任务匹配
- 客户端 **必须（MUST）** 以 HTTP 2xx 状态码响应，以确认成功接收
- 客户端 **应（SHOULD）** 幂等地处理通知，因为可能会发生重复交付
- 客户端 **应（SHOULD）** 实现速率限制以防止 Webhook 泛滥
- 客户端 **应（SHOULD）** 为 Webhook URL 使用 HTTPS 端点，以确保机密性

**配置安全：**

- Webhook URL **应（SHOULD）** 使用 HTTPS 以保护传输中载荷的机密性
- [`PushNotificationConfig`](#431-pushnotificationconfig) 中的身份验证令牌 **应（SHOULD）** 被视为秘密并定期轮换
- 智能体 **应（SHOULD）** 安全地存储推送通知配置和凭据
- 客户端 **应（SHOULD）** 为每个推送通知配置使用唯一的、单一用途的令牌

另请参阅：[4.3 节 推送通知对象](#43-push-notification-objects) 和 [4.3.3 节 推送通知载荷](#433-push-notification-payload)。

### 13.3. 扩展 Agent Card 访问控制 (Extended Agent Card Access Control)

扩展 Agent Card 特性允许智能体向经过身份验证的客户端提供比公共 Agent Card 更多的额外能力或信息。

**访问控制要求：**

- [`Get Extended Agent Card`](#3111-get-extended-agent-card) 操作 **必须（MUST）** 要求身份验证
- 智能体 **必须（MUST）** 使用公共 `AgentCard.securitySchemes` 和 `AgentCard.security` 字段中声明的方案之一对请求进行身份验证
- 智能体 **可以（MAY）** 根据经过身份验证的客户端的身份或授权级别返回不同的扩展卡片内容
- 智能体 **应（SHOULD）** 实现适当的缓存头以控制扩展卡片的客户端缓存

**基于能力的访问：**

- 扩展卡片 **可以（MAY）** 包含公共卡片中不存在的额外技能
- 扩展卡片 **可以（MAY）** 公开更详细的能力信息 (例如速率限制、配额)
- 扩展卡片 **可以（MAY）** 包含特定于组织或特定于用户的配置
- 智能体 **应（SHOULD）** 记录在不同身份验证级别下可用的能力

**安全考虑：**

- 扩展卡片 **不应（SHOULD NOT）** 包含泄露后可能被利用的敏感信息 (例如内部服务 URL、未屏蔽的凭据)
- 智能体在返回扩展卡片中的特权信息之前，**必须（MUST）** 验证客户端具有适当的权限
- 获取扩展卡片的客户端 **应（SHOULD）** 在其身份验证会话期间，将其缓存的公共 Agent Card 替换为扩展版本
- 智能体 **应（SHOULD）** 对扩展卡片进行适当的版本管理，并遵守客户端缓存失效机制

**可用性声明：**

- 智能体通过 `AgentCard.capabilities.extendedAgentCard` 声明对扩展卡片的支持
- 当 `capabilities.extendedAgentCard` 为 `false` 或不存在时，该操作 **必须（MUST）** 返回 [`UnsupportedOperationError`](#332-error-handling)
- 当声明了支持但未配置扩展卡片时，该操作 **必须（MUST）** 返回 [`ExtendedAgentCardNotConfiguredError`](#332-error-handling)

另请参阅：[3.1.11 节 获取扩展 Agent Card](#3111-get-extended-agent-card) 和 [3.3.4 节 能力验证](#334-capability-validation)。

### 13.4. 通用安全最佳实践 (General Security Best Practices)

**传输安全：**

- 生产部署 **必须（MUST）** 使用加密通信 (基于 HTTP 的绑定使用 HTTPS，gRPC 使用 TLS)
- 实现 **应（SHOULD）** 使用现代 TLS 配置 (推荐 TLS 1.3+) 和强加密套件
- 智能体在使用基于 HTTP 的绑定时，**应（SHOULD）** 强制执行 HSTS (HTTP 严格传输安全) 标头
- 实现 **应（SHOULD）** 禁用对已过时 SSL/TLS 版本 (SSLv3, TLS 1.0, TLS 1.1) 的支持

**输入验证：**

- 智能体 **必须（MUST）** 在处理之前验证所有输入参数
- 智能体 **应（SHOULD）** 对消息大小、文件大小和请求复杂度实施适当的限制
- 智能体 **应（SHOULD）** 消毒或验证文件内容类型，并拒绝预料之外的媒体类型

**凭据管理：**

- API 密钥、令牌和其他凭据 **必须（MUST）** 被视为秘密
- 凭据 **应（SHOULD）** 定期轮换
- 凭据 **应（SHOULD）** 仅通过加密连接传输
- 智能体 **应（SHOULD）** 实现凭据吊销机制
- 智能体 **应（SHOULD）** 记录身份验证失败，并实施速率限制以防止暴力攻击

**审计和监控：**

- 智能体 **应（SHOULD）** 记录安全相关事件 (身份验证失败、授权拒绝、可疑请求)
- 智能体 **应（SHOULD）** 实施对异常模式的监控 (快速的任务创建、过多的取消)
- 智能体 **应（SHOULD）** 为敏感操作提供审计追踪
- 日志 **不得（MUST NOT）** 包含敏感信息 (凭据、个人数据)，除非根据要求且得到适当保护

**速率限制和滥用防范：**

- 智能体 **应（SHOULD）** 对所有操作实施速率限制
- 当超出速率限制时，智能体 **应（SHOULD）** 返回适当的错误响应
- 智能体 **可以（MAY）** 为不同的操作或用户层级实施不同的速率限制

**数据隐私：**

- 智能体 **必须（MUST）** 遵守适用的数据保护法规
- 智能体 **应（SHOULD）** 提供机制让用户请求删除其数据
- 智能体 **应（SHOULD）** 实施适当的数据保留策略
- 智能体 **应（SHOULD）** 尽量减少敏感或个人信息的日志记录

**自定义绑定安全：**

- 自定义协议绑定 **必须（MUST）** 在其规范中解决安全考虑
- 自定义绑定 **应（SHOULD）** 遵循与标准绑定相同的安全原则
- 自定义绑定 **必须（MUST）** 记录身份验证集成和凭据传输

另请参阅：[12.6 节 身份验证和授权 (自定义绑定)](#126-authentication-and-authorization)。

## 14. IANA 注意事项 (IANA Considerations)

本节提供了 A2A 协议的媒体类型、HTTP 标头和 Well-Known URI 的注册模板，旨在提交给互联网号码分配局 (IANA)。

### 14.1. 媒体类型注册 (Media Type Registration)

#### 14.1.1. application/a2a+json

**类型名称：** `application`

**子类型名称：** `a2a+json`

**必需参数：** 无

**可选参数：**

- 无

**编码考虑：** 二进制 (JSON 文本必须使用 UTF-8 编码)

**安全考虑：**
该媒体类型具有 RFC 8259 第 12 节所述的所有基于 JSON 格式通用的安全考虑。此外：

- 内容在处理前必须针对 A2A 协议模式进行验证
- 实现必须消毒用户提供的内容以防止注入攻击
- 必须验证 A2A 消息中的文件引用，以防止服务器端请求伪造 (SSRF)
- 必须按照 A2A 规范第 7 节的规定执行身份验证和授权
- 任务历史和构件中的敏感信息必须根据适用的数据保护法规予以保护

**互操作性考虑：**
A2A 协议支持多种协议绑定。此媒体类型适用于 HTTP+JSON/REST 绑定。

**发布的规范：**
Agent2Agent (A2A) Protocol Specification, 可从以下网址获取：<https://a2a-protocol.org/latest/specification>

**使用此媒体类型的应用程序：**
实现 A2A 协议用于智能体间通信的 AI 智能体平台、智能体工作流系统、多智能体协作工具和企业自动化系统。

**片段标识符考虑：** 无

**其他信息：**

- **此类型的弃用别名：** 无
- **魔数 (Magic number(s))：** 无
- **文件扩展名：** .a2a.json
- **Macintosh 文件类型代码：** TEXT

**联系以获取更多信息的人员及电子邮箱：**
A2A Protocol Working Group, <a2a-protocol@example.org>

**预期用途：** COMMON

**用途限制：** 无

**作者：** A2A Protocol Working Group

**变更控制器：** A2A Protocol Working Group

**临时注册：** 否

### 14.2. HTTP 标头字段注册 (HTTP Header Field Registrations)

**注意：** 以下 HTTP 标头代表了 [3.2.6 节](#326-service-parameters) 中定义的抽象 A2A 服务参数的基于 HTTP 的协议绑定实现。这些注册特定于 HTTP/HTTPS 传输。

#### 14.2.1. A2A-Version 标头

**标头字段名称：** A2A-Version

**适用协议：** HTTP

**状态：** 标准 (Standard)

**作者/变更控制器：** A2A Protocol Working Group

**规范文档：** A2A 协议规范第 3.2.5 节

**相关信息：**
A2A-Version 标头字段指示客户端正在使用的 A2A 协议版本。其值必须采用 `Major.Minor` 格式 (例如 "0.3")。如果智能体不支持该版本，则智能体返回 `VersionNotSupportedError`。

**示例：**

```text
A2A-Version: 0.3
```

#### 14.2.2. A2A-Extensions 标头

**标头字段名称：** A2A-Extensions

**适用协议：** HTTP

**状态：** 标准 (Standard)

**作者/变更控制器：** A2A Protocol Working Group

**规范文档：** A2A 协议规范第 3.2.5 节

**相关信息：**
A2A-Extensions 标头字段包含一个逗号分隔的扩展 URI 列表，客户端希望在请求中使用这些扩展。扩展允许智能体在保持向后兼容性的同时，提供超出 A2A 核心规范的其他功能。

**示例：**

```text
A2A-Extensions: https://example.com/extensions/geolocation/v1,https://standards.org/extensions/citations/v1
```

### 14.3. Well-Known URI 注册 (Well-Known URI Registration)

**URI 后缀：** agent-card.json

**变更控制器：** A2A Protocol Working Group

**规范文档：** A2A 协议规范第 8.2 节

**相关信息：**
`.well-known/agent-card.json` URI 提供了一个标准化位置，用于发现 A2A 智能体的能力、受支持的协议、身份验证要求和可用技能。该 URI 处的资源必须返回 A2A 规范第 4.4.1 节中定义的 AgentCard 对象。

**状态：** 永久 (Permanent)

**安全考虑：**

- Agent Card 可能包含关于智能体能力的公共信息，不应包含敏感凭据或内部实现细节
- 实现应支持 HTTPS 以确保 Agent Card 的真实性和完整性
- Agent Card 可以按照 AgentCardSignature 对象 (第 4.4.7 节) 的规定，使用 JSON Web Signature (JWS) 进行签名
- 客户端在存在签名时应验证签名，以确保 Agent Card 未被篡改
- 通过经过身份验证的端点 (第 3.1.11 节) 获取的扩展 Agent Card 可能包含额外信息，并且必须执行适当的访问控制

**示例：**

```text
https://agent.example.com/.well-known/agent-card.json
```

---

## 附录 A. 迁移与传统兼容性 (Migration & Legacy Compatibility)

本附录列举了已更名的协议消息和对象、它们的旧标识符以及计划的弃用/移除时间表。在声明的最早移除版本之前，所有旧名称和锚点 **必须（MUST）** 保持可解析。

| 旧名称                                          | 当前名称                                  | 最早移除版本 | 备注                                 |
| ----------------------------------------------- | ----------------------------------------- | ------------ | ------------------------------------ |
| `MessageSendParams`                             | `SendMessageRequest`                      | >= 0.5.0     | 为了清晰起见重命名请求载荷 (request vs params) |
| `SendMessageSuccessResponse`                    | `SendMessageResponse`                     | >= 0.5.0     | 统一的成功响应命名                   |
| `SendStreamingMessageSuccessResponse`           | `StreamResponse`                          | >= 0.5.0     | 更短且与绑定无关的流式响应           |
| `SetTaskPushNotificationConfigRequest`          | `CreateTaskPushNotificationConfigRequest` | >= 0.5.0     | 明确的创建意图                       |
| `ListTaskPushNotificationConfigSuccessResponse` | `ListTaskPushNotificationConfigsResponse` | >= 0.5.0     | 一致的响应后缀移除                   |
| `GetAuthenticatedExtendedCardRequest`           | `GetExtendedAgentCardRequest`             | >= 0.5.0     | 从命名中移除了 "Authenticated"       |

计划生命周期 (示例时间线；根据发布策略调整)：

1. 0.3.x：引入新名称；记录旧名称；添加别名。
2. 0.4.x：在 SDK 和模式中将旧名称标记为 "已弃用 (deprecated)"；添加警告说明。
3. ≥0.5.0：在审核后旧名称符合移除条件；更新迁移附录。

### A.1 传统文档锚点 (Legacy Documentation Anchors)

隐藏的锚点跨度 (span) 保留了旧的入站链接：

<!-- 传统入站链接兼容性锚点 (旧规范编号及名称) -->
<span id="32-supported-transport-protocols"></span>
<span id="324-transport-extensions"></span>
<span id="35-method-mapping-and-naming-conventions"></span>
<span id="5-agent-discovery-the-agent-card"></span>
<span id="53-recommended-location"></span>
<span id="55-agentcard-object-structure"></span>
<span id="56-transport-declaration-and-url-relationships"></span>
<span id="563-client-transport-selection-rules"></span>
<span id="57-sample-agent-card"></span>
<span id="6-protocol-data-objects"></span>
<span id="61-task-object"></span>
<span id="610-taskpushnotificationconfig-object"></span>
<span id="611-json-rpc-structures"></span>
<span id="612-jsonrpcerror-object"></span>
<span id="63-taskstate-enum"></span>
<span id="69-pushnotificationauthenticationinfo-object"></span>
<span id="711-messagesendparams-object"></span>
<span id="72-messagestream"></span>
<span id="721-sendstreamingmessageresponse-object"></span>
<span id="731-taskqueryparams-object"></span>
<span id="741-listtasksparams-object"></span>
<span id="742-listtasksresult-object"></span>
<span id="751-taskidparams-object-for-taskscancel-and-taskspushnotificationconfigget"></span>
<span id="77-taskspushnotificationconfigget"></span>
<span id="771-gettaskpushnotificationconfigparams-object-taskspushnotificationconfigget"></span>
<span id="781-listtaskpushnotificationconfigparams-object-taskspushnotificationconfiglist"></span>
<span id="791-deletetaskpushnotificationconfigparams-object-taskspushnotificationconfigdelete"></span>
<span id="8-error-handling"></span>
<span id="82-a2a-specific-errors"></span>
<!-- 旧的重命名消息/对象名称锚点 -->
<span id="messagesendparams"></span>
<span id="sendmessagesuccessresponse"></span>
<span id="sendstreamingmessagesuccessresponse"></span>
<span id="settaskpushnotificationconfigrequest"></span>
<span id="listtaskpushnotificationconfigsuccessresponse"></span>
<span id="getauthenticatedextendedcardrequest"></span>
<span id="938-agentgetauthenticatedextendedcard"></span>

每个传统 span **应（SHOULD）** 放置在当前对象标题的相邻位置 (在详细的对象章节编辑期间插入)。如果存在确切的带有数字前缀的锚点 (例如 `#414-message`)，请在已知的情况下添加匹配该历史形式的额外 span。

### A.2 迁移指南 (Migration Guidance)

客户端实现 **应（SHOULD）**：

- 立即为所有新集成优先使用新名称。
- 在模式/类型允许的情况下实现双重处理 (例如，联合类型或向后兼容的解码器)。
- 在首次发布弃用公告后，若接收到旧名称的对象，则记录警告。

服务器实现 **可以（MAY）**：

- 在过渡期内同时接受旧名称和当前名称的请求消息形式。
- 在响应中仅发出当前形式 (推荐)，同时提供明确的升级说明。

#### A.2.1 重大变更：移除了 Kind 鉴别器 (Kind Discriminator Removed)

**1.0 版本在协议中表示多态对象的方式上引入了重大变更**。这影响了 `Part` 类型和流式事件类型。

**旧模式 (v0.3.x)：**
对象使用内联的 `kind` 字段作为鉴别器来识别对象类型：

**示例 1 - TextPart：**

```json
{
  "kind": "text",
  "text": "Hello, world!"
}
```

**示例 2 - FilePart：**

```json
{
  "kind": "file",
  "file": {
    "name": "diagram.png",
    "mimeType": "image/png",
    "fileWithBytes": "iVBORw0KGgo..."
  }
}
```

**当前模式 (v1.0)：**
对象现在使用 **JSON 成员名称** 本身来识别类型。成员名称作为鉴别器，且值结构取决于具体类型：

**示例 1 - TextPart：**

```json
{
  "text": "Hello, world!"
}
```

**示例 2 - FilePart：**

```json
{
  "raw": "iVBORw0KGgo...",
  "filename": "diagram.png",
  "mediaType": "image/png"
}
```

**受影响的类型：**

1. **Part 联合类型**：
   - **TextPart**：
     - **旧版：** `{ "kind": "text", "text": "..." }`
     - **当前：** `{ "text": "..." }` (成员的存在充当鉴别器)
   - **FilePart**：
     - **旧版：** `{ "kind": "file", "file": { "name": "...", "mimeType": "...", "fileWithBytes": "..." } }`
     - **当前：** `{ "raw": "...", "filename": "...", "mediaType": "..." }` (或者用 `url` 代替 `raw`)
   - **DataPart**：
     - **旧版：** `{ "kind": "data", "data": {...} }`
     - **当前：** `{ "data": {...}, "mediaType": "application/json" }`

2. **流式事件类型**：
   - **TaskStatusUpdateEvent**：
     - **旧版：** `{ "kind": "status-update", "taskId": "...", "status": {...} }`
     - **当前：** `{ "statusUpdate": { "taskId": "...", "status": {...} } }`
   - **TaskArtifactUpdateEvent**：
     - **旧版：** `{ "kind": "artifact-update", "taskId": "...", "artifact": {...} }`
     - **当前：** `{ "artifactUpdate": { "taskId": "...", "artifact": {...} } }`

**迁移策略：**

对于从 0.3.x 之前版本升级的 **客户端**：

1. 更新解析器以期望成员名称作为鉴别器的包装对象
2. 在构建请求时，使用新的包装格式
3. 根据 `AgentCard` 中智能体的 `protocolVersions` 实现版本检测
4. 考虑通过在过渡期内检测并处理两种格式来保持向后兼容性

对于从 0.3.x 之前版本升级的 **服务器**：

1. 更新序列化逻辑以发出包装对象
2. **重大变更：** `kind` 字段不再是协议的一部分，不应再发出
3. 更新反序列化以期望带有成员名称的包装对象
4. 确保 `AgentCard` 声明了正确的 `protocolVersions` (例如 ["1.0"] 或更高)

**理由：**

这一变更与现代 API 设计实践和 Protocol Buffers 的 `oneof` 语义保持一致，其中字段名本身即作为类型鉴别器。这种方法：

- 减少了冗余 (不再需要同时提供字段名和 `kind` 值)
- 使 JSON-RPC 和 gRPC 的表示更加接近
- 简化了从模式 (Schema) 定义生成的代码
- 消除了在模式语言中表示继承结构的需要
- 提高了强类型语言中的类型安全性

#### A.2.2 重大变更：扩展 Agent Card 字段位置迁移 (Extended Agent Card Field Relocated)

**1.0 版本为了架构的一致性，将扩展智能体卡片能力**从顶级字段迁移到了 capabilities 对象中。

**旧版结构 (1.0 之前)：**

```json
{
  "supportsExtendedAgentCard": true,
  "capabilities": {
    "streaming": true
  }
}
```

**当前结构 (1.0+)：**

```json
{
  "capabilities": {
    "streaming": true,
    "extendedAgentCard": true
  }
}
```

**Proto 变更：**

- 移除：`AgentCard.supports_extended_agent_card` (字段 13)
- 添加：`AgentCapabilities.extended_agent_card` (字段 5)

**迁移步骤：**

对于 **智能体实现者**：

1. 从顶级 AgentCard 中移除 `supportsExtendedAgentCard`
2. 将 `extendedAgentCard` 添加到 `capabilities` 对象中
3. 更新验证逻辑：`agentCard.capabilities?.extendedAgentCard`

对于 **客户端实现者**：

1. 更新能力检查：`agentCard.capabilities?.extendedAgentCard`
2. 临时回退处理 (过渡期)：

   ```javascript
   const supported = agentCard.capabilities?.extendedAgentCard ||
                     agentCard.supportsExtendedAgentCard;
   ```

3. 在智能体生态系统迁移完成后移除回退处理

对于 **SDK 开发者**：

1. 根据更新后的 proto 重新生成代码
2. 更新类型定义
3. 在发布说明中记录此重大变更

**理由：**

所有支持特定操作的可选特性 (`streaming`, `pushNotifications`, `stateTransitionHistory`) 都位于 `AgentCapabilities` 中。移动 `extendedAgentCard` 实现了：

- 架构一致性
- 提高了可发现性
- 语义正确性 (它本身就是一种能力)

### A.3 未来自动化 (Future Automation)

一旦 proto→schema 生成流水线落地，本附录将实现部分自动生成 (传统映射表将源于维护的清单文件)。在此之前，必须手动编辑并通过影响 `a2a.proto` 的 PR 进行审核。

## 附录 B. 与 MCP (模型上下文协议) 的关系

A2A 和 MCP 是互补的协议，专为智能体系统的不同方面而设计：

- **[模型上下文协议 (MCP)](https://modelcontextprotocol.io/)：** 专注于标准化 AI 模型和智能体如何连接并与 **工具、API、数据源及其他外部资源** 交互。它定义了描述工具能力 (如 LLM 中的函数调用)、传递输入及接收结构化输出的结构化方式。可以将 MCP 视为智能体如何 *使用* 特定能力或访问资源的“操作说明”。
- **Agent2Agent 协议 (A2A)：** 专注于标准化独立的、通常是不透明的 **AI 智能体如何作为对等体进行沟通和协作**。A2A 提供了一个应用层协议，用于智能体发现彼此、协商交互方式、管理共享任务以及交换对话上下文或复杂结果。它是关于智能体如何 *伙伴化 (partner)* 或 *委托 (delegate)* 工作。

**它们如何协同工作：**
一个 A2A 客户端智能体可能会请求一个 A2A 服务器智能体执行一项复杂任务。反过来，服务器智能体可能会使用 MCP 与多个底层工具、API 或数据源进行交互，以收集信息或执行完成 A2A 任务所需的操作。

有关更详细的比较，请参阅 [A2A 和 MCP 指南](../2-concepts/a2a-and-mcp.zh.md)。

---
