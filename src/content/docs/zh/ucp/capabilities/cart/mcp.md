---
title: Cart 能力 - MCP 绑定
---
<!-- Source: docs/specification/cart-mcp.md -->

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

# Cart 能力 - MCP 绑定

本文档规定了 [Cart 能力](overview.md) 的 Model Context Protocol (MCP) 绑定。

## 协议基础

### 发现

商家通过其位于 `/.well-known/ucp` 的 UCP 资料公布 MCP 传输可用性。

```json
{
  "ucp": {
    "version": "2026-01-11",
    "services": {
      "dev.ucp.shopping": {
        "version": "2026-01-11",
        "mcp": {
          "schema": "https://ucp.dev/2026-01-11/services/shopping/mcp.openrpc.json",
          "endpoint": "https://business.example.com/ucp/mcp"
        }
      }
    },
    "capabilities": [
      {"name": "dev.ucp.shopping.checkout", "version": "2026-01-11"},
      {"name": "dev.ucp.shopping.cart", "version": "2026-01-11"}
    ]
  }
}
```

### 请求元数据

MCP 客户端**必须（MUST）**在每个请求中包含一个 `meta` 对象，其中包含
协议元数据：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "create_cart",
    "arguments": {
      "meta": {
        "ucp-agent": {
          "profile": "https://platform.example/profiles/shopping-agent.json"
        }
      },
      "cart": { ... }
    }
  }
}
```

`meta["ucp-agent"]` 字段在所有请求中是**必需的**，以启用
能力协商。

## 工具

UCP 能力与 MCP 工具一一对应。

### 标识符模式

MCP 工具将资源标识与负载数据分离：

* **请求：** 对于现有购物车的操作（`get`、`update`、`cancel`），
    顶层 `id` 参数标识目标资源。
* **响应：** 所有响应包含 `cart.id` 作为完整资源状态的一部分。
* **创建：** `create_cart` 操作不需要请求中的 `id`，
    响应中包含新分配的 `cart.id`。

| 工具 | 操作 | 描述 |
| :---- | :---- | :---- |
| `create_cart` | [创建购物车](overview.md#create-cart) | 创建购物车会话。 |
| `get_cart` | [获取购物车](overview.md#get-cart) | 获取购物车会话。 |
| `update_cart` | [更新购物车](overview.md#update-cart) | 更新购物车会话。 |
| `cancel_cart` | [取消购物车](overview.md#cancel-cart) | 取消购物车会话。 |

### `create_cart`

映射到[创建购物车](overview.md#create-cart)操作。

#### 示例

=== "Request"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 1,
      "method": "tools/call",
      "params": {
        "name": "create_cart",
        "arguments": {
          "meta": {
            "ucp-agent": {
              "profile": "https://platform.example/profiles/v2026-01/shopping-agent.json"
            }
          },
          "cart": {
            "line_items": [
              {
                "item": {"id": "item_123"},
                "quantity": 2
              }
            ],
            "context": {
              "address_country": "US",
              "address_region": "CA",
              "postal_code": "94105"
            }
          }
        }
      }
    }
    ```

=== "Response"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 1,
      "result": {
        "structuredContent": {
          "cart": {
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
                "item": {"id": "item_123", "title": "Red T-Shirt", "price": 2500},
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
              {"type": "total", "amount": 5000}
            ],
            "continue_url": "https://business.example.com/checkout?cart=cart_abc123",
            "expires_at": "2026-01-16T12:00:00Z"
          }
        }
      }
    }
    ```

### `get_cart`

映射到[获取购物车](overview.md#get-cart)操作。

#### 输入

* `id`（String，必需）：购物车会话的 ID。

### `update_cart`

映射到[更新购物车](overview.md#update-cart)操作。

#### 输入

* `id`（String，必需）：要更新的购物车会话的 ID。

### `cancel_cart`

映射到[取消购物车](overview.md#cancel-cart)操作。

#### 输入

* `id`（String，必需）：购物车会话的 ID。

## 错误处理

UCP 区分协议错误和业务结果。

* **协议错误**：传输层故障（认证、速率限制、
    不可用）阻止请求处理。以 JSON-RPC
    `error` 返回，代码为 `-32000`（或发现错误为 `-32001`）。
* **业务结果**：成功请求处理后的应用层结果，
    以 JSON-RPC `result` 返回，包含 UCP 信封和 `messages`。

## 合规性

合规的 MCP 传输实现**必须（MUST）**：

1. 正确实现 JSON-RPC 2.0 协议。
2. 提供本规范中定义的所有核心 cart 工具。
3. 按照核心规范返回错误。
4. 将业务结果作为 JSON-RPC `result` 返回，包含 UCP 信封和
    `messages` 数组。
5. 根据 UCP 模式验证工具输入。
6. 支持带流式传输的 HTTP 传输。
