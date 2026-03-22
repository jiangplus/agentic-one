---
title: Schema 参考
---
<!-- Source: docs/specification/reference.md -->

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

# Schema 参考

本页面提供 UCP 中使用的所有能力数据模型和类型的参考。

## 能力 Schema

能力 Schema 定义了出现在 `ucp.capabilities{}` 注册表中的协商能力。每个能力 Schema 都通过 `name` 和 `version` 字段进行自我描述。

关键能力：

| 能力 | 名称 | 描述 |
| :--------- | :--- | :---------- |
| 结账 | `dev.ucp.shopping.checkout` | 核心结账会话管理 |
| 购物车 | `dev.ucp.shopping.cart` | 结账前的购物车 |
| 商品目录搜索 | `dev.ucp.shopping.catalog.search` | 产品搜索 |
| 商品目录查找 | `dev.ucp.shopping.catalog.lookup` | 按 ID 查找产品 |
| 订单 | `dev.ucp.shopping.order` | 结账后的订单管理 |
| 身份关联 | `dev.ucp.common.identity_linking` | OAuth 2.0 账户关联 |

## 类型 Schema

类型 Schema 定义了被其他 Schema 引用的可复用数据结构。它们不出现在注册表中，也没有 `name` 或 `version` 字段。

关键类型：

| 类型 | 描述 |
| :--- | :---------- |
| `types/buyer.json` | 买家信息 |
| `types/line_item.json` | 订单/购物车商品行 |
| `types/postal_address.json` | 物理地址 |
| `types/payment_instrument.json` | 基础支付工具 |
| `types/card_payment_instrument.json` | 基于卡的工具 |
| `types/payment_credential.json` | 基础凭证类型 |
| `types/token_credential.json` | 令牌凭证 |
| `types/payment_identity.json` | 支付参与者身份 |
| `types/binding.json` | 凭证绑定上下文 |

### 已选择的支付工具

`selected_payment_instrument` 类型通过 `selected` 布尔字段扩展了基础 `payment_instrument`，指示在结账时选择了哪个工具。

### 分页请求

| 字段    | 类型    | 描述                      |
| :------- | :------ | :------------------------------- |
| `limit`  | integer | 最大结果数        |
| `cursor` | string  | 下一页的游标（可选）  |

### 分页响应

| 字段           | 类型    | 描述                           |
| :-------------- | :------ | :------------------------------------ |
| `cursor`        | string  | 下一页请求的游标          |
| `has_next_page` | boolean | 是否有更多结果可用    |
| `total_count`   | integer | 结果总数（如果可用）|

### 错误代码

UCP 使用一致的错误对象格式：

| 字段     | 类型   | 描述                       |
| :-------- | :----- | :-------------------------------- |
| `code`    | string | 机器可读的错误代码       |
| `content` | string | 人类可读的错误消息      |

## 扩展 Schema

扩展通过 `allOf` 与能力组合。关键扩展：

| 扩展 | 名称 | 描述 |
| :-------- | :--- | :---------- |
| 履约 | `dev.ucp.shopping.fulfillment` | 配送/自提方式 |
| 折扣 | `dev.ucp.shopping.discount` | 折扣码和分配 |
| AP2 授权 | `dev.ucp.shopping.ap2_mandates` | 加密支付授权 |
| 买家同意 | `dev.ucp.shopping.buyer_consent` | GDPR/CCPA 同意管理 |

## UCP 元数据

以下 Schema 定义了发现和响应中使用的 UCP 元数据结构。

### 平台发现Profile

平台Profile文档的顶层结构（托管在平台通告的 URI 上）。

| 字段            | 描述                                        |
| :--------------- | :------------------------------------------------- |
| `ucp.version`    | 协议版本 (YYYY-MM-DD)                      |
| `ucp.capabilities` | 能力名称到能力声明的映射 |
| `ucp.services`   | 服务名称到传输绑定的映射         |
| `ucp.payment_handlers` | 处理器名称到处理器声明的映射 |
| `signing_keys`   | 用于签名验证的 JWK 公钥数组|

### 商家发现Profile

商家发现文档的顶层结构（`/.well-known/ucp`）。

与平台Profile结构相同。托管在商家域名的 `/.well-known/ucp` 上。

### 结账响应元数据

结账响应中包含的 `ucp` 对象：

| 字段              | 描述                                      |
| :----------------- | :----------------------------------------------- |
| `version`          | 此响应中使用的协议版本           |
| `capabilities`     | 活跃能力名称到其版本的映射 |
| `payment_handlers` | 已解析的支付处理器配置          |

### 购物车响应元数据

购物车响应中包含的 `ucp` 对象：

| 字段          | 描述                                      |
| :------------- | :----------------------------------------------- |
| `version`      | 此响应中使用的协议版本           |
| `capabilities` | 活跃能力名称到其版本的映射 |

### 订单响应元数据

订单响应或事件中包含的 `ucp` 对象：

| 字段          | 描述                                      |
| :------------- | :----------------------------------------------- |
| `version`      | 此响应中使用的协议版本           |
| `capabilities` | 活跃能力名称到其版本的映射 |

### 能力

此对象描述单个能力或扩展。它出现在发现Profile和响应中的 `capabilities` 映射中。

#### 能力（发现）

在发现Profile（平台或商家）中所见：

| 字段     | 类型   | 必需 | 描述                          |
| :-------- | :----- | :------- | :----------------------------------- |
| `version` | string | 是      | 能力版本 (YYYY-MM-DD)      |
| `spec`    | string | 否       | 能力规范的 URL  |
| `schema`  | string | 否       | 能力 JSON Schema 的 URL    |
| `config`  | object | 否       | 特定于能力的配置    |

#### 能力（响应）

在响应消息中所见：

| 字段     | 类型   | 必需 | 描述                     |
| :-------- | :----- | :------- | :------------------------------ |
| `version` | string | 是      | 能力版本 (YYYY-MM-DD) |
