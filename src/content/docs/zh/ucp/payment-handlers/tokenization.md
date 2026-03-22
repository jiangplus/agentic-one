---
title: 令牌化指南
---
<!-- Source: docs/specification/tokenization-guide.md -->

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

# 令牌化指南

## 概述

本指南面向**构建令牌化支付处理器的实现者**。它定义了所有令牌化处理器遵循的共享 API、安全要求和合规性标准。

**注意：** 虽然本指南中的示例使用卡凭证，但令牌化模式适用于**任何敏感凭证类型**——银行账户、数字钱包、忠诚度账户等。合规要求（例如卡的 PCI DSS）因凭证类型而异。

我们提供了一系列在 UCP 中使用令牌化形式的示例：

| 示例 | 用例 |
| :------ | :------- |
| [处理器令牌化器](examples/processor-tokenizer.md) | 商家或 PSP 运行令牌化和处理 |
| [平台令牌化器](examples/platform-tokenizer.md) | 平台为商家/PSP 令牌化凭证 |
| [加密凭证处理器](examples/encrypted-credential.md) | 平台加密凭证而非令牌化 |

---

## 核心概念

### 凭证流

令牌化处理器在源凭证和 checkout 凭证之间进行转换：

```text
+-------------------------------------------------------------------------+
|                     令牌化支付流程                                        |
+-------------------------------------------------------------------------+
|                                                                         |
|   平台拥有：              令牌化器           商家接收：                    |
|   源凭证             -->  /tokenize  -->       TokenCredential           |
|                                                                         |
|   +-----------------+                      +-------------------------+  |
|   | source_         |                      | checkout_               |  |
|   | credentials     |    输入内容           | credentials             |  |
|   |                 |<---------------      |                         |  |
|   | * card/fpan     |                      | 输出内容                 |  |
|   | * card/dpan     |                ----->| * token                 |  |
|   |                 |                      |                         |  |
|   +-----------------+                      +-------------------------+  |
|                                                                         |
+-------------------------------------------------------------------------+
```

令牌化处理器接受源凭证（例如带 FPAN 的卡）并生成 checkout 凭证（例如令牌）。

### 令牌生命周期

令牌经过不同阶段。您的处理器规范必须记录使用哪种生命周期策略：

```text
+--------------+    +--------------+    +--------------+    +--------------+
|  生成        |--->|   存储       |--->| 解令牌化     |--->| 失效         |
|              |    |              |    |              |    |              |
|平台调用      |    | 令牌化器     |    | 商家/PSP     |    | 令牌过期     |
| /tokenize    |    | 保存令牌     |    | 调用         |    | 或已使用     |
|              |    | -> 凭证      |    | /detokenize  |    |              |
+--------------+    +--------------+    +--------------+    +--------------+
```

| 策略 | 描述 | 用例 |
| :----------------- | :------------------------------------------ | :---------------------------------------------- |
| **一次性** | 首次解令牌化后失效 | 最安全；推荐默认 |
| **基于 TTL** | 在固定时间后过期（例如 15 分钟） | 允许在暂时性故障时重试 |
| **会话范围** | 在 checkout 会话期间有效 | 具有多次处理尝试的复杂流程 |

### 绑定

所有令牌化请求需要一个 `binding` 对象，将令牌绑定到特定上下文：

| 字段 | 必需 | 描述 |
| :------------ | :---------- | :---------------------------------------------------------------------------------------------- |
| `checkout_id` | 是 | 此令牌有效的 checkout 会话 |
| `identity`    | 条件性 | 要绑定到的参与者身份；当调用者代表另一个参与者行事时必需 |

令牌化器**必须（MUST）**在 `/detokenize` 时验证绑定匹配。

---

## API

令牌化处理器实现两个端点。您的处理器**可以（MAY）**根据架构实现一个或两个。

### POST /tokenize

将原始凭证转换为绑定到 checkout 和身份的令牌。

