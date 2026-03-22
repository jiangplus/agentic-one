---
title: 用于 AP2 的 A2A 扩展
---
# 用于 AP2 的 A2A 扩展

!!! info

    这是实现代理支付协议 (AP2) 的 [Agent2Agent (A2A) 扩展](https://a2a-protocol.org/latest/topics/extensions/)。

    `v0.1-alpha` (参见 [路线图](../5-project/roadmap.zh.md))

## 扩展 URI

此扩展的 URI 是 `https://github.com/google-agentic-commerce/ap2/tree/v0.1`。

支持 AP2 扩展的代理必须使用此 URI。

## 代理 AP2 角色 (Agent AP2 Role)

支持 AP2 扩展的每个代理必须至少执行 AP2 规范中的一个角色。此角色在 [代理卡 (AgentCard)](#agentcard-扩展对象) 中指定。

## AgentCard 扩展对象

支持 AP2 扩展的代理必须使用 [扩展 URI](#扩展-uri) 宣传其对 AgentCard 扩展的支持。

`AgentExtension.params` 中使用的参数必须遵循以下 JSON 模式：

```json
{
  "type": "object",
  "name": "AP2ExtensionParameters",
  "description": "AP2 A2A 扩展中 AgentExtension.params 表示的参数模式。",
  "properties": {
    "roles": {
      "type": "array",
      "name": "AP2 Roles",
      "description": "此代理在 AP2 模型中执行的角色。",
      "minItems": 1,
      "items": {
        "enum": ["merchant", "shopper", "credentials-provider", "payment-processor"]
      }
    }
  },
  "required": ["roles"]
}
```

此模式也可以由以下 Pydantic 类型定义表示：

```py
AP2Role = "merchant" | "shopper" | "credentials-provider" | "payment-processor"

class AP2ExtensionParameters(BaseModel):
  # 此代理在 AP2 模型中执行的角色。至少需要一个值。
  roles: list[AP2Role] = Field(..., min_length=1)
```

执行 `"merchant"` 角色的代理应将 AP2 扩展设置为“必需” (Required)。这表明客户端必须能够使用 AP2 扩展来支付代理提供的服务。

以下列表显示了声明 AP2 扩展支持的 AgentCard。

```json
{
  "name": "旅行代理 (Travel Agent)",
  "description": "此代理可以预订度假的所有必要部分",
  "capabilities": {
    "extensions": [
      {
        "uri": "https://github.com/google-agentic-commerce/ap2/tree/v0.1",
        "description": "此代理可以代表用户支付预订费用",
        "params": {
          "roles": ["shopper"]
        }
      }
    ]
  },
  "skills": [
    {
      "id": "plan_vacation",
      "name": "计划度假",
      "description": "计划有趣的度假，创建完整的行程",
      "tags": []
    },
    {
      "id": "book_itinerary",
      "name": "预订行程",
      "description": "为行程的所有组成部分进行预订 (机票、酒店、租车、餐厅等)",
      "tags": []
    }
  ]
}
```

## AP2 数据类型容器

以下各节描述了 AP2 数据类型如何封装到 A2A 数据类型中。

### 意图授权 (IntentMandate) 消息

为了提供 `IntentMandate`，代理必须创建意图授权消息。意图授权消息是具有以下要求的 A2A `Message` 消息配置 (Profile)。

消息必须包含一个 DataPart，该 DataPart 包含键 `ap2.mandates.IntentMandate` 且其值遵循 `IntentMandate` 模式。

消息可以包含一个 DataPart，该 DataPart 包含键 `risk_data` 且其值包含由实现定义的风险信号。

以下列表显示了意图授权消息的 JSON 呈现。

```json
{
  "messageId": "e0b84c60-3f5f-4234-adc6-91f2b73b19e5",
  "contextId": "sample-payment-context",
  "taskId": "sample-payment-task",
  "role": "user",
  "parts": [
    {
      "kind": "data",
      "data": {
        "ap2.mandates.IntentMandate": {
          "user_cart_confirmation_required": false,
          "natural_language_description": "我想要一些尺码合适的酷红色鞋子",
          "merchants": null,
          "skus": null,
          "required_refundability": true,
          "intent_expiry": "2025-09-16T15:00:00Z"
        }
      }
    }
  ]
}
```

### 购物车授权 (CartMandate) 工件 (Artifact)

为了发起支付请求，商家代理必须生成购物车授权工件。购物车授权工件是 A2A Artifact 的消息配置 (Profile)。在收集到所有影响支付的必要信息之前，商家代理不得生成 CartMandate。影响支付的信息是客户端提供的任何改变购物车内容 (CartContents) 并因此改变应付价格的信息。例如，收货地址可能会改变 CartContents 中包含的运费价格。

购物车授权工件必须具有一个 DataPart，该 DataPart 包含键 `ap2.mandates.CartMandate` 且对应的对象遵循 CartMandate 模式。

购物车授权工件可以包含一个 DataPart，该 DataPart 包含键 `risk_data` 且其值包含由实现定义的风险信号数据。

以下列表显示了购物车授权工件的 JSON 表示。

```json
{
  "name": "Fancy Cart Details",
  "artifactId": "artifact_001",
  "parts": [
    {
      "kind": "data",
      "data": {
        "ap2.mandates.CartMandate": {
          "contents": {
            "id": "cart_shoes_123",
            "user_signature_required": false,
            "payment_request": {
              "method_data": [
                {
                  "supported_methods": "CARD",
                  "data": {
                    "payment_processor_url": "http://example.com/pay"
                  }
                }
              ],
              "details": {
                "id": "order_shoes_123",
                "displayItems": [
                  {
                    "label": "Cool Shoes Max",
                    "amount": {
                      "currency": "USD",
                      "value": 120.0
                    },
                    "pending": null
                  }
                ],
                "shipping_options": null,
                "modifiers": null,
                "total": {
                  "label": "Total",
                  "amount": {
                    "currency": "USD",
                    "value": 120.0
                  },
                  "pending": null
                }
              },
              "options": {
                "requestPayerName": false,
                "requestPayerEmail": false,
                "requestPayerPhone": false,
                "requestShipping": true,
                "shippingType": null
              }
            }
          },
          "merchant_signature": "sig_merchant_shoes_abc1",
          "timestamp": "2025-08-26T19:36:36.377022Z"
        }
      }
    },
    {
      "kind": "data",
      "data": {
        "risk_data": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...fake_risk_data"
      }
    }
  ]
}
```

### 支付授权 (PaymentMandate) 消息

为了向代理提供支付授权，客户端必须构建支付授权消息。支付授权消息是 A2A Message 的消息配置 (Profile)。

支付授权消息必须包含一个 DataPart，该 DataPart 具有键 `ap2.mandates.PaymentMandate` 且其值必须是遵循 `PaymentMandate` 模式的对象。

支付授权消息可以包含其他 Parts。

以下列表显示了支付授权消息的 JSON 呈现。

```json
{
  "messageId": "b5951b1a-8d5b-4ad3-a06f-92bf74e76589",
  "contextId": "sample-payment-context",
  "taskId": "sample-payment-task",
  "role": "user",
  "parts": [
    {
      "kind": "data",
      "data": {
        "ap2.mandates.PaymentMandate": {
          "payment_mandate_contents": {
            "payment_mandate_id": "pm_12345",
            "payment_details_id": "order_shoes_123",
            "payment_details_total": {
              "label": "Total",
              "amount": {
                "currency": "USD",
                "value": 120.0
              },
              "pending": null,
              "refund_period": 30
            },
            "payment_response": {
              "request_id": "order_shoes_123",
              "method_name": "CARD",
              "details": {
                "token": "xyz789"
              },
              "shipping_address": null,
              "shipping_option": null,
              "payer_name": null,
              "payer_email": null,
              "payer_phone": null
            },
            "merchant_agent": "MerchantAgent",
            "timestamp": "2025-08-26T19:36:36.377022Z"
          },
          "user_authorization": "eyJhbGciOiJFUzI1NksiLCJraWQiOiJkaWQ6ZXhhbXBsZ..."
        }
      }
    }
  ]
}
```
