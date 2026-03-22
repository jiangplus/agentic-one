---
title: "HTTP 402"
description: "几十年来，HTTP 402 Payment Required 一直被保留供未来使用。x402 将其激活，并[赦免了互联网的原罪](https://economyofbits.substack.com/p/marc-andreessens-original-sin)。"
---

### 什么是 HTTP 402？

[HTTP 402](https://datatracker.ietf.org/doc/html/rfc7231#section-6.5.2) 是一个标准但很少使用的 HTTP 响应状态码，表示访问资源需要付款。

在 x402 中，此状态码被激活用于：

* 告知客户端（买家或代理）需要付款。
* 传达支付详情，例如金额、货币和目标地址。
* 提供以编程方式完成支付所需的信息。

### 为什么 x402 使用 HTTP 402

HTTP 402 的主要目的是为访问 Web 资源实现无摩擦、API 原生的支付，特别适用于：

* 机器对机器（M2M）支付（例如 AI 代理）。
* 按使用付费模式，如 API 调用或付费内容。
* 无需创建账号或传统支付通道的微支付。

使用 402 状态码使 x402 协议与 Web 原生兼容，并且易于集成到任何基于 HTTP 的服务中。

### V2 中的支付头

x402 V2 使用三个标准化头进行支付通信：

| 头 | 方向 | 描述 |
|--------|-----------|-------------|
| `PAYMENT-REQUIRED` | 服务端 → 客户端 | Base64 编码的 `PaymentRequired` 对象 |
| `PAYMENT-SIGNATURE` | 客户端 → 服务端 | Base64 编码的 `PaymentPayload` 对象 |
| `PAYMENT-RESPONSE` | 服务端 → 客户端 | Base64 编码的 `SettlementResponse` 对象 |

* **`PAYMENT-REQUIRED`**：包含来自服务端的 Base64 编码支付要求。该头与 402 状态码一起返回，包含接受的支付方案、价格、网络和目标地址等详情。
* **`PAYMENT-SIGNATURE`**：包含来自客户端的 Base64 编码支付载荷。收到 402 响应后，客户端在重试请求时发送此头，证明其已授权支付。
* **`PAYMENT-RESPONSE`**：包含来自服务端的 Base64 编码结算响应。服务端在尝试结算后（无论成功还是失败）返回此头，提供有关支付结果的结构化反馈。

所有头都包含有效的 Base64 编码 JSON 字符串。这种编码确保了跨不同 HTTP 实现的兼容性，并防止 JSON 载荷中特殊字符引起的问题。

### 总结

HTTP 402 是 x402 协议的基础，使服务能够直接在 HTTP 响应中声明支付要求。它：

* 发出需要支付的信号
* 传达必要的支付详情
* 与标准 HTTP 工作流无缝集成
