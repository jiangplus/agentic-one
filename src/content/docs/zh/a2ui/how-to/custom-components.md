---
title: 自定义组件 Catalog
---
# 自定义组件 Catalog

通过定义 **自定义 Catalog** 来扩展 A2UI，在标准 A2UI 组件之外包含您自己的组件。

## 为什么需要自定义 Catalog？

A2UI 标准 Catalog 提供了常见的 UI 元素（按钮、文本字段等），但您的应用程序可能需要专门的组件：

- **领域特定小部件**：股票走势图、医疗图表、CAD 查看器
- **第三方集成**：Google Maps、支付表单、聊天小部件
- **品牌特定组件**：自定义日期选择器、产品卡片、仪表板

**自定义 Catalog** 是组件的集合，可以包括：
- 标准 A2UI 组件（Text、Button、TextField 等）
- 您的自定义组件（GoogleMap、StockTicker 等）
- 第三方组件

您将整个 Catalog 与客户端应用程序注册，而不是单个组件。这允许智能体和客户端在保持安全性和类型安全的同时，就共享的扩展组件集达成一致。

## 自定义 Catalog 的工作原理

1.  **客户端定义 Catalog**：您创建一个列出标准和自定义组件的 Catalog 定义。
2.  **客户端注册 Catalog**：您在客户端应用程序中注册 Catalog（及其组件实现）。
3.  **客户端宣告支持**：客户端告知智能体它支持哪些 Catalog。
4.  **智能体选择 Catalog**：智能体为给定的 UI Surface 选择一个 Catalog。
5.  **智能体生成 UI**：智能体使用该 Catalog 中的组件名称生成组件消息（v0.8 中的 `surfaceUpdate`，v0.9 中的 `updateComponents`）。

## 定义自定义 Catalog

TODO：添加针对每个平台定义自定义 Catalog 的详细指南。

**Web (Lit / Angular)：**

- 如何定义包含标准和自定义组件的 Catalog
- 如何在 A2UI 客户端注册 Catalog
- 如何实现自定义组件类

**Flutter：**

- 如何使用 GenUI 定义自定义 Catalog
- 如何注册自定义组件渲染器

**查看运行示例：**

- [Lit 示例](https://github.com/google/a2ui/tree/main/samples/client/lit)
- [Angular 示例](https://github.com/google/a2ui/tree/main/samples/client/angular)
- [Flutter GenUI 文档](https://docs.flutter.dev/ai/genui)

## 智能体端：使用自定义 Catalog 中的组件

一旦 Catalog 在客户端注册，智能体就可以在 `surfaceUpdate` 消息中使用其中的组件。

智能体通过 `beginRendering` 消息中的 `catalogId` 指定要使用的 Catalog。

TODO：添加以下示例：

- 智能体如何选择 Catalog
- 智能体如何引用 Catalog 中的自定义组件
- Catalog 版本控制的工作原理

## 数据绑定和 Action

自定义组件支持与标准组件相同的数据绑定和 Action 机制：

- **数据绑定**：自定义组件可以使用 JSON Pointer 语法将属性绑定到数据模型路径
- **Action**：自定义组件可以发出智能体接收并处理的 Action

## 安全考虑

创建自定义 Catalog 和组件时：

1. **允许列表组件**：仅在您的 Catalog 中注册您信任的组件
2. **验证属性**：始终验证来自智能体消息的组件属性
3. **清理用户输入**：如果组件接受用户输入，请在处理前进行清理
4. **限制 API 访问**：不要向自定义组件暴露敏感 API 或凭据

TODO：添加详细的安全最佳实践和代码示例。

## 下一步

- **[主题与样式](theming.zh.md)**：自定义组件的外观和感觉
- **[组件参考](../4-reference/components.zh.md)**：查看所有标准组件
- **[智能体开发](agent-development.zh.md)**：构建使用自定义组件的智能体
