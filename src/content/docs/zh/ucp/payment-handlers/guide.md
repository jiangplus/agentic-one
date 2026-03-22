---
title: 支付处理器规范指南
---
<!-- Source: docs/specification/payment-handler-guide.md -->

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

# 支付处理器规范指南

## 简介

本指南定义了编写 UCP 支付处理器规范的标准结构和词汇。所有支付处理器规范**应当（SHOULD）**遵循此结构，以确保实现者的一致性、完整性和清晰性。

### 目的

支付处理器实现平台、商家和支付提供商之间的"N 对 N"互操作性。一个定义良好的处理器必须为每个参与者回答以下问题：

- **谁参与？** 涉及哪些参与者及其角色是什么？
- **前提条件是什么？** 需要哪些入驻或设置？
- **如何配置？** 公布或使用什么配置？
- **如何执行？** 遵循什么协议来获取或处理支付工具？

本指南提供了一个框架，确保每个处理器规范系统地回答这些问题。

### 范围

本指南适用于：

- **处理器**（例如 `com.google.pay`、`dev.shopify.shop_pay`）——特定的支付方式实现

---

## 核心概念

每个支付处理器规范**必须（MUST）**定义以下核心要素。

**关于协议签名的说明：** 本节提供的函数签名（例如 `PROCESSING(...)`）表示**逻辑数据流**，而不是字面的函数调用。规范作者必须将这些逻辑流映射到其实现使用的实际传输协议。

```text
+------------------------------------------------------------------------------+
|                        Payment Handler Framework                             |
+------------------------------------------------------------------------------+
|                                                                              |
|   +--------------+                                                           |
|   | PARTICIPANTS |  谁参与此处理器？                                          |
|   +------+-------+                                                           |
|          |                                                                   |
|          v                                                                   |
|   +--------------+                                                           |
|   |PREREQUISITES |  每个参与者如何获取身份和配置？                               |
|   +------+-------+                                                           |
|          |                                                                   |
|          +--------------------+----------------------+                       |
|          v                    v                      v                       |
|   +--------------+    +--------------+      +--------------+                 |
|   |   HANDLER    |    |  INSTRUMENT  |      |  PROCESSING  |                 |
|   | DECLARATION  |    |  ACQUISITION |      |              |                 |
|   +--------------+    +--------------+      +--------------+                 |
|   商家公布              平台获取               参与者                            |
|   处理器配置            checkout 支付工具       处理支付工具                       |
|                                                                              |
+------------------------------------------------------------------------------+
```

### 参与者

**定义：** 参与支付处理器生命周期的不同角色。每个处理器至少有两个参与者（商家和平台），但**可以（MAY）**定义具有特定角色的额外参与者。

**术语说明：** 虽然本指南将参与者称为**"商家（Business）"**，但技术模式字段可能保留标准行业术语 **`merchant_*`**（例如 `merchant_id`、`merchant_name`）。规范**必须（MUST）**明确记录这些字段映射。

**标准参与者：**

| 参与者 | 角色 |
| :----------- | :----------------------------------------------------------------- |
| **商家** | 公布处理器配置，处理支付工具 |
| **平台** | 发现处理器，获取支付工具，提交 checkout |

**扩展参与者**（处理器特定参与者示例）：

| 参与者 | 示例角色 |
| :------------ | :--------------------------------------------------------------------- |
| **令牌化器** | 存储原始凭证并发放令牌凭证 |
| **PSP** | 使用 checkout 支付工具代表商家处理支付 |

### 前提条件

**定义：** 参与者在参与处理器流程之前必须完成的入驻、设置或配置。

**签名：**

```text
PREREQUISITES(participant, onboarding_input) → prerequisites_output
```

| 字段 | 描述 |
| :--------------------- | :--------------------------------------------------------- |
| `participant`          | 正在入驻的参与者（商家、平台等） |
| `onboarding_input`     | 参与者在设置过程中提供的内容 |
| `prerequisites_output` | 收到的身份和任何附加配置 |

**前提条件输出：**

`prerequisites_output` 包含参与者从入驻中获得的内容。至少包括一个**身份**。还**可以（MAY）**包括处理器特定的附加配置、凭证或设置。

支付处理器规范**不要求**为 `prerequisites_output` 定义正式模式。相反，规范**应当（SHOULD）**清楚记录：

- 分配了什么身份（以及它如何映射到 `PaymentIdentity`）
- 提供了什么附加配置
- 前提条件输出如何在处理器声明、支付工具获取或处理中使用

**注意：**

