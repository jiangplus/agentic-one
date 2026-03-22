---
title: AP2 Mandates 扩展
---
<!-- Source: docs/specification/ap2-mandates.md -->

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

# AP2 Mandates 扩展

## 概述

AP2 Mandates 扩展使用**可验证数字凭证**实现用户意图和授权的安全交换。它扩展了标准购物服务 Checkout 能力以支持 **[AP2 Protocol](https://ap2-protocol.org/)**。

当此能力被协商并激活时，它将标准 checkout 会话转换为加密绑定的协定：

* **商家****必须**在 checkout 响应中嵌入加密签名，证明条款（价格、行项目）是真实的。
* **平台****必须**在 `complete` 操作期间提供加密签名的证明（Mandates），证明用户明确授权了特定的 checkout 状态和资金转移。

**安全绑定：** 一旦此扩展在能力交集中被协商，会话即被**安全锁定**。任何一方都不得恢复到标准（未保护的）checkout 流程。

### 设计

所有 AP2 特定字段都嵌套在请求和响应中的 `ap2` 对象下。此设计提供：

* **模式模块化** — 基础 checkout 模式保持简洁；AP2 添加一个包含所有数据的字段。
* **一致的规范化** — 一条规则：从商家的签名计算中排除 `ap2`。未来的 AP2 字段会自动处理。
* **扩展共存** — 多个安全扩展可以共存而不会发生命名空间冲突。
* **能力信号** — `ap2` 对象的存在清楚地表明 AP2 已激活。

## 发现与协商

此扩展遵循标准 UCP 协商协议。仅当它出现在商家和平台的**能力交集**中时才被激活。

### 商家Profile宣传

商家通过在 `/.well-known/ucp` 的 `capabilities` 列表中添加 `dev.ucp.shopping.ap2_mandate` 来声明支持。

**商家Profile示例：**

```json
{
  "capabilities": {
    "dev.ucp.shopping.checkout": [
      {
        "version": "2026-01-11",
        "spec": "https://ucp.dev/2026-01-11/specification/checkout",
        "schema": "https://ucp.dev/2026-01-11/schemas/shopping/checkout.json"
      }
    ],
    "dev.ucp.shopping.ap2_mandate": [
      {
        "version": "2026-01-11",
        "spec": "https://ucp.dev/2026-01-11/specification/ap2-mandates",
        "schema": "https://ucp.dev/2026-01-11/schemas/shopping/ap2_mandate.json",
        "extends": "dev.ucp.shopping.checkout",
        "config": {
          "vp_formats_supported": {
            "dc+sd-jwt": { }
          }
        }
      }
    ]
  }
}
```

### 平台Profile宣传

平台在其Profile中声明支持。如果平台在受信任的平台提供商模型下运营，平台**必须**在其Profile的顶级 `signing_keys` 数组中提供至少一个密钥。

### 激活与会话锁定

1. 平台宣传其Profile URI（传输特定机制）。
2. 商家获取Profile并计算交集。
3. 如果 `dev.ucp.shopping.ap2_mandate` 出现在交集中：
    * 商家**必须**在所有 checkout 响应中包含 `ap2.merchant_authorization`。
    * 商家**不得**接受缺少 `ap2.checkout_mandate` 的 `complete_checkout` 请求。
    * 平台**必须**在向用户展示 checkout 之前验证商家的签名。

### 签名密钥要求

要使用此扩展，**必须**有公共签名密钥可用，以便商家验证 mandate 的签名。

* **平台提供商流程：** 密钥在平台Profile的 `signing_keys` 中提供。
* **用户凭证流程：** 密钥绑定到数字支付凭证。

如果无法解析公钥，或签名无效，商家**必须**返回错误。

## 加密要求

此扩展使用[消息签名](../../security/signatures.md)规范中定义的加密原语：

* **算法：** ES256（必需）、ES384、ES512
* **规范化：** JCS ([RFC 8785](https://datatracker.ietf.org/doc/html/rfc8785))
* **密钥格式：** JWK ([RFC 7517](https://datatracker.ietf.org/doc/html/rfc7517))
* **密钥发现：** `/.well-known/ucp` 中的 `signing_keys[]`

有关算法、密钥格式和密钥轮换的完整详细信息，请参阅[消息签名](../../security/signatures.md)。

### 商家授权

商家**必须**使用 **JWS Detached Content** 格式（[RFC 7515 附录 F](https://datatracker.ietf.org/doc/html/rfc7515#appendix-F)）将签名嵌入 checkout 响应体的 `ap2.merchant_authorization` 中。

**带有嵌入签名的 Checkout 响应：**

```json
{
  "id": "chk_abc123",
  "status": "ready_for_complete",
  "currency": "USD",
  "line_items": [...],
  "totals": [...],
  "ap2": {
    "merchant_authorization": "eyJhbGciOiJFUzI1NiIsImtpZCI6Im1lcmNoYW50XzIwMjUifQ..<signature>"
  }
}
```

`merchant_authorization` 的值是一个具有分离载荷的 JWS，格式为 `<header>..<signature>`。双点（`..`）表示载荷是单独传输的（即 checkout 响应体本身）。

**JWS 头声明：**

| 声明 | 类型   | 必需 | 描述 |
| :---- | :----- | :------- | :----------------------------------------------- |
| `alg` | string | 是       | 签名算法（`ES256`、`ES384`、`ES512`） |
| `kid` | string | 是       | 引用商家 `signing_keys` 的密钥 ID |

**签名计算：**

签名**必须**同时覆盖 JWS 头和 checkout 载荷。这可以防止攻击者修改 `alg` 声明而不使签名失效的算法替换攻击。

```text
sign_checkout(checkout, private_key, kid, alg="ES256"):
    // Extract payload (checkout minus ap2)
    payload = checkout without "ap2" field

    // Canonicalize using JCS (RFC 8785)
    canonical_bytes = jcs_canonicalize(payload)

    // Create protected header
    header = {"alg": alg, "kid": kid}
    encoded_header = base64url_encode(json_encode(header))

    // Sign header + payload per JWS
    signing_input = encoded_header + "." + base64url_encode(canonical_bytes)
    signature = sign(signing_input, private_key, alg)

    // Return detached JWS (header..signature, no payload)
    checkout.ap2.merchant_authorization = encoded_header + ".." + base64url_encode(signature)
    return checkout
```

### Mandate 结构

Mandate 是带有密钥绑定（`+kb`）的 **SD-JWT** 凭证。平台**必须**生成两个不同的 mandate 工件：

| Mandate | UCP 放置位置 | 用途 |
| :------------------- | :---------------------------------------- | :--------------------------------------------------- |
| **checkout_mandate** | `ap2.checkout_mandate`                    | 绑定到 checkout 条款的证明，保护商家 |
| **payment_mandate**  | `payment.instruments[*].credential.token` | 绑定到支付授权的证明，保护资金 |

checkout mandate **必须**包含完整的 checkout 响应，包括 `ap2.merchant_authorization` 字段。这创建了一个嵌套的加密绑定，其中平台的签名覆盖了商家的签名。

**规范边界：** 此扩展定义了 mandate 在 UCP 请求和响应中的*放置位置*。mandate 凭证结构（声明、选择性披露、密钥绑定）由 [AP2 Protocol 规范](https://ap2-protocol.org/specification)定义。

### 规范化

所有 JSON 载荷**必须**使用 **JSON Canonicalization Scheme (JCS)** 按照 [RFC 8785](https://datatracker.ietf.org/doc/html/rfc8785) 进行规范化。

**为什么 Mandate 使用 JCS？** UCP 请求签名使用 `Content-Digest`（原始字节）而不进行规范化——请求在同一 HTTP 连接上立即签名和验证。Mandate 则不同：

* **持久性** — Mandate 作为用户同意的证据被存储。它们可能在数天或数月后被检索和验证。
* **跨系统传输** — Mandate 经过多个系统传递（平台 → 商家 → PSP → 卡网络），这些系统可能会重新序列化 JSON。
* **可重现性** — 任何方都必须能够从逻辑 JSON 内容重建精确的已签名字节，无论序列化差异如何。

JCS 确保语义相同的 JSON 产生字节相同的输出，使签名在各实现和时间跨度上可重现。

**AP2 特定规则：** 在计算商家的 `merchant_authorization` 签名时，完全排除 `ap2` 字段。这确保未来的 AP2 字段会自动处理。

## Mandate 流程

一旦 `dev.ucp.shopping.ap2_mandate` 能力被协商，会话即被锁定到以下流程。双方**必须**遵循这些步骤以确保加密完整性；任何绕过这些步骤或提交不带 mandate 的完成请求的尝试**必须**导致会话失败。

### 步骤 1：Checkout 创建与签名

平台发起会话。商家返回 `Checkout` 对象，其中 `ap2.merchant_authorization` 嵌入在响应体中。

**示例响应：**

```json
{
  "id": "chk_abc123",
  "status": "ready_for_complete",
  "currency": "USD",
  "line_items": [
    {
      "id": "li_1",
      "item": {"id": "item_123", "title": "Widget", "price": 2500},
      "quantity": 2,
      "totals": [
        {"type": "subtotal", "amount": 5000},
        {"type": "total", "amount": 5000}
      ]
    }
  ],
  "totals": [
    {"type": "subtotal", "amount": 5000},
    {"type": "tax", "amount": 400},
    {"type": "total", "amount": 5400}
  ],
  "ap2": {
    "merchant_authorization": "eyJhbGciOiJFUzI1NiIsImtpZCI6Im1lcmNoYW50XzIwMjUifQ..<signature>"
  }
}
```

平台**必须**验证签名：

```text
verify_merchant_authorization(checkout, merchant_profile):
    // Parse detached JWS (header..signature)
    jws = checkout.ap2.merchant_authorization
    [encoded_header, empty, encoded_signature] = jws.split(".")

    // Decode and validate header
    header = json_decode(base64url_decode(encoded_header))
    assert header.alg in ["ES256", "ES384", "ES512"]

    // Reconstruct signed payload (checkout minus ap2)
    payload = checkout without "ap2" field
    canonical_bytes = jcs_canonicalize(payload)

    // Reconstruct signing input (header + payload)
    signing_input = encoded_header + "." + base64url_encode(canonical_bytes)

    // Get business's public key and verify
    public_key = get_key_by_kid(merchant_profile.signing_keys, header.kid)
    return verify(encoded_signature, signing_input, public_key, header.alg)
```

### 步骤 2：用户同意与 Mandate 生成

当用户确认购买时，平台**必须**促进加密可验证 mandate 的生成。

#### 选项 1：受信任的平台提供商

受信任的平台提供商代表用户生成 mandate 凭证。平台提供商**必须**确保 mandate 不会在没有来自受信任的确定性渠道的明确用户同意的情况下被创建。

在用户同意后，平台使用其服务器端密钥签署 mandate。商家信任平台的签名意味着用户同意。

#### 选项 2：数字支付凭证

在此模型中，用户拥有由商家信任的来源（例如银行或网络发行的数字支付凭证）颁发的 VDC。

平台通过 OpenID4VP 等协议请求展示。用户的钱包（或等效设施）处理请求并使用与其支付凭证关联的私钥签署 mandate。

商家信任凭证发行方（银行）并验证用户的密钥绑定（+kb）签名。

### 步骤 3：提交（`complete_checkout`）

mandate 生成后，平台在完成请求中提交它们：

```json
{
  "payment": {
    "instruments": [
      {
        "id": "instr_1",
        "handler_id": "gpay_1234",
        "type": "card",
        "selected": true,
        "display": {
          "description": "Visa •••• 1234"
        },
        "billing_address": {
          "street_address": "123 Main St",
          "address_locality": "Anytown",
          "address_region": "CA",
          "address_country": "US",
          "postal_code": "12345"
        },
        "credential": {
          "type": "PAYMENT_GATEWAY",
          "token": "examplePaymentMethodToken"
        }
      }
    ]
  },
  "ap2": {
    "checkout_mandate": "eyJhbGciOiJFUzI1NiIsInR5cCI6InZjK3NkLWp3dCJ9..."
  }
}
```

* `ap2.checkout_mandate`：包含完整 checkout（带 `ap2.merchant_authorization`）的 SD-JWT+kb checkout mandate
* `payment.instruments[*].credential.token`：包含支付 mandate（复合令牌）

## 验证与处理

### 商家验证

收到 `complete` 请求后，商家**必须**：

1. **执行协商：** 如果 AP2 已协商，当 `ap2.checkout_mandate` 缺失时，以 `mandate_required` 错误代码拒绝请求。

**Mandate 验证（按照 AP2 规范）：**

1. **验证 Mandate：** 按照 [AP2 Protocol 规范](https://ap2-protocol.org/specification)解码并验证 SD-JWT 签名、密钥绑定和过期时间。
2. **提取嵌入的 Checkout：** 从已验证的 mandate 声明中提取 checkout 对象。

**UCP 验证：**

1. **验证商家授权：** 确认嵌入的 checkout 中的 `ap2.merchant_authorization` 是商家自己的有效签名。

2. **验证条款匹配：** 确认嵌入的 checkout 条款与当前会话状态匹配（id、合计、行项目）。

### PSP 验证

商家将 `token`（复合对象）传递给其支付处理器 / PSP。PSP 按照 [AP2 Protocol 规范](https://ap2-protocol.org/specification)验证 `payment_mandate`，包括签名验证、过期检查以及与 checkout 的关联。

## 错误代码

| 错误代码 | 描述 |
| :------------------------------- | :---------------------------------------------------------------- |
| `mandate_required`               | AP2 已协商，但请求缺少 `ap2.checkout_mandate`。 |
| `agent_missing_key`              | 平台Profile缺少有效的 `signing_keys` 条目。 |
| `mandate_invalid_signature`      | 无法验证 mandate 签名。 |
| `mandate_expired`                | Mandate 的 `exp` 时间戳已过期。 |
| `mandate_scope_mismatch`         | Mandate 绑定到了不同的 checkout。 |
| `merchant_authorization_invalid` | 无法验证商家授权签名。 |
