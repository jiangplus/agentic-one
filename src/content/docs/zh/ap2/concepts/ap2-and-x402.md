---
title: AP2 与 x402
---
# AP2 与 x402

代理支付协议 (AP2) 和 [x402](https://www.x402.org/) 是互补的。**AP2 旨在支持 x402 等新兴支付方式**，为 AI 代理进行涉及此类数字货币的交易提供安全且可互操作的框架。

<!-- prettier-ignore-start -->
> **专用仓库**
> 
    请查看
    [google-agentic-commerce/a2a-x402](https://github.com/google-agentic-commerce/a2a-x402/)，
    这是 A2A 结合 x402 标准的一个实现。随着时间的推移，我们将使其与 AP2 紧密对齐，以便轻松构建包含所有支付方式 (包括数字货币) 的解决方案。
<!-- prettier-ignore-end -->

## 支付无关性与面向未来的设计

AP2 是一个开放、可互操作的协议，专门为 AI 代理安全交互并自主完成支付而设计。AP2 的核心原则是其支付方式无关 (payment-method-agnostic) 和面向未来的设计。初始版本支持常见的“拉取” (pull) 支付方式 (如信用卡/借记卡)，路线图包含“推送” (push) 支付方式 (如实时银行转账和数字货币)。这种灵活的方法确保 AP2 能够演变以支持人们支付的各种方式。

## 为代理交易构建信任

AP2 引入了 **可验证凭证 (Verifiable Credentials, VC)** 等关键概念——包括意图授权 (Intent Mandates)、购物车授权 (Cart Mandates) 和支付授权 (Payment Mandates)——这些都是经过加密签名的数字对象，用于捕捉用户授权和意图。这些 VC 为每笔交易提供了不可否认的审计线索，建立了清晰的责任框架，并解决了自主 AI 代理支付中固有的“信任危机”。对于任何需要验证代理权限和用户意图的支付方式来说，这一安全基础都至关重要。

## 行业协作与实现

AP2 正在与支付和 Web3 生态系统中的知名合作伙伴协作开发，包括 Coinbase, CrossMint, EigenLayer, Ethereum Foundation, Mesh, Metamask 和 Mysten。目前正在构建共享示例，以演示 AP2 和 x402 在实际实现中如何协同工作。

---

从本质上讲，**AP2 提供了 AI 代理进行支付所需的总体安全、可互操作的协议和信任机制**，而 x402 代表了一种新兴的支付方式，AP2 专门设计用于在代理支付生态系统中安全地容纳和支持这种方式。