- 前提条件通常在带外发生（门户、合同、API 调用）
- 多个参与者**可以（MAY）**有独立的前提条件
- 前提条件中的身份通常出现在处理器的 `config` 对象中（例如作为 `merchant_id` 或类似的处理器特定字段）
- 接收原始凭证的参与者（例如商家、PSP）通常必须在入驻期间完成安全确认，接受凭证处理和合规的责任

### 处理器声明

**定义：** 商家公布的配置，表明对此处理器的支持并使平台能够调用它。

**签名：**

```text
HANDLER_DECLARATION(prerequisites_output) → handler_declaration
```

| 字段 | 描述 |
| :--------------------- | :------------------------------------------------------------- |
| `prerequisites_output` | 来自商家前提条件的身份和配置 |
| `handler_declaration`  | 在 `ucp.payment_handlers` 中公布的处理器对象 |

**输出结构：**

处理器声明符合 `PaymentHandler` 模式。规范**应当（SHOULD）**定义可用的配置和支付工具模式，以及如何根据商家的前提条件输出和期望的配置构建每个模式。

```json
{
  "ucp": {
    "payment_handlers": {
      "com.example.handler": [
        {
          "id": "processor_tokenizer_1234",
          "version": "2026-01-11",
          "spec": "https://example.com/ucp/handler",
          "schema": "https://example.com/ucp/handler/schema.json",
          "available_instruments": [
            // 此处理器支持的支付工具类型
          ],
          "config": {
            // 处理器特定配置（见配置形状）
          }
        }
      ]
    }
  }
}
```

**`available_instruments`** 是可选的。不存在时，处理器对支付工具类型或约束不做限制——它支持其处理器模式定义的全部支付工具类型。存在时，它缩小公布的类型和/或应用额外约束（例如将卡品牌限制为 `["visa", "mastercard"]`）。

---

#### 处理器声明变体

`PaymentHandler` 模式为不同上下文定义了三个变体。虽然技术上只需要 `id` 和 `version`，但每个变体服务于不同的目的，通常包含不同的配置：

| 变体 | 上下文 | 目的 |
| :------ | :------ | :------ |
| **business_schema** | 商家发现（`/.well-known/ucp`） | 声明商家身份及其对此处理器的配置方式。包含商家特定的设置。 |
| **platform_schema** | 平台资料（公布的 URI） | 声明平台身份及其如何支持此处理器。包含供实现者使用的 `spec` 和 `schema` URL。 |
| **response_schema** | Checkout/订单 API 响应 | 带有已解析上下文的**运行时配置**：商家身份、此次 checkout 已解析的 `available_instruments`、令牌化规范和处理交易所需的其他状态。平台**必须（MUST）**将其视为权威。 |

**Business Schema 示例**（商家声明处理器配置）：

```json
{
  "id": "processor_tokenizer_1234",
  "version": "2026-01-11",
  "spec": "https://example.com/ucp/handler",
  "schema": "https://example.com/ucp/handler/schema.json",
  "available_instruments": [
    {
      "type": "card",
      "constraints": {
        "brands": ["visa", "mastercard"]
      }
    }
  ],
  "config": {
    "environment": "production",
    "business_id": "business_xyz_789"
  }
}
```

**Platform Schema 示例**（平台声明处理器支持）：

```json
{
  "id": "platform_tokenizer_2345",
  "version": "2026-01-11",
  "spec": "https://example.com/ucp/handler",
  "schema": "https://example.com/ucp/handler/schema.json",
  "available_instruments": [
    {
      "type": "card",
      "constraints": {
        "brands": ["visa", "mastercard", "amex", "discover"]
      }
    }
  ],
  "config": {
    "environment": "production",
    "platform_id": "platform_abc_123"
  }
}
```

**Response Schema 示例**（checkout 的运行时上下文）：

```json
{
  "id": "processor_tokenizer_1234",
  "version": "2026-01-11",
  "available_instruments": [
    {
      "type": "card",
      "constraints": {
        "brands": ["visa", "mastercard"]
      }
    }
  ],
  "config": {
    "api_version": 2,
    "environment": "production",
    "business_id": "business_xyz_789"
  }
}
```

#### 解析 `available_instruments`

平台和商家都在各自的资料中独立公布 `available_instruments`。商家负责将这些解析为响应中返回的权威值。

**解析流程：**

1. **平台声明能力** — 平台的资料在每个处理器声明中包含 `available_instruments`。这告诉商家平台能处理什么（例如它只支持 `["visa", "mastercard", "amex", "discover"]`）。

2. **商家解析** — 收到请求后，商家通过取交集来计算此次 checkout 的已解析 `available_instruments`：
   - 平台公布的 `available_instruments`（其能力）
   - 其自身的 `business_schema` 声明（商家实际设置接受的内容）
   - Cart/checkout 上下文（例如某些商品类型可能限制可用的支付方式）

