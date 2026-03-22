---
title: 客户端设置指南 (Client Setup Guide)
---
# 客户端设置指南 (Client Setup Guide)

使用适用于您平台的 Renderer (渲染器) 将 A2UI 集成到您的应用程序中。

## 渲染器 (Renderers)

| 渲染器                 | 平台           | v0.8 | v0.9 | 状态            |
| ------------------------ | ------------------ | ---- | ---- | ----------------- |
| **[React](https://github.com/google/A2UI/tree/main/renderers/react)** | Web | ✅ | ❌ | ✅ 稳定 |
| **[Lit (Web Components)](https://github.com/google/A2UI/tree/main/renderers/lit)** | Web | ✅ | ✅ | ✅ 稳定 |
| **[Angular](https://github.com/google/A2UI/tree/main/renderers/angular)** | Web | ✅ | ✅ | ✅ 稳定 |
| **[Flutter (GenUI SDK)](https://docs.flutter.dev/ai/genui)** | 移动端/桌面端/Web | ✅ | ✅ | ✅ 稳定 |
| **SwiftUI**              | iOS/macOS          | —    | —    | 🚧 计划 2026 Q2 |
| **Jetpack Compose**      | Android            | —    | —    | 🚧 计划 2026 Q2 |

## 组件库 (Component Catalogs)

组件库 (Component Catalog) 是组件的集合 —— 可以是标准组件、您的自定义组件或共享库。**您的设计系统才是核心。** 您可以注册任何组件和函数的集合，A2UI 都能与之协同工作。Catalog 只是您的智能体 (Agent) 与渲染器 (Renderer) 之间的契约。

有关如何扩展或替换标准 Catalog 的信息，请参阅[自定义组件 (Custom Components)](custom-components.zh.md)。

## 共享 Web 库 (Shared Web Library)

所有 Web 渲染器（Lit, Angular, React）都共享一个共同的基础：**`@a2ui/web-lib`**。该库提供了每个 Web 渲染器所需的消息处理器 (Message Processor)、状态管理和数据绑定逻辑。每个特定框架的渲染器都构建在其之上，仅添加该框架的渲染层。

这意味着核心协议处理在各 Web 平台之间是一致的 —— 只有组件渲染方式有所不同。

## Web Components (Lit)

> ⚠️ **注意**
>
> Lit 客户端库尚未发布到 NPM。请在未来几天内再次查看。

```bash
npm install @a2ui/web-lib lit @lit-labs/signals
```

Lit 渲染器使用：

- **Message Processor**: 管理 A2UI 状态并处理传入的消息
- **`<a2ui-surface>` 组件**: 在您的应用中渲染 Surface
- **Lit Signals**: 为自动 UI 更新提供响应式状态管理

TODO: 添加经过验证的设置示例。

**查看运行示例：** [Lit shell 示例](https://github.com/google/a2ui/tree/main/samples/client/lit/shell)

## Angular

> ⚠️ **注意**
>
> Angular 客户端库尚未发布到 NPM。请在未来几天内再次查看。

```bash
npm install @a2ui/angular @a2ui/web-lib
```

Angular 渲染器提供：

- **`provideA2UI()` 函数**: 在您的应用配置中配置 A2UI
- **`Surface` 组件**: 渲染 A2UI Surface
- **`MessageProcessor` 服务**: 处理传入的 A2UI 消息

TODO: 添加经过验证的设置示例。

**查看运行示例：** [Angular restaurant 示例](https://github.com/google/a2ui/tree/main/samples/client/angular/projects/restaurant)

## React

```bash
npm install @a2ui/react @a2ui/web-lib
```

React 渲染器提供：

- **`<A2UISurface>` 组件**: 在您的 React 应用中渲染 A2UI Surface
- **`useA2UI()` Hook**: 从任何组件访问消息处理器
- **`MessageProcessor` 类**: 处理传入的 A2UI 消息（与其他 Web 渲染器共享）

**查看运行示例：** [React shell](https://github.com/google/A2UI/tree/main/samples/client/react/shell)

## Flutter (GenUI SDK)

```bash
flutter pub add flutter_genui
```

Flutter 使用 GenUI SDK，它提供原生的 A2UI 渲染。

**文档：** [GenUI SDK](https://docs.flutter.dev/ai/genui) | [GitHub](https://github.com/flutter/genui) | [GenUI Flutter 包中的 README](https://github.com/flutter/genui/blob/main/packages/genui/README.md#getting-started-with-genui)

## 连接到智能体 (Connecting to Agents)

您的客户端应用程序需要：

1. 从智能体**接收 A2UI 消息**（通过传输层）
2. 使用 Message Processor **处理消息**
3. 将用户 Action **发送回智能体**

常见的传输层选项：

- **Server-Sent Events (SSE)**: 从服务器到客户端的单向流式传输
- **WebSockets**: 双向实时通信
- **A2A 协议**: 支持 A2UI 的标准化智能体间通信

TODO: 添加传输层实现示例。

**请参阅：** [传输层指南 (Transports guide)](../2-concepts/transports.zh.md)

## 处理用户 Action (Handling User Actions)

当用户与 A2UI 组件交互时（点击按钮、提交表单等），客户端会：

1. 从组件中捕获 Action 事件
2. 解析 Action 所需的任何数据上下文 (Data Context)
3. 将 Action 发送给智能体
4. 处理智能体的响应消息

TODO: 添加 Action 处理示例。

## 错误处理 (Error Handling)

需要处理的常见错误：

- **无效的 Surface ID**: 在收到 `beginRendering` (v0.8) 或 `createSurface` (v0.9) 之前引用了 Surface
- **无效的组件 ID**: 组件 ID 在 Surface 内必须是唯一的
- **无效的数据路径**: 检查 Data Model 结构和 JSON Pointer 语法
- **Schema 验证失败**: 验证消息格式是否符合 A2UI 规范

TODO: 添加错误处理示例。

## 下一步 (Next Steps)

- **[快速入门](../1-getting-started/quickstart.zh.md)**: 尝试演示应用程序
- **[主题与样式 (Theming & Styling)](theming.zh.md)**: 自定义外观
- **[自定义组件 (Custom Components)](custom-components.zh.md)**: 扩展组件库
- **[智能体开发 (Agent Development)](agent-development.zh.md)**: 构建生成 A2UI 的智能体
- **[参考文档](../4-reference/messages.zh.md)**: 深入了解协议
