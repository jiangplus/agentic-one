---
title: Catalog - MCP 绑定
---
<!-- Source: docs/specification/catalog/mcp.md -->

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

# Catalog - MCP 绑定

本文档规定了 [Catalog 能力](overview.md) 的 Model Context Protocol (MCP) 绑定。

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
    "capabilities": {
      "dev.ucp.shopping.catalog.search": [{"version": "2026-01-11"}],
      "dev.ucp.shopping.catalog.lookup": [{"version": "2026-01-11"}]
    }
  }
}
```

### 请求元数据

MCP 客户端**必须（MUST）**在每个请求中包含一个 `meta` 对象：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "search_catalog",
    "arguments": {
      "meta": {
        "ucp-agent": {
          "profile": "https://platform.example/profiles/v2026-01/shopping-agent.json"
        }
      },
      "catalog": {
        "query": "blue running shoes"
      }
    }
  }
}
```

`meta["ucp-agent"]` 字段在所有请求中是**必需的**。

## 工具

| 工具 | 能力 | 描述 |
| :--- | :--- | :--- |
| `search_catalog` | [搜索](search.md) | 搜索产品。 |
| `lookup_catalog` | [查找](lookup.md) | 按标识符查找一个或多个产品或变体。 |

### `search_catalog`

映射到 [Catalog 搜索](search.md)能力。

#### 搜索示例

=== "Request"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 1,
      "method": "tools/call",
      "params": {
        "name": "search_catalog",
        "arguments": {
          "meta": {
            "ucp-agent": {
              "profile": "https://platform.example/profiles/v2026-01/shopping-agent.json"
            }
          },
          "catalog": {
            "query": "blue running shoes",
            "context": {
              "address_country": "US",
              "address_region": "CA"
            },
            "filters": {
              "categories": ["Footwear"],
              "price": {"max": 15000}
            },
            "pagination": {"limit": 20}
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
          "ucp": {
            "version": "2026-01-11",
            "capabilities": {
              "dev.ucp.shopping.catalog.search": [{"version": "2026-01-11"}]
            }
          },
          "products": [
            {
              "id": "prod_abc123",
              "title": "Blue Runner Pro",
              "price_range": {
                "min": { "amount": 12000, "currency": "USD" },
                "max": { "amount": 12000, "currency": "USD" }
              },
              "variants": [
                {
                  "id": "prod_abc123_size10",
                  "title": "Size 10",
                  "price": { "amount": 12000, "currency": "USD" },
                  "availability": { "available": true }
                }
              ]
            }
          ],
          "pagination": {
            "cursor": "eyJwYWdlIjoxfQ==",
            "has_next_page": true,
            "total_count": 47
          }
        }
      }
    }
    ```

### `lookup_catalog`

映射到 [Catalog 查找](lookup.md)能力。

#### 查找示例

=== "Request"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 2,
      "method": "tools/call",
      "params": {
        "name": "lookup_catalog",
        "arguments": {
          "meta": {
            "ucp-agent": {
              "profile": "https://platform.example/profiles/v2026-01/shopping-agent.json"
            }
          },
          "catalog": {
            "ids": ["prod_abc123", "var_xyz789"],
            "context": {"address_country": "US"}
          }
        }
      }
    }
    ```

=== "Response"

    ```json
    {
      "jsonrpc": "2.0",
      "id": 2,
      "result": {
        "structuredContent": {
          "ucp": {
            "version": "2026-01-11",
            "capabilities": {
              "dev.ucp.shopping.catalog.lookup": [{"version": "2026-01-11"}]
            }
          },
          "products": [
            {
              "id": "prod_abc123",
              "title": "Blue Runner Pro",
              "variants": [
                {
                  "id": "prod_abc123_size10",
                  "title": "Size 10",
                  "price": { "amount": 12000, "currency": "USD" },
                  "availability": { "available": true },
                  "inputs": [
                    { "id": "prod_abc123", "match": "featured" }
                  ]
                }
              ]
            },
            {
              "id": "prod_def456",
              "title": "Trail Master X",
              "variants": [
                {
                  "id": "var_xyz789",
                  "title": "Size 11 - Green",
                  "price": { "amount": 15000, "currency": "USD" },
                  "availability": { "available": true },
                  "inputs": [
                    { "id": "var_xyz789", "match": "exact" }
                  ]
                }
              ]
            }
          ]
        }
      }
    }
    ```

## 错误处理

### 传输错误

对协议级问题使用 JSON-RPC 2.0 错误代码：

| 代码 | 含义 |
| :--- | :--- |
| -32600 | Invalid Request - JSON-RPC 格式错误 |
| -32601 | 方法未找到 |
| -32602 | Invalid params - 缺少必需参数 |
| -32603 | 内部错误 |

### 业务结果

所有应用级结果返回成功的 JSON-RPC result，包含 UCP
信封和可选的 `messages` 数组。

## 合规性

合规的 MCP 传输实现**必须（MUST）**：

1. 正确实现 JSON-RPC 2.0 协议。
2. 为商家 UCP 资料中公布的每个 catalog 能力实现工具。
3. 对传输问题使用 JSON-RPC 错误；对业务结果使用 `messages` 数组。
4. 对查找请求返回成功结果；未知标识符导致返回更少的产品。
5. 根据 UCP 模式验证工具输入。
6. 返回包含有效 `Price` 对象（金额 + 货币）的产品。
7. 支持基于游标的分页，默认限制为 10。
8. 对超过批量大小限制的请求返回 `-32602`（Invalid params）。
