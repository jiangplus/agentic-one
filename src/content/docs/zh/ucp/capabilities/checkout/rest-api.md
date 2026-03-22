---
title: Checkout 能力 - REST 绑定
---
<!-- Source: docs/specification/checkout-rest.md -->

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

# Checkout 能力 - REST 绑定

本文档规定了 [Checkout 能力](overview.md) 的 REST 绑定。

## 协议基础

### 基础 URL

所有 UCP REST 端点都相对于商家的基础 URL，该 URL 通过 `/.well-known/ucp` 处的 UCP Profile发现。checkout 能力的端点定义在商家Profile的 `rest.endpoint` 字段中。

### 内容类型

* **请求**：`application/json`
* **响应**：`application/json`

所有请求和响应体**必须**是符合 [RFC 8259](https://tools.ietf.org/html/rfc8259) 规范的有效 JSON。

### 传输安全

所有 REST 端点**必须**通过 HTTPS 提供服务，最低 TLS 版本为 1.3。

## 操作

| 操作 | 方法 | 端点 | 描述 |
| :------------------------------------------------- | :----- | :--------------------------------- | :------------------------- |
| [Create Checkout](overview.md#create-checkout)     | `POST` | `/checkout-sessions`               | 创建 checkout 会话。 |
| [Get Checkout](overview.md#get-checkout)           | `GET`  | `/checkout-sessions/{id}`          | 获取 checkout 会话。 |
| [Update Checkout](overview.md#update-checkout)     | `PUT`  | `/checkout-sessions/{id}`          | 更新 checkout 会话。 |
| [Complete Checkout](overview.md#complete-checkout) | `POST` | `/checkout-sessions/{id}/complete` | 下单。 |
| [Cancel Checkout](overview.md#cancel-checkout)     | `POST` | `/checkout-sessions/{id}/cancel`   | 取消 checkout 会话。 |

## 示例

### Create Checkout

=== "Request"

    ```json
    POST /checkout-sessions HTTP/1.1
    UCP-Agent: profile="https://platform.example/profile"
    Content-Type: application/json

    {
      "line_items": [
        {
          "item": {
            "id": "item_123",
            "title": "Red T-Shirt",
            "price": 2500
          },
          "id": "li_1",
          "quantity": 2
        }
      ]
    }
    ```

=== "Response"

    ```json
    HTTP/1.1 201 Created
    Content-Type: application/json

    {
      "ucp": {
        "version": "2026-01-11",
        "capabilities": {
          "dev.ucp.shopping.checkout": [
            {"version": "2026-01-11"}
          ]
        }
      },
      "id": "chk_1234567890",
      "status": "incomplete",
      "messages": [
        {
          "type": "error",
          "code": "missing",
          "path": "$.buyer.email",
          "content": "Buyer email is required",
          "severity": "recoverable"
        }
      ],
      "currency": "USD",
      "line_items": [...],
      "totals": [...],
      "payment": {...}
    }
    ```

=== "Error Response"

    所有商品缺货——未创建 checkout 资源：

    ```json
    HTTP/1.1 200 OK
    Content-Type: application/json

    {
      "ucp": { "version": "2026-01-11", "status": "error" },
      "messages": [
        {
          "type": "error",
          "code": "out_of_stock",
          "content": "All requested items are currently out of stock",
          "severity": "unrecoverable"
        }
      ],
      "continue_url": "https://merchant.com/"
    }
    ```

## HTTP 请求头

### 特定请求头要求

* **UCP-Agent**：所有请求**必须**包含 `UCP-Agent` 请求头，其中包含使用字典结构化字段语法（[RFC 8941](https://datatracker.ietf.org/doc/html/rfc8941)）的平台Profile URI。格式：`profile="https://platform.example/profile"`。
* **Idempotency-Key**：修改状态的操作**应当**支持幂等性。提供时，服务器**必须**：
    1. 将密钥与操作结果一起存储至少 24 小时。
    2. 对重复密钥返回缓存结果。
    3. 如果密钥使用了不同的参数则返回 `409 Conflict`。

## 协议机制

### 状态码

UCP 使用标准 HTTP 状态码来指示 API 请求的成功或失败。

| 状态码 | 描述 |
| :-------------------------- | :--------------------------------------------------------------------------------- |
| `200 OK`                    | 请求成功。 |
| `201 Created`               | 资源已成功创建。 |
| `400 Bad Request`           | 请求无效或无法处理。 |
| `401 Unauthorized`          | 需要身份验证但验证失败或未提供。 |
| `403 Forbidden`             | 请求已通过身份验证但用户没有所需权限。 |
| `409 Conflict`              | 由于冲突无法完成请求（例如幂等密钥重用）。 |
| `422 Unprocessable Entity`  | Profile内容格式错误（发现失败）。 |
| `424 Failed Dependency`     | Profile URL 有效但获取失败（发现失败）。 |
| `429 Too Many Requests`     | 超出速率限制。 |
| `503 Service Unavailable`   | 暂时不可用。 |
| `500 Internal Server Error` | 服务器遇到意外情况。 |

## 消息签名

平台**可以**在身份验证机制中选择（API 密钥、OAuth、mTLS、HTTP Message Signatures）。使用 HTTP Message Signatures 时，checkout 操作遵循[消息签名](../../security/signatures.md)规范。

### 请求签名

使用 HTTP Message Signatures 时，请求**必须**包含有效的 `Signature-Input` 和 `Signature` 头（以及在有请求体时包含 `Content-Digest`），符合 RFC 9421 规范：

| 头 | 必需 | 描述 |
| :----------------------- | :------- | :--------------------------------------- |
| `Signature-Input`        | 是       | 描述已签名的组件 |
| `Signature`              | 是       | 包含签名值 |
| `Content-Digest`         | 有条件*  | 请求体的 SHA-256 哈希 |

\* 对于有请求体的请求（POST、PUT）为必需

## 安全注意事项

### 身份验证

身份验证是可选的，取决于商家要求。当需要身份验证时，REST 传输**可以**使用：

1. **开放 API**：公共操作无需身份验证。
2. **API Keys**：通过 `X-API-Key` 头。
3. **OAuth 2.0**：通过 `Authorization: Bearer {token}` 头，遵循 [RFC 6749](https://tools.ietf.org/html/rfc6749)。
4. **Mutual TLS**：适用于高安全环境。
5. **HTTP Message Signatures**：遵循 [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421)（参见上方[消息签名](#消息签名)）。
