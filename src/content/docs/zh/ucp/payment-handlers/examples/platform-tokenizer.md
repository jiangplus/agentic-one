---
title: 平台令牌化器支付处理器
---
<!-- Source: docs/specification/examples/platform-tokenizer-payment-handler.md -->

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

# 平台令牌化器支付处理器

* **处理器名称:** `com.example.platform_tokenizer`
* **类型:** 支付处理器示例

## 简介

此示例演示了一种令牌化支付处理器，其中**平台充当令牌化器**。平台的**支付凭证提供商**安全地存储敏感支付数据（例如用户钱包中的存储卡），并在内部生成令牌，无需调用外部 `/tokenize` 端点。

平台的凭证提供商为商家提供 `/detokenize` 端点回调，以检索敏感的支付工具详情进行处理。

此模式非常适合作为钱包提供商运营并具有合规凭证存储的平台。

**注意：** 虽然此示例使用卡凭证，但该模式适用于**任何凭证类型**。合规要求因凭证类型而异（例如卡的 PCI DSS）。

### 主要优势

* **零早期传输：** 平台在支付请求最终确认之前不会暴露敏感数据。
* **平台控制的安全：** 平台定义令牌生命周期和绑定策略。
* **PSP 灵活性：** 商家可以将解令牌化委托给其 PSP，使敏感数据完全不进入商家系统。

### 快速开始

| 如果您是... | 从这里开始 |
| :------------------------------------- | :-------------------------------------------- |
| **商家**，接受此处理器 | [商家集成](#business-integration) |
| **平台**，实现此处理器 | [平台集成](#platform-integration) |
| **PSP**，为商家处理 | [PSP 集成](#psp-integration) |

---

## 参与者

| 参与者 | 角色 | 前提条件 |
| :----------- | :---------------------------------------------------------------------------------------------- | :------------------------------------ |
| **商家** | 公布处理器，接收令牌，可选择委托给 PSP | 是 — 向平台入驻 |
| **平台** | 运营生成令牌并提供 `/detokenize` 端点的支付凭证提供商 | 是 — 实现令牌化服务 |
| **PSP** | 可选地代表商家解令牌化，处理支付 | 是 — 向平台入驻 |

### 模式流程：商家解令牌化

```text
+-----------------+                              +------------+
|    平台         |                              |  商家      |
|  （令牌化器）   |                              |            |
+--------+--------+                              +------+-----+
         |                                              |
         |  1. 商家向平台注册（带外）
         |<---------------------------------------------|
         |                                              |
         |  2. API 凭证                                 |
         |--------------------------------------------->|
         |                                              |
         |  3. GET ucp.payment_handlers                 |
         |--------------------------------------------->|
         |                                              |
         |  4. 带有商家身份的处理器                      |
         |<---------------------------------------------|
         |                                              |
         |5. 平台的凭证提供商生成令牌
         |                                              |
         |  6. POST checkout 包含 TokenCredential       |
         |--------------------------------------------->|
         |                                              |
         |  7. POST /detokenize（到凭证提供商）          |
         |<---------------------------------------------|
         |                                              |
         |  8. 敏感数据                                  |
         |--------------------------------------------->|
         |                                              |
         |  9. Checkout 完成                             |
         |<---------------------------------------------|
```

### 模式流程：PSP 解令牌化

```text
+-----------------+     +------------+      +---------+
|    平台         |     |  商家      |      |   PSP   |
|  （令牌化器）   |     |            |      |         |
+--------+--------+     +------+-----+      +----+----+
         |                     |                 |
         |  1. 商家 + PSP 向平台注册（带外）
         |<--------------------|                 |
         |<--------------------------------------|
         |                     |                 |
         |  2. API 凭证       |                 |
         |-------------------->|                 |
         |-------------------------------------->|
         |                     |                 |
         |  3. 支付凭证提供商  |                 |
         |     生成令牌        |                 |
         |                     |                 |
         |  4. POST checkout 包含 TokenCredential|
         |-------------------->|                 |
         |                     |                 |
         |                     |  5. 转发        |
         |                     |  令牌到 PSP     |
         |                     |---------------->|
         |                     |                 |
         |  6. POST /detokenize（到凭证提供商，带商家身份）
         |<--------------------------------------|
         |                     |                 |
         |  7. 敏感数据       |                 |
         |-------------------------------------->|
         |                     |                 |
         |                     |  8. 支付        |
         |                     |  结果           |
         |                     |<----------------|
         |                     |                 |
         |  9. Checkout 完成                     |
         |<--------------------|                 |
```

---

## 商家集成

### 前提条件

#### 关键：安全与合规要求

在接受此处理器之前，商家必须向平台注册以获取调用 `/detokenize` 的认证凭证。

作为通过 `/detokenize` 端点接收敏感支付工具详情的一方，商家**必须（MUST）**符合所处理凭证类型的相关数据安全标准（例如卡的 PCI DSS）。这包括：

* 安全传输（HTTPS/TLS，使用强密码套件）
* 支付处理期间的安全数据处理
* 遵守有关金融工具存储和处理的所有法规

可选地，商家可以配置其 PSP 代为解令牌化（PSP 也必须合规）。

**前提条件输出：**

| 字段 | 描述 |
| :------------------------- | :------------------------------------------------------------ |
| `identity.access_token`    | 平台在入驻期间分配的商家标识符 |
| 认证凭证 | 用于认证 `/detokenize` 调用的 API 密钥或 OAuth 令牌 |

### 处理器配置

商家公布平台的令牌化处理器。`config` 包含商家与平台的身份，用于令牌绑定。

#### 商家配置（发现）

| 字段 | 类型 | 必需 | 描述 |
| :------------ | :----- | :------- | :------------------------------------------ |
| `environment` | string | 是 | API 环境（`sandbox` 或 `production`） |
| `business_id` | string | 是 | 平台分配的商家标识符 |

#### 商家处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "com.example.platform_tokenizer": [
        {
          "id": "platform_wallet",
          "version": "2026-01-11",
          "spec": "https://platform.example.com/ucp/handler.json",
          "schema": "https://platform.example.com/ucp/handler/schema.json",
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
            "business_id": "business_abc123"
          }
        }
      ]
    }
  }
}
```

#### 响应配置（Checkout）

| 字段 | 类型 | 必需 | 描述 |
| :------------------ | :------ | :------- | :---------------------------- |
| `environment`       | string  | 是 | API 环境 |
| `business_id`       | string  | 是 | 商家标识符 |
| `token_ttl_seconds` | integer | 否 | 令牌有效期（秒） |

#### 响应配置示例

```json
{
  "id": "platform_wallet",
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
    "environment": "production",
    "business_id": "business_abc123",
    "token_ttl_seconds": 900
  }
}
```

### 处理支付

收到带有令牌凭证的 checkout 后：

1. **验证处理器：** 确认 `instrument.handler_id` 与预期的处理器 ID 匹配。
2. **解令牌化或委托：**
   * **选项 A（直接）：** 直接调用平台的**凭证提供商** `/detokenize` 端点，然后处理支付。
   * **选项 B（委托）：** 将令牌转发给 PSP 进行解令牌化和支付处理。
3. **返回响应：** 响应最终确认的 checkout 状态。

对于选项 B，请参阅 [PSP 集成](#psp-integration)章节。

#### 解令牌化请求示例（商家）

```json
POST https://provider.platform.example.com/ucp/detokenize
Content-Type: application/json
Authorization: Bearer {business_api_key}

