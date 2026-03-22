---
title: 传输层 (Transports / 消息传递)
---
# 传输层 (Transports / 消息传递)

传输层 (Transports) 将 A2UI 消息从智能体 (Agent) 传递到客户端 (Client)。A2UI 与传输层无关——可以使用任何能够发送 JSON 的方法。

实际的组件渲染由 [Renderer (渲染器)](../4-reference/renderers.zh.md) 完成，而 [Agents (智能体)](../4-reference/agents.zh.md) 负责生成 A2UI 消息。将消息从智能体发送到客户端就是传输层的工作。

## 工作原理 (How It Works)

```
Agent (智能体) → Transport (传输层) → Client Renderer (客户端渲染器)
```

A2UI 定义了一系列 JSON 消息。传输层负责将这一系列消息从智能体传递到客户端。一种常见的传输机制是使用类似 JSON Lines (JSONL) 格式的流，其中每一行都是一条 A2UI 消息。

## 可用的传输层 (Available Transports)

| 传输层 | 状态 | 使用场景 |
|-----------|--------|----------|
| **A2A 协议** | ✅ 稳定 | 多智能体系统、企业网格 |
| **AG UI** | ✅ 稳定 | 全栈 React 应用程序 |
| **REST API** | 📋 计划中 | 简单的 HTTP 端点 |
| **WebSockets** | 💡 提议中 | 实时双向通信 |
| **SSE (Server-Sent Events)** | 💡 提议中 | Web 流式传输 |

## A2A 协议

[Agent2Agent (A2A) 协议](https://a2a-protocol.org) 提供安全、标准化的智能体通信。A2A 扩展提供了与 A2UI 的轻松集成。

**优势：**

- 内置安全和身份验证
- 为多种消息格式、认证和传输协议提供绑定
- 清晰的关注点分离

如果您使用 A2A，这几乎是自动完成的。

TODO: 添加详细指南。

**请参阅：** [A2A 扩展规范](../4-reference/specification/v0.8-a2a-extension.zh.md)

## AG UI

[AG UI](https://ag-ui.com/) 将 A2UI 消息转换为 AG UI 消息，并自动处理传输和状态同步。

如果您使用 AG UI，这应该是自动完成的。

TODO: 添加详细指南。

## 自定义传输层 (Custom Transports)

您可以使用任何发送 JSON 的传输方式：

**HTTP/REST：**

```javascript
// TODO: 添加示例
```

**WebSockets：**

```javascript
// TODO: 添加示例
```

**Server-Sent Events：**

```javascript
// TODO: 添加示例
```

## 下一步 (Next Steps)

- **[A2A 协议文档](https://a2a-protocol.org)**: 了解 A2A
- **[A2A 扩展规范](../4-reference/specification/v0.8-a2a-extension.zh.md)**: A2UI + A2A 详情
