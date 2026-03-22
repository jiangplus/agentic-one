---
title: "{处理器名称} 支付处理器"
---
<!-- Source: docs/specification/payment-handler-template.md -->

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

# {处理器名称} 支付处理器

* **处理器名称:** `{reverse-dns.name}`
* **版本:** `{YYYY-MM-DD}`

## 简介

{简要描述此处理器启用了什么功能以及它支持的支付流程。}

### 主要优势

* {优势 1}
* {优势 2}
* {优势 3}

### 集成指南

| 参与者 | 集成章节 |
| :----------- | :-------------------------------------------- |
| **商家** | [商家集成](#business-integration) |
| **平台** | [平台集成](#platform-integration) |

---

## 参与者

{描述此处理器中的所有参与者及其角色。}

> **术语说明：**
> 虽然本规范将参与者称为**"商家（business）"**，
> 但技术模式字段可能保留标准行业术语
> **`merchant_*`**（例如 `merchant_id`）。映射关系如下所述。

| 参与者 | 角色 | 前提条件 |
| :---------------------- | :----------------- | :--------------------------- |
| **商家** | {角色描述} | {是/否 — 简要描述} |
| **平台** | {角色描述} | {是/否 — 简要描述} |
| **{其他参与者}** | {角色描述} | {是/否 — 简要描述} |

{可选：展示参与者关系的 ASCII 图表}

```text
+---------+     +---------------+     +------------+
|平台     |     |   {提供商}    |     |  商家      |
+----+----+     +-------+-------+     +------+-----+
     |                  |                    |
     |  {步骤 1}        |                    |
     |----------------->|                    |
     |                  |                    |
     |  {步骤 2}        |                    |
     |<-----------------|                    |
     |                  |                    |
     |  {步骤 3}                             |
     |-------------------------------------->|
```

---

## 商家集成

### 前提条件

在公布此处理器之前，商家**必须（MUST）**完成：

1. {前提条件 1，例如"在{提供商}注册以获取商家标识符"}
2. {前提条件 2}

**前提条件输出：**

| 字段 | 描述 |
| :---------------------- | :----------------------------------------------- |
| `identity.access_token` | {分配的标识符，例如 business_id} |
| {附加配置} | {入驻中获得的任何附加配置} |

### 处理器配置

商家在其 UCP 资料的 `payment_handlers` 注册表中公布对此处理器的支持。

#### 处理器模式

**模式 URL:** `{schema_url}`

处理器模式为不同上下文定义了三个配置变体。完整模式请参阅
[支付处理器指南：定义模式](guide.md#defining-the-schema)。

| 配置变体 | 上下文 | 目的 |
| :------------- | :------ | :------ |
| `business_config` | 商家发现 | {描述商家特定字段} |
| `platform_config` | 平台发现 | {描述平台特定字段} |
| `response_config` | Checkout 响应 | {描述运行时字段} |

#### 商家配置字段

| 字段 | 类型 | 必需 | 描述 |
| :------ | :----- | :------- | :------------ |
| {字段} | {类型} | {是/否} | {描述} |

#### 响应配置字段

| 字段 | 类型 | 必需 | 描述 |
| :------ | :----- | :------- | :------------ |
| {字段} | {类型} | {是/否} | {描述} |

#### 处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "{handler_name}": [
        {
          "id": "{handler_id}",
          "version": "{version}",
          "spec": "{spec_url}",
          "schema": "{schema_url}",
          "available_instruments": [
            {
              "type": "{instrument_type}",
              "constraints": {
                // 类型特定的约束
              }
            }
          ],
          "config": {
            // 处理器特定配置
          }
        }
      ]
    }
  }
}
```

### 处理支付

收到使用此处理器支付工具的支付后，商家**必须（MUST）**：

1. **验证处理器：** 确认 `instrument.handler_id` 与公布的处理器匹配。
2. **确保幂等性：** 如果请求是重试（匹配之前的
  `checkout_id` 或幂等密钥），立即返回之前的结果，
  不重新处理资金。
3. **{步骤 3}：** {描述}
4. **{步骤 4}：** {描述}
5. **返回响应：** 响应最终确认的 checkout 状态。

{如果商家调用外部服务，包含请求/响应示例}

---

## 平台集成

### 前提条件

在使用此处理器之前，平台**必须（MUST）**完成：

1. {前提条件 1，例如"在{提供商}注册以获取平台标识符"}
2. {前提条件 2}

**前提条件输出：**

| 字段 | 描述 |
| :---------------------- | :--------------------------------------------- |
| `identity.access_token` | {分配的标识符} |
| {附加配置} | {入驻中获得的任何附加配置} |

### 处理器配置

平台在其 UCP 资料的 `payment_handlers` 注册表中使用 `platform_config` 公布对此处理器的支持。

#### 平台配置字段

| 字段 | 类型 | 必需 | 描述 |
| :------ | :----- | :------- | :------------ |
| {字段} | {类型} | {是/否} | {描述} |

#### 平台处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "{handler_name}": [
        {
          "id": "{handler_id}",
          "version": "{version}",
          "spec": "{spec_url}",
          "schema": "{schema_url}",
          "available_instruments": [
            {
              "type": "{instrument_type}",
              "constraints": {
                // 平台支持的类型特定约束
              }
            }
          ],
          "config": {
            // 平台特定配置
          }
        }
      ]
    }
  }
}
```

### 支付协议

平台**必须（MUST）**遵循以下流程来获取支付工具：

#### 步骤 1：发现处理器

平台在商家的 UCP 资料 `payment_handlers` 注册表（来自 `/.well-known/ucp`）中识别 `{handler_name}`。

#### 步骤 2：{操作名称}

{描述平台在此步骤中做什么。}

#### 步骤 N：完成 Checkout

平台使用构建的支付工具提交 checkout。

```json
POST /checkout-sessions/{checkout_id}/complete
Content-Type: application/json

{
  "payment": {
    "instruments": [
      {
        "id": "{instrument_id}",
        "handler_id": "{handler_id}",
        "type": "{instrument_type}",
        "credential": {
          "type": "{credential_type}"
        }
      }
    ]
  }
}
```

---

## 安全考虑

| 要求 | 描述 |
| :--------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **要求绑定** | 凭证**必须（MUST）**绑定到 `checkout_id` 和 `identity` 以防止重用。 |
| **绑定位置** | 绑定数据（例如 `checkout_id`）**应当（SHOULD）**包含在 `credential` 负载中以确保被签名覆盖，而不是放在传输头部中。 |
| **验证绑定** | 处理参与者**必须（MUST）**在处理前验证绑定匹配。 |
| **令牌过期** | {如使用令牌：令牌**必须（MUST）**在{时长}后过期或一次性使用。} |
| **数据驻留** | {指定 PII 是否**必须（MUST）**在特定地理区域（例如欧盟、美国）处理/存储以遵守当地法律。} |
| **{附加要求}** | {描述} |

---

## 引用

* **处理器规范:** `{spec_url}`
* **处理器模式:** `{schema_url}`（定义配置、支付工具和凭证形状）
