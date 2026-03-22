---
title: UCP 与 AP2
---
<!-- Source: docs/documentation/ucp-and-ap2.md -->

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

# UCP 与 AP2

UCP 与 [Agent Payments Protocol (AP2)](https://ap2-protocol.org/) 完全兼容。AP2 作为代理主导的代表用户完成交易的信任层，要求在平台和商家之间进行安全、可验证的意图和授权交换。通过使用可验证数字凭证 (VDC)，AP2 消除了对中间人"信任裁判"的需求。它允许商家接收签名的结账承诺——确保价格和条款在流程中不会更改——并允许平台提供与购物车特定状态在数学上绑定的加密签名支付授权。

## 关键优势

* **绑定证明：** 双方都拥有关于确切提供了什么和同意了什么的加密证据，确保交易是最终的和真实的。
* **减少欺诈：** 支付授权的范围专门限定于结账哈希，防止"令牌重放"或金额篡改。
* **代理就绪：** 允许自主 AI 代理在预定义的、可验证的边界内代表用户进行交易。

## 协议流程

1. **发现：** 商家发布其发现文档，声明对 AP2 扩展的支持。
2. **会话激活：** 在创建或更新结账会话时，平台发出激活 AP2 的信号。
3. **签名（商家）：** 商家以 `checkoutSignature`（对结账状态进行分离式 JWT 签名）作为响应，并列出支持的可验证展示格式（例如 `sd-jwt`）。
4. **授权：** 在用户同意后，平台生成两个凭证：
    * **CheckoutMandate：** 包含 `CheckoutObject` 的哈希。
    * **PaymentMandate：** 包含支付授权的 SD-JWT-VC。
5. **完成：** 平台将两个授权提交到商家的 `/complete` 端点。
6. **验证：**
    * 商家验证 `CheckoutMandate`。
    * 支付处理器验证 `PaymentMandate`。
7. **确认：** 如果有效，支付被处理，订单得到确认。

**依赖项：** 结账能力

[查看完整的 AP2 授权扩展](../capabilities/checkout/ap2-mandates.md)

[了解更多关于 AP2](https://ap2-protocol.org)
