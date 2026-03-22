---
title: UCP (Universal Commerce Protocol) 文档
---
# UCP (Universal Commerce Protocol) 文档

Universal Commerce Protocol (UCP) 是一个用于代理商务互操作性的开放标准。它使 AI 代理、平台和企业能够使用通用的商务语言进行通信：发现产品、管理结账、处理支付和跟踪订单——所有这些都无需自定义集成。

本文档摘自 UCP 官方文档 https://ucp.dev/

---

## 目录

### 入门指南

- [概述](getting-started/overview.md) — UCP 是什么以及为什么存在
- [核心概念](getting-started/core-concepts.md) — 参与者、能力、Profile和发现模型
- [版本管理](getting-started/versioning.md) — 协议版本管理和能力协商

### 能力

#### 结账

- [结账概述](capabilities/checkout/overview.md) — 核心结账会话生命周期
- [结账 REST API](capabilities/checkout/rest-api.md) — 结账的 HTTP REST 绑定
- [结账 MCP 绑定](capabilities/checkout/mcp.md) — 结账的 JSON-RPC MCP 绑定
- [结账 A2A 绑定](capabilities/checkout/a2a.md) — 结账的 Agent-to-Agent 绑定
- [嵌入式结账协议](capabilities/checkout/embedded.md) — 通过 postMessage 实现的浏览器嵌入式结账
- [AP2 授权扩展](capabilities/checkout/ap2-mandates.md) — 使用 JWS 的加密支付授权
- [买家同意扩展](capabilities/checkout/buyer-consent.md) — GDPR/CCPA 同意管理
- [折扣扩展](capabilities/checkout/discounts.md) — 折扣码和分配详情
- [履约扩展](capabilities/checkout/fulfillment.md) — 配送和自提方式配置

#### 购物车

- [购物车概述](capabilities/cart/overview.md) — 结账转换前的购物车
- [购物车 REST API](capabilities/cart/rest-api.md) — 购物车操作的 HTTP REST 绑定
- [购物车 MCP 绑定](capabilities/cart/mcp.md) — 购物车的 JSON-RPC MCP 绑定

#### 商品目录

- [商品目录概述](capabilities/catalog/overview.md) — 产品目录搜索和查询
- [商品目录搜索](capabilities/catalog/search.md) — 按查询、筛选条件和上下文搜索产品
- [商品目录查找](capabilities/catalog/lookup.md) — 按标识符检索产品和变体
- [商品目录 REST API](capabilities/catalog/rest-api.md) — 商品目录的 HTTP REST 绑定
- [商品目录 MCP 绑定](capabilities/catalog/mcp.md) — 商品目录的 JSON-RPC MCP 绑定

#### 其他能力

- [订单](capabilities/order.md) — 结账后的订单管理，包含履约事件和 Webhook
- [身份关联](capabilities/identity-linking.md) — 平台与商家之间的 OAuth 2.0 账户关联

### 支付处理器

- [支付处理器指南](payment-handlers/guide.md) — 指定支付处理器的框架
- [支付处理器模板](payment-handlers/template.md) — 新处理器规范的起始模板
- [令牌化指南](payment-handlers/tokenization.md) — 构建令牌化支付处理器的指南

#### 支付处理器示例

- [处理器令牌化](payment-handlers/examples/processor-tokenizer.md) — 商家或 PSP 运行令牌化和处理
- [平台令牌化](payment-handlers/examples/platform-tokenizer.md) — 平台为商家和 PSP 进行凭证令牌化
- [加密凭证处理器](payment-handlers/examples/encrypted-credential.md) — 平台加密凭证供商家解密

### 安全

- [消息签名](security/signatures.md) — 用于身份验证和完整性的 RFC 9421 HTTP 消息签名

### 参考

- [规范概述](reference/specification-overview.md) — 完整的协议规范：治理、协商、Profile
- [API 参考](reference/api-reference.md) — 所有能力数据模型和类型的 Schema 参考

### 高级

- [UCP 与 AP2](advanced/ucp-and-ap2.md) — 与 Agent Payments Protocol 集成以实现加密信任
- [Schema 编写指南](advanced/schema-authoring.md) — 编写 UCP JSON Schema 的约定
- [路线图](advanced/roadmap.md) — 即将到来的优先事项和未来方向

---

## 关键概念一览

**协议版本：** `2026-01-11`

**参与者：**
- **商家** — 实现 UCP 服务器的商户或服务提供商
- **平台** — 代表用户行事的 AI 代理、助手或应用程序

**发现：** 商家在 `/.well-known/ucp` 发布其能力。平台通过 `UCP-Agent` 请求头在每个请求中通告其Profile URI。

**传输协议：** REST (HTTP)、MCP (JSON-RPC over HTTP)、A2A (Agent-to-Agent)、嵌入式结账 (postMessage)

**身份验证：** 使用 ECDSA (P-256/ES256) 的 RFC 9421 HTTP 消息签名

**版本管理：** 基于日期 (`YYYY-MM-DD`)，支持能力交集协商

---

## 快速链接

| 我想要... | 前往... |
| :----------- | :------- |
| 了解 UCP 基础知识 | [入门指南：概述](getting-started/overview.md) |
| 作为商家实现结账 | [结账概述](capabilities/checkout/overview.md) |
| 作为平台搜索产品 | [商品目录搜索](capabilities/catalog/search.md) |
| 添加支付方式 | [支付处理器指南](payment-handlers/guide.md) |
| 签署 HTTP 请求 | [消息签名](security/signatures.md) |
| 添加 AP2 授权支持 | [AP2 授权扩展](capabilities/checkout/ap2-mandates.md) |
| 了解完整的协议规范 | [规范概述](reference/specification-overview.md) |
