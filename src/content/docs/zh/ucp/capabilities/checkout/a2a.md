---
title: Checkout 能力 - A2A 绑定
---
<!-- Source: docs/specification/checkout-a2a.md -->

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

# Checkout 能力 - A2A 绑定

本文档规定了 [Checkout 能力](overview.md) 的 Agent2Agent Protocol (A2A) 绑定。

## 传输发现

支持 A2A 传输的商家必须在 `/.well-known/ucp` 处的 UCP Profile中将代理卡端点指定为 `services` 的一部分。这使得支持该协议的平台能够通过 A2A Protocol 与商家服务交互。

```json
{
  "ucp": {
    "version": "2026-01-11",
    "services": {
      "dev.ucp.shopping": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/overview",
          "transport": "a2a",
          "endpoint": "https://example-business.com/.well-known/agent-card.json"
        }
      ]
    }
  }
}
```

## 购物代理Profile宣传

与商家代理交互的购物平台必须在每个请求中以 `UCP-Agent` 请求头发送其Profile URI。

```json
UCP-Agent: profile="https://agent.example/profiles/v2025-11/shopping-agent.json"
Content-Type: application/json
```

### 头映射参考

| 头名称 | 描述 |
| :----------------- | :----------------------------------------- |
| `UCP-Agent`        | 购物平台应用Profile URI。 |
| `X-A2A-Extensions` | UCP 扩展 URI（如下所述）。 |

## A2A 交互

A2A Protocol 为代理间通信提供了坚实的基础。[A2A 扩展](https://a2a-protocol.org/latest/topics/extensions/)通过结构化数据类型实现代理间通信。这使商家能够构建 AI 应用，利用 UCP 数据类型与平台进行通信。

UCP A2A 扩展的 URI：
`https://ucp.dev/2026-01-11/specification/reference`

支持 UCP 的商家必须在其 A2A Agent Card 中宣传该扩展及任何可选能力，以允许平台激活该扩展。

示例：

```json
{
  "extensions": [
    {
      "uri": "https://ucp.dev/2026-01-11/specification/reference",
      "description": "Business agent supporting UCP",
      "params": {
        "capabilities": {
          "dev.ucp.shopping.checkout": [
            {"version": "2026-01-11"}
          ],
          "dev.ucp.shopping.fulfillment": [
            {
              "version": "2026-01-11",
              "extends": "dev.ucp.shopping.checkout"
            }
          ]
        }
      }
    }
  ]
}
```

### Agent2Agent 协商

商家代理可以利用 A2A `Message` 对象来允许与购物代理/平台的交互。代理返回的 A2A `Message` 对象将在消息中的 `DataPart` 对象中返回结构化数据。平台必须在后续轮次中传递商家代理生成的 `contextId`，以保持当前上下文。

商家代理也可以在适用的场景中利用 A2A `Task` 对象。在这种场景下，商家代理将返回带有适当载荷的 `Task` 对象以与平台交互。平台必须在后续轮次中传递服务器生成的 `taskId` 和 `contextId`，直到任务完成。

## 请求幂等性

商家代理必须利用作为 A2A `Message` 一部分发送的 `messageId` 来检测来自平台重试的重复消息。

## Checkout 功能

Checkout 能力允许消费者管理 checkout 会话中的商品并完成购买流程。checkout 对象**必须**作为 `DataPart` 对象的一部分返回，键为 `a2a.ucp.checkout`。

**请求格式：** 代理应用可以接受与代理交互的用户的自然语言输入，以识别用户意图，与用户协商以获取任何必需信息，然后调用适当的工具执行操作。

示例：

- 自然语言输入

```json
{
  "message": {
    "role": "user",
    "parts": [
      {
        "type": "text",
        "text": "add Pixel 10 Pro to my checkout"
      }
    ],
    "messageId": "69da8f87-991b-479e-80dc-ed92fcb57cbe",
    "kind": "message",
    "contextId": "aad14abc-4082-4748-84ca-4afff85aedfa"
  }
}
```

- 用户操作的结构化输入

```json
{
  "message": {
    "role": "user",
    "parts": [
      {
        "type": "data",
        "data": {
          "action": "add_to_checkout",
          "product_id": "PIXEL-10-PRO",
          "quantity": 1
        }
      }
    ],
    "messageId": "e94a8c10-69f4-4c4c-b988-21a298302da6",
    "kind": "message",
    "contextId": "aad14abc-4082-4748-84ca-4afff85aedfa"
  }
}
```

### Checkout 完成

当用户准备付款时，必须将 `payment` 提交给商家代理以完成 checkout 流程。`payment` 是作为 UCP 一部分指定的结构化数据类型。在处理支付以完成 checkout 时，`payment` 必须作为 `DataPart` 提交给商家代理，属性名称为 `a2a.ucp.checkout.payment`。任何相关的风险信号应以属性名称 `a2a.ucp.checkout.risk_signals` 发送。

checkout 流程完成后，商家代理必须返回包含 `order` 属性的 checkout 对象，该属性带有 `id` 和 `permalink_url`。

#### 基于 AP2 的 Checkout 完成

商家代理可以实现 AP2 mandates 扩展，该扩展为 Agent-to-Agent 支付交互提供用户意图和授权的安全交换。支持 UCP 的 AP2 mandates 扩展的商家必须在 UCP 发现文档和 A2A agent card 中指明。当平台和商家代理在各自的Profile中都宣传了 AP2 mandates 扩展时，该扩展被视为隐式激活。

当 AP2 mandates 扩展启用时，商家代理必须为 checkout 对象创建一个分离的 JWS，并必须将生成的签名作为 `DataPart` 的一部分以 `ap2.merchant_authorization` 返回。

当用户在平台上确认支付时，用户签名的 checkout 和支付 mandate 对象必须作为 `DataPart` 发送给商家代理以完成 checkout。包含支付 mandate 的 `payment` 必须作为 `DataPart` 的一部分提交，属性名称为 `a2a.ucp.checkout.payment`。签名的 checkout mandate 必须在 `DataPart` 中指定为 `ap2.checkout_mandate`。有关验证和处理 mandate 以完成 checkout 的更多详细信息，请参阅 [AP2 Mandates 扩展](ap2-mandates.md)文档。
