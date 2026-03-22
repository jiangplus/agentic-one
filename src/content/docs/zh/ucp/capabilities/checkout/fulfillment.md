---
title: Fulfillment 扩展
---
<!-- Source: docs/specification/fulfillment.md -->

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

# Fulfillment 扩展

## 概述

Fulfillment 扩展使商家能够宣传对实物商品履约（配送、自提等）的支持。

此扩展向 Checkout 添加一个 `fulfillment` 字段，包含：

* `methods[]` — 适用于 cart 商品的履约方式（配送、自提等）
    * `line_item_ids` — 此方式履约的商品
    * `destinations[]` — 履约地点（地址、门店位置）
    * `groups[]` — 商家生成的包裹，每个包裹有可选择的 `options[]`
* `available_methods[]` — 每个商品的库存可用性（可选）

**心智模型：**

* `methods[0]` 配送
    * `line_item_ids` 衬衫、裤子
    * `selected_destination_id` = `destinations[0].id` 123 Fake St
    * `groups[0]` 包含衬衫和裤子的包裹
        * `selected_option_id` = `options[0].id` 标准 $5
        * `options[1]` 加急 $10
* `methods[1]` 门店自提
    * `line_item_ids` 鞋子
    * `selected_destination_id` = `destinations[0].id` 上城门店
    * `groups[0]` 包含鞋子的包裹
        * `selected_option_id` = `options[0].id` 店内自提
        * `options[1]` 路边自提

## 模式

Fulfillment 仅适用于需要实物配送的商品。不需要履约的商品（例如数字商品）无需分配到任何方式。

### 示例

```json
{
  "fulfillment": {
    "methods": [
      {
        "id": "method_1",
        "type": "shipping",
        "line_item_ids": ["shirt", "pants"],
        "selected_destination_id": "dest_1",
        "destinations": [
          {
            "id": "dest_1",
            "street_address": "123 Main St",
            "address_locality": "Springfield",
            "address_region": "IL",
            "postal_code": "62701",
            "address_country": "US"
          }
        ],
        "groups": [
          {
            "id": "package_1",
            "line_item_ids": ["shirt", "pants"],
            "selected_option_id": "standard",
            "options": [
              {
                "id": "standard",
                "title": "Standard Shipping",
                "description": "Arrives Dec 12-15 via USPS",
                "totals": [
                  {
                    "type": "total",
                    "amount": 500
                  }
                ]
              },
              {
                "id": "express",
                "title": "Express Shipping",
                "description": "Arrives Dec 10-11 via FedEx",
                "totals": [
                  {
                    "type": "total",
                    "amount": 1000
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
}
```

## 渲染

履约选项设计为**与方式无关的渲染**。平台无需了解特定的方式类型（配送、自提等）即可有意义地展示选项。商家提供预计算的人类可读字段，平台直接渲染。

### 人类可读字段

| 位置 | 字段 | 必需 | 用途 |
| --------------------- | ------------- | -------- | ------------------------------------------------------- |
| `groups[].options[]`  | `title`       | 是       | 与同级选项区分的主要标签 |
| `groups[].options[]`  | `description` | 否       | 标题的补充上下文信息 |
| `groups[].options[]`  | `total`       | 是       | 以货币最小单位表示的价格（尚不可用时可为 null） |
| `available_methods[]` | `description` | 否       | 替代可用性的独立说明 |

### 商家职责

**对于 `options[].title`：**

* **必须**将此选项与其同级选项区分开
* **应当**包含方式和速度（例如"加急配送"、"路边自提"）
* 如果没有 `description`，**必须**足以让买家做出决定

**对于 `options[].description`：**

* **不得**重复 `title` 或 `total`——仅提供补充上下文
* **应当**包含时间、承运商或其他影响决策的详情
* **应当**是一个完整的短语（例如"12月12-15日通过 FedEx 送达"）
* 如果标题已经不言自明，**可以**省略

**对于 `available_methods[].description`：**

* **必须**是一个独立的句子，说明什么、何时和在哪里
* **应当**可在平台对话中逐字使用

**对于排序：**

* 商家**应当**以有意义的顺序返回 `options[]`（例如最便宜优先、最快优先）
* 平台**应当**按提供的顺序渲染选项

### 平台职责

平台**应当**将履约视为通用的可渲染结构：

* 使用 `title`、`description` 和 `total` 将每个选项渲染为卡片
* 按商家提供的顺序展示选项
* 展示所有返回的方式——方式选择是买家的决定
* 使用 `available_methods[].description` 向买家展示替代方案

平台**可以**为已识别的方式类型提供增强的用户体验（自提的门店选择器、配送的承运商标志），但这是可选的。基线约定是：**`title` + `description` + `total` 足以渲染任何选项。**

当买家选择了平台无法完全处理的选项时，平台**应当**使用 `continue_url` 移交给商家的 checkout。

## 可用方式

可用方式指示商品是否可以通过给定方式履约，以及何时可以。使用场景：

* **替代方式**："这条裤子也可以在市中心门店自提"
* **延后履约**：预购、从远距仓库发货的商品、门店有库存时自提

```json
{
  "fulfillment": {
    "methods": [
      {
        "id": "shipping",
        "type": "shipping",
        "line_item_ids": ["shirt", "pants"]
      },
      {
        "id": "pickup",
        "type": "pickup",
        "line_item_ids": []
      }
    ],
    "available_methods": [
      {
        "type": "shipping",
        "line_item_ids": ["shirt", "pants"],
        "fulfillable_on": "now"
      },
      {
        "type": "pickup",
        "line_item_ids": ["pants"],
        "fulfillable_on": "2026-12-01T10:00:00Z",
        "description": "Available for pickup at Downtown Store today at 2pm"
      }
    ]
  }
}
```

## 配置

商家和平台在各自的Profile中声明履约约束。商家获取平台Profile以相应调整响应。

### 平台Profile

平台声明其渲染能力：

```json
// Default: single group per method
{ "dev.ucp.shopping.fulfillment": [{"version": "2026-01-11"}] }

// Opt-in: business MAY return multiple groups per method
{ "dev.ucp.shopping.fulfillment": [{"version": "2026-01-11", "config": { "supports_multi_group": true }}] }
```

### 商家Profile

商家声明其支持的履约配置：

```json
{
  "capabilities": {
    "dev.ucp.shopping.fulfillment": [
      {
        "version": "2026-01-11",
        "config": {
          "allows_multi_destination": {
            "shipping": true
          },
          "allows_method_combinations": [["shipping", "pickup"]]
        }
      }
    ]
  }
}
```

### 商家响应行为

**当 `supports_multi_group: false`（默认）时：**

* 商家**必须**将所有商品合并到**每种方式一个分组**中
* 响应仍使用数组结构：`methods[].groups[]`，其中 `groups.length === 1`
* 如果 cart 商品需要，商家**仍可以**返回多种方式（例如配送 + 自提）

**当 `supports_multi_group: true` 时：**

* 商家**可以**根据库存、包装或仓库逻辑为每种方式返回多个分组
* 平台负责渲染分组选择 UI
