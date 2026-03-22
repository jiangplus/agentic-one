---
title: 代理支付协议 (AP2)
hide:
    - toc
---

<!-- markdownlint-disable MD041 -->
<div style="text-align: center;">
  <div class="centered-logo-text-group">
    <img src="/assets/ap2/ap2-logo-black.svg" alt="Agent Payments Protocol Logo" width="100">
    <h1>代理支付协议 (AP2)</h1>
  </div>
</div>

## 简介

**代理支付协议 (AP2) 是为新兴代理经济 (Agent Economy) 设计的开放协议。** 它旨在为开发者、商家和支付行业实现安全、可靠且可互操作的代理商业。

AP2 解决了当自治 AI 代理代表用户行事时出现的“信任危机”。它确保每笔交易都锚定在确定的、不可否认的意图证明之上。

<!-- prettier-ignore-start -->
> **构建商业的未来**
> 
    使用 **[![ADK Logo](https://google.github.io/adk-docs/assets/agent-development-kit.png){class="twemoji lg middle"} ADK](https://google.github.io/adk-docs/)** 构建代理，
    通过 **[![MCP Logo](https://modelcontextprotocol.io/mcp.png){class="twemoji lg middle"} MCP](https://modelcontextprotocol.io)** 为其配备工具，
    通过 **[![A2A Logo](https://a2a-protocol.org/latest/assets/a2a-logo-black.svg){class="twemoji sm middle"} A2A](https://a2a-protocol.org)** 进行协作，
    并使用 **![AP2 Logo](/assets/ap2/ap2-logo-black.svg){class="twemoji sm middle"} AP2** 
    确保支付安全。
<!-- prettier-ignore-end -->

## 快速导航

<div class="grid cards" markdown>

-   :material-rocket-launch:{ .lg .middle } **[入门指南](1-getting-started/quickstart.zh.md)**

    ---

    直接进入示例并在本地运行 AP2。

-   :material-lightbulb-outline:{ .lg .middle } **[核心概念](1-getting-started/core-concepts.zh.md)**

    ---

    了解可验证数字凭证 (VDC) 和基于角色的架构。

-   :material-format-list-checks:{ .lg .middle } **[操作教程](3-how-to/tutorials/python-cards.zh.md)**

    ---

    Python、Android 和 Go 实现的分步指南。

-   :material-file-document-edit-outline:{ .lg .middle } **[协议参考](4-reference/specification.zh.md)**

    ---

    详细的技术规范和 A2A 扩展细节。

</div>

## 为什么需要 AP2？

今天的支付系统假设人类直接点击”购买”。自治代理打破了这一假设，导致了关键问题：

*   **授权 (Authorization)：** 我们如何验证用户给予了代理特定的授权？
*   **真实性 (Authenticity)：** 商家如何确定代理准确地反映了用户的真实意图？
*   **问责 (Accountability)：** 发生欺诈或错误交易时，谁负责？

AP2 为任何合规的代理与全球任何合规的商家之间的安全交易提供了通用语言。

## 场景演示

<div class="grid cards" markdown>

- **[Python 卡支付](3-how-to/tutorials/python-cards.zh.md)**

    ---

    使用传统卡支付的用户在场 (Human Present) 交易。

- **[Android DPC](3-how-to/tutorials/android-dpc.zh.md)**

    ---

    使用 Android 数字支付凭证 (Digital Payment Credentials) 的现代化安全流程。

- **[Go 后端代理](3-how-to/tutorials/go-cards.zh.md)**

    ---

    使用 Go 语言实现的高性能后端代理。

- **[x402 加密支付](3-how-to/tutorials/python-x402.zh.md)**

    ---

    使用 x402 标准的面向未来的支付。

</div>

## 无缝集成

AP2 旨在与现有的代理和商业标准协同工作：

<div class="grid cards" markdown>

- **[A2A & MCP](2-concepts/ap2-a2a-and-mcp.zh.md)**

    ---

    AP2 如何扩展代理间通信和外部工具使用。

- **[通用结账 (UCP)](2-concepts/ap2-and-ucp.zh.md)**

    ---

    将 AP2 授权 (Mandates) 与标准化结账对象对接。

- **[x402 协议](2-concepts/ap2-and-x402.zh.md)**

    ---

    支持新兴的数字货币和稳定币支付。

</div>

## 社区与支持

*   **[术语表](4-reference/glossary.zh.md):** 常用术语和缩写。
*   **[常见问题](4-reference/faq.zh.md):** 关于 AP2 的常见疑问。
*   **[路线图](5-project/roadmap.zh.md):** 我们对协议的未来计划。
*   **[合作伙伴](5-project/partners.zh.md):** 正在构建 AP2 的公司。

---

[访问 GitHub 仓库](https://github.com/google-agentic-commerce/AP2)
