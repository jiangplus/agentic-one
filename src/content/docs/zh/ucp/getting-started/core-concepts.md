---
title: 核心概念
---
<!-- Source: docs/documentation/core-concepts.md -->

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

# 核心概念

Universal Commerce Protocol (UCP) 是一个开放标准，旨在促进多样化商务实体之间的通信和互操作性。在消费者界面/平台、商家、支付提供商和身份提供商使用不同系统运行的碎片化环境中，UCP 提供了标准化的通用语言和功能原语。

本文档提供了 UCP 的详细技术规范。有关所有数据模型和架构的完整定义，请参阅 [Schema 参考](../reference/api-reference.md)。

其主要目标是实现：

* **消费者界面/平台：** 发现商家能力并促进购买。
* **商家：** 以标准方式公开其库存和零售逻辑，而无需为每个平台构建自定义集成。
* **支付和凭证提供商：** 安全地交换令牌和凭证以促进交易。

## 高层架构

UCP 定义了一种分层架构，通过标准化协议连接平台、商家、支付提供商和身份提供商。

## UCP 的关键目标

* **互操作性：** 弥合消费者界面、商家和支付生态系统之间的差距。
* **发现：** 允许消费者界面动态发现商家支持的内容（例如，"他们是否支持访客结账？"、"他们是否有会员计划？"）。
* **安全性：** 促进基于标准的（OAuth 2.0、PCI-DSS 合规模式）敏感用户和支付数据安全交换。
* **代理商务：** 使 AI 代理能够代表用户完成复杂任务，如"找一个 100 美元以下的耳机并购买。"

## 角色与参与者

UCP 定义了四个主要参与者之间的交互，每个参与者在商务生命周期中扮演特定角色。

### 平台（应用程序/代理）

平台是面向消费者的界面（如 AI 代理、移动应用或社交媒体网站），代表用户行事。它通过发现商家和促进用户意图来编排商务旅程。

* **职责：** 通过Profile发现商家能力、发起结账会话，以及向用户呈现 UI 或对话界面。
* **示例：** AI 购物助手、超级应用、搜索引擎。

### 商家

销售商品或服务的实体。在 UCP 模型中，商家充当**商户记录方 (MoR)**，保留财务责任和订单所有权。

* **职责：** 公开商务能力（库存、定价、税费计算）、履行订单，以及通过其选择的 PSP 处理支付。
* **示例：** 零售商、航空公司、连锁酒店、服务提供商。

### 凭证提供商 (CP)

负责安全管理和共享敏感用户数据（特别是支付工具和收货地址）的可信实体。

* **职责：** 验证用户身份、签发支付令牌（以使原始卡数据不在平台上），以及安全保存个人身份信息以最小化其他方的合规范围。
* **示例：** 数字钱包（如 Google Wallet、Apple Pay）、身份提供商。

### 支付服务提供商 (PSP)

代表商家处理支付的金融基础设施提供商。

* **职责：** 授权和捕获交易、处理结算，以及与卡网络通信。PSP 通常直接与凭证提供商提供的令牌交互。
* **示例：** Stripe、Adyen、PayPal、Braintree、Chase Paymentech。

## 核心概念总结

UCP 围绕三个基本构造展开，定义了实体之间的交互方式。

* **能力：** 商家支持的独立核心功能。它们是协议的"动词"。
    * *示例：* 结账、身份关联、订单。
* **扩展：** 通过 `extends` 字段增强另一个能力的可选功能。扩展与核心能力一起出现在 `ucp.capabilities[]` 中。
    * *示例：* 折扣（扩展结账）、AP2 授权（扩展结账）。
* **服务：** 用于交换数据的底层通信层。UCP 与传输协议无关，但定义了特定的绑定以实现互操作性。
    * *示例：* REST API（主要）、MCP (Model Context Protocol)、A2A (Agent2Agent)。
