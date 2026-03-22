---
title: Cart 能力 - REST 绑定
---
<!-- Source: docs/specification/cart-rest.md -->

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

# Cart 能力 - REST 绑定

本文档规定了 [Cart 能力](overview.md) 的 REST 绑定。

## 协议基础

### 发现

商家通过其位于 `/.well-known/ucp` 的 UCP 资料公布 REST 传输可用性。

```json
{
  "ucp": {
    "version": "2026-01-11",
    "services": {
      "dev.ucp.shopping": {
        "version": "2026-01-11",
        "spec": "https://ucp.dev/2026-01-11/specification/overview",
        "rest": {
          "schema": "https://ucp.dev/2026-01-11/services/shopping/rest.openapi.json",
          "endpoint": "https://business.example.com/ucp/v1"
        }
      }
    },
    "capabilities": [
      {
        "name": "dev.ucp.shopping.checkout",
        "version": "2026-01-11"
      },
      {
        "name": "dev.ucp.shopping.cart",
        "version": "2026-01-11"
      }
    ]
  }
}
```

### 基础 URL

所有 UCP REST 端点都相对于商家的基础 URL，该 URL 通过
位于 `/.well-known/ucp` 的 UCP 资料发现。cart 能力的端点
定义在商家资料的 `rest.endpoint` 字段中。

### 内容类型

* **请求**: `application/json`
* **响应**: `application/json`

所有请求和响应体**必须（MUST）**是符合
[RFC 8259](https://tools.ietf.org/html/rfc8259) 规定的有效 JSON。

### 传输安全

所有 REST 端点**必须（MUST）**通过 HTTPS 提供服务，最低 TLS 版本为 1.3。

## 操作

| 操作 | 方法 | 端点 | 描述 |
| :---- | :---- | :---- | :---- |
| [创建购物车](#create-cart) | `POST` | `/carts` | 创建购物车会话。 |
| [获取购物车](#get-cart) | `GET` | `/carts/{id}` | 获取购物车会话。 |
| [更新购物车](#update-cart) | `PUT` | `/carts/{id}` | 更新购物车会话。 |
| [取消购物车](#cancel-cart) | `POST` | `/carts/{id}/cancel` | 取消购物车会话。 |

### Create Cart

#### 示例

=== "Request"

    ```json
    POST /carts HTTP/1.1
    UCP-Agent: profile="https://platform.example/profile"
    Content-Type: application/json

    {
      "line_items": [
        {
          "item": {
            "id": "item_123"
          },
          "quantity": 2
        }
      ],
      "context": {
        "address_country": "US",
        "address_region": "CA",
        "postal_code": "94105"
      }
    }
    ```

=== "Response"

    ```json
    HTTP/1.1 201 Created
    Content-Type: application/json

    {
      "ucp": {
        "version": "2026-01-11",
        "capabilities": [
          {"name": "dev.ucp.shopping.checkout", "version": "2026-01-11"},
          {"name": "dev.ucp.shopping.cart", "version": "2026-01-11"}
        ]
      },
      "id": "cart_abc123",
      "line_items": [
        {
          "id": "li_1",
          "item": {
            "id": "item_123",
            "title": "Red T-Shirt",
            "price": 2500
          },
          "quantity": 2,
          "totals": [
            {"type": "subtotal", "amount": 5000},
            {"type": "total", "amount": 5000}
          ]
        }
      ],
      "currency": "USD",
      "totals": [
        {"type": "subtotal", "amount": 5000},
        {"type": "total", "amount": 5000, "display_text": "Estimated total (taxes calculated at checkout)"}
      ],
      "continue_url": "https://business.example.com/checkout?cart=cart_abc123",
      "expires_at": "2026-01-16T12:00:00Z"
    }
    ```

=== "Error Response"

    所有商品缺货 — 不创建购物车资源：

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

### Get Cart

#### 示例

=== "Request"

    ```json
    GET /carts/{id} HTTP/1.1
    UCP-Agent: profile="https://platform.example/profile"
    ```

=== "Not Found"

    ```json
    HTTP/1.1 200 OK
    Content-Type: application/json

    {
      "ucp": {
        "version": "2026-01-11",
        "status": "error",
        "capabilities": [
          {"name": "dev.ucp.shopping.cart", "version": "2026-01-11"}
        ]
      },
      "messages": [
        {
          "type": "error",
          "code": "not_found",
          "content": "Cart not found or has expired",
          "severity": "unrecoverable"
        }
      ],
      "continue_url": "https://merchant.com/"
    }
    ```

### Update Cart

#### 示例

=== "Request"

    ```json
    PUT /carts/{id} HTTP/1.1
    UCP-Agent: profile="https://platform.example/profile"
    Content-Type: application/json

    {
      "id": "cart_abc123",
      "line_items": [
        {
          "item": {"id": "item_123"},
          "id": "li_1",
          "quantity": 3
        },
        {
          "item": {"id": "item_456"},
          "id": "li_2",
          "quantity": 1
        }
      ],
      "context": {
        "address_country": "US",
        "address_region": "CA",
        "postal_code": "94105"
      }
    }
    ```

### Cancel Cart

#### 示例

=== "Request"

    ```json
    POST /carts/{id}/cancel HTTP/1.1
    UCP-Agent: profile="https://platform.example/profile"
    Content-Type: application/json

    {}
    ```

## HTTP 头部

### 特定头部要求

* **UCP-Agent**：所有请求**必须（MUST）**包含 `UCP-Agent` 头部，
    其中包含使用字典结构化字段语法
    （[RFC 8941](https://datatracker.ietf.org/doc/html/rfc8941)）的平台资料 URI。
    格式：`profile="https://platform.example/profile"`。
* **Idempotency-Key**：修改状态的操作**应当（SHOULD）**支持
    幂等性。提供时，服务器**必须（MUST）**：
    1. 将密钥与操作结果一起存储至少 24 小时。
    2. 对重复密钥返回缓存的结果。
    3. 如果密钥使用了不同的参数重复使用，则返回 `409 Conflict`。

## 协议机制

### 状态码

| 状态码 | 描述 |
| :--- | :--- |
| `200 OK` | 请求成功。 |
| `201 Created` | 购物车创建成功。 |
| `400 Bad Request` | 请求无效或无法处理。 |
| `401 Unauthorized` | 需要认证但认证失败或未提供。 |
| `403 Forbidden` | 请求已认证但用户没有必要的权限。 |
| `409 Conflict` | 由于冲突（例如幂等密钥重复使用）请求无法完成。 |
| `422 Unprocessable Entity` | 资料内容格式错误（发现失败）。 |
| `424 Failed Dependency` | 资料 URL 有效但获取失败（发现失败）。 |
| `429 Too Many Requests` | 超过速率限制。 |
| `500 Internal Server Error` | 服务器遇到意外状况。 |
| `503 Service Unavailable` | 暂时不可用。 |

### 错误响应

* **协议错误**：返回适当的 HTTP 状态码（401、403、409、429、
    503），JSON 响应体包含 `code` 和 `content`。
* **业务结果**：返回 HTTP 200，包含 UCP 信封和 `messages` 数组。

## 安全考虑

### 认证

认证是可选的，取决于商家的要求。当
需要认证时，REST 传输**可以（MAY）**使用：

1. **开放 API**：公共操作不需要认证。
2. **API 密钥**：通过 `X-API-Key` 头部。
3. **OAuth 2.0**：通过 `Authorization: Bearer {token}` 头部，遵循
    [RFC 6749](https://tools.ietf.org/html/rfc6749)。
4. **双向 TLS**：用于高安全性环境。
