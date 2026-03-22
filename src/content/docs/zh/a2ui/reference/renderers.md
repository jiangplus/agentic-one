---
title: Renderers (Client Libraries)
---
# Renderers (Client Libraries)

Renderer 负责将 A2UI JSON 消息转换为不同平台的 Native UI components。

[Agent](agents.zh.md) 负责生成 A2UI 消息，而 [Transport](../2-concepts/transports.zh.md) 负责将消息传递给 Client。Client Renderer library 必须缓冲和处理 A2UI 消息，实现 A2UI Lifecycle，并渲染 Surfaces (Widgets)。

你拥有很大的灵活性，可以为 Renderer 引入自定义组件，或者构建自己的 Renderer 以支持你的 UI 组件框架。

## 维护中的 Renderer

| Renderer | 平台 | v0.8 | v0.9 | 链接 |
|----------|----------|------|------|-------|
| **React** | Web | ✅ Stable | ❌ | [代码](https://github.com/google/A2UI/tree/main/renderers/react) |
| **Lit (Web Components)** | Web | ✅ Stable | ✅ Stable | [代码](https://github.com/google/A2UI/tree/main/renderers/lit) |
| **Angular** | Web | ✅ Stable | ✅ Stable | [代码](https://github.com/google/A2UI/tree/main/renderers/angular) |
| **Flutter (GenUI SDK)** | Mobile/Desktop/Web | ✅ Stable | ✅ Stable | [文档](https://docs.flutter.dev/ai/genui) · [代码](https://github.com/flutter/genui) |
| **SwiftUI** | iOS/macOS | — | 🚧 Planned Q2 | — |
| **Jetpack Compose** | Android | — | 🚧 Planned Q2 | — |

查看 [Roadmap](../5-project/roadmap.zh.md) 了解更多信息。

## 生态系统 Renderer

社区正在为更多平台构建 A2UI Renderer：

- **[json-render](https://json-render.dev/docs/a2ui)** — Vercel 的 React 库，用于通过 Zod schemas 渲染 A2UI 目录（[对比](https://dipjyotimetia.medium.com/vercels-json-render-vs-google-s-a2ui-the-head-to-head-6f213cf1a23b)）
- **[A2UI-Android](https://github.com/lmee/A2UI-Android)** — 社区开发的 Jetpack Compose Renderer，包含 20 多个组件（~15 ⭐, v0.8）
- **[a2ui-react-native](https://github.com/sivamrudram-eng/a2ui-react-native)** — 适用于 iOS/Android 的 React Native Renderer（~9 ⭐, v0.8）

查看 **[完整生态系统 Renderer 列表](ecosystem-renderers.zh.md)** 以了解更多社区项目以及如何提交你自己的项目。

## Renderer 工作原理

```
A2UI JSON → Renderer → Native Components → 你的应用
```

1. 从 Transport **接收** A2UI 消息
2. **解析** JSON 并根据 Schema 进行验证
3. 使用平台 **Native Components** 进行渲染
4. 根据你的应用 **Theme** 进行样式设置

## 使用 Renderer

参考所选 Renderer 的设置指南，开始将 A2UI 集成到你的应用中：

- **[React](../3-how-to/client-setup.zh.md#react)**
- **[Lit (Web Components)](../3-how-to/client-setup.zh.md#web-components-lit)**
- **[Angular](../3-how-to/client-setup.zh.md#angular)**
- **[Flutter (GenUI SDK)](../3-how-to/client-setup.zh.md#flutter-genui-sdk)**

## 构建 Renderer

想要为你的平台构建 Renderer 吗？

- 查看 [Roadmap](../5-project/roadmap.zh.md) 了解计划中的框架。
- 参考现有的 Renderer 模式。
- 查看我们的 [Renderer 开发指南](../3-how-to/renderer-development.zh.md) 了解实现 Renderer 的详细信息。

### 关键要求：

- 解析 A2UI JSON 消息，特别是 Adjacency list format
- 将 A2UI 组件映射到 Native Widgets
- 处理 Data binding 和 Lifecycle events
- 处理一系列增量的 A2UI 消息以构建和更新 UI
- 支持 Server 触发的更新
- 支持 User Actions

### 下一步

- **[Client 设置指南](../3-how-to/client-setup.zh.md)**：集成说明
- **[快速上手](../1-getting-started/quickstart.zh.md)**：尝试 Lit Renderer
- **[组件参考](components.zh.md)**：需要支持哪些组件
