---
title: UCP 将 AP2 需求变为现实
---
# UCP 将 AP2 需求变为现实

UCP 通过其 [**AP2 授权扩展 (AP2 Mandates Extension)**](https://ucp.dev/specification/ap2-mandates/) 完全兼容代理支付协议 (AP2)。启用此扩展后，它会捕捉用户同意购买的强加密证据。

本文旨在帮助弥合 UCP 和 AP2 术语，以帮助这两个协议的读者准确理解 UCP 如何完全符合 AP2。

## 结账对象 (The Checkout Object)：UCP 对 AP2 购物车授权的实现

每个 UCP 结账会话的核心是 [**结账对象 (Checkout Object)**](https://ucp.dev/specification/ap2-mandates/#step-1-checkout-creation-signing)，它在功能上等同于 **AP2 购物车授权 (CartMandate)**。这两种结构的存在都是为了正式化商家向用户提供的邀约。

UCP 结账对象完全符合 AP2 协议，它封装了：

*   所购物品的清晰列表。
*   总价明细，包括税费和运费。
*   商家的加密签名，确保商家的邀约不可否认。

## 用户授权证明：从结账到支付授权

为了完成购买，AP2 要求对购买和支付方式都有可验证的用户授权证明。UCP 通过在结账流程中生成并签署两个不同的加密对象来实现这一点：

1.  **结账授权 (The CheckoutMandate)**：代表用户对结账对象的签名授权。它为商家提供了用户同意购买内容的不可否认的证明。
2.  **支付授权 (The PaymentMandate)**：捕捉用户对特定支付凭据的授权。它向支付网络、发行行和凭据保险库证明，用户已批准在该特定交易中使用其凭据。

这两个授权都通过 UCP 的 [`/complete_checkout`](https://ucp.dev/specification/checkout/#complete-checkout) API 提供给商家，并期望商家将 **支付授权 (PaymentMandate)** 传递给其支付服务提供商 (PSP)。
