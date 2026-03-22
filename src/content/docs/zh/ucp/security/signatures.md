---
title: 消息签名
---
<!-- Source: docs/specification/signatures.md -->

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

# 消息签名

本规范定义了如何对 UCP 消息进行加密签名以确保真实性和完整性。

## 概述

本规范定义了如何使用 [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421) HTTP Message Signatures 对 UCP 消息进行签名和验证。

HTTP Message Signatures 可防止：

* **冒充** — 攻击者发送声称来自合法参与者的消息
* **篡改** — 传输过程中修改消息内容
* **重放攻击** — 捕获的消息被重新发送到不同的端点或在不同时间重新发送
* **方法/端点混淆** — 签名的负载使用不同的 HTTP 方法或发送到不同的路径进行重放

### 架构

UCP 对所有基于 HTTP 的传输使用 HTTP Message Signatures ([RFC 9421](https://www.rfc-editor.org/rfc/rfc9421))：

```text
┌─────────────────────────────────────────────────────────────────┐
│                     共享基础                                      │
├─────────────────────────────────────────────────────────────────┤
│  签名格式: RFC 9421 (HTTP Message Signatures)                    │
│  请求体摘要: RFC 9530 (Content-Digest, 原始字节)                  │
│  算法: ES256 (必需), ES384 (可选)                                │
│  密钥格式: JWK (RFC 7517)                                       │
│  密钥发现: /.well-known/ucp 中的 signing_keys[]                  │
│  重放保护: idempotency-key (业务层)                               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     HTTP 传输                                    │
├─────────────────────────────────────────────────────────────────┤
│  REST API: 标准 HTTP 请求                                        │
│  MCP: Streamable HTTP 传输 (JSON-RPC over HTTP)                  │
├─────────────────────────────────────────────────────────────────┤
│  请求头:                                                         │
│    Signature-Input    (描述签名组件)                              │
│    Signature          (包含签名值)                                │
│    Content-Digest     (请求体哈希, 原始字节)                      │
└─────────────────────────────────────────────────────────────────┘
```

**注意：** UCP 为 MCP 传输指定了 streamable HTTP，取代了基于 SSE 的传输。这使得相同的 RFC 9421 签名机制能够统一应用于所有 UCP 传输。

## 共享基础

以下加密原语在所有 UCP HTTP 传输之间共享。

### 签名算法

UCP 支持使用以下曲线的 ECDSA 签名：

| 曲线 | JWK `alg` | 哈希 |
| :---- | :--------- | :--- |
| P-256 | `ES256` | SHA-256 |
| P-384 | `ES384` | SHA-384 |

**实现要求：**

* 所有实现**必须**支持验证 P-256 (`ES256`) 签名
* 对 P-384 (`ES384`) 的支持是**可选的**

**使用指南：**

* 签名者**应该**使用 P-256 以获得最大兼容性
* 当双方都支持时，签名者**可以**使用 P-384
* 算法从 JWK 中密钥的 `crv` 字段派生；`alg` **不**包含在 `Signature-Input` 参数中

### 密钥格式 (JWK)

公钥**必须**使用 [RFC 7517](https://datatracker.ietf.org/doc/html/rfc7517) 中定义的 **JSON Web Key (JWK)** 格式表示。

**EC 密钥结构：**

| 字段 | 类型   | 必需 | 描述                              |
| :---- | :----- | :------- | :--------------------------------------- |
| `kid` | string | 是      | 密钥 ID（在签名中引用）        |
| `kty` | string | 是      | 密钥类型（椭圆曲线为 `EC`）       |
| `crv` | string | 是*     | 曲线名称（`P-256`、`P-384`）            |
| `x`   | string | 是*     | X 坐标（base64url 编码）         |
| `y`   | string | 是*     | Y 坐标（base64url 编码）         |
| `use` | string | 否       | 密钥用途（签名为 `sig`）            |
| `alg` | string | 否       | 算法（`ES256`、`ES384`）             |

\* EC 密钥必需

**示例：**

```json
{
  "kid": "key-2024-01-15",
  "kty": "EC",
  "crv": "P-256",
  "x": "WKn-ZIGevcwGIyyrzFoZNBdaq9_TsqzGl96oc0CWuis",
  "y": "y77t-RvAHRKTsSGdIYUfweuOvwrvDD-Q3Hv5J0fSKbE",
  "use": "sig",
  "alg": "ES256"
}
```

### 密钥发现

公钥发布在参与方 UCP Profile `/.well-known/ucp` 的 `signing_keys` 数组中。

### 密钥轮换

要在不中断服务的情况下轮换密钥：

1. **添加新密钥** — 将新密钥与现有密钥一起发布在 `signing_keys[]` 中
2. **开始签名** — 开始使用新密钥签名
3. **过渡期** — 继续接受旧密钥的签名（至少 7 天）
4. **移除旧密钥** — 从 `signing_keys[]` 中移除旧密钥

**建议：**

* 每 90 天轮换一次密钥
* 在过渡期间支持多个活跃密钥
* 验证者：接受 `signing_keys[]` 中的任何密钥

**密钥泄露响应：**

1. 立即从Profile中移除已泄露的密钥
2. 添加具有不同 `kid` 的新密钥
3. 拒绝所有使用已泄露密钥创建的签名

## REST 绑定

对于 HTTP REST 传输，UCP 使用 [RFC 9421 (HTTP Message Signatures)](https://www.rfc-editor.org/rfc/rfc9421)。

### 请求头

| 请求头            | 方向        | 必需 | 描述                           |
| :---------------- | :--------------- | :------- | :------------------------------------ |
| `Signature-Input` | 请求/响应 | 是      | 描述签名组件           |
| `Signature`       | 请求/响应 | 是      | 包含签名值              |
| `Content-Digest`  | 请求/响应 | 条件*   | 请求/响应体的 SHA-256 哈希 |

\* 当请求/响应有请求体时必需

`Content-Digest` 遵循 [RFC 9530](https://www.rfc-editor.org/rfc/rfc9530)，对原始请求体字节进行哈希。这将消息体绑定到签名，而无需 JSON 规范化。

**中间层警告：** 代理、API 网关和其他中间层**必须不**重新序列化 JSON 请求体，因为这会使签名失效。`Content-Digest` 是基于原始字节计算的；任何修改都会破坏验证。

### REST 请求签名

**签名组件：**

| 组件         | 必需  | 描述                            |
| :---------------- | :-------- | :------------------------------------- |
| `@method`         | 是       | HTTP 方法 (GET, POST 等)          |
| `@authority`      | 是       | 目标主机（防止跨主机中继）|
| `@path`           | 是       | 请求路径                           |
| `@query`          | 条件\*   | 查询字符串（如果存在）              |
| `ucp-agent`       | 条件\**  | Profile URL（绑定身份）           |
| `idempotency-key` | 条件\*** | 幂等性请求头（状态变更）    |
| `content-digest`  | 条件†    | 请求体摘要（如果有请求体）          |
| `content-type`    | 条件†    | Content-Type（如果有请求体）         |

\* 如果请求有查询参数则必需
\** 如果存在 `UCP-Agent` 请求头则必需
\*** POST、PUT、DELETE、PATCH 必需
† 如果请求有请求体则必需

**签名编码：** ECDSA 签名**必须**按照 RFC 9421 使用固定宽度的原始 `r||s` 编码，**而非** ASN.1/DER。签名值是 `r` 和 `s` 作为固定长度无符号大端整数的连接：P-256 为 64 字节 (32 + 32)，P-384 为 96 字节 (48 + 48)。

**完整请求示例：**

```http
POST /checkout-sessions HTTP/1.1
Host: merchant.example.com
Content-Type: application/json
UCP-Agent: profile="https://platform.example/.well-known/ucp"
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
Content-Digest: sha-256=:X48E9qOokqqrvdts8nOJRJN3OWDUoyWxBf7kbu9DBPE=:
Signature-Input: sig1=("@method" "@authority" "@path" "ucp-agent" "idempotency-key" "content-digest" "content-type");keyid="platform-2026"
Signature: sig1=:MEUCIQDTxNq8h7LGHpvVZQp1iHkFp9+3N8Mxk2zH1wK4YuVN8w...:

{"checkout":{"line_items":[{"id":"prod_123","quantity":2}]}}
```

**GET 请求示例（无请求体，无幂等性）：**

```http
GET /checkout-sessions/chk_123 HTTP/1.1
Host: merchant.example.com
Signature-Input: sig1=("@method" "@authority" "@path");keyid="platform-2026"
Signature: sig1=:MEQCIBx7kL9nM2oP5qR8sT1uV4wX6yZaB3cD...:
```

### REST 响应签名

响应签名使用 `@status` 代替 `@method`：

**签名组件：**

| 组件        | 必需 | 描述                       |
| :--------------- | :------- | :-------------------------------- |
| `@status`        | 是      | HTTP 状态码 (200, 201 等) |
| `content-digest` | 条件*   | 响应体摘要（如果有响应体）     |
| `content-type`   | 条件*   | Content-Type（如果有响应体）    |

\* 如果响应有响应体则必需

**完整响应示例：**

```http
HTTP/1.1 201 Created
Content-Type: application/json
Content-Digest: sha-256=:Y5fK8nLmPqRsT3vWxYzAbCdEfGhIjKlMnO...:
Signature-Input: sig1=("@status" "content-digest" "content-type");created=1738617601;keyid="merchant-2026"
Signature: sig1=:MFQCIH7kL9nM2oP5qR8sT1uV4wX6yZaB3cD...:

{"checkout":{"id":"chk_123","status":"ready_for_complete"}}
```

### REST 请求验证

**确定签名者的Profile URL：**

签名者的Profile URL 从 `UCP-Agent` 请求头获取，该请求头使用 [RFC 8941 Dictionary](https://www.rfc-editor.org/rfc/rfc8941#section-3.2) 语法：

```text
UCP-Agent: profile="https://platform.example/.well-known/ucp"
```

**解析规则：**

1. 作为 RFC 8941 Dictionary 解析
2. 提取 `profile` 键（必需）
3. 值必须是包含 HTTPS URL 的引号字符串
4. 对于商家Profile，URL 必须指向 `/.well-known/ucp`；平台Profile URL 没有路径限制
5. 拒绝非 HTTPS URL

**适用性：**

* **平台 → 商家请求：** Profile URL 来自 `UCP-Agent` 请求头
* **商家 → 平台 Webhook：** Profile URL 来自 `UCP-Agent` 请求头

### 重放保护

UCP 通过幂等性密钥在**业务层**处理重放保护，而非在签名层。

| 层 | 职责 |
| :---- | :------------- |
| **签名** | 身份验证（谁）、完整性（什么） |
| **幂等性** | 安全重试、重放保护 |

**工作原理：**

1. 状态变更操作在请求中包含 `idempotency-key`
2. 幂等性密钥是签名负载的一部分
3. 攻击者无法在不使签名失效的情况下修改密钥
4. 重复请求返回缓存的响应（没有新的副作用）

**幂等性密钥要求：**

| 要求 | 值 |
| :---------- | :---- |
| **熵** | 最少 128 位（例如 UUID v4、22+ 字符的字母数字） |
| **唯一性** | 每个客户端、每种操作类型 |
| **服务器存储** | 最少 24 小时，建议 48 小时 |
| **遇到重复时** | 返回缓存的响应，不重新执行 |
| **存储失败时** | 安全失败（以 503 拒绝请求） |

### 签名适用场景

**请求：** 使用 HTTP Message Signatures 时，平台**应该**签署所有请求。也可以使用替代身份验证机制（API 密钥、OAuth、mTLS）。

**Webhook：** Webhook 通知**必须**签名。否则接收方无法验证服务器发起的推送消息的真实性。

**其他响应：** 签名**建议**用于：

* 支付授权响应
* 结账完成响应

签名对以下是**可选的**：

* 购物车操作（低价值、同步）
* 商品目录查询（只读）
* 错误响应 (4xx, 5xx)

## MCP 传输

UCP 为 MCP 传输指定了 **streamable HTTP**，取代了基于 SSE 的传输。由于 MCP 请求是带有 JSON-RPC 请求体的标准 HTTP 请求，因此适用相同的 RFC 9421 签名机制：

* `Content-Digest` 请求头覆盖 JSON-RPC 消息体
* `Signature-Input` 和 `Signature` 请求头提供身份验证
* `UCP-Agent` 和 `Idempotency-Key` 请求头的工作方式与 REST 相同

**带签名的 MCP 请求示例：**

```http
POST /mcp HTTP/1.1
Host: business.example.com
Content-Type: application/json
UCP-Agent: profile="https://platform.example/.well-known/ucp"
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
Content-Digest: sha-256=:RK/0qy18MlBSVnWgjwz6lZEWjP/lF5HF9bvEF8FabDg=:
Signature-Input: sig1=("@method" "@authority" "@path" "content-digest" "content-type" "ucp-agent" "idempotency-key");keyid="platform-2026"
Signature: sig1=:MEUCIQDXyK9N3p5Rt...:

{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"complete_checkout","arguments":{"id":"chk_123","checkout":{...}}}}
```

## 错误处理

**签名相关错误：**

| 代码                    | HTTP | 描述                                          |
| :---------------------- | :--- | :--------------------------------------------------- |
| `signature_missing`     | 401  | 缺少必需的签名请求头/字段          |
| `signature_invalid`     | 401  | 签名验证失败                        |
| `key_not_found`         | 401  | 在签名者的 `signing_keys` 中未找到密钥 ID          |
| `digest_mismatch`       | 400  | 请求体摘要与 `Content-Digest` 请求头不匹配    |
| `algorithm_unsupported` | 400  | 不支持的签名算法                    |

**Profile相关错误：**

| 代码                    | HTTP | 描述                                               |
| :---------------------- | :--- | :-------------------------------------------------------- |
| `invalid_profile_url`   | 400  | Profile URL 格式错误或无效的协议                   |
| `profile_unreachable`   | 424  | 无法获取签名者的Profile                          |
| `profile_not_trusted`   | 403  | Profile URL 不在预批准平台的注册表中     |

### REST 错误响应

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "code": "signature_invalid",
  "content": "Request signature verification failed for key kid=platform-2026"
}
```

### MCP 错误响应

```json
{
  "jsonrpc": "2.0",
  "id": 42,
  "error": {
    "code": -32000,
    "message": "Signature verification failed",
    "data": {
      "code": "signature_invalid",
      "content": "Signature verification failed for key kid=platform-2026"
    }
  }
}
```

## 参考文献

* [RFC 7517](https://datatracker.ietf.org/doc/html/rfc7517) — JSON Web Key (JWK)
* [RFC 9421](https://www.rfc-editor.org/rfc/rfc9421) — HTTP Message Signatures
* [RFC 9530](https://www.rfc-editor.org/rfc/rfc9530) — Digest Fields (Content-Digest)
