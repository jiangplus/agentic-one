---
title: Discount 扩展
---
<!-- Source: docs/specification/discount.md -->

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

# Discount 扩展

## 概述

Discount 扩展允许商家表明其在 cart 和 checkout 会话上支持折扣码，并规定平台与商家之间如何共享折扣码。

**主要功能：**

- 提交一个或多个折扣码
- 接收已应用的折扣，包含人类可读的标题和金额
- 被拒绝的折扣码通过 `messages[]` 传达，附带详细错误代码
- 自动折扣与基于折扣码的折扣一起显示

**依赖：**

- Cart 能力或 Checkout 能力

## 发现

商家在其Profile中宣传折扣支持。该能力可以扩展 cart、checkout 或两者：

```json
{
  "ucp": {
    "version": "2026-01-11",
    "capabilities": {
      "dev.ucp.shopping.discount": [
        {
          "version": "2026-01-11",
          "extends": ["dev.ucp.shopping.cart", "dev.ucp.shopping.checkout"],
          "spec": "https://ucp.dev/2026-01-11/specification/discount",
          "schema": "https://ucp.dev/2026-01-11/schemas/shopping/discount.json"
        }
      ]
    }
  }
}
```

商家可以仅为 cart、仅为 checkout 或同时为两者宣传折扣支持。平台在提交折扣码前应检查扩展了哪些资源。

## 模式

当此能力激活时，cart 和/或 checkout 将扩展一个 `discounts` 对象。

### Discounts 对象

| 字段 | 类型 | 描述 |
| :------- | :----- | :--------------------------------------- |
| `codes`  | array  | 平台提交的折扣码 |
| `applied`| array  | 已应用的折扣（基于折扣码 + 自动） |

### 已应用折扣

| 字段 | 类型 | 描述 |
| :------------- | :------ | :-------------------------------------------------- |
| `code`         | string  | 折扣码（自动折扣时不存在） |
| `title`        | string  | 人类可读的折扣名称 |
| `amount`       | integer | 折扣金额（以货币最小单位表示） |
| `method`       | string  | 计算方式：`each` 或 `across` |
| `priority`     | integer | 应用顺序（越小越先应用） |
| `automatic`    | boolean | 自动应用的折扣为 true |
| `allocations`  | array   | 折扣应用位置的明细 |

### 分配

| 字段 | 类型 | 描述 |
| :------- | :------ | :------------------------------------------------- |
| `path`   | string  | 指向折扣资源的 JSONPath |
| `amount` | integer | 分配到此目标的金额（以货币最小单位表示） |

## 分配详情

`applied` 数组说明折扣是如何计算和分配的。

### 分配方式

`method` 字段指示折扣的计算方式：

| 方式 | 含义 | 示例 |
| -------- | --------------------------------------- | ------------------------------------------------ |
| `each`   | 对每个符合条件的商品独立应用 | "每件商品9折" → 10% × 商品价格 |
| `across` | 按价值比例分摊 | "订单减$10" → $60商品分$6，$40商品分$4 |

### 叠加顺序

当应用多个折扣时，`priority` 指示计算顺序。数值越小越先应用：

```text
Cart: $100
Discount A (priority: 1): 20% off → $100 × 0.8 = $80
Discount B (priority: 2): $10 off → $80 - $10 = $70
```

### 分配数组

`allocations` 数组使用 JSONPath 标识目标，详细列出每笔折扣金额的去向：

| 路径模式 | 目标 |
| ------------------- | ---------------- |
| `$.line_items[0]`   | 第一个行项目 |
| `$.line_items[1]`   | 第二个行项目 |
| `$.totals.shipping` | 运费 |

**不变量：** `allocations[].amount` 的总和等于 `applied_discount.amount`。

## 操作

折扣码通过标准的 cart 或 checkout 创建/更新操作提交。两种资源的语义相同。

**请求行为：**

- **替换语义**：提交 `discounts.codes` 会替换之前提交的所有折扣码
- **清除折扣码**：发送空数组 `"codes": []` 以移除所有折扣码
- **不区分大小写**：商家以不区分大小写的方式匹配折扣码

**响应行为：**

- `discounts.applied` 包含所有生效的折扣（基于折扣码 + 自动）
- 被拒绝的折扣码通过 `messages[]` 传达（见下文）
- 折扣金额反映在 `totals[]` 和 `line_items[].discount` 中

