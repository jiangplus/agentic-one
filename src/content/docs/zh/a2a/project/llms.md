---
title: A2A (Agent2Agent) 协议高层总结
---
# A2A (Agent2Agent) 协议高层总结

本项目定义了 **Agent2Agent (A2A) 协议**，这是一个由 Google 发起并捐赠给 Linux 基金会的开放标准，旨在实现不同 AI 代理系统之间的通信和互操作。它允许基于不同框架（如 LangGraph、CrewAI、Google ADK、Genkit）构建的代理发现彼此的功能、协商交互模式，并在不暴露内部状态的情况下安全地协作完成任务。

仓库包含：
1.  **正式规范：** Protobuf 定义 (`specification/a2a.proto`) 和 JSON Schema (`specification/json/a2a.json`)。
2.  **核心概念文档：** 关于发现、任务生命周期、流式传输和企业级准备的指南 (`docs/topics/`)。
3.  **SDK：** 适用于 Python、JS/TS、Java、Go 和 .NET 的生产级 SDK。
4.  **示例实现：** 与各种代理框架集成的真实示例。

## 关键文件与目录

- `specification/a2a.proto`: 协议的权威 Protobuf 定义。
- `docs/topics/`: 详细的概念指南（发现、生命周期、安全性等）。
- `docs/tutorials/`: 构建符合 A2A 标准代理的逐步指南。
- `scripts/`: 用于构建文档和格式化的实用脚本。

# A2A (Agent2Agent) 协议参考

## 1. 概述

- **目的：** 代理间互操作性的开放标准。
- **通信绑定：** 支持 JSON-RPC 2.0 (HTTP/SSE)、gRPC 和 HTTP/REST。
- **核心概念：** 用于发现的代理卡（Agent Cards）、基于任务的执行、多轮消息（Messages）和产物（Artifact）输出。

## 2. 核心数据对象

### 2.1 AgentCard (`/.well-known/agent-card.json`)
描述代理的身份和功能。
- `name`, `description`, `version`: 身份元数据。
- `supported_interfaces`: `AgentInterface` 列表（URL、协议绑定、租户、协议版本）。
- `capabilities`: `streaming`（流式传输）、`push_notifications`（推送通知）、`extended_agent_card`（扩展代理卡）、`extensions`（扩展）。
- `skills`: `AgentSkill` 列表（id、名称、描述、标签、示例）。
- `security_schemes`, `security_requirements`: 身份验证配置（API Key、OAuth2、OIDC、mTLS、HTTP Auth）。
- `default_input_modes`, `default_output_modes`: 支持的 MIME 类型（例如 `text/plain`, `application/json`）。

### 2.2 Task (任务)
代表一个有状态的工作单元。
- `id`, `context_id`: 任务及其对话上下文的标识符。
- `status`: `TaskStatus`（状态、消息、时间戳）。
- `artifacts`: `Artifact` 列表（生成的产物）。
- `history`: `Message` 列表（对话历史）。
- `metadata`: 自定义结构化数据。

### 2.3 TaskState (枚举)
- `SUBMITTED`（已提交）、`WORKING`（工作中）、`COMPLETED`（已完成 - 终止）、`FAILED`（失败 - 终止）、`CANCELED`（已取消 - 终止）、`REJECTED`（已拒绝 - 终止）、`INPUT_REQUIRED`（需要输入 - 已中断）、`AUTH_REQUIRED`（需要身份验证 - 已中断）。

### 2.4 Message & Part (消息与部分)
- `Message`: 包含 `message_id`, `role` (USER/AGENT), `parts`, `context_id`, `task_id`, `reference_task_ids`。
- `Part`: 联合类型，包含 `text`（文本）、`raw`（原始字节）、`url` 或 `data` (JSON)。包含 `media_type` 和 `filename`。

### 2.5 Artifact (产物)
- 任务的有形输出，包含一个或多个 `Part` 和元数据。

## 3. RPC 方法

| 方法 | 请求 | 响应 | 描述 |
| :--- | :--- | :--- | :--- |
| `SendMessage` | `SendMessageRequest` | `SendMessageResponse` | 发起或继续任务。 |
| `SendStreamingMessage` | `SendMessageRequest` | `stream StreamResponse` | 发送消息并接收实时 SSE 更新。 |
| `GetTask` | `GetTaskRequest` | `Task` | 获取当前任务状态。 |
| `ListTasks` | `ListTasksRequest` | `ListTasksResponse` | 过滤和分页任务。 |
| `CancelTask` | `CancelTaskRequest` | `Task` | 请求取消任务。 |
| `SubscribeToTask` | `SubscribeToTaskRequest` | `stream StreamResponse` | 订阅现有任务的更新。 |
| `GetExtendedAgentCard` | `GetExtendedAgentCardRequest` | `AgentCard` | 在身份验证后获取详细元数据。 |

### 3.1 流式事件 (`StreamResponse`)
流式传输返回包含以下内容之一的有效负载：
- `task`: 完整的任务状态。
- `message`: 一个离散的消息部分。
- `status_update`: `TaskStatusUpdateEvent` (taskId, contextId, status)。
- `artifact_update`: `TaskArtifactUpdateEvent` (taskId, artifact, append, last_chunk)。

## 4. 安全与身份验证
- **传输：** 生产环境要求 HTTPS/TLS。
- **身份验证：** 在 `AgentCard` 中通过 OpenAPI 风格的安全方案声明。
- **推送通知：** 通过为每个任务配置的身份验证令牌/方案保护的 Webhooks。

## 5. 实现状态
- **官方 SDK：** Python (`a2a-sdk`), JS/TS (`@a2a-js/sdk`), Java, Go, C#/.NET。
- **集成：** LangGraph, CrewAI, Google ADK, Genkit, AG2, BeeAI, PydanticAI 等。
