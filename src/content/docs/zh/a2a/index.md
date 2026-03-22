---
title: Agent2Agent (A2A) 协议
hide:
  - toc
---

<!-- markdownlint-disable MD041 -->
<div style="text-align: center;">
  <div class="centered-logo-text-group">
    <img src="/assets/a2a/a2a-logo-black.svg" alt="Agent2Agent Protocol Logo" width="100">
    <h1>Agent2Agent (A2A) 协议</h1>
  </div>
</div>

## 什么是 A2A 协议？

欢迎来到 **Agent2Agent (A2A) 协议** 的 **官方文档**，这是一个旨在实现 AI 智能体之间无缝通信和协作的开放标准。

A2A 最初由 Google 开发，现在已捐赠给 Linux Foundation，在智能体由不同框架和不同供应商构建的世界中，它为智能体互操作性提供了权威的通用语言。

> **Abstract**
>     使用
    **[![ADK Logo](https://google.github.io/adk-docs/assets/agent-development-kit.png){class="twemoji lg middle"} ADK](https://google.github.io/adk-docs/)** _（或任何框架）_ 构建，
    装备 **[![MCP Logo](https://modelcontextprotocol.io/mcp.png){class="twemoji lg middle"} MCP](https://modelcontextprotocol.io)** _（或任何工具）_，
    并使用
    **![A2A Logo](/assets/a2a/a2a-logo-black.svg){class="twemoji lg middle"} A2A**
    与远程智能体、本地智能体和人类进行通信。

## 开始使用 A2A

<div class="grid cards" markdown>

- :material-play-circle:{ .lg .middle } **视频** 8分钟内简介

    <iframe class="video-container" src="https://www.youtube.com/embed/Fbr_Solax1w?si=QxPMEEiO5kLr5_0F" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

- :material-play-circle:{ .lg .middle } **课程** [DeepLearning.AI](https://deeplearning.ai) - A2A 简介

    [![A2A DeepLearning.AI](https://img.youtube.com/vi/4gYm0Rp7VHc/maxresdefault.jpg)](https://goo.gle/dlai-a2a)

- :material-book-open:{ .lg .middle } **阅读简介**

    了解 A2A 背后的核心理念。

    [:octicons-arrow-right-24: 什么是 A2A？](./1-getting-started/what-is-a2a.zh.md)

    [:octicons-arrow-right-24: 核心概念](./2-concepts/key-concepts.zh.md)

- :material-file-document-outline:{ .lg .middle } **深入研究规范**

    探索 A2A 协议的详细技术定义。

    [:octicons-arrow-right-24: 协议规范](./4-reference/specification.zh.md)

- :material-application-cog-outline:{ .lg .middle } **跟随教程**

    通过我们的分步 Python 快速入门，构建您的第一个符合 A2A 标准的智能体。

    [:octicons-arrow-right-24: Python 教程](./1-getting-started/tutorials/python/1-introduction.zh.md)

    [:octicons-arrow-right-24: 使用 AI 智能体框架的演练](https://github.com/holtskinner/A2AWalkthrough)

- :material-code-braces:{ .lg .middle } **探索代码示例**

    通过示例客户端、服务器和智能体框架集成查看 A2A 的实际应用。

    [:fontawesome-brands-github: GitHub 示例](https://github.com/a2aproject/a2a-samples)

- :material-code-braces:{ .lg .middle } **下载官方 SDK**

    [:fontawesome-brands-python: Python](https://github.com/a2aproject/a2a-python)

    [:fontawesome-brands-js: JavaScript](https://github.com/a2aproject/a2a-js)

    [:fontawesome-brands-java: Java](https://github.com/a2aproject/a2a-java)

    [:octicons-code-24: C#/.NET](https://github.com/a2aproject/a2a-dotnet)

    [:fontawesome-brands-golang: Golang](https://github.com/a2aproject/a2a-go)

</div>

## 为什么使用 A2A 协议

<div style="text-align:center">

```mermaid
graph LR
    User(🧑‍💻 用户) <--> ClientAgent(🤖 客户端智能体)
    ClientAgent --> A2A1(**↔️ A2A**) --> RemoteAgent1(🤖 远程智能体 1)
    ClientAgent --> A2A2(**↔️ A2A**) --> RemoteAgent2(🤖 远程智能体 2)

    style User fill:#fdebd0,stroke:#e67e22,stroke-width:2px
    style ClientAgent fill:#d6eaf8,stroke:#3498db,stroke-width:2px
    style RemoteAgent1 fill:#d6eaf8,stroke:#3498db,stroke-width:2px
    style RemoteAgent2 fill:#d6eaf8,stroke:#3498db,stroke-width:2px
    style A2A1 fill:#ebedef,stroke:#909497,stroke-width:2px
    style A2A2 fill:#ebedef,stroke:#909497,stroke-width:2px
```

</div>

<div class="grid cards" markdown>

- :material-account-group-outline:{ .lg .middle } **互操作性**

    连接构建在不同平台（LangGraph, CrewAI, Semantic Kernel, 自定义解决方案）上的智能体，创建强大的复合 AI 系统。

- :material-lan-connect:{ .lg .middle } **复杂工作流**

    使智能体能够委派子任务、交换信息并协调行动，以解决单个智能体无法解决的复杂问题。

- :material-shield-key-outline:{ .lg .middle } **安全且不透明**

    智能体在交互时无需共享内部内存、工具或专有逻辑，确保了安全性并保护了知识产权。

</div>

---

## A2A 如何与 MCP 协作？

![A2A MCP Graphic](/assets/a2a/a2a-mcp-readme.png){width="60%"}
{style="text-align: center; margin-bottom:1em; margin-top:1em;"}

A2A 和 [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) 是构建强大的智能体应用程序的互补标准：

- **Model Context Protocol (MCP)**: 提供 [智能体到工具的通信](https://cloud.google.com/discover/what-is-model-context-protocol)。这是一个互补标准，规范了智能体如何连接到其工具、API 和资源以获取信息。
- **IBM ACP**: [已并入 A2A 协议](https://github.com/orgs/i-am-bee/discussions/5)
- **Cisco agntcy**: 一个框架，为智能体互联网（Internet of Agents）提供发现、组通信、身份和可观察性等组件，并利用 A2A 和 MCP 进行智能体通信和工具调用。
- **A2A**: 提供智能体到智能体的通信。作为一个通用的、去中心化的标准，A2A 充当了公共互联网，允许 [AI 智能体](https://cloud.google.com/discover/what-are-ai-agents)——包括那些使用 MCP 或使用 agntcy 等框架构建的智能体——进行互操作、协作并分享他们的发现。
