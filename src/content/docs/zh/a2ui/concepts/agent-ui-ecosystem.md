---
title: A2UI 与其他方案的比较
---
# A2UI 与其他方案的比较

Agent UI 领域正在迅速发展。以下是 A2UI 与其他主要方案的关系。

## 概览

| | **A2UI** | **MCP Apps** | **AG UI** |
|---|---|---|---|
| **方法** | 声明式组件蓝图 | 通过 `ui:/` URI 提供的预构建 HTML | 连接后端与前端的高带宽协议 |
| **渲染** | 原生组件 (Angular, Flutter, Lit 等) | 沙盒化 `iframe` | 开发者定义 (任何框架) |
| **样式** | 宿主应用控制 —— 继承设计系统 | 隔离 —— 远程服务器控制外观 | 开发者控制 —— 宿主应用的一部分 |
| **安全性** | 声明式数据，无代码执行 | 沙盒化 iframe 隔离 | 您应用内的受信任代码 |
| **多 Agent** | ✅ 跨信任边界 | ✅ 多个 MCP 服务器 | ⚠️ 主要是单 Agent |
| **跨平台** | ✅ Web, 移动端, 桌面端, 原生 | ⚠️ 以 Web 为主 (iframe) | ✅ 协议与框架无关 |
| **LLM 生成** | ✅ 专为流式输出设计 | ❌ 由服务器预构建 | ✅ 通过 A2UI 集成 |
| **规范** | 开放协议 (Apache 2.0) | [MCP 扩展](https://modelcontextprotocol.io/docs/extensions/apps) (SEP-1865) | 开源 (由 CopilotKit 提供) |

## A2UI vs MCP Apps

[MCP Apps](https://blog.modelcontextprotocol.io/posts/2025-11-21-mcp-apps/) 将 UI 视为一种**资源** —— 服务器通过 `ui:/` URI 提供预构建的 HTML，并在沙盒化的 iframe 中渲染。远程集成控制所有内容和外观，并通过 Tool Calling 进行配置。A2UI 采用了**声明式 UI** 的方法 —— Agent 发送组件蓝图，但宿主应用控制样式、主题以及这些组件的配置和渲染方式。当服务器应该拥有完整的 UI 体验时，选择 MCP Apps；当您需要自然融入应用的动态、跨平台 UI 时，选择 A2UI。

## A2UI vs AG UI / CopilotKit

[AG UI](https://ag-ui.com/) 是一个连接 Agent 后端与前端并具有实时状态同步功能的**传输协议**。A2UI 是一个 **UI 格式** —— 即描述要渲染什么内容的有效负载。它们是互补的：使用 AG UI 作为管道，使用 A2UI 作为内容。AG UI 是 [CopilotKit](https://copilotkit.ai) 团队的一个项目，他们还贡献了 [A2UI Composer](../5-project/composer.zh.md)。AG UI 具有零日 A2UI 兼容性。

## A2UI vs ChatKit (OpenAI)

[ChatKit](https://platform.openai.com/docs/guides/chatkit) 在 OpenAI 生态系统中提供了紧密集成的体验。A2UI 与 ChatKit 共享一些设计理念 —— 两者都定义了一组基础组件，并使用可配置的声明式抽象层。A2UI 是**平台无关的** —— 专为在 Web、移动端和桌面端构建自己的 Agent 交互界面的开发者，或者需要跨信任边界渲染 UI 的多 Agent 系统而设计。

## 协同使用

这些方法是互补的，而不是竞争关系：

- **A2UI + AG UI** —— AG UI 作为传输，A2UI 作为生成式 UI 格式
- **A2UI + A2A** —— 通过 [A2A 协议](../2-concepts/transports.zh.md) 发送 A2UI 消息，用于多 Agent 系统
- **A2UI + MCP** —— 即将推出的桥接器允许 MCP 服务器在 HTML 资源之外提供 A2UI 蓝图

## 延伸阅读

- [什么是 A2UI?](../1-getting-started/what-is-a2ui.zh.md) —— 协议概览
- [传输 (Transports)](../2-concepts/transports.zh.md) —— A2UI 消息如何在 Agent 和客户端之间传输
- [A2UI 在哪里使用?](../5-project/showcase.zh.md) —— 案例研究与采用者