3. **响应是权威的** — `response_schema` 中的 `available_instruments` 反映了商家针对此特定 checkout 的已解析选择。平台**必须（MUST）**将其视为权威，**不得（MUST NOT）**尝试使用与之矛盾的支付工具类型或应用与之矛盾的约束。

**示例：**

| 来源 | `available_instruments` |
| :----- | :---------------------- |
| 平台资料 | `[{type: "card", constraints: {brands: ["visa", "mastercard", "amex", "discover"]}}]` |
| 商家资料 | `[{type: "card", constraints: {brands: ["visa", "mastercard", "amex"]}}]` |
| **响应（已解析）** | `[{type: "card", constraints: {brands: ["visa", "mastercard", "amex"]}}]` |

在此示例中，商家的 PSP 未配置 Discover，因此即使平台支持它，Discover 也从响应中排除。

---

#### 定义模式

`schema` 字段指向定义处理器特定形状的 JSON 模式。作者通常在各自的文件中定义每个形状并引用它们：

- **Config** — 用于平台/商家声明和运行时响应的配置
- **Instrument** — 返回给平台的支付工具结构
- **Credential** — 支付工具中的凭证结构

---

#### 配置形状

每个变体有自己的配置模式，针对其上下文定制：

| 变体 | Profile | 目的 |
| :------ | :---------- | :------ |
| **business_schema** | `types/business_config.json` | 商家身份和商家特定设置 |
| **platform_schema** | `types/platform_config.json` | 平台身份和平台级设置 |
| **response_schema** | `types/response_config.json` | 完整运行时状态：身份、令牌化规范 |

---

#### 支付工具形状

**基础支付工具模式：**

| 模式 | 描述 |
| :----- | :---------- |
| `payment_instrument.json` | 基础：id、handler_id、type、billing_address、credential、display |
| `card_payment_instrument.json` | 扩展基础，增加 display：brand、last_digits、expiry、卡面设计 |

UCP 为通用支付工具（如 `card`）提供基础模式。规范作者**可以（MAY）**扩展任何基础支付工具以添加处理器特定的显示数据或自定义凭证引用。处理器**可以（MAY）**为不同的支付流程定义多种支付工具类型。

---

#### 凭证形状

**基础凭证模式：**

| 模式 | 描述 |
| :----- | :---------- |
| `payment_credential.json` | 基础：仅类型鉴别器 |
| `token_credential.json` | 令牌：type + token 字符串 |

UCP 为通用支付凭证提供基础模式。作者**可以（MAY）**扩展这些模式以包含处理器特定的凭证上下文。处理器**可以（MAY）**为不同的支付工具流程定义多种凭证类型。

规范**必须（MUST）**定义处理器接受哪些凭证类型。

**重要：** 如果使用令牌凭证，模式**必须（MUST）**包含过期字段（`expiry`、`ttl` 或类似字段），以确保平台知道何时刷新凭证。

### 支付工具获取

**定义：** 平台遵循的协议，用于获取可提交到商家 checkout 的支付工具。

**签名：**

```text
INSTRUMENT_ACQUISITION(
  platform_prerequisites_output,
  handler_declaration,
  binding,
  buyer_input
) → checkout_instrument
```

| 字段 | 描述 |
| :------------------------------ | :----------------------------------------------------------------------- |
| `platform_prerequisites_output` | 平台的前提条件输出（配置），如果需要前提条件 |
| `handler_declaration.config`    | 来自商家的处理器特定配置 |
| `binding`                       | 将凭证绑定到特定 checkout 的上下文 |
| `buyer_input`                   | 买家的支付选择或凭证 |
| `checkout_instrument`           | 在 checkout 时提交的支付工具 |

### 处理

**定义：** 参与者（通常是商家或 PSP）处理收到的支付工具并完成交易所采取的步骤。

**签名：**

```text
PROCESSING(
  identity,
  checkout_instrument,
  binding,
  transaction_context
) → processing_result
```

| 字段 | 描述 |
| :-------------------- | :--------------------------------------------- |
| `identity`            | 处理参与者的 `PaymentIdentity` |
| `checkout_instrument` | 从平台收到的支付工具 |
| `binding`             | 用于验证的绑定上下文 |
| `transaction_context` | Checkout 总计、行项目等 |
| `processing_result`   | 成功/失败及支付详情 |

#### 错误处理

规范**必须（MUST）**定义常见故障（例如"拒绝"、"余额不足"、"网络错误"）到标准 UCP 错误定义的映射。这确保平台可以向买家呈现本地化的、一致的错误消息，无论底层处理器是什么。

