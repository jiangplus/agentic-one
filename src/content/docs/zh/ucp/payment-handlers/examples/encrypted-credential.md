---
title: 加密凭证处理器
---
<!-- Source: docs/specification/examples/encrypted-credential-handler.md -->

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

# 加密凭证处理器

* **处理器名称:** `com.example.encrypted_credential`
* **类型:** 支付处理器示例

## 简介

此示例演示了一种支付处理器，其中**平台直接为商家加密凭证**。与令牌化模式不同，没有 `/tokenize` 或 `/detokenize` 端点——平台的合规凭证保管库使用商家的公钥加密凭证，商家在本地解密。

此模式非常适合希望在支付时避免到令牌化器的往返延迟的商家。

**注意：** 虽然此示例使用卡凭证（需要 PCI DSS 合规），但加密模式适用于**任何凭证类型**。合规要求因凭证类型而异。

### 主要优势

* **无运行时往返：** 商家在本地解密，无需 `/detokenize` 调用
* **更简单的架构：** 无令牌存储或令牌到凭证的映射
* **商家控制密钥：** 商家管理自己的解密密钥

### 快速开始

| 如果您是... | 从这里开始 |
| :------------------------------------- | :-------------------------------------------- |
| **商家**，接受此处理器 | [商家集成](#business-integration) |
| **平台**，实现此处理器 | [平台集成](#platform-integration) |

---

## 参与者

| 参与者 | 角色 | 前提条件 |
| :----------- | :-------------------------------------------------------------------------------- | :---------------------------- |
| **商家** | 注册公钥，接收加密凭证，在本地解密 | 是 — 向平台注册 |
| **平台** | 运营合规凭证保管库，使用商家公钥为其加密 | 是 — 实现加密 |

### 模式流程

```text
+-----------------+                              +------------+
|  平台           |                              |  商家      |
|                 |                              |            |
+--------+--------+                              +------+-----+
         |                                              |
         |  1. 商家注册公钥（带外）
         |<---------------------------------------------|
         |                                              |
         |  2. 确认                                     |
         |--------------------------------------------->|
         |                                              |
         |  3. GET ucp.payment_handlers                 |
         |--------------------------------------------->|
         |                                              |
         |  4. 带有商家身份的处理器                      |
         |<---------------------------------------------|
         |                                              |
         |  5. 平台的保管服务使用商家密钥加密凭证        |
         |                                              |
         |  6. POST checkout 包含 EncryptedCredential   |
         |--------------------------------------------->|
         |                                              |
         |       （商家在本地解密）                      |
         |                                              |
         |  7. Checkout 完成                             |
         |<---------------------------------------------|
```

---

## 商家集成

### 前提条件

#### 关键：卡凭证的合规要求

在接受此处理器之前，商家必须向平台注册其公共加密密钥。

虽然商家在 checkout 期间只收到加密的 `EncryptedCredential` 负载，但它们在本地解密这些负载以获取用于支付处理的原始凭证。**对于卡凭证**，商家必须（MUST）符合 **PCI DSS**，因为它们将处理原始 PAN。这包括：

* 解密密钥的安全密钥管理
* 解密后原始凭证的安全处理
* 对于卡：遵守所有 PCI DSS 关于处理主账号（PAN）的要求

**前提条件输出：**

| 字段 | 描述 |
| :---------------------- | :--------------------------------------------------------- |
| `identity.access_token` | 平台在入驻期间分配的商家标识符 |
| 已注册公钥 | 平台存储商家的公钥用于加密 |

### 处理器配置

商家公布平台的处理器。`business_id` 字段标识商家，平台使用它来查找正确的加密公钥。

**注意：** `EncryptedCredential` 形状将在处理器的模式中正式定义（通过处理器声明中的 `schema` 字段引用）。

#### 商家配置（发现）

| 字段 | 类型 | 必需 | 描述 |
| :-------------- | :----- | :------- | :-------------------------------------------------- |
| `environment`   | string | 是 | API 环境（`sandbox` 或 `production`） |
| `business_id`   | string | 是 | 平台分配的商家标识符 |
| `public_key_id` | string | 是 | 商家已注册公钥的标识符 |

#### 商家处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "com.example.platform_encrypted": [
        {
          "id": "platform_encrypted",
          "version": "2026-01-11",
          "spec": "https://platform.example.com/ucp/encrypted-handler.json",
          "schema": "https://platform.example.com/ucp/encrypted-handler/schema.json",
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
            "business_id": "merchant_abc123",
            "public_key_id": "key_2026_01"
          }
        }
      ]
    }
  }
}
```

#### 响应配置（Checkout）

| 字段 | 类型 | 必需 | 描述 |
| :--------------------- | :----- | :------- | :------------------------------------ |
| `environment`          | string | 是 | API 环境 |
| `business_id`          | string | 是 | 商家标识符 |
| `encryption_algorithm` | string | 是 | 使用的算法（例如 `RSA-OAEP-256`） |
| `key_id`               | string | 是 | 用于加密的密钥标识符 |

#### 响应配置示例

```json
{
  "id": "platform_encrypted",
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
    "business_id": "merchant_abc123",
    "encryption_algorithm": "RSA-OAEP-256",
    "key_id": "key_2026_01"
  }
}
```

### 处理支付

收到带有加密凭证的 checkout 后：

1. **验证处理器：** 确认 `instrument.handler_id` 与预期的处理器 ID 匹配
2. **解密凭证：** 使用商家的私钥解密凭证
3. **验证绑定：** 确认解密的 `checkout_id` 与当前 checkout 匹配
4. **处理支付：** 使用解密的凭证完成支付
5. **返回响应：** 响应最终确认的 checkout 状态

---

## 平台集成

### 前提条件

此处理器由运营合规凭证保管库并能为商家加密凭证的平台实现。要实现，平台必须：

1. 维护凭证存储和处理的合规性（例如卡的 PCI DSS）
2. 在入驻期间存储商家公钥
3. 根据处理器身份使用正确商家的密钥加密凭证

**实现要求：**

| 要求 | 描述 |
| :---------- | :--------------------------------------------------------------- |
| 密钥存储 | 将商家身份映射到其公钥 |
| 加密 | 使用商家的公钥加密凭证 + 绑定上下文 |

### 处理器配置（平台）

平台在其 UCP 资料的 `payment_handlers` 注册表中使用 `platform_config` 公布此处理器。

#### 平台配置（发现）

| 字段 | 类型 | 必需 | 描述 |
| :--------------------- | :----- | :------- | :--------------------------------------------------------- |
| `environment`          | string | 是 | API 环境（`sandbox` 或 `production`） |
| `platform_id`          | string | 是 | 平台标识符 |
| `supported_algorithms` | array  | 是 | 支持的加密算法（例如 `["RSA-OAEP-256"]`） |

#### 平台处理器声明示例

```json
{
  "ucp": {
    "version": "2026-01-11",
    "payment_handlers": {
      "com.example.platform_encrypted": [
        {
          "id": "platform_encrypted",
          "version": "2026-01-11",
          "spec": "https://platform.example.com/ucp/encrypted-handler.json",
          "schema": "https://platform.example.com/ucp/encrypted-handler/schema.json",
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
            "supported_algorithms": ["RSA-OAEP-256", "RSA-OAEP-384"]
          }
        }
      ]
    }
  }
}
```

### 凭证加密

平台应用协调支付流程但**永远无法访问原始凭证**。相反：

1. 平台的**合规保管服务**从用户接收原始凭证
2. 保管服务使用商家的公钥加密凭证和绑定上下文
3. 保管服务将加密负载返回给平台应用
4. 平台应用将此加密负载包含在 checkout 提交中

### 提交 Checkout

```json
POST /checkout-sessions/{checkout_id}/complete
UCP-Agent: profile="https://platform.example/profile"
Content-Type: application/json

