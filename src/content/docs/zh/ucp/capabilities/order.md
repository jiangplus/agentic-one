---
title: 订单能力
---
<!-- Source: docs/specification/order.md -->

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

# 订单能力

* **能力名称：** `dev.ucp.shopping.order`

## 概述

订单代表成功结账提交后的已确认交易。它提供了所购买内容、交付方式以及下单后发生的事件的完整记录。

### 关键概念

订单有三个主要组成部分：

**商品行** — 结账时购买的内容：

* 包含当前数量统计（总计、已履约）

**履约** — 商品如何交付：

* **预期** — 面向买家的关于商品何时/如何到达的*承诺*
* **事件**（仅追加日志） — 实际发生的情况（例如，衬衫已发货）

**调整**（仅追加日志） — 与履约无关的订单后事件：

* 通常是资金流动（退款、退货、积分、争议、取消）
* 可以是任何订单后变更
* 可以在履约之前、期间或之后发生

## 数据模型

### 商品行

商品行反映结账时购买的内容及其当前状态：

* 商品详情（产品、价格、订购数量）
* 数量统计和状态是派生的

### 履约

履约跟踪商品如何交付给买家。

#### 预期

**预期**是面向买家的商品分组（例如，"包裹"）。它们代表：

* 哪些商品被分组在一起
* 它们的目的地 (`destination`)
* 交付方式 (`method_type`)
* 何时到达 (`description`、`fulfillable_on`)

预期可以在下单后拆分、合并或调整。例如：

* 按交付日期分组所有内容："什么东西什么时候到"
* 使用具有宽泛日期范围的单个预期以获得灵活性
* 目标是**设定买家预期** - 以获得最佳的买家体验

#### 履约事件

**履约事件**是跟踪实际发货的仅追加日志：

* 通过 ID 和数量引用商品行
* 包含物流跟踪信息
* 类型是一个开放字符串字段 - 商家可以使用任何有意义的值
  （常见示例：`processing`、`shipped`、`in_transit`、`delivered`、
  `failed_attempt`、`canceled`、`undeliverable`、`returned_to_sender`）

### 调整

**调整**是独立于履约存在的事件的仅追加日志：

* 类型是一个开放字符串字段 - 商家可以使用任何有意义的值
  （通常是资金流动，如 `refund`、`return`、`credit`、
  `price_adjustment`、`dispute`、`cancellation`）
* 可以是任何订单后变更
* 可选地关联到商品行（或订单级别的事项，如运费退款）
* 在相关时包含金额
* 可以在任何时间发生，与履约状态无关

## Schema

### 订单商品行状态派生

```text
if (fulfilled == total) → "fulfilled"
else if (fulfilled > 0) → "partial"
else → "processing"
```

