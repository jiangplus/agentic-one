---
title: Catalog - REST 绑定
---
<!-- Source: docs/specification/catalog/rest.md -->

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

# Catalog - REST 绑定

本文档规定了 [Catalog 能力](overview.md) 的 HTTP/REST 绑定。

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
        "rest": {
          "schema": "https://ucp.dev/2026-01-11/services/shopping/rest.openapi.json",
          "endpoint": "https://business.example.com/ucp"
        }
      }
    },
    "capabilities": {
      "dev.ucp.shopping.catalog.search": [{
        "version": "2026-01-11",
        "spec": "https://ucp.dev/2026-01-11/specification/catalog/search",
        "schema": "https://ucp.dev/2026-01-11/schemas/shopping/catalog_search.json"
      }],
      "dev.ucp.shopping.catalog.lookup": [{
        "version": "2026-01-11",
        "spec": "https://ucp.dev/2026-01-11/specification/catalog/lookup",
        "schema": "https://ucp.dev/2026-01-11/schemas/shopping/catalog_lookup.json"
      }]
    }
  }
}
```

## 端点

| 端点 | 方法 | 能力 | 描述 |
| :--- | :--- | :--- | :--- |
| `/catalog/search` | POST | [搜索](search.md) | 搜索产品。 |
| `/catalog/lookup` | POST | [查找](lookup.md) | 按 ID 查找一个或多个产品。 |

### `POST /catalog/search`

映射到 [Catalog 搜索](search.md)能力。

#### 示例

=== "Request"

    ```json
    POST /catalog/search HTTP/1.1
    UCP-Agent: profile="https://platform.example/profile"
    Content-Type: application/json

    {
      "query": "blue running shoes",
      "context": {
        "address_country": "US",
        "address_region": "CA",
        "intent": "looking for comfortable everyday shoes"
      },
      "filters": {
        "categories": ["Footwear"],
        "price": {
          "max": 15000
        }
      },
      "pagination": {
        "limit": 20
      }
    }
    ```

=== "Response"

    ```json
    HTTP/1.1 200 OK
    Content-Type: application/json

    {
      "ucp": {
        "version": "2026-01-11",
        "capabilities": {
          "dev.ucp.shopping.catalog.search": [{"version": "2026-01-11"}]
        }
      },
      "products": [
        {
          "id": "prod_abc123",
          "handle": "blue-runner-pro",
          "title": "Blue Runner Pro",
          "description": {
            "plain": "Lightweight running shoes with responsive cushioning."
          },
          "url": "https://business.example.com/products/blue-runner-pro",
          "categories": [
            { "value": "187", "taxonomy": "google_product_category" },
            { "value": "Footwear > Running", "taxonomy": "merchant" }
          ],
          "price_range": {
            "min": { "amount": 12000, "currency": "USD" },
            "max": { "amount": 12000, "currency": "USD" }
          },
          "media": [
            {
              "type": "image",
              "url": "https://cdn.example.com/products/blue-runner-pro.jpg",
              "alt_text": "Blue Runner Pro running shoes"
            }
          ],
          "options": [
            {
              "name": "Size",
              "values": [{"label": "8"}, {"label": "9"}, {"label": "10"}]
            }
          ],
          "variants": [
            {
              "id": "prod_abc123_size10",
              "sku": "BRP-BLU-10",
              "title": "Size 10",
              "price": { "amount": 12000, "currency": "USD" },
              "availability": { "available": true },
              "selected_options": [{"name": "Size", "label": "10"}],
              "tags": ["running", "road", "neutral"]
            }
          ],
          "rating": {
            "value": 4.5,
            "scale_max": 5,
            "count": 128
          }
        }
      ],
      "pagination": {
        "cursor": "eyJwYWdlIjoxfQ==",
        "has_next_page": true,
        "total_count": 47
      }
    }
    ```

### `POST /catalog/lookup`

映射到 [Catalog 查找](lookup.md)能力。有关支持的标识符、解析行为和客户端关联要求，请参阅能力文档。

#### 示例：批量查找

=== "Request"

    ```json
    POST /catalog/lookup HTTP/1.1
    Host: business.example.com
    Content-Type: application/json

    {
      "ids": ["prod_abc123", "prod_def456"],
      "context": {
        "address_country": "US"
      }
    }
    ```

=== "Response"

    ```json
    HTTP/1.1 200 OK
    Content-Type: application/json

    {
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
        }
      ]
    }
    ```

#### 示例：部分成功（部分标识符未找到）

=== "Request"

    ```json
    {
      "ids": ["prod_abc123", "prod_invalid", "prod_def456"]
    }
    ```

=== "Response"

    ```json
    {
      "ucp": {
        "version": "2026-01-11",
        "capabilities": {
          "dev.ucp.shopping.catalog.lookup": [{"version": "2026-01-11"}]
        }
      },
      "products": [
        {
          "id": "prod_abc123",
          "title": "Blue Runner Pro"
        },
        {
          "id": "prod_def456",
          "title": "Trail Blazer X"
        }
      ],
      "messages": [
        {
          "type": "info",
          "code": "not_found",
          "content": "prod_invalid"
        }
      ]
    }
    ```

## 错误处理

UCP 使用双层错误模型，将传输错误与业务结果分离。

### 传输错误

对阻止请求处理的协议级问题使用 HTTP 状态码：

| 状态码 | 含义 |
| :--- | :--- |
| 400 | Bad Request - JSON 格式错误或缺少必需参数 |
| 401 | Unauthorized - 缺少或无效的认证 |
| 429 | Too Many Requests - 速率受限 |
| 500 | Internal Server Error |

### 业务结果

所有应用级结果返回 HTTP 200，包含 UCP 信封和可选的
`messages` 数组。有关消息语义和常见场景，请参阅 [Catalog 概述](overview.md#messages-and-error-handling)。

## 合规性

合规的 REST 传输实现**必须（MUST）**：

1. 为商家 UCP 资料中公布的每个 catalog 能力实现端点。
2. 返回包含有效 `Price` 对象（金额 + 货币）的产品。
3. 支持基于游标的分页，默认限制为 10。
4. 对查找请求返回 HTTP 200；未知标识符导致返回更少的产品。
5. 对超过批量大小限制的请求返回 HTTP 400 并附带 `request_too_large` 错误。
