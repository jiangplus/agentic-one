---
title: 智能体驱动界面协议 (A2UI)
hide:
  - toc
---

<!-- markdownlint-disable MD041 -->
<!-- markdownlint-disable MD033 -->
<div style="text-align: center; margin: 2rem 0 3rem 0;" markdown>

<!-- Logo for Light Mode (shows dark logo on light background) -->
<img src="/assets/a2ui/A2UI_dark.svg" alt="A2UI Logo" width="120" class="light-mode-only" style="margin-bottom: 1rem;">
<!-- Logo for Dark Mode (shows light logo on dark background) -->
<img src="/assets/a2ui/A2UI_light.svg" alt="A2UI Logo" width="120" class="dark-mode-only" style="margin-bottom: 1rem;">

# 智能体驱动界面协议 (A2UI)

<p style="font-size: 1.2rem; max-width: 800px; margin: 0 auto 1rem auto; opacity: 0.9; line-height: 1.6;">
A2UI 使 AI 智能体能够生成丰富的交互式用户界面，并在 Web、移动和桌面端原生渲染——无需执行任意代码。
</p>

</div>

## 规范版本

| 版本 | 状态 | 描述 |
|---------|--------|-------------|
| **[v0.8](4-reference/specification/v0.8-a2ui.zh.md)** | **稳定版** | 当前生产版本。支持 Surface、Component、数据绑定、邻接表模型。 |
| **[v0.9](4-reference/specification/v0.9-a2ui.zh.md)** | **草案** | 新增 `createSurface`、客户端函数、自定义 Catalog 以及扩展规范。[演进指南 →](4-reference/specification/v0.9-evolution-guide.zh.md) |

A2UI 采用 Apache 2.0 许可证，
由 Google 创建，并由 CopilotKit 及开源社区共同贡献，
目前在 [GitHub](https://github.com/google/A2UI) 上活跃开发中。

A2UI 解决的核心问题是：**AI 智能体如何安全地跨越信任边界发送丰富的 UI？**

A2UI 不再使用纯文本回复或冒风险的代码执行，而是让智能体发送**声明式组件描述**，客户端使用其自身原生的 Widget 进行渲染。这就像是让智能体说一种通用的 UI 语言。

在此代码库中，您可以找到：
[A2UI 规范](4-reference/specification/v0.8-a2ui.zh.md)（v0.8 稳定版，v0.9 草案）、
客户端的 [Renderer](4-reference/renderers.zh.md) 实现（Angular、Flutter、Lit、Markdown 等）、
以及在智能体与客户端之间传输 A2UI 消息的 [Transport](2-concepts/transports.zh.md)（A2A 等）。

<div class="grid cards" markdown>

- :material-shield-check: **安全导向设计**

    ---

    采用声明式数据格式，而非可执行代码。智能体只能使用您 Catalog 中预先批准的组件——杜绝 UI 注入攻击。

- :material-rocket-launch: **LLM 友好**

    ---

    采用扁平化、流式 JSON 结构，易于生成。LLM 可以增量构建 UI，无需一次性生成完美的 JSON。

- :material-devices: **框架无关**

    ---

    一份智能体响应，处处运行。使用您自己样式的组件，在 Angular、Flutter、React 或原生移动端上渲染相同的 UI。

- :material-chart-timeline: **渐进式渲染**

    ---

    在生成过程中流式传输 UI 更新。用户可以看到界面实时构建，无需等待完整响应。

</div>

## 5 分钟上手

<div class="grid cards" markdown>

- :material-clock-fast:{ .lg .middle } **[快速入门指南](1-getting-started/quickstart.zh.md)**

    ---

    运行餐厅查找器 Demo，亲身体验 Gemini 驱动的智能体生成 UI。

    [:octicons-arrow-right-24: 立即开始](1-getting-started/quickstart.zh.md)

- :material-book-open-variant:{ .lg .middle } **[核心概念](2-concepts/overview.zh.md)**

    ---

    深入理解 Surface、Component、数据绑定及邻接表模型。

    [:octicons-arrow-right-24: 学习概念](2-concepts/overview.zh.md)

- :material-code-braces:{ .lg .middle } **[开发者指南](3-how-to/client-setup.zh.md)**

    ---

    将 A2UI Renderer 集成到您的应用中，或构建能生成 UI 的智能体。

    [:octicons-arrow-right-24: 开始构建](3-how-to/client-setup.zh.md)

- :material-file-document:{ .lg .middle } **协议规范**

    ---

    查阅完整的技术规范：[v0.8 (稳定版)](4-reference/specification/v0.8-a2ui.zh.md) · [v0.9 (草案)](4-reference/specification/v0.9-a2ui.zh.md)

    [:octicons-arrow-right-24: 阅读 v0.8 规范](4-reference/specification/v0.8-a2ui.zh.md)

</div>

## 工作原理

1. **用户发送消息**给 AI 智能体
2. **智能体生成 A2UI 消息**来描述 UI（结构 + 数据）
3. **消息流式传输**到客户端应用程序
4. **客户端渲染**，使用原生组件（Angular、Flutter、React 等）
5. **用户与 UI 交互**，将 Action 发回给智能体
6. **智能体响应**，发送更新后的 A2UI 消息

![端到端数据流](/assets/a2ui/end-to-end-data-flow.png)

## A2UI 实际应用

### 景观设计师 Demo

<div style="margin: 2rem 0;">
  <div style="border-radius: .8rem; overflow: hidden; box-shadow: var(--md-shadow-z2);">
    <video width="100%" height="auto" controls playsinline style="display: block; aspect-ratio: 16/9; object-fit: cover;">
      <source src="/assets/a2ui/landscape-architect-demo.mp4" type="video/mp4">
      您的浏览器不支持 video 标签。
    </video>
  </div>
  <p style="text-align: center; margin-top: 1rem; opacity: 0.8;">
    观察智能体如何为景观设计应用生成所有界面。用户上传照片；智能体使用 Gemini 理解照片内容，并为景观需求生成自定义表单。
  </p>
</div>

### 自定义组件：交互式图表与地图

<div style="margin: 2rem 0;">
  <div style="border-radius: .8rem; overflow: hidden; box-shadow: var(--md-shadow-z2);">
    <video width="100%" height="auto" controls playsinline style="display: block; aspect-ratio: 16/9; object-fit: cover;">
      <source src="/assets/a2ui/a2ui-custom-component.mp4" type="video/mp4">
      您的浏览器不支持 video 标签。
    </video>
  </div>
  <p style="text-align: center; margin-top: 1rem; opacity: 0.8;">
    观察智能体如何选择使用图表组件来回答数值摘要问题，然后选择 Google 地图组件来回答位置问题。这两者都是客户端提供的自定义组件。
  </p>
</div>

### A2UI Composer

CopilotKit 还有一个公开的 [A2UI Widget Builder](https://go.copilotkit.ai/A2UI-widget-builder) 可供试用。

[![A2UI Composer](/assets/a2ui/A2UI-widget-builder.png)](https://go.copilotkit.ai/A2UI-widget-builder)
