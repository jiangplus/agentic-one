---
title: 处理器令牌化器支付处理器
---
<!-- Source: docs/specification/examples/processor-tokenizer-payment-handler.md -->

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

# 处理器令牌化器支付处理器

* **处理器名称:** `com.example.processor_tokenizer`
* **类型:** 支付处理器示例

## 简介

此处理器实现了**"令牌化以处理"**流程，其中生成令牌的实体（令牌化器）与处理最终支付的实体（处理器）是同一实体。

**注意：** 虽然此示例使用卡凭证，但该模式适用于**任何凭证类型**。合规要求因凭证类型而异（例如卡的 PCI DSS）。

本规范统一了两种常见的实现场景：

1. **商家托管：** 企业商家托管自己的安全保管库。商家进行令牌化和处理。
2. **PSP 托管：** 商家使用第三方 PSP。PSP 进行令牌化和处理。

在两种情况下，**都不需要 API 解令牌化步骤**。令牌解析在处理器的安全环境中内部完成。

### 场景比较

| 特性 | 场景 A：PSP 托管 | 场景 B：商家托管 |
| :------------------- | :------------------------------------------- | :----------------------------------- |
| **令牌化器宿主** | 第三方 PSP | 商家本身 |
| **合规范围** | **低**（商家不接触 PAN） | **高**（商家存储 PAN） |
| **身份绑定** | **必需**（PSP 需要商家标识符） | **隐式**（商家了解自身） |

---

## 参与者

| 参与者 | 角色 | 前提条件 |
| :------------------------ | :------------------------------------------------------------------------------------ | :-------------------------------------------------------- |
| **令牌化器/处理器** | 托管 `/tokenize` 端点，存储令牌，处理支付。（可以是商家或 PSP）。 | 按凭证类型进行合规（例如卡的 PCI DSS）。 |
| **平台** | 通过安全凭证提供商收集凭证，调用令牌化器，提交 checkout。 | 安全凭证提供商。 |
| **商家** | 为 checkout 配置处理器。 | 无（如果是 PSP 托管）。 |

### 模式流程

```text
+------------+                         +-----------------------------------+
|  平台      |                         |       令牌化器 / 处理器            |
| (收集者)   |                         |      （商家或 PSP）                |
+-----+------+                         +-----------------+-----------------+
      |                                                  |
      |  1. GET ucp.payment_handlers                     |
      |------------------------------------------------->|
      |                                                  |
      |  2. 处理器配置（URL + 身份）                      |
      |<-------------------------------------------------|
      |                                                  |
      |  3. POST /tokenize（凭证 + 身份）                 |
      |------------------------------------------------->|
      |                                                  |
      |  4. 令牌                                         |
      |<-------------------------------------------------|
      |                                                  |
      |  5. POST checkout 包含 TokenCredential            |
      |------------------------------------------------->|
      |                                                  |
      |        （内部解析：令牌 -> 信息）                  |
      |                                                  |
      |  6. 支付结果                                      |
      |<-------------------------------------------------|
```

---

## 配置

商家在其 UCP 资料的 `payment_handlers` 注册表中公布此处理器。

### 商家配置（发现）

| 字段 | 类型 | 必需 | 描述 |
| :------------ | :----- | :------- | :------------------------------------------ |
| `environment` | string | 是 | API 环境（`sandbox` 或 `production`） |
| `business_id` | string | 是 | 商家在处理器中的标识符 |

