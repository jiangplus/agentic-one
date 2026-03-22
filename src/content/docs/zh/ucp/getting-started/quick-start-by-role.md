---
title: 按角色快速入门
---
# 按角色快速入门

选择与您在 UCP 生态系统中角色匹配的路径。

---

## 商家（UCP 服务器实现者）

适用于希望通过 UCP 公开其店铺的零售商、商户和商务平台，以便平台和代理能够发现并与其进行交易。

1. [core-concepts.md](core-concepts.md) — 了解 UCP 的四个角色、能力模型和发现机制
2. [../reference/specification-overview.md](../reference/specification-overview.md) — 协议规则、命名空间治理和能力协商
3. [../capabilities/catalog/overview.md](../capabilities/catalog/overview.md) — 向平台和代理公开您的产品目录
4. [../capabilities/cart/overview.md](../capabilities/cart/overview.md) — 购物车生命周期和商品行管理
5. [../capabilities/checkout/overview.md](../capabilities/checkout/overview.md) — 结账会话流程和状态生命周期
6. [../capabilities/checkout/fulfillment.md](../capabilities/checkout/fulfillment.md) — 配送和自提履约选项
7. [../capabilities/checkout/discounts.md](../capabilities/checkout/discounts.md) — 作为结账扩展的折扣码支持
8. [../capabilities/checkout/ap2-mandates.md](../capabilities/checkout/ap2-mandates.md) — 用于自主代理的加密支付授权
9. [../payment-handlers/guide.md](../payment-handlers/guide.md) — 配置您的商家接受哪些支付方式
10. [../capabilities/order.md](../capabilities/order.md) — 购后 Webhook 和订单生命周期事件
11. [../capabilities/identity-linking.md](../capabilities/identity-linking.md) — 通过 OAuth 2.0 将用户账户关联到您的店铺
12. [../security/signatures.md](../security/signatures.md) — 签署和验证 HTTP 消息以验证请求

---

## 平台 / 代理开发者

适用于代表用户在一个或多个商家之间驱动购物的 AI 助手、浏览器扩展和代理。

1. [core-concepts.md](core-concepts.md) — 了解平台角色、能力发现和支持的传输协议（REST、MCP、A2A）
2. [../capabilities/catalog/overview.md](../capabilities/catalog/overview.md) + [search.md](../capabilities/catalog/search.md) + [lookup.md](../capabilities/catalog/lookup.md) — 从商家目录中发现和检索产品
3. [../capabilities/cart/overview.md](../capabilities/cart/overview.md) — 以编程方式构建、修改和管理购物车
4. [../capabilities/checkout/overview.md](../capabilities/checkout/overview.md) — 驱动结账会话并解释状态转换
5. [../capabilities/checkout/embedded.md](../capabilities/checkout/embedded.md) — 在浏览器上下文中呈现嵌入式商家 UI
6. [../capabilities/checkout/buyer-consent.md](../capabilities/checkout/buyer-consent.md) — 在结账过程中处理 GDPR/CCPA 同意提示
7. [../capabilities/order.md](../capabilities/order.md) — 购买后订阅订单生命周期事件
8. [../capabilities/identity-linking.md](../capabilities/identity-linking.md) — 通过 OAuth 2.0 将您的平台用户关联到商家账户
9. [../security/signatures.md](../security/signatures.md) — 使用 HTTP 消息签名验证您的出站请求
10. [../getting-started/versioning.md](../getting-started/versioning.md) — 与商家的能力协商和协议版本兼容性

---

## 支付 / 凭证提供商

适用于希望在 UCP 生态系统中作为支付处理器被发现的 PSP、数字钱包和令牌化层。

1. [core-concepts.md](core-concepts.md) — 了解凭证提供商和 PSP 在 UCP 协议中的定位
2. [../payment-handlers/guide.md](../payment-handlers/guide.md) — 完整的支付处理器框架：参与者、前置条件、配置和执行
3. [../payment-handlers/examples/processor-tokenizer.md](../payment-handlers/examples/processor-tokenizer.md) — PSP 自有令牌化模式
4. [../payment-handlers/examples/platform-tokenizer.md](../payment-handlers/examples/platform-tokenizer.md) — 平台钱包令牌化模式
5. [../payment-handlers/examples/encrypted-credential.md](../payment-handlers/examples/encrypted-credential.md) — 加密凭证模式
6. [../payment-handlers/template.md](../payment-handlers/template.md) — 用于编写您自己的处理器规范的起始模板
7. [../payment-handlers/tokenization.md](../payment-handlers/tokenization.md) — 令牌化实现深入探讨
8. [../capabilities/checkout/ap2-mandates.md](../capabilities/checkout/ap2-mandates.md) — 用于自主支付授权的 AP2 授权签名要求
9. [../advanced/ucp-and-ap2.md](../advanced/ucp-and-ap2.md) — AP2 集成架构及其与 UCP 结账的连接方式
10. [../security/signatures.md](../security/signatures.md) — 支付处理器响应的加密签名要求
