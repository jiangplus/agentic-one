---
title: 数据流 (Data Flow)
---
# 数据流 (Data Flow)

消息如何从智能体 (Agent) 流向 UI。

## 架构 (Architecture)

```
Agent (LLM) → A2UI Generator (生成器) → Transport (SSE/WS/A2A 传输层)
                                             ↓
Client (流读取器) → Message Parser (解析器) → Renderer (渲染器) → Native UI (原生 UI)
```

![端到端数据流](/assets/a2ui/end-to-end-data-flow.png)

## 消息格式 (Message Format)

A2UI 定义了一系列描述 UI 的 JSON 消息。在流式传输时，这些消息通常格式化为 **JSON Lines (JSONL)**，其中每一行都是一个完整的 JSON 对象。

=== "v0.8"

    ```jsonl
    {
      "surfaceUpdate": {
        "surfaceId": "main",
        "components": [...]
      }
    }
    {
      "dataModelUpdate": {
        "surfaceId": "main",
        "contents": [
          {
            "key": "user",
            "valueMap": [
              { "key": "name", "valueString": "Alice" }
            ]
          }
        ]
      }
    }
    {
      "beginRendering": {
        "surfaceId": "main",
        "root": "root-component"
      }
    }
    ```

=== "v0.9"

    ```jsonl
    {
      "version": "v0.9",
      "createSurface": {
        "surfaceId": "main",
        "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json"
      }
    }
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "main",
        "components": [...]
      }
    }
    {
      "version": "v0.9",
      "updateDataModel": {
        "surfaceId": "main",
        "path": "/user",
        "value": { "name": "Alice" }
      }
    }
    ```

**为什么要用这种格式？**

一系列自包含的 JSON 对象对流式传输非常友好，易于 LLM 增量生成，并且对错误具有鲁棒性。

## 生命周期示例：餐厅预订 (Lifecycle Example: Restaurant Booking)

**用户：** "帮我预订明天晚上 7 点的两人桌"

=== "v0.8"

    **1. 智能体定义 UI 结构：**

    ```json
    {
      "surfaceUpdate": {
        "surfaceId": "booking",
        "components": [
          {
            "id": "root",
            "component": {
              "Column": {
                "children": {
                  "explicitList": ["header", "guests-field", "submit-btn"]
                }
              }
            }
          },
          {
            "id": "header",
            "component": {
              "Text": {
                "text": { "literalString": "确认预订" },
                "usageHint": "h1"
              }
            }
          },
          {
            "id": "guests-field",
            "component": {
              "TextField": {
                "label": { "literalString": "人数" },
                "text": { "path": "/reservation/guests" }
              }
            }
          },
          {
            "id": "submit-btn",
            "component": {
              "Button": {
                "child": "submit-text",
                "action": {
                  "name": "confirm",
                  "context": [
                    { "key": "details", "value": { "path": "/reservation" } }
                  ]
                }
              }
            }
          }
        ]
      }
    }
    ```

    **2. 智能体填充数据：**

    ```json
    {
      "dataModelUpdate": {
        "surfaceId": "booking",
        "path": "/reservation",
        "contents": [
          { "key": "datetime", "valueString": "2025-12-16T19:00:00Z" },
          { "key": "guests", "valueString": "2" }
        ]
      }
    }
    ```

    **3. 智能体发出渲染信号：**

    ```json
    {
      "beginRendering": {
        "surfaceId": "booking",
        "root": "root"
      }
    }
    ```

    **4. 用户将人数修改为 "3"** → 客户端自动更新 `/reservation/guests`

    **5. 用户点击 "确认"** → 客户端发送 Action：

    ```json
    {
      "userAction": {
        "name": "confirm",
        "surfaceId": "booking",
        "context": {
          "details": {
            "datetime": "2025-12-16T19:00:00Z",
            "guests": "3"
          }
        }
      }
    }
    ```

    **6. 智能体响应** → 更新 UI 或发送：

    ```json
    { "deleteSurface": { "surfaceId": "booking" } }
    ```

=== "v0.9"

    **1. 智能体创建 Surface：**

    ```json
    {
      "version": "v0.9",
      "createSurface": {
        "surfaceId": "booking",
        "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json"
      }
    }
    ```

    **2. 智能体定义 UI 结构：**

    ```json
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "booking",
        "components": [
          {
            "id": "root",
            "component": "Column",
            "children": ["header", "guests-field", "submit-btn"]
          },
          {
            "id": "header",
            "component": "Text",
            "text": "确认预订",
            "variant": "h1"
          },
          {
            "id": "guests-field",
            "component": "TextField",
            "label": "人数",
            "value": { "path": "/reservation/guests" }
          },
          {
            "id": "submit-btn",
            "component": "Button",
            "child": "submit-text",
            "variant": "primary",
            "action": {
              "event": {
                "name": "confirm",
                "context": {
                  "details": { "path": "/reservation" }
                }
              }
            }
          }
        ]
      }
    }
    ```

    **3. 智能体填充数据：**

    ```json
    {
      "version": "v0.9",
      "updateDataModel": {
        "surfaceId": "booking",
        "path": "/reservation",
        "value": {
          "datetime": "2025-12-16T19:00:00Z",
          "guests": "2"
        }
      }
    }
    ```

    **4. 用户将人数修改为 "3"** → 客户端自动更新 `/reservation/guests`

    **5. 用户点击 "确认"** → 客户端发送 Action：

    ```json
    {
      "version": "v0.9",
      "action": {
        "name": "confirm",
        "surfaceId": "booking",
        "context": {
          "details": {
            "datetime": "2025-12-16T19:00:00Z",
            "guests": "3"
          }
        }
      }
    }
    ```

    **6. 智能体响应** → 更新 UI 或发送：

    ```json
    {
      "version": "v0.9",
      "deleteSurface": { "surfaceId": "booking" }
    }
    ```

## 传输层选项 (Transport Options)

A2UI 与传输层无关 —— 任何能够传递 JSON 消息的机制都可以工作：

- **[A2A 协议](https://a2a-protocol.org/)**: 标准化的智能体间通信，也用于智能体到 UI 的传递
- **[AG UI](https://docs.ag-ui.com/)**: 双向、实时的智能体-UI 协议
- **REST / HTTP**: 简单的请求-响应，或用于单向流式传输的 Server-Sent Events (SSE)
- **WebSocket**: 持久双向连接，非常适合实时更新和用户操作
- **任何其他传输方式**: gRPC、消息队列、自定义协议 —— 只要能承载 JSON，就可以工作

有关实现细节，请参阅 [传输层 (transports)](transports.zh.md)。

## 渐进式渲染 (Progressive Rendering)

与其等待生成整个响应后再向用户展示，不如将响应块在生成时流式传输给客户端，并进行渐进式渲染。

用户可以看到 UI 实时构建的过程，而不是盯着加载动画。

## 错误处理 (Error Handling)

- **格式错误的消息：** 跳过并继续，或将错误发送回智能体进行纠正
- **网络中断：** 显示错误状态，重新连接，智能体重新发送或恢复

## 性能 (Performance)

- **批处理：** 缓冲 16ms 的更新，然后批量渲染
- **Diff 算法：** 比较新旧组件，仅更新已更改的属性
- **细粒度更新：** 仅更新 `/user/name` 而不是整个 `/` 模型
