---
title: 什么是 A2UI？
---
# 什么是 A2UI？

**A2UI (Agent to UI) 是一个为智能体驱动界面设计的声明式 UI 协议。** AI 智能体生成丰富的交互式 UI，并在各平台（Web、移动、桌面）上原生渲染，而无需执行任意代码。

## 解决的问题

**仅限文本的智能体交互效率低下：**

```
用户："帮我预订明天晚上 7 点的两人桌"
智能体："好的，请问是哪天？"
用户："明天"
智能体："几点？"
...
```

**更好的方案：** 智能体生成一个包含日期选择器、时间选择器和提交按钮的表单。用户与 UI 交互，而不是与文本交互。

## 面临的挑战

在多智能体系统中，智能体通常远程运行（不同的服务器、不同的组织）。它们无法直接操作您的 UI——它们必须发送消息。

**传统方法：** 在 iframe 中发送 HTML/JavaScript

- 笨重，视觉上不统一
- 安全复杂性高
- 无法匹配应用程序的样式

**需求：** 传输像数据一样安全、像代码一样具有表现力的 UI。

## 解决方案

A2UI：描述 UI 的 JSON 消息，其特点是：

- LLM 将其作为结构化输出生成
- 可通过任何传输层（A2A、AG UI、SSE、WebSockets）传输
- 客户端使用其自身原生的组件进行渲染

**结果：** 客户端控制安全和样式，智能体生成的 UI 感觉像是原生的。

### 示例

=== "v0.8 (稳定版)"

    ```jsonl
    {
      "surfaceUpdate": {
        "surfaceId": "booking",
        "components": [
          {
            "id": "title",
            "component": {
              "Text": {
                "text": { "literalString": "预订您的餐桌" },
                "usageHint": "h1"
              }
            }
          },
          {
            "id": "datetime",
            "component": {
              "DateTimeInput": {
                "value": { "path": "/booking/date" },
                "enableDate": true
              }
            }
          },
          {
            "id": "submit-text",
            "component": {
              "Text": {
                "text": { "literalString": "确认" }
              }
            }
          },
          {
            "id": "submit-btn",
            "component": {
              "Button": {
                "child": "submit-text",
                "action": { "name": "confirm_booking" }
              }
            }
          }
        ]
      }
    }
    {
      "dataModelUpdate": {
        "surfaceId": "booking",
        "contents": [
          {
            "key": "booking",
            "valueMap": [
              { "key": "date", "valueString": "2025-12-16T19:00:00Z" }
            ]
          }
        ]
      }
    }
    {
      "beginRendering": {
        "surfaceId": "booking",
        "root": "title"
      }
    }
    ```

=== "v0.9 (草案)"

    ```jsonl
    {
      "version": "v0.9",
      "createSurface": {
        "surfaceId": "booking",
        "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json"
      }
    }
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "booking",
        "components": [
          {
            "id": "title",
            "component": "Text",
            "text": "预订您的餐桌",
            "variant": "h1"
          },
          {
            "id": "datetime",
            "component": "DateTimeInput",
            "value": { "path": "/booking/date" },
            "enableDate": true
          },
          {
            "id": "submit-text",
            "component": "Text",
            "text": "确认"
          },
          {
            "id": "submit-btn",
            "component": "Button",
            "child": "submit-text",
            "variant": "primary",
            "action": {
              "event": { "name": "confirm_booking" }
            }
          }
        ]
      }
    }
    {
      "version": "v0.9",
      "updateDataModel": {
        "surfaceId": "booking",
        "path": "/booking",
        "value": {
          "date": "2025-12-16T19:00:00Z"
        }
      }
    }
    ```

    v0.9 的关键区别：`createSurface` 取代了 `beginRendering`，组件使用更扁平的结构（例如 `"component": "Text"` 而不是嵌套对象），并且所有消息都包含 `version` 字段。

客户端将这些消息渲染为原生组件（Angular、Flutter、React 等）。

## 核心价值

**1. 安全性：** 声明式数据，而非代码。智能体从客户端信任的 Catalog 中请求组件。无代码执行风险。

**2. 原生体验：** 无需 iframe。客户端使用其自身的 UI 框架进行渲染。继承应用程序的样式、可访问性和性能。

**3. 可移植性：** 一份智能体响应，处处运行。相同的 JSON 可在 Web (Lit/Angular/React)、移动端 (Flutter/SwiftUI/Jetpack Compose) 和桌面端渲染。

## 设计原则

**1. LLM 友好：** 带有 ID 引用的扁平组件列表。易于增量生成、纠错和流式传输。

**2. 框架无关：** 智能体发送抽象组件树。客户端将其映射到原生 Widget（Web/移动/桌面）。

**3. 关注点分离：** 三层结构——UI 结构、应用程序状态、客户端渲染。支持数据绑定、响应式更新和清晰的架构。

## A2UI **不是**什么

- 不是框架（它是一个协议）
- 不是 HTML 的替代品（用于智能体生成的 UI，而非静态网站）
- 不是一个强大的样式系统（客户端控制样式，仅提供有限的服务端样式支持）
- 不限于 Web（同样适用于移动端和桌面端）

## 关键概念

- **Surface**: 组件的画布（对话框、侧边栏、主视图等）
- **Component**: UI 元素（Button、TextField、Card 等）
- **Data Model**: 应用程序状态，组件与其绑定
- **Catalog**: 可用的组件类型
- **Message**: JSON 对象（`surfaceUpdate`、`dataModelUpdate`、`beginRendering` 等）

有关类似项目的对比，请参阅[智能体 UI 生态系统](../2-concepts/agent-ui-ecosystem.zh.md)。