**Cart 到 checkout 的延续性：** 当通过 cart 能力的 `cart_id` 字段将 cart 转换为 checkout 时，商家必须延续应用于 cart 的所有折扣码。在 checkout 时不再有效的折扣码（例如已过期、不符合条件）应通过 `messages[]` 使用标准拒绝代码传达。

## 被拒绝的折扣码

当提交的折扣码无法应用时，商家通过 `messages[]` 数组传达：

```json
{
  "messages": [
    {
      "type": "warning",
      "code": "discount_code_expired",
      "path": "$.discounts.codes[0]",
      "content": "Code 'SUMMER20' expired on December 1st"
    }
  ]
}
```

> **实现指南：** 影响订单合计或用户对合计预期的操作**应当**使用 `type: "warning"`，以确保它们被展示给用户而非被平台静默处理。被拒绝的折扣就是一个典型的例子——用户期望获得折扣但不会收到，因此应该被告知。

**被拒绝折扣的错误代码：**

| 代码 | 描述 |
| -------------------------------------- | ------------------------------------------- |
| `discount_code_expired`                | 折扣码已过期 |
| `discount_code_invalid`                | 折扣码未找到或格式错误 |
| `discount_code_already_applied`        | 折扣码已被应用 |
| `discount_code_combination_disallowed` | 无法与另一个已生效的折扣组合使用 |
| `discount_code_user_not_logged_in`     | 折扣码需要已认证的用户 |
| `discount_code_user_ineligible`        | 用户不符合资格条件 |

## 自动折扣

商家可以根据 cart 内容、客户细分或促销规则自动应用折扣：

- 在 `discounts.applied` 中以 `automatic: true` 出现，无 `code` 字段
- 无需平台操作即可应用
- 平台无法移除
- 为透明性而展示（平台可以向用户解释折扣被应用的原因）

## 对行项目和合计的影响

已应用的折扣使用两种不同的合计类型反映在核心 cart 或 checkout 字段中：

| 合计类型 | 使用场景 |
| ---------------- | --------------------------------------------------------- |
| `items_discount` | 分配到行项目的折扣（`$.line_items[*]`） |
| `discount`       | 订单级折扣（运费、手续费、订单固定金额） |

**确定类型：** 如果折扣的 `allocations` 指向行项目，则计入 `items_discount`。没有分配或分配到运费/手续费的折扣计入 `discount`。

**金额约定：** 所有折扣金额都是以货币最小单位表示的正整数。向用户展示合计时，折扣类型应显示为减法形式（例如"-$13.99"）。

## 示例

### 带折扣码的 Cart

=== "Request"

    ```json
    {
      "line_items": [
        {
          "item": {
            "id": "prod_1",
            "quantity": 2,
            "title": "T-Shirt",
            "price": 2000
          }
        }
      ],
      "discounts": {
        "codes": ["SUMMER20"]
      }
    }
    ```

=== "Response"

    ```json
    {
      "id": "cart_abc123",
      "line_items": [
        {
          "id": "li_1",
          "totals": [
            {"type": "subtotal", "amount": 4000},
            {"type": "items_discount", "amount": 800},
            {"type": "total", "amount": 3200}
          ]
        }
      ],
      "discounts": {
        "codes": ["SUMMER20"],
        "applied": [
          {
            "code": "SUMMER20",
            "title": "Summer Sale 20% Off",
            "amount": 800,
            "method": "each",
            "allocations": [
              {"path": "$.line_items[0]", "amount": 800}
            ]
          }
        ]
      },
      "totals": [
        {"type": "subtotal", "display_text": "Subtotal", "amount": 4000},
        {"type": "items_discount", "display_text": "Item Discounts", "amount": 800},
        {"type": "total", "display_text": "Estimated Total", "amount": 3200}
      ]
    }
    ```

### 被拒绝的折扣码

当折扣码无法应用时，拒绝信息通过 `messages[]` 数组传达。折扣码仍然出现在 `discounts.codes` 中（回显），但不在 `discounts.applied` 中。

=== "Response"

    ```json
    {
      "discounts": {
        "codes": ["SAVE10", "EXPIRED50"],
        "applied": [
          {
            "code": "SAVE10",
            "title": "$10 Off Your Order",
            "amount": 1000
          }
        ]
      },
      "messages": [
        {
          "type": "warning",
          "code": "discount_code_expired",
          "path": "$.discounts.codes[1]",
          "content": "Code 'EXPIRED50' expired on December 1st"
        }
      ]
    }
    ```
