---
title: Schema 编写指南
---
<!-- Source: docs/documentation/schema-authoring.md -->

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

# Schema 编写指南

本指南记录了编写 UCP JSON Schema 的约定：元数据字段、注册表模式、Schema 变体和版本管理。

## Schema 元数据字段

UCP Schema 使用标准 JSON Schema 字段加上 UCP 特定的元数据：

| 字段 | 标准 | 用途 | 必需于 |
| ----- | -------- | ------- | ------------ |
| `$schema` | JSON Schema | 声明 JSON Schema 草案版本（**应该**使用 `draft/2020-12`） | 所有 Schema |
| `$id` | JSON Schema | Schema 的规范 URI，用于 `$ref` 解析 | 所有 Schema |
| `title` | JSON Schema | 人类可读的显示名称 | 所有 Schema |
| `description` | JSON Schema | Schema 的用途和使用方法 | 所有 Schema |
| `name` | UCP | 反向域名标识符；同时作为注册表键 | 能力、服务、处理器 |
| `version` | UCP | 实体版本（`YYYY-MM-DD` 格式） | 能力、服务、支付处理器 |
| `id` | UCP | 多个配置的实例标识符 | 仅支付处理器 |

### 为什么要自我描述？

能力 Schema **必须是自我描述的**：当平台获取一个 Schema 时，它应该能够准确确定该 Schema 代表什么能力和版本，而无需交叉引用其他文档。这很重要因为：

1. **独立版本管理**：能力可以独立进行版本管理。Schema 必须显式声明其版本——您不能从 URL 推断它。

2. **验证**：验证器可以交叉检查能力声明的 `schema` URL 是否指向一个其嵌入的 `name`/`version` 与声明匹配的 Schema。不匹配是在构建时捕获的编写错误。

3. **开发者体验**：在阅读 Schema 文件时，集成商可以立即看到它定义了什么能力，而无需逆向工程 `$id` URL。

4. **紧凑的命名空间**：`name` 字段提供了一个标准化的反向域名标识符（例如 `dev.ucp.shopping.checkout`），比完整的 `$id` URL 更紧凑且更具语义。

### 为什么同时需要 `$id` 和 `name`？

| 字段  | 角色                                                    | 格式                 |
| ------ | ------------------------------------------------------- | ---------------------- |
| `$id`  | JSON Schema 的 `$ref` 解析和工具的原语 | URI（规范要求） |
| `name` | 注册表键和稳定标识符                      | 反向域名         |

`$id` 必须是符合 JSON Schema 规范的有效 URI。`name` 是**在注册表中使用的键**（`capabilities`、`services`、`payment_handlers`）以及在能力协商中使用的线上协议标识符——与 Schema 托管解耦，以便 `schema` URL 可以随着基础设施的演进而更改。

反向域名格式提供了**命名空间治理**：域名所有者控制其命名空间（`dev.ucp.*`、`com.shopify.*`），避免 UCP 和供应商实体之间的冲突。

### 为什么 `version` 使用日期？

`version` 字段使用基于日期的版本管理（`YYYY-MM-DD`）以实现：

- **能力协商**：平台请求它们支持的特定版本
- **破坏性变更管理**：新版本获得新日期；旧版本仍然有效且可解析
- **独立的生命周期**：扩展可以按照自己的时间表发布

## Schema 类别

UCP Schema 根据其在协议中的角色分为六个类别。

### 能力 Schema

定义出现在 `ucp.capabilities{}` 注册表中的协商能力。

- **顶层字段**：`$schema`、`$id`、`title`、`description`、`name`、`version`
- **变体**：`platform_schema`、`business_schema`、`response_schema`

示例：`checkout.json`、`fulfillment.json`、`discount.json`、`order.json`

### 服务 Schema

定义出现在 `ucp.services{}` 注册表中的传输绑定。每种传输（REST、MCP、A2A、Embedded）是一个单独的条目。

- **顶层字段**：`$schema`、`$id`、`title`、`description`、`name`、`version`
- **变体**：`platform_schema`、`business_schema`
- **传输要求**：
    - REST/MCP：`endpoint`、`schema`（OpenAPI/OpenRPC URL）
    - A2A：`endpoint`（Agent Card URL）
    - Embedded：`schema`（OpenRPC URL）

### 支付处理器 Schema

定义 `ucp.payment_handlers{}` 注册表中的支付处理器配置。

- **顶层字段**：`$schema`、`$id`、`title`、`description`、`name`、`version`、`available_instruments`
- **变体**：`platform_schema`、`business_schema`、`response_schema`
- **实例 `id`**：区分同一处理器的多个配置时必需
- **`available_instruments`**：可选。支持的工具类型数组，带有特定类型的约束（例如，信用卡的品牌）。缺省时，处理器不设限制。

示例：`com.google.pay`、`dev.shopify.shop_pay`、`dev.ucp.processor_tokenizer`

**→ 参见[支付处理器指南](../payment-handlers/guide.md)** 以获取有关处理器结构、config/instrument/credential Schema 和完整规范模板的详细指南。

### 组件 Schema

嵌入在能力中但不独立协商的数据结构。**不**出现在注册表中。

- **顶层字段**：`$schema`、`$id`、`title`、`description`
- **省略**：`name`、`version`（不独立进行版本管理）

示例：

- `schemas/shopping/payment.json` — 支付配置（结账的一部分）

### 类型 Schema

被其他 Schema 引用的可复用定义。**不**出现在注册表中。

- **顶层字段**：`$schema`、`$id`、`title`、`description`
- **省略**：`name`、`version`

示例：`types/buyer.json`、`types/line_item.json`、`types/postal_address.json`

### 元 Schema

定义协议结构而非实体负载。

