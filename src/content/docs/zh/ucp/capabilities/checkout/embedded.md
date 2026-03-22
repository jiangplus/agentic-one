---
title: Checkout 能力 - EP 绑定
---
<!-- Source: docs/specification/embedded-checkout.md -->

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

# Checkout 能力 - EP 绑定

## 简介

嵌入式 Checkout 协议（ECP）是 UCP 嵌入式协议（EP）传输绑定的 checkout 专用实现，使**宿主**能够嵌入**商家的** checkout 界面、在买家与 checkout 交互时接收事件，并委托关键用户操作（如地址和支付方式选择）。ECP 是一种传输绑定（类似于 REST）——它定义的是**如何**通信，而非**什么**数据存在。

### W3C Payment Request 概念对齐

ECP 从 **[W3C Payment Request API](https://www.w3.org/TR/payment-request/)** 中汲取灵感，将其心智模型适配到嵌入式 checkout 场景。熟悉 Payment Request 的开发者会识别出类似的模式，尽管执行模型有所不同：

**W3C Payment Request：** 浏览器控制。商家调用 `show()`，浏览器渲染原生支付面板。事件从支付处理器流向商家。

**嵌入式 Checkout：** 商家控制。宿主嵌入商家的 checkout UI。商家驱动 checkout 流程，事件从 checkout 流向宿主，允许宿主响应用户操作（例如选择地址或支付方式）。

## 关键参与方

| 参与方 | 角色 |
| :---------- | :--- |
| **商家** | 提供可嵌入的 checkout UI 并驱动 checkout 流程。 |
| **宿主** | 嵌入商家 checkout 并委托用户操作。 |

## 协议概述

ECP 在宿主和嵌入式 checkout 框架之间使用基于 postMessage 通道（或等效传输）的 JSON-RPC 2.0。嵌入式 checkout 在买家交互时分发事件，宿主响应以将特定操作委托回 checkout。

### 消息流

```text
+--------+                          +--------------+
|  Host  |                          |  Checkout    |
|        |                          |  (embedded)  |
+---+----+                          +------+-------+
    |                                      |
    |  1. Embed checkout iframe            |
    |------------------------------------->|
    |                                      |
    |  2. checkout.ready event             |
    |<-------------------------------------|
    |                                      |
    |  3. User selects address             |
    |      -> checkout.address_change      |
    |<-------------------------------------|
    |                                      |
    |  4. Host responds with address data  |
    |------------------------------------->|
    |                                      |
    |  5. checkout.payment_request event   |
    |<-------------------------------------|
    |                                      |
    |  6. Host provides payment instrument |
    |------------------------------------->|
    |                                      |
    |  7. checkout.complete event          |
    |<-------------------------------------|
```

## 事件

嵌入式 checkout 向宿主分发以下事件：

| 事件 | 描述 |
| :---- | :---------- |
| `checkout.ready` | Checkout 已加载并准备好交互。 |
| `checkout.change` | Checkout 状态已更改（例如行项目、合计）。 |
| `checkout.address_change` | 买家已输入或更改其地址。 |
| `checkout.payment_request` | 买家准备支付；checkout 请求支付工具。 |
| `checkout.complete` | Checkout 已完成，订单已下达。 |
| `checkout.cancel` | 买家取消了 checkout。 |
| `checkout.error` | Checkout 中发生错误。 |

## 宿主方法

宿主可以在嵌入式 checkout 上调用以下方法：

| 方法 | 描述 |
| :----- | :---------- |
| `checkout.provide_address` | 响应 address_change 事件并提供所选地址。 |
| `checkout.provide_payment` | 提供用于完成 checkout 的支付工具。 |
| `checkout.update` | 发送更新的 checkout 数据（例如买家上下文）。 |

## 合规性

符合规范的 ECP 宿主实现**必须**：

1. 在 iframe 或等效的隔离上下文中嵌入 checkout UI。
2. 处理嵌入式 checkout 分发的所有 `checkout.*` 事件。
3. 响应 `checkout.address_change` 和 `checkout.payment_request` 事件。
4. 按照商家支付处理器指定的格式转发支付工具。
5. 遵守 checkout 的 complete 和 cancel 事件。
