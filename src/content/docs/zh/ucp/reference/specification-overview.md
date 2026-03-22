---
title: Universal Commerce Protocol (UCP) 官方规范
---
<!-- Source: docs/specification/overview.md -->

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

# Universal Commerce Protocol (UCP) 官方规范

## 总体指南

本文档中的关键词**必须（MUST）**、**不得（MUST NOT）**、**要求（REQUIRED）**、**应（SHALL）**、**不应（SHALL NOT）**、**应当（SHOULD）**、**不应当（SHOULD NOT）**、**推荐（RECOMMENDED）**、**可以（MAY）**和**可选（OPTIONAL）**按照
[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119.html) 和
[RFC 8174](https://www.rfc-editor.org/rfc/rfc8174.html) 中的描述进行解释。

模式说明：

- 日期格式：始终指定为
    [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.html)
    格式，除非另有规定
- 金额格式：最小单位（分）

## 发现、治理和协商

UCP 将协议版本兼容性与能力协商分离。商家位于 `/.well-known/ucp` 的资料描述了其声明的协议版本的能力。支持旧协议版本的商家**应当（SHOULD）**发布版本特定的资料，并通过 `supported_versions` 字段公布它们——从协议版本到资料 URI 的映射，使平台能够发现特定协议版本的确切能力。

能力协商遵循服务器选择架构，其中商家（服务器）从双方声明的能力的交集中确定活跃的能力。商家和平台的资料都可以被双方缓存，从而在平台和商家之间的正常请求/响应流中实现高效的能力协商。

### 命名空间治理

UCP 使用反向域名命名将治理权威直接编码到能力标识符中。这消除了对中央注册表的需求。

#### 命名约定

所有能力和服务名称**必须（MUST）**使用以下格式：

```text
{reverse-domain}.{service}.{capability}
```

**组成部分：**

- `{reverse-domain}` - 源自域名所有权的权威标识符
- `{service}` - 服务/垂直类别（例如 `shopping`、`common`）
- `{capability}` - 具体的能力名称

**示例：**

| 名称 | 权威 | 服务 | 能力 |
| ----------------------------------- | ----------- | -------- | ---------------- |
| `dev.ucp.shopping.checkout`         | ucp.dev     | shopping | checkout         |
| `dev.ucp.shopping.fulfillment`      | ucp.dev     | shopping | fulfillment      |
| `dev.ucp.common.identity_linking`   | ucp.dev     | common   | identity_linking |
| `com.example.payments.installments` | example.com | payments | installments     |

#### Spec URL 绑定

`spec` 和 `schema` 字段对所有能力是**必需的（REQUIRED）**。这些 URL 的来源**必须（MUST）**与命名空间权威匹配：

| 命名空间 | 必需来源 |
| --------------- | ------------------------- |
| `dev.ucp.*`     | `https://ucp.dev/...`     |
| `com.example.*` | `https://example.com/...` |

#### 治理模型

| 命名空间模式 | 权威 | 治理 |
| ----------------- | ------------ | ------------------- |
| `dev.ucp.*`       | ucp.dev      | UCP 治理机构 |
| `com.{vendor}.*`  | {vendor}.com | 供应商组织 |
| `org.{org}.*`     | {org}.org    | 组织 |

`dev.ucp.*` 命名空间保留给 UCP 治理机构认可的能力。供应商**必须（MUST）**使用自己的反向域名命名空间定义自定义能力。

### 服务

**服务**定义了一个垂直领域（shopping、common 等）的 API 表面。服务包括通过标准格式定义的操作、事件和传输绑定：

- **REST**: OpenAPI 3.x（JSON 格式）
- **MCP**: OpenRPC（JSON 格式）
- **A2A**: Agent Card 规范
- **EP(embedded)**: OpenRPC（JSON 格式）

#### 服务定义

| 字段 | 类型 | 必需 | 描述 |
| ----------------- | ------ | -------- | ----------------------------------- |
| `version`         | string | 是 | 服务版本（YYYY-MM-DD 格式） |
| `spec`            | string | 是 | 服务文档 URL |
| `rest`            | object | 否 | REST 传输绑定 |
| `rest.schema`     | string | 是* | OpenAPI 规范 URL（JSON） |
| `rest.endpoint`   | string | 是* | 商家的 REST 端点 |
| `mcp`             | object | 否 | MCP 传输绑定 |
| `mcp.schema`      | string | 是* | OpenRPC 规范 URL（JSON） |
| `mcp.endpoint`    | string | 是* | 商家的 MCP 端点 |
| `a2a`             | object | 否 | A2A 传输绑定 |
| `a2a.endpoint`    | string | 是* | 商家的 A2A Agent Card URL |
| `embedded`        | object | 否 | 嵌入式传输绑定 |
| `embedded.schema` | string | 是* | OpenRPC 规范 URL（JSON） |

\* 当传输对象存在时必需

#### 端点解析

`endpoint` 字段提供 API 调用的基础 URL。OpenAPI 路径附加到此端点以形成完整的 URL。

**示例：** 端点为 `https://business.example.com/api/v2`，OpenAPI 路径为 `/checkout-sessions`，解析的 URL 为：

```text
POST https://business.example.com/api/v2/checkout-sessions
```

**规则：**

- `endpoint` **必须（MUST）**是带有方案（https）的有效 URL
- `endpoint` **不应当（SHOULD NOT）**有尾部斜杠
- OpenAPI 路径是相对的，直接附加到端点

### 能力

**能力**是服务中的一项功能。它声明支持什么功能以及在哪里找到文档和模式。

#### 扩展

**扩展**是一个可选模块，用于增强另一个能力。扩展使用 `extends` 字段声明其父能力：

```json
{
  "dev.ucp.shopping.fulfillment": [
    {
      "version": "2026-01-11",
      "spec": "https://ucp.dev/2026-01-11/specification/fulfillment",
      "schema": "https://ucp.dev/2026-01-11/schemas/shopping/fulfillment.json",
      "extends": "dev.ucp.shopping.checkout"
    }
  ]
}
```

扩展可以是：

- **官方**: `dev.ucp.shopping.fulfillment` 扩展 `dev.ucp.shopping.checkout`
- **供应商**: `com.example.installments` 扩展 `dev.ucp.shopping.checkout`

多父扩展**可以（MAY）**通过使用数组扩展多个父能力：

```json
{
  "extends": ["dev.ucp.shopping.checkout", "dev.ucp.shopping.cart"]
}
```

### 资料结构

#### 商家资料

商家在 `/.well-known/ucp` 发布其资料。示例：

```json
{
  "ucp": {
    "version": "2026-01-11",
    "services": {
      "dev.ucp.shopping": [
        {
          "version": "2026-01-11",
          "transport": "rest",
          "endpoint": "https://business.example.com/ucp/v1",
          "schema": "https://ucp.dev/2026-01-11/services/shopping/rest.openapi.json"
        },
        {
          "version": "2026-01-11",
          "transport": "mcp",
          "endpoint": "https://business.example.com/ucp/mcp",
          "schema": "https://ucp.dev/2026-01-11/services/shopping/mcp.openrpc.json"
        }
      ]
    },
    "capabilities": {
      "dev.ucp.shopping.checkout": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/checkout",
          "schema": "https://ucp.dev/2026-01-11/schemas/shopping/checkout.json"
        }
      ],
      "dev.ucp.shopping.fulfillment": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/fulfillment",
          "schema": "https://ucp.dev/2026-01-11/schemas/shopping/fulfillment.json",
          "extends": "dev.ucp.shopping.checkout"
        }
      ]
    },
    "payment_handlers": {
      "com.example.processor_tokenizer": [
        {
          "id": "processor_tokenizer",
          "version": "2026-01-11",
          "spec": "https://example.com/specs/payments/processor_tokenizer",
          "schema": "https://example.com/specs/payments/processor_tokenizer.json",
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
  },
  "signing_keys": [
    {
      "kid": "business_2025",
      "kty": "EC",
      "crv": "P-256",
      "x": "WbbXwVYGdJoP4Xm3qCkGvBRcRvKtEfXDbWvPzpPS8LA",
      "y": "sP4jHHxYqC89HBo8TjrtVOAGHfJDflYxw7MFMxuFMPY",
      "use": "sig",
      "alg": "ES256"
    }
  ]
}
```

### 请求中的平台公布

平台**必须（MUST）**在每个请求中传达其资料 URI 以启用能力协商。

**HTTP 传输：** 平台**必须（MUST）**在 UCP-Agent 头部中使用字典结构化字段语法
（[RFC 8941](https://datatracker.ietf.org/doc/html/rfc8941)）：

```text
POST /checkout HTTP/1.1
UCP-Agent: profile="https://agent.example/profiles/shopping-agent.json"
Content-Type: application/json

{"line_items": [...]}
```

**MCP 传输：** 平台**必须（MUST）**包含一个包含请求元数据的 `meta` 对象：

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "create_checkout",
    "arguments": {
      "meta": {
        "ucp-agent": {
          "profile": "https://agent.example/profiles/shopping-agent.json"
        }
      },
      "checkout": {
        "line_items": [...]
      }
    }
  },
  "id": 1
}
```

### 协商协议

#### 平台要求

1. **资料公布**：平台**必须（MUST）**使用传输适当的机制在每个请求中包含其资料 URI。
2. **发现**：平台**可以（MAY）**在发起请求前从 `/.well-known/ucp` 获取商家资料。如果已获取，平台**应当（SHOULD）**根据 HTTP 缓存控制指令缓存资料。
3. **命名空间验证**：平台**必须（MUST）**验证能力 `spec` URI 来源与命名空间权威匹配。
4. **模式解析**：平台**必须（MUST）**在发出请求前获取并组合协商能力的模式。

#### 商家要求

1. **资料解析**：收到带有平台资料 URI 的请求后，商家**必须（MUST）**获取并验证平台资料，除非已缓存。
2. **能力交集**：商家**必须（MUST）**计算平台和商家能力的交集。
3. **扩展验证**：交集中没有其父能力的扩展**必须（MUST）**被排除。
4. **响应要求**：商家**必须（MUST）**在每个响应中包含 `ucp` 字段，包含：
    - `version`：处理请求使用的 UCP 版本
    - `capabilities`：此响应的活跃能力数组

#### 交集算法

能力交集算法确定会话中哪些能力是活跃的：

1. **计算交集**：对于每个商家能力，如果存在具有相同 `name` 的平台能力，则将其包含在结果中。

2. **选择版本**：对于交集中的每个能力，计算同时存在于商家和平台数组中的版本字符串集合。如果集合非空，选择**最高**版本（最新日期）。如果集合为空（没有共同版本），从交集中**排除**该能力。

3. **剪枝孤立扩展**：移除设置了 `extends` 但其**所有**父能力都不在交集中的能力。

4. **重复剪枝**：继续步骤 3 直到不再移除能力（处理传递性扩展链）。

#### 错误代码

**协商错误：**

| 代码 | 描述 | REST | MCP |
| --------------------------- | ---------------------------------------------------- | ---- | ------ |
| `invalid_profile_url`       | 资料 URL 格式错误、缺失或无法解析 | 400  | -32001 |
| `profile_unreachable`       | 解析了 URL 但获取失败（超时、非 2xx） | 424  | -32001 |
| `profile_malformed`         | 获取的内容不是有效 JSON 或违反模式 | 422  | -32001 |
| `version_unsupported`       | 不支持平台的协议版本 | 422  | -32001 |
| `capabilities_incompatible` | 交集中没有兼容的能力 | 200  | result |

**签名错误：**

| 代码 | 描述 | REST | MCP |
| ----------------------- | -------------------------------------------------- | ---- | ------ |
| `signature_missing`     | 必需的签名头部/字段不存在 | 401  | -32000 |
| `signature_invalid`     | 签名验证失败 | 401  | -32000 |
| `key_not_found`         | 在签名者的 `signing_keys` 中未找到密钥 ID | 401  | -32000 |
| `digest_mismatch`       | 请求体摘要与 `Content-Digest` 头部不匹配 | 400  | -32000 |
| `algorithm_unsupported` | 不支持的签名算法 | 400  | -32000 |

## 另请参阅

- **[入门：概述](../getting-started/overview.md)** — 新集成者的 UCP 介绍
- **[入门：核心概念](../getting-started/core-concepts.md)** — 参与者、能力、资料
- **[入门：版本控制](../getting-started/versioning.md)** — 协议版本控制详情
- **[消息签名](../security/signatures.md)** — RFC 9421 HTTP 消息签名
- **[模式编写指南](../advanced/schema-authoring.md)** — 模式作者的约定
