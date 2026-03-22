---
title: 如何使用 A2UI？
---
# 如何使用 A2UI？

根据您的角色和使用场景选择集成路径。

## 三种路径

### 路径 1：构建宿主应用程序（前端）

将 A2UI 渲染集成到您现有的应用中，或构建一个新的智能体驱动的前端。

**选择 Renderer：**

- **Web:** Lit, Angular, React
- **移动端/桌面端:** Flutter GenUI SDK

**快速设置：**

对于 Angular：

```bash
npm install @a2ui/angular @a2ui/web-lib
```

对于 React：

```bash
npm install @a2ui/react @a2ui/web-lib
```

连接到智能体消息（SSE、WebSockets 或 A2A），并根据您的品牌自定义样式。

**下一步：** [客户端设置指南](../3-how-to/client-setup.zh.md) | [主题定制](../3-how-to/theming.zh.md)

---

### 路径 2：构建智能体（后端）

创建一个能为任何兼容客户端生成 A2UI 响应的智能体。

**选择框架：**

- **Python:** Google ADK, LangChain, 自定义
- **Node.js:** A2A SDK, Vercel AI SDK, 自定义

在您的 LLM 提示词中包含 A2UI Schema，生成 JSONL 消息，并通过 SSE、WebSockets 或 A2A 流式传输给客户端。

**下一步：** [智能体开发指南](../3-how-to/agent-development.zh.md)

---

### 路径 3：使用现有框架

通过内置支持的框架使用 A2UI：

- **[AG UI / CopilotKit](https://ag-ui.com/)** - 带有 A2UI 渲染功能的全栈 React 框架
- **[Flutter GenUI SDK](https://docs.flutter.dev/ai/genui)** - 跨平台生成式 UI（内部使用 A2UI）

**下一步：** [智能体 UI 生态系统](../2-concepts/agent-ui-ecosystem.zh.md) | [A2UI 在何处被使用？](../5-project/showcase.zh.md)
