---
title: Agents (Server-Side)
---
# Agents (Server-Side)

Agent 是在 Server-Side 运行的程序，负责响应用户请求并生成 A2UI 消息。

实际的组件渲染由 [Renderer](renderers.zh.md) 完成，消息在 [Transport](../2-concepts/transports.zh.md) 到 Client 后进行渲染。Agent 仅负责生成 A2UI 消息。

## Agent 工作原理

```
User Input → Agent Logic → LLM → A2UI JSON → 发送到 Client
```

1. **接收** User Input
2. 使用 **LLM** (Gemini, GPT, Claude 等) 进行处理
3. 生成 A2UI JSON 消息作为 **Structured output**
4. 通过 **Transport** 发送到 Client

来自 Client 的用户交互可以被视为新的 User Input。

## Sample Agents

A2UI 仓库包含了一些你可以参考的 Sample Agents：

- [Restaurant Finder](https://github.com/google/A2UI/tree/main/samples/agent/adk/restaurant_finder) 
    - 带有表单的餐厅预订
    - 使用 ADK 编写
- [Contact Lookup](https://github.com/google/A2UI/tree/main/samples/agent/adk/contact_lookup) 
    - 带有结果列表的搜索
    - 使用 ADK 编写
- [Rizzcharts](https://github.com/google/A2UI/tree/main/samples/agent/adk/rizzcharts) 
    - A2UI 自定义组件演示
    - 使用 ADK 编写
- [Orchestrator](https://github.com/google/A2UI/tree/main/samples/agent/adk/orchestrator) 
    - 传递来自远程 Subagents 的 A2UI 消息
    - 使用 ADK 编写

## A2A 环境下的不同 Agent 类型

### 1. User Facing Agent (Standalone)

User Facing Agent 是由用户直接进行交互的 Agent。

### 2. 作为 Remote Agent 宿主的 User Facing Agent

这是一种 User Facing Agent 作为一个或多个 Remote Agent 宿主 (Host) 的模式。User Facing Agent 会调用 Remote Agent，并由 Remote Agent 生成 A2UI 消息。这是 [A2A](https://a2a-protocol.org) 中的常见模式，Client Agent 调用 Server Agent。

- User Facing Agent 可能会直接“透传” (Passthrough) A2UI 消息而不做修改
- User Facing Agent 可能会在将 A2UI 消息发送到 Client 之前对其进行修改

### 3. Remote Agent

Remote Agent 不直接作为用户界面 (UI) 的一部分。相反，它被注册为 Remote Agent，并可以由 User Facing Agent 调用。这是 [A2A](https://a2a-protocol.org) 中的常见模式，Client Agent 调用 Server Agent。
