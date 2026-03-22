---
title: Catalog 能力
---
<!-- Source: docs/specification/catalog/index.md -->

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

# Catalog 能力

## 概述

Catalog 能力允许平台搜索和浏览商家产品目录。
这在 checkout 之前实现产品发现，支持以下用例：

* 自由文本产品搜索
* 基于类别和筛选条件的浏览
* 按标识符批量获取产品/变体
* 跨变体的价格比较

## 能力

| 能力 | 描述 |
| :--- | :--- |
| [`dev.ucp.shopping.catalog.search`](search.md) | 使用查询文本和筛选条件搜索产品。 |
| [`dev.ucp.shopping.catalog.lookup`](lookup.md) | 按标识符检索产品或变体。 |

## 核心概念

* **产品**：具有标题、描述、媒体和一个或多个变体的目录项。
* **变体**：具有特定选项选择（例如"蓝色/大号"）、价格和可用性的可购买项。
* **价格**：价格值包括金额（以最小货币单位表示）和
  货币代码，支持多币种目录。

### 与 Checkout 的关系

Catalog 操作返回产品和变体 ID，可直接用于
checkout `line_items[].item.id`。catalog 检索返回的变体 ID 应与
checkout 期望的商品 ID 匹配。

## 共享实体

### 上下文

用于 catalog 操作的位置和市场上下文。所有字段都是可选的
相关性和本地化提示。平台可以（MAY）从请求头部地理检测上下文。

上下文信号是临时的——不是权威数据。商家应当（SHOULD）在
缺少已验证输入（例如收货地址）时使用这些值，并且可以（MAY）
在与更高置信度信号（已认证账户、风险检测）或监管约束（出口
管制）不一致时忽略或降低其优先级。资格和政策执行必须（MUST）在 checkout 时使用
绑定的交易数据进行。

商家根据上下文信号确定市场分配——包括货币。价格筛选值以 `context.currency` 计价；当
展示货币不同时，商家应当（SHOULD）在应用前进行转换。
响应价格包含明确的货币代码以确认解析结果。

### 产品

表示具有一个或多个可购买变体的可销售商品的目录项。

`media` 和 `variants` 是有序数组。商家应当（SHOULD）首先返回最
相关的变体和图片——查找时为默认值，搜索时为基于查询和上下文的最佳匹配。平台应当（SHOULD）将第一个元素视为精选。

### 变体

具有特定选项选择、价格和可用性的可购买项。

在查找响应中，每个变体携带一个 `inputs` 数组用于关联：
哪些请求标识符解析到了此变体，以及匹配是
`exact` 还是 `featured`（服务器选择的）。详见
[客户端关联](lookup.md#client-correlation)。

`media` 是有序数组。商家应当（SHOULD）将精选变体图片
作为第一个元素返回。平台应当（SHOULD）将第一个元素视为精选。

## 消息和错误处理

所有 catalog 响应包含一个可选的 `messages` 数组，允许商家
提供关于错误、警告或信息性通知的上下文。

### 消息类型

消息传达业务结果并提供上下文：

| 类型 | 使用时机 | 示例代码 |
| :--- | :--- | :--- |
| `error` | 业务级错误 | `NOT_FOUND`、`OUT_OF_STOCK`、`REGION_RESTRICTED` |
| `warning` | 影响购买的重要条件 | `DELAYED_FULFILLMENT`、`FINAL_SALE`、`AGE_RESTRICTED` |
| `info` | 无问题的附加上下文 | `PROMOTIONAL_PRICING`、`LIMITED_AVAILABILITY` |

**注意**：所有 catalog 错误使用 `severity: "recoverable"` — 代理以编程方式处理它们（重试、通知用户、显示替代方案）。

### 常见场景

#### 空搜索

当搜索没有找到匹配项时，返回空数组且不包含消息。

```json
{
  "ucp": {...},
  "products": []
}
```

这不是错误——查询有效但没有返回结果。

#### 延迟发货警告

当产品可用但配送有延迟时，返回产品并附带
警告消息。使用 `path` 字段定位特定变体。

```json
{
  "ucp": {...},
  "products": [
    {
      "id": "prod_xyz789",
      "title": "Professional Chef Knife Set",
      "variants": [
        {
          "id": "var_abc",
          "title": "12-piece Set",
          "price": { "amount": 29900, "currency": "USD" },
          "availability": { "available": true }
        }
      ]
    }
  ],
  "messages": [
    {
      "type": "warning",
      "code": "delayed_fulfillment",
      "path": "$.products[0].variants[0]",
      "content": "12-piece set on backorder, ships in 2-3 weeks"
    }
  ]
}
```

代理可以展示该选项并告知用户延迟情况。`path`
字段使用 RFC 9535 JSONPath 定位特定组件。

#### 标识符未找到

当请求的标识符不存在时，返回成功并附带找到的产品
（如有）。响应可以（MAY）包含信息性消息指明哪些
标识符未找到。

```json
{
  "ucp": {...},
  "products": [],
  "messages": [
    {
      "type": "info",
      "code": "not_found",
      "content": "prod_invalid"
    }
  ]
}
```

代理使用每个变体上的 `inputs` 数组关联结果。详见
[客户端关联](lookup.md#client-correlation)。

## 传输绑定

上述能力绑定到特定的传输协议：

* [REST 绑定](rest-api.md)：RESTful API 映射。
* [MCP 绑定](mcp.md)：通过 JSON-RPC 的 Model Context Protocol 映射。
