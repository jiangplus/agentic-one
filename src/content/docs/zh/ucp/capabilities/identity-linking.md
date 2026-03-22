---
title: 身份关联能力
---
<!-- Source: docs/specification/identity-linking.md -->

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

# 身份关联能力

* **能力名称：** `dev.ucp.common.identity_linking`

## 概述

身份关联能力使**平台**（例如 Google、代理服务）能够获得授权，以代表用户在**商家**的网站上执行操作。

这种关联是商务体验的基础，例如访问会员权益、使用个性化优惠、管理心愿单和执行经过身份验证的结账。

**本规范利用 [OAuth 2.0](https://datatracker.ietf.org/doc/html/rfc6749)** 作为将用户的平台账户与其商家账户安全关联的机制。

## 一般指南

### 面向平台

* **必须**在交换授权码获取令牌时，通过 HTTP Basic Authentication ([RFC 7617](https://datatracker.ietf.org/doc/html/rfc7617)) 使用其 `client_id` 和 `client_secret` 进行身份验证 ([RFC 6749 2.3.1](https://datatracker.ietf.org/doc/html/rfc6749#section-2.3.1))。
    * **可以**支持 Client Metadata
    * **可以**支持动态客户端注册机制以取代静态凭证交换。
* 平台必须在 HTTP Authorization 请求头中使用 Bearer 模式包含令牌 (`Authorization: Bearer <access_token>`)
* **必须**实现 OAuth 2.0 授权码流程 ([RFC 6749 4.1](https://datatracker.ietf.org/doc/html/rfc6749#section-4.1)) 作为主要的关联机制。
* **应该**在授权请求中包含唯一的、不可猜测的 state 参数，以防止跨站请求伪造 (CSRF)。
* 撤销和安全事件
    * **应该**在用户在平台侧发起取消关联操作时调用商家的撤销端点 ([RFC 7009](https://datatracker.ietf.org/doc/html/rfc7009))。
    * **应该**支持 [OpenID RISC Profile 1.0](https://openid.net/specs/openid-risc-1_0-final.html) 以处理异步账户更新、取消关联事件和跨账户保护。

### 面向商家

* **必须**实现 OAuth 2.0 ([RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749))
* **必须**遵循 [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) 声明其 OAuth 2.0 端点的位置 (`/.well-known/oauth-authorization-server`)
    * **应该**实现 [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728/) (HTTP Resource Metadata) 以允许平台发现与特定资源关联的授权服务器。
    * **应该**在 [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) 中填写 `scopes_supported`。
* **必须**在令牌端点强制执行客户端身份验证。
* **必须**在用户尚无账户时提供账户创建流程。
* **必须**支持标准 UCP 范围（如范围部分所定义），授予令牌对给定资源所有关联操作的权限。
* **可以**在明确请求的范围之外授予额外权限，但至少必须包含所请求的范围。
* 平台和商家**可以**在最低范围要求之外定义额外的自定义范围。
* 撤销和安全事件
    * **必须**实现 [RFC 7009](https://datatracker.ietf.org/doc/html/rfc7009) 中定义的标准令牌撤销。
    * **必须**撤销指定的令牌，并且**应该**递归撤销所有关联令牌（例如，撤销 `refresh_token` **必须**同时立即撤销从中签发的所有活跃 `access_token`）。
    * **必须**支持使用与令牌端点相同的客户端凭证进行身份验证的撤销请求。
    * **应该**支持 [OpenID RISC Profile 1.0](https://openid.net/specs/openid-risc-1_0-final.html) 以启用跨账户保护并安全地发送由商家侧发起的撤销或账户状态变更信号。

## 范围

我们要求用户授权平台访问 UCP 可能需要的所有范围，无论商家是否支持它们。

### 结构

范围的复杂性应隐藏在向用户显示的同意屏幕中：用户不应看到每个操作的一行，而应看到一个通用的行，例如"允许 [平台] 管理结账会话"。

### 资源、操作和能力之间的映射

资源            | 操作                       | 范围操作
:-------------- | :------------------------- | :----------------------------
CheckoutSession | Get                        | `ucp:scopes:checkout_session`
CheckoutSession | Create                     | `ucp:scopes:checkout_session`
CheckoutSession | Update                     | `ucp:scopes:checkout_session`
CheckoutSession | Delete                     | `ucp:scopes:checkout_session`
CheckoutSession | Cancel                     | `ucp:scopes:checkout_session`
CheckoutSession | Complete                   | `ucp:scopes:checkout_session`

覆盖某个能力的范围必须授予对该能力关联的所有操作的访问权限。例如，`ucp:scopes:checkout_session` 必须授予以下所有权限：Get、Create、Update、Delete、Cancel、Complete。

## 示例

### 授权服务器元数据

根据 [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414) 应托管在 `/.well-known/oauth-authorization-server` 的元数据示例：

```json
{
  "issuer": "https://merchant.example.com",
  "authorization_endpoint": "https://merchant.example.com/oauth2/authorize",
  "token_endpoint": "https://merchant.example.com/oauth2/token",
  "revocation_endpoint": "https://merchant.example.com/oauth2/revoke",
  "scopes_supported": [
    "ucp:scopes:checkout_session"
  ],
  "response_types_supported": [
    "code"
  ],
  "grant_types_supported": [
    "authorization_code",
    "refresh_token"
  ],
  "token_endpoint_auth_methods_supported": [
    "client_secret_basic"
  ],
  "service_documentation": "https://merchant.example.com/docs/oauth2"
}
```
