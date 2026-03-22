---
title: Checkout 能力 - MCP 绑定
---
<!-- Source: docs/specification/checkout-mcp.md -->

<!--
   Copyright 2026 UCP Authors

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
-->

# Checkout 能力 - MCP 绑定

本文档规定了 [Checkout 能力](overview.md) 的 Model Context Protocol (MCP) 绑定。

## 协议基础

### 发现

商家通过 `/.well-known/ucp` 处的 UCP Profile宣传 MCP 传输可用性。

```json
{
  "ucp": {
    "version": "2026-01-11",
    "services": {
      "dev.ucp.shopping": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/overview",
          "transport": "mcp",
          "schema": "https://ucp.dev/2026-01-11/services/shopping/mcp.openrpc.json",
          "endpoint": "https://business.example.com/ucp/mcp"
        }
      ]
    },
    "capabilities": {
      "dev.ucp.shopping.checkout": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/checkout",
          "schema": "https://ucp.dev/2026-01-11/schemas/shopping/checkout.json"
        }
      ]
    }
  }
}
```

### 请求元数据

MCP 客户端**必须**在每个请求中包含一个 `meta` 对象，其中包含协议元数据：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "create_checkout",
    "arguments": {
      "meta": {
        "ucp-agent": {
          "profile": "https://platform.example/profiles/shopping-agent.json"
        },
        "idempotency-key": "550e8400-e29b-41d4-a716-446655440000"
      },
      "checkout": { ... }
    }
  }
}
```

`meta["ucp-agent"]` 字段在所有请求中为**必需**，以启用能力协商。`complete_checkout` 和 `cancel_checkout` 操作还需要 `meta["idempotency-key"]` 以确保重试安全。

## 工具

UCP 能力与 MCP 工具一一对应。

| 工具 | 操作 | 描述 |
| :------------------ | :------------------------------------------------- | :------------------------- |
| `create_checkout`   | [Create Checkout](overview.md#create-checkout)     | 创建 checkout 会话。 |
| `get_checkout`      | [Get Checkout](overview.md#get-checkout)           | 获取 checkout 会话。 |
| `update_checkout`   | [Update Checkout](overview.md#update-checkout)     | 更新 checkout 会话。 |
| `complete_checkout` | [Complete Checkout](overview.md#complete-checkout) | 下单。 |
| `cancel_checkout`   | [Cancel Checkout](overview.md#cancel-checkout)     | 取消 checkout 会话。 |

### `create_checkout`

映射到 [Create Checkout](overview.md#create-checkout) 操作。

#### 输入模式

* `checkout` ([Checkout](overview.md#create-checkout))：**必需**。包含初始 checkout 会话数据和可选扩展。
    * 扩展（可选）：
        * `dev.ucp.shopping.buyer_consent`：[Buyer Consent](buyer-consent.md)
        * `dev.ucp.shopping.fulfillment`：[Fulfillment](fulfillment.md)
        * `dev.ucp.shopping.discount`：[Discount](discounts.md)
        * `dev.ucp.shopping.ap2_mandate`：[AP2 Mandates](ap2-mandates.md)

#### 输出模式

* [Checkout](overview.md#create-checkout) 对象。

### `complete_checkout`

映射到 [Complete Checkout](overview.md#complete-checkout) 操作。

#### 输入模式

* `meta` (Object)：**必需**。请求元数据，包含：
    * `ucp-agent` (Object)：**必需**。平台代理标识。
    * `idempotency-key` (String, UUID)：**必需**。用于重试安全的唯一密钥。
* `id` (String)：**必需**。checkout 会话的 ID。
* `checkout` ([Checkout](overview.md#complete-checkout))：**必需**。包含支付凭证和其他用于执行交易的最终确认数据。

## 错误处理

UCP 区分协议错误和业务结果。

* **协议错误**：阻止请求处理的传输层故障（身份验证、速率限制、不可用）。以 JSON-RPC `error` 返回，代码为 `-32000`（或发现错误为 `-32001`）。
* **业务结果**：成功请求处理后的应用层结果，以 JSON-RPC `result` 返回，包含 UCP 信封和 `messages`。

## 消息签名

平台在使用 MCP 传输时**应当**对代理进行身份验证。使用 HTTP Message Signatures 时，所有 checkout 操作遵循[消息签名](../../security/signatures.md)规范。

## 合规性

符合规范的 MCP 传输实现**必须**：

1. 正确实现 JSON-RPC 2.0 协议。
2. 提供本规范中定义的所有核心 checkout 工具。
3. 按照核心规范返回错误。
4. 将业务结果作为 JSON-RPC `result` 返回，包含 UCP 信封和 `messages` 数组。
5. 根据 UCP 模式验证工具输入。
6. 支持带流式传输的 HTTP 传输。
