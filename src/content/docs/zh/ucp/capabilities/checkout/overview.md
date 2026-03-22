---
title: Checkout 能力
---
<!-- Source: docs/specification/checkout.md -->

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

# Checkout 能力

* **能力名称：** `dev.ucp.shopping.checkout`

## 概述

允许平台发起和管理 checkout 会话。除非支持 AP2 Mandates 扩展，否则 checkout 必须由用户通过受信任的 UI 手动完成。

商家仍然是记录商户（Merchant of Record, MoR），且无需通过 PCI DSS 合规认证即可通过此能力接受信用卡支付。

### 支付

支付处理器通过商家的 UCP Profile `/.well-known/ucp` 和 checkout.ucp.payment_handlers 进行发现。处理器定义了收集支付工具（例如 Google Pay、Shop Pay）的处理规范。当买家提交支付时，平台会将收集到的工具数据填充到 `payment.instruments` 数组中。

`payment` 对象在创建 checkout 时是可选的，对于不需要支付处理的用例（例如报价生成、cart 管理）可以省略。

### 履约

履约在 UCP 中被建模为扩展，以适应不同的使用场景。

履约在 checkout 对象中是可选的。这样做是为了使平台能够对数字商品进行 checkout，而无需提供与实物商品更相关的履约详情。

### Checkout 状态生命周期

checkout 的 `status` 字段指示会话的当前阶段，并确定下一步需要执行的操作。商家设置状态；平台接收消息，指示需要什么才能继续推进。

```text
       +------------+                         +---------------------+
       | incomplete |<----------------------->| requires_escalation |
       +-----+------+                         |   (buyer handoff    |
             |                                |  via continue_url)  |
             | all info collected             +----------+----------+
             v                                           |
    +------------------+                                 |
    |ready_for_complete|                                 |
    |                  |                                 |
    | (platform can    |                                 |
    | call Complete    |                                 |
    |   Checkout)      |                                 |
    +--------+---------+                                 |
             |                                           |
             | Complete Checkout                         |
             v                                           |
   +--------------------+                                |
   |complete_in_progress|                                |
   +---------+----------+                                |
             |                                           |
             +-----------------------+-------------------+
                                     v
                               +-------------+
                               |  completed  |
                               +-------------+

                               +-------------+
                               |  canceled   |
                               +-------------+
          (session invalid/expired - can occur from any state)
```

### 状态值

* **`incomplete`**：Checkout 会话缺少必需信息或存在需要解决的问题。平台应检查 `messages` 数组以获取上下文信息，并应尝试通过 Update Checkout 解决。

* **`requires_escalation`**：Checkout 会话需要无法通过 API 提供的信息，或需要买家输入。平台应检查 `messages` 以了解需要什么（请参阅下方的错误处理）。如果存在任何 `recoverable` 错误，请先解决这些错误。然后通过 `continue_url` 将控制权交给买家。

* **`ready_for_complete`**：Checkout 会话已具备所有必要信息，平台可以通过编程方式完成。平台可以调用 Complete Checkout。

* **`complete_in_progress`**：商家正在处理 Complete Checkout 请求。

* **`completed`**：订单已成功下达。

* **`canceled`**：Checkout 会话无效或已过期。如有需要，平台应启动新的 checkout 会话。

### 错误处理

`messages` 数组包含有关 checkout 状态的错误、警告和信息性消息。错误消息包含一个 `severity` 字段，反映资源状态和建议的操作。当 `ucp.status` 为 `"success"` 时，会返回资源，severity 指示建议的操作。当 `ucp.status` 为 `"error"` 时，不存在有效资源——severity 为 `unrecoverable`：

| 严重程度 | 含义 | 平台操作 |
| :---------------------- | :----------------------------------------------- | :---------------------------------------------------------------- |
| `recoverable`           | 平台可以通过 API 修改输入来解决 | 更新资源并重试 |
| `requires_buyer_input`  | 商家需要无法通过 API 获取的输入 | 通过 `continue_url` 移交 |
| `requires_buyer_review` | 需要买家审核和授权 | 通过 `continue_url` 移交 |
| `unrecoverable`         | 没有可操作的资源 | 使用新资源或输入重试，或通过 `continue_url` 移交 |

具有 `requires_*` 严重程度的错误会导致 `status: requires_escalation`。两者都会导致买家移交，但代表不同的 checkout 状态。