{
  "token": "ptok_x9y8z7w6v5u4",
  "binding": {
    "checkout_id": "checkout_789"
  }
}
```

注意：如果商家直接认证，则不需要 `binding.identity` — 平台根据 API 密钥知道他们的身份。

---

## 平台集成

### 前提条件

此处理器由运营**合规支付凭证提供商**或钱包服务的平台实现。要实现，平台必须：

1. 部署维护凭证存储和处理合规性的**合规支付凭证提供商**。
2. 从凭证提供商提供符合 API 模式的 `/detokenize` 端点。
3. 入驻将调用凭证提供商 `/detokenize` 端点的商家和 PSP。

**实现要求：**

| 要求 | 描述 |
| :--------------------- | :--------------------------------------------------------------------------------------- |
| `/detokenize` 端点 | 由合规支付凭证提供商（而非平台应用）提供 |
| 令牌存储 | 在凭证提供商中将令牌映射到带有绑定元数据的凭证 |
| 参与者白名单 | 只有已入驻的商家/PSP 可以调用凭证提供商的 `/detokenize` |
| 绑定验证 | 支付凭证提供商在解令牌化时验证 `checkout_id` 和调用者身份 |

### 处理器配置（平台）

平台在其 UCP 资料的 `payment_handlers` 注册表中使用 `platform_config` 公布此处理器。

#### 平台配置（发现）

| 字段 | 类型 | 必需 | 描述 |
| :-------------------------- | :------ | :------- | :------------------------------------------ |
| `environment`               | string  | 是 | API 环境（`sandbox` 或 `production`） |
| `platform_id`               | string  | 是 | 平台标识符 |
| `default_token_ttl_seconds` | integer | 否 | 提供给商家的默认令牌 TTL |

#### 平台处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "com.example.platform_tokenizer": [
        {
          "id": "platform_wallet",
          "version": "2026-01-11",
          "spec": "https://platform.example.com/ucp/handler.json",
          "schema": "https://platform.example.com/ucp/handler/schema.json",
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
            "platform_id": "platform_abc123",
            "default_token_ttl_seconds": 900
          }
        }
      ]
    }
  }
}
```