### 关键定义

| 术语 | 定义 |
| :---------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **绑定** | 支付工具与特定 checkout 交易和商家身份的加密或逻辑关联。这防止了重放攻击，即拦截用于商家 A 的有效凭证并在商家 B 使用。 |

---

## 规范模板

处理器规范**应当（SHOULD）**使用标准模板结构。标记为 **[REQUIRED]** 的章节**必须（MUST）**存在；标记为 **[CONDITIONAL]** 的章节仅在适用时需要。

**→ [支付处理器模板](template.md)**

## 规范作者合规性清单

在发布支付处理器规范之前，请验证：

### 结构

- [ ] 使用标准模板结构
- [ ] 所有 [REQUIRED] 章节都存在
- [ ] 适用时 [CONDITIONAL] 章节都存在

### 参与者

- [ ] 列出了所有参与者
- [ ] 每个参与者的角色都有清晰描述
- [ ] 如适用，添加了"Business"与"Merchant"术语说明

### 前提条件

- [ ] 为每个需要的参与者记录了前提条件流程
- [ ] 指定了入驻输入
- [ ] 描述了前提条件输出（身份 + 任何附加配置）
- [ ] 身份映射到 `PaymentIdentity` 结构（`access_token`）

### 处理器声明

- [ ] 记录了身份模式（基础或扩展）
- [ ] 记录了配置模式（如适用）并包含环境
- [ ] 记录了支付工具模式（基础或扩展）

### 支付工具获取

- [ ] 协议步骤已列举且清晰
- [ ] 逻辑流已映射到实际协议
- [ ] 展示了 API 调用或 SDK 使用示例
- [ ] 指定了绑定要求
- [ ] Checkout 支付工具的创建和形状定义明确

### 处理

- [ ] 处理步骤已列举且清晰
- [ ] 指定了验证要求
- [ ] 处理了错误处理和映射

### 安全

- [ ] 列出了安全要求
- [ ] 要求绑定验证
- [ ] 提供了凭证处理指导
- [ ] 定义了令牌过期（如适用）

### 通用

- [ ] 处理器名称遵循反向 DNS 约定
- [ ] 版本遵循 YYYY-MM-DD 格式
- [ ] 所有模式 URL 匹配命名空间权威
- [ ] 引用章节包含所有模式

---

## 最佳实践

遵循以下指南以创建高质量、可维护的处理器规范：

### 模式设计

| 实践 | 描述 |
| :------------------------------- | :-------------------------------------------------------------------------------------- |
| **扩展，不要重新发明** | 使用 `allOf` 组合基础模式。不要重新定义 `brand`、`last_digits` 等。 |
| **使用 const 作为鉴别器** | 将 `credential.type` 定义为 `const` 以明确标识凭证类型。 |
| **尽早验证** | 在最终确定规范之前在稳定的 URL 发布模式，以便实现者可以验证。 |
| **包含过期时间** | 设计令牌凭证时，始终包含 `expiry` 或 `ttl`。 |

### 文档

| 实践 | 描述 |
| :------------------------ | :--------------------------------------------------------------------- |
| **展示，而不仅仅是描述** | 为每个模式和协议步骤包含完整的 JSON 示例。 |
| **记录错误情况** | 指定可能发生什么错误以及参与者应如何处理。 |
| **独立版本控制** | 处理器版本独立于 UCP 核心版本演进。 |

### 安全

| 实践 | 描述 |
| :------------------------------- | :----------------------------------------------------------------------------- |
| **要求绑定** | 始终通过 `binding` 将凭证绑定到特定的 checkout。 |
| **最小化凭证暴露** | 设计流程使原始凭证（PAN 等）接触尽可能少的系统。 |
| **指定令牌生命周期** | 记录令牌是一次性的、有时间限制的还是会话范围的。 |

### 可维护性

| 实践 | 描述 |
| :------------------------------ | :----------------------------------------------------------------------------------------------------- |
| **在稳定 URL 托管模式** | 模式 URL 不应更改；如需要可使用版本化路径。 |
| **优雅失败** | 为常见故障场景定义清晰的错误响应。 |
| **链接到示例** | 引用现有的处理器规范和[令牌化指南](tokenization.md)中的常见流程。 |

---

## 另请参阅

- **[令牌化指南](tokenization.md)** — 构建令牌化支付处理器的指南
- **[处理器令牌化器示例](examples/processor-tokenizer.md)** — 处理器托管令牌化的处理器
- **[平台令牌化器示例](examples/platform-tokenizer.md)** — 平台托管令牌化的处理器
- **[加密凭证示例](examples/encrypted-credential.md)** — 凭证加密的处理器
