---
title: Cart 能力
---
<!-- Source: docs/specification/cart.md -->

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

# Cart 能力

* **能力名称:** `dev.ucp.shopping.cart`

## 概述

Cart 能力支持购物篮构建，无需涉及 checkout 的复杂性。
虽然 [Checkout](../checkout/overview.md) 管理支付处理器、状态生命周期和
订单最终确认，但 cart 提供了一个轻量级的 CRUD 接口，用于在购买意图确立之前收集商品。

**何时使用 Cart 与 Checkout：**

* **Cart**：用户正在浏览、比较、保存商品以备后用。不需要支付
  配置。平台/代理可以自由添加、删除、更新商品。
* **Checkout**：用户已表达购买意图。支付处理器已
  配置，状态生命周期开始，会话朝着完成方向推进。

典型流程：`cart 会话` → `checkout 会话` → `订单`

Cart 支持：

* **增量构建**：跨会话添加/删除商品
* **本地化估算**：上下文感知的定价，无需完整 checkout 开销
* **共享**：`continue_url` 支持购物车共享和恢复

## Cart 与 Checkout 对比

| 方面 | Cart | Checkout |
| ------ | ---- | -------- |
| **用途** | 购买前探索 | 购买最终确认 |
| **支付** | 无 | 必需（处理器、支付工具） |
| **状态** | 二元（存在/未找到） | 生命周期（`incomplete` → `completed`） |
| **完成操作** | 否 | 是 |
| **总计** | 估算值（可能不完整） | 最终定价 |

## Cart 到 Checkout 的转换

当协商了 cart 能力后，平台可以通过在创建 Checkout 请求中提供 `cart_id` 来将购物车转换为 checkout。购物车内容（`line_items`、`context`、`buyer`）用于初始化 checkout 会话。

```json
{
  "cart_id": "cart_abc123",
  "line_items": []
}
```

商家必须（MUST）使用购物车内容，并且必须（MUST）忽略 checkout 负载中的重叠字段。
`cart_id` 参数仅在商家资料中公布了 cart 能力时可用。

**幂等转换：**

如果给定 `cart_id` 已存在未完成的 checkout，商家
必须（MUST）返回现有的 checkout 会话，而不是创建新的会话。这
确保每个购物车只有一个活跃的 checkout，并防止冲突的会话。

**转换后的购物车生命周期：**

当 checkout 通过 `cart_id` 初始化时，购物车和 checkout 会话
应当（SHOULD）在 checkout 期间保持关联。

* **活跃 checkout 期间** — 商家应当（SHOULD）维护购物车并将
    相关的 checkout 修改（数量变更、商品移除）反映回
    购物车。这支持当买家在 checkout 和店面之间切换时的返回店面流程。

* **checkout 完成后** — 商家可以（MAY）根据 TTL、
    checkout 完成或其他业务逻辑清除购物车。对已清除的购物车 ID 的后续操作
    返回 `not_found`；平台可以使用 `create_cart` 开始新的会话。

## 指南

### 平台

* **可以（MAY）** 使用购物车进行购买前探索和会话持久化。
* **应当（SHOULD）** 在用户表达购买意图时将购物车转换为 checkout。
* **可以（MAY）** 显示 `continue_url` 以便交接到商家 UI。
* **应当（SHOULD）** 在购物车过期或被取消时优雅地处理 `not_found`。

### 商家

* **应当（SHOULD）** 提供 `continue_url` 用于购物车交接和会话恢复。
* **应当（SHOULD）** 在可计算时提供估算总计。
* **可以（MAY）** 在地址未知时省略配送总计直到 checkout。
* **应当（SHOULD）** 对验证警告返回信息性消息。
* **可以（MAY）** 通过 `expires_at` 设置购物车过期时间。
* **应当（SHOULD）** 在 checkout 通过 `cart_id` 初始化时遵循购物车生命周期要求。

## 操作

Cart 能力定义了以下逻辑操作。

| 操作 | 描述 |
| :--- | :--- |
| **创建购物车** | 创建一个新的购物车会话。 |
| **获取购物车** | 检索购物车会话的当前状态。 |
| **更新购物车** | 更新购物车会话。 |
| **取消购物车** | 取消购物车会话。 |

### 创建购物车

创建一个新的购物车会话，包含商品行项目和可选的买家/上下文
信息，用于本地化定价估算。

当**所有**请求的商品都不可用时，商家可以（MAY）返回
错误响应而不是创建购物车资源：

```json
{
  "ucp": { "version": "2026-01-15", "status": "error" },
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

* [REST 绑定](rest-api.md#create-cart)
* [MCP 绑定](mcp.md#create_cart)

### 获取购物车

检索购物车会话的最新状态。如果购物车不存在、已过期或已被取消，则返回 `not_found`。

* [REST 绑定](rest-api.md#get-cart)
* [MCP 绑定](mcp.md#get_cart)

### 更新购物车

对购物车会话执行完整替换。平台**必须（MUST）**发送
完整的购物车资源。提供的资源将替换商家端的现有购物车状态。

* [REST 绑定](rest-api.md#update-cart)
* [MCP 绑定](mcp.md#update_cart)

### 取消购物车

取消购物车会话。商家必须（MUST）在删除前返回购物车状态。
此购物车 ID 的后续操作应当（SHOULD）返回 `not_found`。

* [REST 绑定](rest-api.md#cancel-cart)
* [MCP 绑定](mcp.md#cancel_cart)

## 实体

Cart 复用与 [Checkout](../checkout/overview.md) 相同的实体模式。这确保了在将购物车转换为 checkout 会话时数据结构的一致性。

### 行项目

行项目包含商品详情和数量信息。购物车行项目使用
与 checkout 行项目相同的结构。

### 买家

买家对象包含联系信息，可选地包含用于
本地化定价估算。

### 上下文

上下文提供位置和市场提示，用于购物车操作而无需提供
完整的买家详情。

### 总计

税费可以（MAY）在可计算时包含。平台应当（SHOULD）假设购物车总计
是估算值；准确的税费在 checkout 时计算。

## 传输绑定

* [REST 绑定](rest-api.md)：RESTful API 映射。
* [MCP 绑定](mcp.md)：通过 JSON-RPC 的 Model Context Protocol 映射。
