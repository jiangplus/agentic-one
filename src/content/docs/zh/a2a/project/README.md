---
title: Agent2Agent (A2A) 协议
---
# Agent2Agent (A2A) 协议

[![PyPI - 版本](https://img.shields.io/pypi/v/a2a-sdk)](https://pypi.org/project/a2a-sdk)
[![Apache 许可证](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
<a href="https://codewiki.google/github.com/a2aproject/a2a">
  <img src="https://www.gstatic.com/_/boq-sdlc-agents-ui/_/r/Mvosg4klCA4.svg" alt="Ask Code Wiki" height="20">
</a>

<div style="text-align: left;">
  <details>
    <summary>🌐 语言</summary>
    <div>
      <div style="text-align: center;">
        <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=en">English</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=zh-CN">简体中文</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=zh-TW">繁體中文</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=ja">日本語</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=ko">한국어</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=hi">हिन्दी</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=th">ไทย</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=fr">Français</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=de">Deutsch</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=es">Español</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=it">Italiano</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=ru">Русский</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=pt">Português</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=nl">Nederlands</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=pl">Polski</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=ar">العربية</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=fa">فارسی</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=tr">Türkçe</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=vi">Tiếng Việt</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=id">Bahasa Indonesia</a>
        | <a href="https://openaitx.github.io/view.html?user=a2aproject&project=A2A&lang=as">অসমীয়া</a>
      </div>
    </div>
  </details>
</div>

<!-- markdownlint-disable MD041 -->
<div style="text-align: center;">
  <div class="centered-logo-text-group">
    <img src="/assets/a2a/a2a-logo-black.svg" alt="Agent2Agent 协议 Logo" width="100">
    <h1>Agent2Agent (A2A) 协议</h1>
  </div>
</div>

**一个支持在不透明智能体应用之间进行通信和互操作的开放协议。**

Agent2Agent (A2A) 协议旨在解决 AI 领域的一个关键挑战：让基于不同框架、由不同公司构建并在不同服务器上运行的生成式 AI 代理能够有效地通信和协作——是以代理（agents）的身份，而不仅仅是作为工具。A2A 旨在为代理提供一种通用语言，促进更互联、更强大且更具创新性的 AI 生态系统。

通过 A2A，代理可以：

- 发现彼此的功能。
- 协商交互模式（文本、表单、媒体）。
- 安全地在长期运行的任务上进行协作。
- 在不暴露其内部状态、记忆或工具的情况下运行。

## DeepLearning.AI 课程

[![A2A DeepLearning.AI](https://img.youtube.com/vi/4gYm0Rp7VHc/maxresdefault.jpg)](https://goo.gle/dlai-a2a)

加入这个关于 [A2A：Agent2Agent 协议](https://goo.gle/dlai-a2a) 的短期课程，该课程与 Google Cloud 和 IBM Research 合作构建，并由 [Holt Skinner](https://github.com/holtskinner)、[Ivan Nardini](https://github.com/inardini) 和 [Sandi Besen](https://github.com/sandijean90) 授课。

**你将学到：**

- **使代理符合 A2A 标准：** 将使用 Google ADK、LangGraph 或 BeeAI 等框架构建的代理暴露为 A2A 服务器。
- **连接代理：** 从头开始创建 A2A 客户端，或使用集成来连接符合 A2A 标准的代理。
- **编排工作流：** 构建符合 A2A 标准的代理的顺序和分层工作流。
- **多智能体系统：** 使用不同框架构建医疗保健多智能体系统，并了解 A2A 如何实现协作。
- **A2A 和 MCP：** 了解 A2A 如何通过支持代理间协作来补充 MCP。

## 为什么选择 A2A？

随着 AI 代理变得越来越普遍，它们的互操作能力对于构建复杂的、多功能的应用程序至关重要。A2A 旨在：

- **打破孤岛：** 连接不同生态系统中的代理。
- **实现复杂协作：** 允许专门的代理在单个代理无法独立处理的任务上共同工作。
- **推广开放标准：** 促进社区驱动的代理通信方法，鼓励创新和广泛采用。
- **保护不透明性：** 允许代理在无需共享内部记忆、专有逻辑或特定工具实现的情况下进行协作，从而增强安全性并保护知识产权。

### 核心特性

- **标准化通信：** 基于 HTTP(S) 的 JSON-RPC 2.0。
- **代理发现：** 通过详述功能和连接信息的“代理卡（Agent Cards）”。
- **灵活交互：** 支持同步请求/响应、流式传输 (SSE) 和异步推送通知。
- **丰富的数据交换：** 处理文本、文件和结构化 JSON 数据。
- **企业级准备：** 在设计时考虑了安全性、身份验证和可观测性。

## 快速入门

- 📚 **探索文档：** 访问 [Agent2Agent 协议文档站点](https://a2a-protocol.org) 获取完整概览、完整协议规范、教程和指南。
- 📝 **查看规范：** [A2A 协议规范](https://a2a-protocol.org/latest/specification/)
- 使用 SDK：
    - [🐍 A2A Python SDK](https://github.com/a2aproject/a2a-python) `pip install a2a-sdk`
    - [🐿️ A2A Go SDK](https://github.com/a2aproject/a2a-go) `go get github.com/a2aproject/a2a-go`
    - [🧑‍💻 A2A JS SDK](https://github.com/a2aproject/a2a-js) `npm install @a2a-js/sdk`
    - [☕️ A2A Java SDK](https://github.com/a2aproject/a2a-java) 使用 maven
    - [🔷 A2A .NET SDK](https://github.com/a2aproject/a2a-dotnet) 使用 [NuGet](https://www.nuget.org/packages/A2A) `dotnet add package A2A`
- 🎬 使用我们的 [示例](https://github.com/a2aproject/a2a-samples) 观看 A2A 的实际运行。

## 贡献

我们欢迎社区贡献，以增强和演进 A2A 协议！

- **问题与讨论：** 加入我们的 [GitHub Discussions](https://github.com/a2aproject/A2A/discussions)。
- **问题反馈：** 通过 [GitHub Issues](https://github.com/a2aproject/A2A/issues) 报告问题或提出改进建议。
- **贡献指南：** 有关如何贡献的详情，请参阅 [CONTRIBUTING.md](CONTRIBUTING.md)。
- **私密反馈：** 使用此 [Google 表单](https://goo.gle/a2a-feedback)。
- **合作伙伴计划：** Google Cloud 客户可以通过此 [表单](https://goo.gle/a2a-partner) 加入我们的合作伙伴计划。

## 下一步计划

### 协议增强

- **代理发现：**
    - 正式将授权方案和可选凭据直接包含在 `AgentCard` 中。
- **代理协作：**
    - 研究用于动态检查不支持或未预见技能的 `QuerySkill()` 方法。
- **任务生命周期与 UX：**
    - 支持在任务 *内* 进行动态 UX 协商（例如，代理在对话中途添加音频/视频）。
- **客户端方法与传输：**
    - 探索将支持扩展到客户端发起的方法（超出任务管理范围）。
    - 改进流式传输的可靠性和推送通知机制。

## 关于

A2A 协议是 Linux 基金会旗下的一个开源项目，由 Google 贡献。它根据 [Apache 许可证 2.0](LICENSE) 获得许可，并对社区贡献开放。