**何时实现：** 始终，除非您是内部生成令牌的代理。

```json
POST /tokenize
Content-Type: application/json

{
  "credential": {
    "type": "card",
    "card_number_type": "fpan",
    "number": "4111111111111111",
    "expiry_month": 12,
    "expiry_year": 2026,
    "cvc": "123"
  },
  "binding": {
    "checkout_id": "abc123",
    "identity": {
      "access_token": "merchant_001"
    }
  }
}
```

**响应：**

```json
{
  "token": "tok_abc123xyz789"
}
```

### POST /detokenize

返回有效令牌的原始凭证。绑定必须匹配。

**何时实现：** 始终，除非您将解令牌化与处理合并（参见 PSP 示例）。

```json
POST /detokenize
Content-Type: application/json
Authorization: Bearer {caller_access_token}

{
  "token": "tok_abc123xyz789",
  "binding": {
    "checkout_id": "abc123"
  }
}
```

**响应：**

```json
{
  "type": "card",
  "card_number_type": "fpan",
  "number": "4111111111111111",
  "expiry_month": 12,
  "expiry_year": 2026,
  "cvc": "123"
}
```

**注意：** 当认证的调用者就是绑定目标时，省略 `binding.identity`。当代表另一个参与者行事时包含它（例如 PSP 为商家解令牌化）。

---

## 安全要求

| 要求 | 描述 |
| :--------------------------- | :----------------------------------------------------------------------------------------- |
| **要求绑定** | 凭证**必须（MUST）**绑定到 `checkout_id` 和参与者 `identity` 以防止重用 |
| **验证绑定** | 令牌化器**必须（MUST）**在返回凭证前验证绑定匹配 |
| **加密随机** | 使用安全随机生成器；令牌必须不可猜测 |
| **足够长度** | 最少 128 位熵 |
| **不可逆** | 无法从令牌推导出凭证 |
| **限定范围** | 令牌应仅适用于您的令牌化器 |
| **时间限制** | 强制执行适合用例的 TTL（通常 5-30 分钟） |
| **优先一次性** | 尽可能在首次解令牌化后失效 |

---

## 处理器规范要求

发布处理器时，您的规范文档**必须（MUST）**包含：

| 要求 | 示例 |
| :------------------------------ | :---------------------------------------------------------------- |
| **唯一处理器名称** | `com.example.tokenization_payment`（反向 DNS 格式） |
| **端点 URL** | 生产和沙箱基础 URL |
| **认证要求** | OAuth 2.0、API 密钥等 |
| **入驻流程** | 参与者如何注册和获取身份 |
| **接受的凭证** | 接受令牌化的凭证类型 |
| **令牌生命周期策略** | 一次性、TTL 或会话范围 |
| **安全确认** | 接收原始凭证的参与者必须接受责任 |

---

## 合规性清单

令牌化处理器在以下条件下符合此模式：

- [ ] 在稳定 URL 发布具有唯一反向 DNS `handler_name` 的处理器规范
- [ ] 按照 API 模式实现 `/tokenize` 和/或 `/detokenize`
- [ ] 定义认证和入驻要求
- [ ] 记录源凭证和 checkout 凭证之间的凭证转换
- [ ] 生成与 `TokenCredential` 模式兼容的令牌
- [ ] 指定令牌生命周期策略（TTL、一次性等）
- [ ] 在令牌化请求中要求带有 `checkout_id` 的 `binding`
- [ ] 使用 `PaymentIdentity` 进行参与者识别
- [ ] 在解令牌化请求中验证 `binding` 匹配
- [ ] 要求接收原始凭证的参与者进行安全确认

---

## 另请参阅

- **[加密凭证处理器](examples/encrypted-credential.md)** — 使用加密代替令牌化/解令牌化往返的替代模式
- **[AP2 授权扩展](../capabilities/checkout/ap2-mandates.md)** — 为 PSP 验证添加 checkout 协议的加密证明