- **顶层字段**：`$schema`、`$id`、`title`、`description`
- **省略**：`name`、`version`

示例：`ucp.json`（实体基础）、`capability.json`、`service.json`、`payment_handler.json`

## 注册表模式

UCP 将能力、服务和处理器组织在**注册表**中——以 `name` 为键的对象，而非包含 `name` 字段的对象数组。

```json
{
  "capabilities": {
    "dev.ucp.shopping.checkout": [{"version": "2026-01-11"}],
    "dev.ucp.shopping.fulfillment": [{"version": "2026-01-11"}]
  },
  "services": {
    "dev.ucp.shopping": [
      {"version": "2026-01-11", "transport": "rest"},
      {"version": "2026-01-11", "transport": "mcp"}
    ]
  },
  "payment_handlers": {
    "com.google.pay": [{"id": "gpay_1234", "version": "2026-01-11", "available_instruments": [{"type": "google_pay_card"}]}]
  }
}
```

### 注册表上下文

相同的注册表结构出现在三个上下文中，具有不同的字段要求：

| 上下文 | 位置 | 必需字段 |
| ------- | -------- | --------------- |
| 平台Profile | 通告的 URI | `version`、`spec`、`schema` |
| 商家Profile | `/.well-known/ucp` | `version`；可添加 `config` |
| API 响应 | 结账/订单负载 | `version`（处理器另需 `id`） |

## 实体模式

所有能力、服务和处理器都扩展了一个通用的 `entity` 基础 Schema：

| 字段 | 类型 | 描述 |
| ----- | ---- | ----------- |
| `version` | string | 实体版本 (`YYYY-MM-DD`) — 始终必需 |
| `spec` | URI | 人类可读的规范 |
| `schema` | URI | JSON Schema URL |
| `id` | string | 实例标识符（仅处理器） |
| `config` | object | 特定于实体的配置 |

### Schema 变体

每种实体类型为不同上下文定义**三个变体**：

**`platform_schema`** — 用于发现的完整声明

```json
{
  "dev.ucp.shopping.fulfillment": [{
    "version": "2026-01-11",
    "spec": "https://ucp.dev/2026-01-11/specification/fulfillment",
    "schema": "https://ucp.dev/2026-01-11/schemas/shopping/fulfillment.json",
    "config": {
      "supports_multi_group": true
    }
  }]
}
```

**`business_schema`** — 商家特定的覆盖

```json
{
  "dev.ucp.shopping.fulfillment": [{
    "version": "2026-01-11",
    "config": {
      "allows_multi_destination": {"shipping": true}
    }
  }]
}
```

**`response_schema`** — API 响应中的最小引用

```json
{
  "ucp": {
    "capabilities": {
      "dev.ucp.shopping.fulfillment": [{"version": "2026-01-11"}]
    }
  }
}
```

## 字符串词汇表与枚举

优先使用带有已记录的知名值的**开放字符串词汇表**，而非封闭的 `enum` 数组。枚举是一扇单向门：添加新值对严格的验证器来说是破坏性变更，而删除一个则会破坏现有的生产者。

```json
// 推荐: 开放词汇表 — 无需更改 Schema 即可扩展
"type": {
  "type": "string",
  "description": "Media type. Well-known values: `image`, `video`, `model_3d`."
}

// 避免: 封闭枚举 — 添加 `audio` 需要 Schema 版本升级
"type": {
  "type": "string",
  "enum": ["image", "video", "model_3d"]
}
```

**仅对可证明的封闭集使用 `enum`**，即新值代表根本性协议变更的情况（例如 `checkout.status: open | completed | expired`）。

## 版本管理策略

### UCP 能力 (`dev.ucp.*`)

UCP 编写的能力默认随协议发布进行版本管理。个别能力在需要时**可以**独立进行版本管理。

### 供应商能力 (`com.{vendor}.*`)

`dev.ucp.*` 之外的能力完全独立进行版本管理：

```json
{
  "name": "com.shopify.loyalty",
  "version": "2025-09-01",
  "spec": "https://shopify.dev/ucp/loyalty",
  "schema": "https://shopify.dev/ucp/schemas/loyalty.json"
}
```

供应商 Schema 遵循相同的自我描述要求。

## 完整示例：能力 Schema

能力 Schema 定义了负载结构和声明变体：

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://ucp.dev/2026-01-11/schemas/shopping/checkout.json",
  "name": "dev.ucp.shopping.checkout",
  "version": "2026-01-11",
  "title": "Checkout",
  "description": "Base checkout schema. Extensions compose via allOf.",

  "$defs": {
    "platform_schema": {
      "allOf": [{"$ref": "../capability.json#/$defs/platform_schema"}]
    },
    "business_schema": {
      "allOf": [{"$ref": "../capability.json#/$defs/business_schema"}]
    },
    "response_schema": {
      "allOf": [{"$ref": "../capability.json#/$defs/response_schema"}]
    }
  },

  "type": "object",
  "required": ["ucp", "id", "line_items", "status", "currency", "totals", "links"],
  "properties": {
    "ucp": {"$ref": "../ucp.json#/$defs/response_checkout_schema"},
    "id": {"type": "string", "description": "Checkout identifier"},
    "line_items": {"type": "array", "items": {"$ref": "types/line_item.json"}},
    "status": {"type": "string", "enum": ["open", "completed", "expired"]},
    "currency": {"type": "string", "pattern": "^[A-Z]{3}$"},
    "totals": {"$ref": "types/totals.json"},
    "links": {"$ref": "types/links.json"}
  }
}
```

关键要点：

- **顶层 `name` 和 `version`** 使 Schema 自我描述
- **`$defs` 变体** 支持不同上下文中的验证
- **负载属性** 定义实际的结账响应结构