### 令牌生成

平台应用协调支付流程但**永远无法访问敏感支付数据**。相反：

1. 平台的**支付凭证提供商**安全地存储支付凭证。
2. 需要支付时，平台应用从凭证提供商请求令牌。
3. 凭证提供商生成绑定到 `checkout_id` 和商家 `identity` 的令牌。
4. 凭证提供商将令牌返回给平台应用。
5. 平台应用将此令牌包含在 checkout 提交中。

### 提交 Checkout

```json
POST /checkout-sessions/{checkout_id}/complete
Content-Type: application/json

{
  "payment": {
    "instruments": [
      {
        "id": "instr_1",
        "handler_id": "platform_wallet",
        "type": "card",
        "selected": true,
        "display": {
          "brand": "visa",
          "last_digits": "4242"
        },
        "credential": {
          "type": "token",
          "token": "ptok_x9y8z7w6v5u4"
        }
      }
    ]
  }
}
```

---

## PSP 集成

### 前提条件

#### 关键：安全与合规要求

在代表商家解令牌化之前，PSP 必须向平台注册，提供其处理的商家列表。

作为通过 `/detokenize` 端点接收敏感支付工具详情的一方，PSP **必须（MUST）**符合所处理凭证类型的相关安全标准（例如卡的 PCI DSS）。

**前提条件输出：**

| 字段 | 描述 |
| :------------------------- | :------------------------------------------------------------ |
| 认证凭证 | 用于认证 `/detokenize` 调用的 API 密钥或 OAuth 令牌 |
| 商家关联 | 此 PSP 可以为其解令牌化的商家身份列表 |

### 解令牌化流程

当商家将令牌转发给 PSP 时：

1. 从支付工具中提取令牌。
2. 调用平台的**支付凭证提供商** `/detokenize` 端点，在绑定中包含商家的身份。
3. 使用返回的凭证处理支付。

#### 解令牌化请求示例（PSP）

```json
POST https://provider.platform.example.com/ucp/detokenize
Content-Type: application/json
Authorization: Bearer {psp_api_key}

{
  "token": "ptok_x9y8z7w6v5u4",
  "binding": {
    "checkout_id": "checkout_789",
    "identity": {
      "access_token": "business_abc123"
    }
  }
}
```

注意：这里**需要** `binding.identity` — PSP 代表商家调用，因此必须指定要检索哪个商家的令牌。

平台的支付凭证提供商验证：

* PSP 被授权为此商家解令牌化。
* `checkout_id` 与原始令牌化匹配。
* 令牌未过期或已被使用。

---

## 安全考虑

| 要求 | 描述 |
| :---------- | :---------- |
| **合规（凭证提供商）** | 平台的凭证提供商在处理和存储敏感支付工具详情时**必须（MUST）**符合凭证类型的相关标准（例如卡的 PCI DSS）。 |
| **合规（接收方）** | 调用 `/detokenize` 的商家/PSP 在接收敏感数据负载时**必须（MUST）**符合凭证类型的相关标准。 |
| **安全传输** | 通过 `/detokenize` 的数据传输**必须（MUST）**使用 HTTPS/TLS 和强密码套件。 |
| **平台应用禁止访问** | 平台应用**不得（MUST NOT）**处理敏感数据——只有合规的支付凭证提供商可以。 |
| **端点隔离** | `/detokenize` 端点**必须（MUST）**由支付凭证提供商而非平台应用提供。 |
| **参与者认证** | 平台的凭证提供商**必须（MUST）**在接受 `/detokenize` 调用前认证商家/PSP。 |
| **身份绑定** | 令牌**必须（MUST）**绑定到处理器声明中的商家 `identity`。 |
| **Checkout 绑定** | 令牌**必须（MUST）**绑定到特定的 `checkout_id`。 |
| **调用者验证** | 平台**必须（MUST）**验证认证的调用者与令牌绑定的身份匹配（或是授权的 PSP）。 |
| **一次性** | 令牌**应当（SHOULD）**在解令牌化后失效。 |
| **短 TTL** | 令牌**应当（SHOULD）**短时间内过期。 |
| **HTTPS 必需** | 所有 `/detokenize` 调用必须使用 TLS。 |

---

## 引用

* **模式:** [令牌化支付处理器](../guide.md)
* **令牌化指南:** [../tokenization.md](../tokenization.md)
