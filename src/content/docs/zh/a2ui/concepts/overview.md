---
title: 核心概念
---
# 核心概念

本章节解释了 A2UI 的基础架构。理解这些概念将帮助您构建有效的 Agent 驱动界面。

## 宏观架构

A2UI 围绕三个核心理念构建：

1. **流式消息 (Streaming Messages)**：UI 更新以一系列 JSON 消息的形式从 Agent 流向客户端。
2. **声明式组件 (Declarative Components)**：UI 被描述为数据，而不是通过代码编写。
3. **数据绑定 (Data Binding)**：UI 结构与应用状态分离，从而实现响应式更新。

## 关键主题

### [数据流 (Data Flow)](data-flow.zh.md)
消息如何从 Agent 传输到渲染后的 UI。包括餐厅预订流程的完整生命周期示例、传输选项（SSE、WebSockets、A2A）、渐进式渲染和错误处理。

### [组件结构 (Component Structure)](components.zh.md)
A2UI 用于表示组件层级的**邻接表模型 (adjacency list model)**。了解为什么扁平列表优于嵌套树、如何使用静态与动态子组件，以及增量更新的最佳实践。

### [数据绑定 (Data Binding)](data-binding.zh.md)
组件如何使用 JSON Pointer 路径连接到应用状态。涵盖响应式组件、动态列表、输入绑定，以及使 A2UI 强大的结构与状态分离机制。

## 消息类型

=== "v0.8 (稳定版)"

    - **`surfaceUpdate`**：定义或更新 UI 组件
    - **`dataModelUpdate`**：更新应用状态
    - **`beginRendering`**：通知客户端开始渲染
    - **`deleteSurface`**：移除 UI Surface

=== "v0.9 (草案)"

    - **`createSurface`**：创建一个新的 Surface 并指定其 Catalog
    - **`updateComponents`**：在 Surface 中添加或更新 UI 组件
    - **`updateDataModel`**：更新应用状态
    - **`deleteSurface`**：移除 UI Surface

    v0.9 将 Surface 创建与渲染分离 —— `createSurface` 取代了 `beginRendering` 以及 `surfaceUpdate` 中的隐式 Surface 创建。所有消息都包含 `version` 字段。

有关完整的技术细节，请参阅 [消息参考 (Message Reference)](../4-reference/messages.zh.md)。