* `requires_buyer_input` 表示 checkout **不完整**——商家需要其 API 不支持以编程方式收集的信息。
* `requires_buyer_review` 表示 checkout **已完成**——但政策、法规或权限规则要求买家在下单前进行授权（例如高价值订单审批、首次购买政策）。

当商家无法创建新资源或请求的资源不再存在时，响应包含 `ucp.status: "error"` 以及描述失败的 `messages`——响应体中不包含资源。错误响应**必须**使用 `severity: "unrecoverable"`。例如，商家可能会拒绝所有商品都缺货的创建 checkout 请求：

```json
{
  "ucp": { "version": "2026-01-11", "status": "error" },
  "messages": [
    {
      "type": "error",
      "code": "out_of_stock",
      "content": "All requested items are currently out of stock",
      "severity": "unrecoverable"
    }
  ],
  "continue_url": "https://merchant.com/"
}
```

#### 标准错误

标准错误是标准化的错误代码，平台应以特定、适当的用户体验来处理，而非通用的错误处理方式。

| 代码 | 描述 |
| :----------------------- | :------------------------------------------------------------------------- |
| `out_of_stock`           | 特定商品或变体不可用 |
| `item_unavailable`       | 商品无法购买（例如已下架） |
| `address_undeliverable`  | 无法配送到提供的地址 |
| `payment_failed`         | 支付处理失败 |

## Continue URL

`continue_url` 字段实现从平台到商家 UI 的 checkout 移交，允许买家继续并完成 checkout 会话。

### 可用性

当返回 `status` = `requires_escalation` 时，商家**必须**提供 `continue_url`。对于所有其他非终态状态（`incomplete`、`ready_for_complete`、`complete_in_progress`），商家**应当**提供 `continue_url`。对于终态（`completed`、`canceled`），`continue_url` **应当**省略。

## 指南

### 平台

* **可以**使用代理来促进 checkout 会话（例如向 checkout 会话添加商品、选择履约地址）。但是，代理必须将 checkout 会话移交给受信任的确定性 UI，以便用户审核 checkout 详情并下单。
* **可以**在任何时候将用户从受信任的确定性 UI 发送回代理。例如，当用户决定退出 checkout 屏幕以继续向 cart 添加商品时。
* **可以**在平台表明请求由代理发起时提供代理上下文。
* 当 checkout 状态为 `requires_escalation` 时**必须**使用 `continue_url`。
* **可以**在其他情况下使用 `continue_url` 移交给商家 UI。
* 执行移交时，**应当**优先使用商家提供的 `continue_url`，而非平台构建的 checkout 永久链接。

### 商家

* checkout 完成后**必须**发送确认电子邮件。
* **应当**提供准确的错误消息。
* 处理 checkout 会话的逻辑**必须**是确定性的。
* 返回 `status` = `requires_escalation` 时**必须**提供 `continue_url`。
* 返回 `status` = `requires_escalation` 时**必须**包含至少一条 `severity` 为 `requires_buyer_input` 或 `requires_buyer_review` 的消息。
* **应当**在所有非终态 checkout 响应中提供 `continue_url`。
* checkout 会话达到"completed"状态后，视为不可变。

## 操作

Checkout 能力定义了以下逻辑操作。

| 操作 | 描述 |
| :-------------------- | :--------------------------------------------------------------------------------- |
| **Create Checkout**   | 发起新的 checkout 会话。在用户将商品添加到 cart 时即调用。 |
| **Get Checkout**      | 检索 checkout 会话的当前状态。 |
| **Update Checkout**   | 更新 checkout 会话。 |
| **Complete Checkout** | 完成 checkout 并下单。 |
| **Cancel Checkout**   | 取消 checkout 会话。 |

## 传输绑定

上述抽象操作绑定到特定的传输协议，定义如下：

* [REST 绑定](rest-api.md)：使用标准 HTTP 动词和 JSON 载荷的 RESTful API 映射。
* [MCP 绑定](mcp.md)：用于代理交互的 Model Context Protocol 映射。
* [A2A 绑定](a2a.md)：用于代理交互的 Agent-to-Agent Protocol 映射。
* [嵌入式 Checkout 绑定](embedded.md)：用于驱动嵌入式 checkout 的 JSON-RPC。