## 示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "capabilities": {
      "dev.ucp.shopping.order": [{"version": "2026-01-11"}]
    }
  },
  "id": "order_abc123",
  "checkout_id": "checkout_xyz789",
  "permalink_url": "https://business.com/orders/abc123",
  "line_items": [
    {
      "id": "li_shoes",
      "item": { "id": "prod_shoes", "title": "Running Shoes", "price": 3000 },
      "quantity": { "total": 3, "fulfilled": 3 },
      "totals": [
        {"type": "subtotal", "amount": 9000},
        {"type": "total", "amount": 9000}
      ],
      "status": "fulfilled"
    },
    {
      "id": "li_shirts",
      "item": { "id": "prod_shirts", "title": "Cotton T-Shirt", "price": 2000 },
      "quantity": { "total": 2, "fulfilled": 0 },
      "totals": [
        {"type": "subtotal", "amount": 4000},
        {"type": "total", "amount": 4000}
      ],
      "status": "processing"
    }
  ],
  "fulfillment": {
    "expectations": [
      {
        "id": "exp_1",
        "line_items": [{ "id": "li_shoes", "quantity": 3 }],
        "method_type": "shipping",
        "destination": {
          "street_address": "123 Main St",
          "address_locality": "Austin",
          "address_region": "TX",
          "address_country": "US",
          "postal_code": "78701"
        },
        "description": "Arrives in 2-3 business days",
        "fulfillable_on": "now"
      },
      {
        "id": "exp_2",
        "line_items": [{ "id": "li_shirts", "quantity": 2 }],
        "method_type": "shipping",
        "destination": {
          "street_address": "123 Main St",
          "address_locality": "Austin",
          "address_region": "TX",
          "address_country": "US",
          "postal_code": "78701"
        },
        "description": "Backordered - ships Jan 15, arrives in 7-10 days",
        "fulfillable_on": "2025-01-15T00:00:00Z"
      }
    ],
    "events": [
      {
        "id": "evt_1",
        "occurred_at": "2025-01-08T10:30:00Z",
        "type": "delivered",
        "line_items": [{ "id": "li_shoes", "quantity": 3 }],
        "tracking_number": "123456789",
        "tracking_url": "https://fedex.com/track/123456789",
        "description": "Delivered to front door"
      }
    ]
  },
  "adjustments": [
    {
      "id": "adj_1",
      "type": "refund",
      "occurred_at": "2025-01-10T14:30:00Z",
      "status": "completed",
      "line_items": [{ "id": "li_shoes", "quantity": 1 }],
      "amount": 3000,
      "description": "Defective item"
    }
  ],
  "totals": [
    { "type": "subtotal", "amount": 13000 },
    { "type": "fulfillment", "amount": 1200 },
    { "type": "tax", "amount": 1142 },
    { "type": "total", "amount": 15342 }
  ]
}
```

## 事件

商家在下单后以事件形式发送订单状态变更。

| 事件机制 | 方法 | 端点 | 描述 |
| :--- | :--- | :--- | :--- |
| 订单事件 Webhook | `POST` | 平台提供的 URL | 商家向平台发送订单生命周期事件。 |

### 订单事件 Webhook

商家将订单事件 POST 到平台在合作伙伴入驻期间提供的 Webhook URL。URL 格式由平台指定。

### Webhook URL 配置

平台在能力协商期间在订单能力的 `config` 字段中提供其 Webhook URL。商家从平台的Profile中发现此 URL，并使用它来发送订单生命周期事件。

**示例：**

```json
{
  "dev.ucp.shopping.order": [
    {
      "version": "2026-01-11",
      "config": {
        "webhook_url": "https://platform.example.com/webhooks/ucp/orders"
      }
    }
  ]
}
```

### Webhook 签名验证

Webhook 负载**必须**由商家签署并由平台验证，以确保真实性和完整性。签名遵循使用 REST 绑定 (RFC 9421) 的[消息签名](../security/signatures.md)规范。

**必需的请求头：**

| 请求头           | 描述                                |
| :--------------- | :----------------------------------------- |
| `UCP-Agent`      | 商家Profile URL (RFC 8941 Dictionary) |
| `Signature-Input`| 描述签名组件                |
| `Signature`      | 包含签名值               |
| `Content-Digest` | 请求体摘要 (RFC 9530)                     |

**Webhook 请求示例：**

```http
POST /webhooks/ucp/orders HTTP/1.1
Host: platform.example.com
Content-Type: application/json
UCP-Agent: profile="https://merchant.example/.well-known/ucp"
Content-Digest: sha-256=:X48E9qOokqqrvdts8nOJRJN3OWDUoyWxBf7kbu9DBPE=:
Signature-Input: sig1=("@method" "@authority" "@path" "content-digest" "content-type");keyid="merchant-2026"
Signature: sig1=:MEUCIQDTxNq8h7LGHpvVZQp1iHkFp9+3N8Mxk2zH1wK4YuVN8w...:

{"id":"order_abc123","event_id":"evt_123","created_time":"2026-01-15T12:00:00Z",...}
```

**授权（订单所有权）：**

在验证签名后，平台**必须**确认签名者有权为引用的订单发送事件：

1. 从 Webhook 负载中提取订单 ID
2. 验证订单是由该商家创建的（Profile URL 匹配）
3. 拒绝签名者Profile与订单商家不匹配的 Webhook

这可以防止恶意商家为另一个商家的订单发送伪造事件，即使拥有有效签名也是如此。

## 指南

**平台：**

* **必须**快速响应 2xx HTTP 状态码以确认收到
* 在响应后异步处理事件

**商家：**

* **必须**在请求头中包含带有Profile URL 的 `UCP-Agent` 以进行签名者识别
* **必须**根据[消息签名](../security/signatures.md)规范签署所有 Webhook 负载
* **必须**发送包含完整填充的订单实体的"订单已创建"事件
* **必须**在更新时发送完整的订单实体（而非增量差异）
* **必须**重试失败的 Webhook 投递