#### 商家处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "com.example.processor_tokenizer": [
        {
          "id": "processor_tokenizer",
          "version": "2026-01-11",
          "spec": "https://example.com/ucp/processor-tokenizer.json",
          "schema": "https://example.com/ucp/processor-tokenizer/schema.json",
          "available_instruments": [
            {
              "type": "card",
              "constraints": {
                "brands": ["visa", "mastercard", "amex"]
              }
            }
          ],
          "config": {
            "environment": "production",
            "business_id": "merchant_xyz789"
          }
        }
      ]
    }
  }
}
```

### 响应配置（Checkout）

响应配置包含此次 checkout 可用内容的运行时信息。

| 字段 | 类型 | 必需 | 描述 |
| :------------ | :----- | :------- | :------------------------------------- |
| `environment` | string | 是 | 此次 checkout 使用的 API 环境 |
| `business_id` | string | 是 | 商家标识符 |

#### 响应配置示例

```json
{
  "id": "processor_tokenizer",
  "version": "2026-01-11",
  "available_instruments": [
    {
      "type": "card",
      "constraints": {
        "brands": ["visa", "mastercard", "amex"]
      }
    }
  ],
  "config": {
    "environment": "production",
    "business_id": "merchant_xyz789"
  }
}
```

## 平台集成

### 前提条件

在使用此处理器之前，平台必须：

1. 拥有**合规的安全支付凭证提供商**，用于从用户收集敏感支付数据。该服务必须满足所处理支付工具的合规要求（例如 PCI DSS）。
2. 获取经授权调用处理器配置中定义的特定 `endpoint` 的认证凭证（例如 API 密钥）。

**前提条件输出：**

| 字段 | 描述 |
| :--------------------------- | :---------------------------------------------------------------------------- |
| 支付凭证提供商 | **合规的**安全服务，用于从用户收集敏感支付数据 |
| 认证凭证 | 用于认证 `/tokenize` 调用的 API 密钥或 OAuth 令牌 |

### 支付协议

#### 步骤 1：发现处理器

平台识别处理器令牌化器处理器并获取商家的配置。

```json
{
  "ucp": {
    "payment_handlers": {
      "com.example.processor_tokenizer": [
        {
          "id": "processor_tokenizer",
          "version": "2026-01-11",
          "available_instruments": [
            {"type": "card", "constraints": {"brands": ["visa", "mastercard", "amex"]}}
          ],
          "config": {
            "environment": "production",
            "business_id": "merchant_xyz789"
          }
        }
      ]
    }
  }
}
```

#### 步骤 2：收集敏感数据

平台的**合规安全支付凭证提供商**从用户收集敏感支付数据（例如通过合规的支付表单，确保敏感的支付工具详情永远不接触平台）。

#### 步骤 3：令牌化数据

平台的支付凭证提供商调用配置的 `endpoint`。

**注意：** 如果处理器配置包含 `identity` 对象，凭证提供商**必须（MUST）**将其注入到 `binding` 对象中。

响应：

```json
{
  "token": "tok_a1b2c3d4e5f6"
}
```

#### 步骤 4：完成 Checkout

平台提交令牌。

```json
POST /checkout-sessions/{checkout_id}/complete
UCP-Agent: profile="https://platform.example/profile"
Content-Type: application/json

{
  "payment": {
    "instruments": [
      {
        "id": "instr_1",
        "handler_id": "processor_tokenizer",
        "type": "card",
        "selected": true,
        "display": {
          "brand": "visa",
          "last_digits": "1111",
          "expiry_month": 12,
          "expiry_year": 2026
        },
        "credential": {
          "type": "token",
          "token": "tok_a1b2c3d4e5f6"
        }
      }
    ]
  }
}
```

---

## 实现指南

### 场景 A：企业实现（自托管）

* **角色：** 商家实现本规范。
* **要求：**
    1. 在自己的基础设施上部署 `endpoint`。
    2. 在自己的数据库中内部将令牌映射到 PAN。
* **安全：** **关键。** 对于卡凭证，商家**必须（MUST）**符合 PCI DSS，因为它们在其端点接收原始 PAN。其他凭证类型有自己的合规要求。

### 场景 B：PSP 实现（第三方）

* **角色：** PSP 实现本规范。
* **要求：**
    1. 向商家提供 `endpoint` URL。
    2. 向商家发放 `identity.access_token`（商家安全标识符）。
    3. 验证 `binding.identity` 与请求最终支付扣款的商家匹配。
* **安全：** PSP 承担凭证存储的合规负担（例如卡的 PCI DSS）。

---

## 安全考虑

| 要求 | 描述 |
| :---------- | :---------- |
| **TLS/HTTPS** | 所有到 `config.endpoint` 的流量**必须（MUST）**加密。 |
| **合规** | 托管 `config.endpoint` 的实体**必须（MUST）**符合凭证类型的相关数据标准（例如卡的 PCI DSS、PII 的 GDPR 等）。 |
| **范围隔离** | 平台的主应用**不得（MUST NOT）**接触原始凭证；只有平台的安全凭证提供商和令牌化器宿主可以接触。 |
| **绑定验证** | 令牌化器/处理器**必须（MUST）**验证最终支付时提交的 `checkout_id` 与令牌化期间提供的 `checkout_id` 匹配。 |
