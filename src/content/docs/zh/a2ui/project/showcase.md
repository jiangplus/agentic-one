---
title: A2UI 应用案例 (A2UI in the World)
---
# A2UI 应用案例 (A2UI in the World)

A2UI 正在被 Google 的团队及合作伙伴组织采用，用于构建下一代 Agent 驱动的应用。以下是 A2UI 发挥影响力的真实案例。

## 生产环境部署

### Google Opal：面向大众的 AI 微应用 (AI Mini-Apps)

[Opal](http://opal.google) 使成千上万的人能够使用自然语言构建、编辑和分享 AI 微应用 —— 无需编码。

**Opal 如何使用 A2UI：**

Google 的 Opal 团队从一开始就是 **A2UI 的核心贡献者**。他们使用 A2UI 来驱动动态的生成式 UI 系统，从而使 Opal 的 AI 微应用成为可能。

- **快速原型设计**：快速构建和测试新的 UI 模式
- **用户生成的应用**：任何人都可以创建带有自定义 UI 的应用
- **动态界面**：UI 自动适应每个用例

> "A2UI 是我们工作的基础。它赋予了我们灵活性，让 AI 以新颖的方式驱动用户体验，而不受固定前端的限制。其声明式特性和对安全性的关注使我们能够快速且安全地进行实验。"
>
> **— Dimitri Glazkov**, Opal 团队首席工程师

**了解更多：** [opal.google](http://opal.google)

---

### Gemini Enterprise：企业定制 Agent

Gemini Enterprise 使企业能够构建强大的、针对其特定工作流和数据量身定制的定制 AI Agent。

**Gemini Enterprise 如何使用 A2UI：**

A2UI 正在被集成，以允许企业 Agent 在业务应用程序中渲染 **丰富的交互式 UI** —— 超越简单的文本响应，引导员工完成复杂的工作流。

- **数据录入表单**：用于结构化数据收集的 AI 生成表单
- **审批仪表板**：用于审查和批准流程的动态 UI
- **工作流自动化**：用于复杂任务的分步界面
- **定制企业 UI**：针对特定行业需求量身定制的界面

> "我们的客户需要他们的 Agent 不仅仅是回答问题；他们需要 Agent 引导员工完成复杂的工作流。A2UI 将允许在 Gemini Enterprise 上构建的开发者让其 Agent 生成任何任务所需的动态、定制 UI，从数据录入表单到审批仪表板，从而极大地加速工作流自动化。"
>
> **— Fred Jabbour**, Gemini Enterprise 产品经理

**了解更多：** [Gemini Enterprise](https://cloud.google.com/gemini)

---

### Flutter GenUI SDK：移动端生成式 UI (Generative UI)

[Flutter GenUI SDK](https://docs.flutter.dev/ai/genui) 为跨移动端、桌面端和 Web 的 Flutter 应用带来了动态的、AI 生成的 UI。

**GenUI 如何使用 A2UI：**

GenUI SDK 使用 **A2UI 作为底层协议**，用于服务器端 Agent 与 Flutter 应用之间的通信。当您使用 GenUI 时，您实际上是在后台使用 A2UI。

- **跨平台支持**：同一个 Agent 可运行于 iOS、Android、Web 和桌面端
- **原生性能**：在每个平台上渲染原生的 Flutter 组件 (Widgets)
- **品牌一致性**：UI 符合您应用的设计系统
- **服务端驱动的 UI**：Agent 控制显示内容，无需更新应用

> "我们的开发者选择 Flutter 是因为它能让他们快速创建富有表现力、品牌感强、在每个平台上都感觉良好的定制设计系统。A2UI 非常适合 Flutter 的 GenUI SDK，因为它确保了每个平台上的每个用户都能获得高质量的原生体验。"
>
> **— Vijay Menon**, Dart & Flutter 工程总监

**尝试一下：**

- [GenUI 文档](https://docs.flutter.dev/ai/genui)
- [入门视频](https://www.youtube.com/watch?v=nWr6eZKM6no)
- [Verdure 示例](https://github.com/flutter/genui/tree/main/examples/verdure)（客户端-服务器 A2UI 示例）

---

### Google ADK：Agent 开发工具包 (Agent Development Kit)

[Agent Development Kit](https://google.github.io/adk-docs/) (ADK) 是 Google 用于构建和部署 AI Agent 的开源框架。内置的开发者 UI [ADK Web](https://github.com/google/adk-web) 包含原生的 A2UI 渲染支持。

**ADK 如何使用 A2UI：**

ADK 集成了 A2UI v0.8 标准目录，可直接在对话中将符合规范的 Agent 部件 (Agent parts) 自动渲染为原生 UI 组件。ADK 还处理 A2UI↔A2A 消息转换，因此使用 ADK 构建的 Agent 可以向任何具备 A2UI 能力的客户端发送丰富的 UI。

- **内置渲染**：ADK Web 在开发者 UI 中原生渲染 A2UI 组件
- **A2A 集成**：在 A2A DataPart 元数据和 ADK 事件之间转换 A2UI 消息
- **Agent SDK**：[A2UI Python Agent SDK](https://github.com/google/A2UI/tree/main/agent_sdks/python) 提供了一个用于从 Agent 生成 A2UI 的 ADK 扩展

**尝试一下：**
- [ADK 文档](https://google.github.io/adk-docs/)
- [ADK Web](https://github.com/google/adk-web)（支持 A2UI 的开发者 UI）
- [Agent 开发指南](../3-how-to/agent-development.zh.md)（使用 ADK 构建 A2UI Agent）

---

## 合作伙伴集成

### AG UI / CopilotKit：全栈 Agentic 框架

[AG UI](https://ag-ui.com/) 和 [CopilotKit](https://www.copilotkit.ai/) 提供了一个构建 Agentic 应用的全方位框架，具备 **零日 A2UI 兼容性**。

**它们如何协同工作：**

AG UI 擅长在定制前端与其专用 Agent 之间创建高带宽连接。通过添加 A2UI 支持，开发者可以获得两全其美的体验：

- **状态同步**：AG UI 处理应用状态和对话历史
- **A2UI 渲染**：从第三方 Agent 渲染动态 UI
- **多 Agent 支持**：协调来自多个 Agent 的 UI
- **React 集成**：与 React 应用无缝集成

> "AG UI 擅长在定制构建的前端与其专用 Agent 之间创建高带宽连接。通过添加对 A2UI 的支持，我们正在为开发者提供两全其美的选择。他们现在可以构建丰富的、状态同步的应用，同时还能通过 A2UI 渲染来自第三方 Agent 的动态 UI。这在多 Agent 的世界里是完美的结合。"
>
> **— Atai Barkai**, CopilotKit 和 AG UI 创始人

**了解更多：**

- [AG UI](https://ag-ui.com/)
- [CopilotKit](https://www.copilotkit.ai/)

---

### Google 的 AI 驱动产品

随着 Google 在全公司范围内采用 AI，A2UI 提供了一种 **AI Agent 交换用户界面（而不只是文本）的标准方式**。

**内部 Agent 采用情况：**

- **多 Agent 工作流**：多个 Agent 贡献于同一个界面
- **远程 Agent 支持**：运行在不同服务上的 Agent 可以提供 UI
- **标准化**：跨团队的通用协议减少了集成开销
- **外部暴露**：内部 Agent 可以轻松地暴露给外部（例如 Gemini Enterprise）

> "就像 A2A 让任何 Agent 都能跨平台地与其他 Agent 对话一样，A2UI 标准化了用户界面层，并通过编排器 (Orchestrator) 支持远程 Agent 用例。这对内部团队来说非常强大，让他们能够快速开发以丰富用户界面为常态（而非例外）的 Agent。随着 Google 进一步推向生成式 UI，A2UI 为可在任何客户端上渲染的服务端驱动 UI 提供了完美的平台。"
>
> **— James Wren**, AI Powered Google 资深主任工程师

---

## 社区项目

A2UI 社区正在构建激动人心的项目：

### 开源示例

- **Restaurant Finder** ([samples/agent/adk/restaurant_finder](https://github.com/google/A2UI/tree/main/samples/agent/adk/restaurant_finder))
    - 带有动态表单的餐厅预订
    - 由 Gemini 驱动的 Agent
    - 提供完整源代码

- **Contact Lookup** ([samples/agent/adk/contact_lookup](https://github.com/google/A2UI/tree/main/samples/agent/adk/contact_lookup))
    - 带有结果列表的搜索界面
    - A2A Agent 示例
    - 演示数据绑定

- **组件库 (Component Gallery)** ([samples/client/angular - gallery mode](https://github.com/google/A2UI/tree/main/samples/client/angular))
    - 所有组件的交互式展示
    - 带有代码的实时示例
    - 非常适合学习

### 第三方集成

- **[json-render](https://json-render.dev/docs/a2ui)** — Vercel 的 React 库，用于通过 Zod schemas 渲染 A2UI 组件目录。参见 [json-render 与 A2UI 的对比](https://dipjyotimetia.medium.com/vercels-json-render-vs-google-s-a2ui-the-head-to-head-6f213cf1a23b)。
- **[OpenClaw Canvas](https://docs.openclaw.ai/platforms/mac/canvas)** — OpenClaw 使用 A2UI 通过其画布 (Canvas) 系统在连接的设备上渲染 Agent 生成的 UI。参见 [架构概览](https://ppaolo.substack.com/p/openclaw-system-architecture-overview)。

### 社区贡献

您是否使用 A2UI 构建了东西？[与社区分享吧！](../5-project/community.zh.md)

---

## 下一步

- [快速入门指南](../1-getting-started/quickstart.zh.md) - 尝试演示
- [Agent 开发](../3-how-to/agent-development.zh.md) - 构建 Agent
- [客户端设置](../3-how-to/client-setup.zh.md) - 集成渲染器
- [社区](../5-project/community.zh.md) - 加入社区

---

**在生产环境中使用 A2UI？** 在 [GitHub Discussions](https://github.com/google/A2UI/discussions) 上分享您的故事。