{
  "payment": {
    "instruments": [
      {
        "id": "instr_1",
        "handler_id": "platform_encrypted",
        "type": "card",
        "selected": true,
        "display": {
          "brand": "visa",
          "last_digits": "1111",
          "expiry_month": 12,
          "expiry_year": 2026
        },
        "credential": {
          "type": "encrypted",
          "encrypted_data": "base64-encoded-encrypted-payload..."
        }
      }
    ]
  }
}
```

---

## 安全考虑

| 要求 | 描述 |
| :---------- | :---------- |
| **合规（平台）** | 平台保管服务在处理原始 PAN 时必须（MUST）符合凭证类型的相关标准（例如卡的 PCI DSS） |
| **合规（商家）** | 商家在本地解密和处理原始凭证时必须（MUST）符合相关标准（例如卡的 PCI DSS） |
| **平台应用禁止访问凭证** | 平台应用不得（MUST NOT）处理原始凭证——只有合规的保管服务可以 |
| **非对称加密** | 平台的凭证保管库使用商家的公钥加密；只有商家可以解密 |
| **嵌入绑定** | `checkout_id` 必须（MUST）包含在加密负载中以防止重放 |
| **密钥轮换** | 商家应当（SHOULD）定期轮换密钥；平台必须支持密钥更新 |
| **不存储凭证** | 平台不存储加密凭证；加密是单向的 |
| **HTTPS 必需** | 所有 checkout 提交必须使用 TLS |

---

## 引用

* **模式:** [支付处理器指南](../guide.md)
* **令牌化指南:** [../tokenization.md](../tokenization.md)
