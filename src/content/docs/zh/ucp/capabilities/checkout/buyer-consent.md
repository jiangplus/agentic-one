---
title: Buyer Consent 扩展
---
<!-- Source: docs/specification/buyer-consent.md -->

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

# Buyer Consent 扩展

## 概述

Buyer Consent 扩展使平台能够向商家传递买家关于数据使用和通信偏好的同意选择。它允许买家就各种类别（如分析、营销和数据销售）传达其同意状态，帮助商家遵守 CCPA 和 GDPR 等隐私法规。

当支持此扩展时，checkout 中的 `buyer` 对象将扩展一个包含布尔同意状态的 `consent` 字段。

此扩展可包含在 `create_checkout` 和 `update_checkout` 操作中。

## 发现

商家在其Profile中宣传同意支持：

```json
{
  "capabilities": {
    "dev.ucp.shopping.buyer_consent": [
      {
        "version": "2026-01-11",
        "extends": "dev.ucp.shopping.checkout"
      }
    ]
  }
}
```

## 模式组合

同意扩展扩展了 checkout 中的 **buyer 对象**：

- **扩展的基础模式**：通过 `buyer` 对象扩展 `checkout`
- **路径**：`checkout.buyer.consent`
- **模式引用**：`buyer_consent.json`

## 模式定义

### Consent 对象

`consent` 对象包含每个同意类别的布尔字段：

| 字段 | 类型 | 描述 |
| :------------- | :------ | :----------------------------------------------- |
| `analytics`    | boolean | 同意分析数据收集 |
| `preferences`  | boolean | 同意存储用户偏好 |
| `marketing`    | boolean | 同意营销通信 |
| `sale_of_data` | boolean | 同意向第三方出售个人数据 |

## 用法

平台在 checkout 操作中将同意信息包含在 `buyer` 对象内：

### 示例：带同意信息的 Create Checkout

```json
POST /checkouts

{
  "line_items": [
    {
      "item": {
        "id": "prod_123",
        "title": "Blue T-Shirt",
        "price": 1999
      },
      "id": "li_1",
      "quantity": 1
    }
  ],
  "buyer": {
    "email": "jane.doe@example.com",
    "first_name": "Jane",
    "last_name": "Doe",
    "consent": {
      "analytics": true,
      "preferences": true,
      "marketing": false,
      "sale_of_data": false
    }
  }
}
```

### 示例：带同意信息的 Checkout 响应

```json
{
  "id": "checkout_456",
  "status": "ready_for_payment",
  "currency": "USD",
  "buyer": {
    "email": "jane.doe@example.com",
    "first_name": "Jane",
    "last_name": "Doe",
    "consent": {
      "analytics": true,
      "preferences": true,
      "marketing": false,
      "sale_of_data": false
    }
  },
  "line_items": [...],
  "totals": [...],
  "links": [
    {
      "type": "privacy_policy",
      "url": "https://example.com/privacy"
    }
  ]
}
```

## 安全与隐私注意事项

1. **同意是声明性的** - 协议传达同意信息，但不强制执行
2. **法律合规**仍然是商家的责任
3. **平台不应**在没有明确用户操作的情况下假设同意
4. **默认行为**在未提供同意信息时由商家自行决定
