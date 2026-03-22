---
title: A2UI 渲染器实现指南
---
# A2UI 渲染器实现指南

本文档概述了 A2UI 协议新渲染器实现所需的功能。它旨在为构建新渲染器（例如 React、Flutter、iOS 等）的开发人员提供指导。

> **版本说明**
>     本指南主要描述 v0.8 的消息流。v0.9 重命名了多条消息（`surfaceUpdate` → `updateComponents`，`dataModelUpdate` → `updateDataModel`，`beginRendering` → `createSurface`），并使用了更扁平的组件格式。详情请参阅 [v0.9 规范](../4-reference/specification/v0.9-a2ui.zh.md)。

## Web 渲染器：使用 `@a2ui/web-lib` (`web_core`)

如果您正在为 Web 构建渲染器（React、Vue、Svelte 等），则无需从头开始实现消息处理、状态管理或 Schema 验证。**[`@a2ui/web-lib`](https://github.com/google/A2UI/tree/main/renderers/web_core)** 包 (`web_core`) 提供了 Lit、Angular 和 React 渲染器共享的所有框架无关逻辑。

### `web_core` 提供的功能

| 模块 | 功能 |
|--------|-------------|
| **`MessageProcessor`** | 处理 A2UI JSONL 流，分发消息，管理 Surface 生命周期 |
| **`SurfaceModel` / `SurfaceGroupModel`** | Surface、组件和数据模型的状态管理 |
| **`DataModel` / `DataContext`** | 数据绑定解析、基于路径的查找、模板列表渲染 |
| **`ComponentModel`** | 组件树状态，邻接表 → 树结构解析 |
| **类型与 Schema** | 所有 A2UI 组件、基元、颜色、样式的 TypeScript 类型，以及 JSON Schema 验证 |
| **表达式解析器** | 客户端函数求值 (v0.9) |

### 维护的渲染器如何使用它

所有三个 Web 渲染器都遵循相同的模式——`web_core` 处理协议，渲染器处理 UI：

```typescript
// 类型 —— 所有渲染器共享
import type * as Types from '@a2ui/web_core/types/types';
import type * as Primitives from '@a2ui/web_core/types/primitives';

// v0.8: 消息处理和状态
import { A2uiMessageProcessor } from '@a2ui/web_core/data/model-processor';

// v0.9: 消息处理、Surface、Catalog
import { MessageProcessor } from '@a2ui/web_core/v0_9';
import { SurfaceModel } from '@a2ui/web_core/v0_9';

// 样式和布局助手
import * as Styles from '@a2ui/web_core/styles/index';
```

您的渲染器只需要：

1. **将 A2UI 组件类型映射到您框架的组件**（例如 `Text` → `<p>`，`Button` → `<button>`）
2. **订阅 `web_core` 的状态更改**并重新渲染
3. **将用户 Action 转发**回 `MessageProcessor`

有关此模式的运行示例，请参阅 [React 渲染器](https://github.com/google/A2UI/tree/main/renderers/react)、[Lit 渲染器](https://github.com/google/A2UI/tree/main/renderers/lit) 和 [Angular 渲染器](https://github.com/google/A2UI/tree/main/renderers/angular)。

### 版本支持

`web_core` 导出 v0.8 和 v0.9 的 API：

- `@a2ui/web_core/v0_8` 或 `@a2ui/web_core` (默认) —— 稳定版 v0.8
- `@a2ui/web_core/v0_9` —— 带有 `createSurface`、自定义 Catalog、客户端函数的 v0.9
- `@a2ui/web_core/v0_9/basic_catalog` —— v0.9 基础 Catalog 表达式解析器和内置函数

> **从 `web_core` 开始**
>     如果不使用 `web_core` 构建 Web 渲染器，意味着需要重新实现约 3,000 行的消息处理、状态管理和 Schema 验证代码。除非您有特定的理由要背离此路径，否则请使用它。

---

## I. 核心协议实现清单

本节详细介绍了 A2UI 协议的基本机制。符合标准的渲染器必须实现这些系统，以成功解析服务端流、管理状态并处理用户交互。

### 消息处理与状态管理

- **JSONL 流解析**：实现一个解析器，能够逐行读取流响应，并将每一行解码为一个独立的 JSON 对象。
- **消息分发器**：创建一个分发器来识别消息类型（`beginRendering`、`surfaceUpdate`、`dataModelUpdate`、`deleteSurface`）并将其路由到正确的处理程序。
- **Surface 管理**：
  - 实现一个数据结构来管理多个 UI Surface，每个 Surface 由其 `surfaceId` 标识。
  - 处理 `surfaceUpdate`：在指定 Surface 的组件缓冲区中添加或更新组件。
  - 处理 `deleteSurface`：移除指定的 Surface 及其所有相关数据和组件。
- **组件缓冲（邻接表）**：
  - 为每个 Surface 维护一个组件缓冲区（例如 `Map<String, Component>`），通过其 `id` 存储所有组件定义。
  - 能够通过解析容器组件中的 `id` 引用（`children.explicitList`、`child`、`contentChild` 等），在渲染时重建 UI 树。
- **数据模型存储**：
  - 为每个 Surface 维护一个独立的数据模型存储（例如 JSON 对象或 `Map<String, any>`）。
  - 处理 `dataModelUpdate`：更新指定 `path` 处的数据模型。`contents` 将采用邻接表格式（例如 `[{ "key": "name", "valueString": "Bob" }]`）。

### 渲染逻辑

- **渐进式渲染控制**：
  - 缓冲所有传入的 `surfaceUpdate` 和 `dataModelUpdate` 消息，不立即渲染。
  - 处理 `beginRendering`：此消息作为执行 Surface 初始渲染并设置根组件 ID 的明确信号。
    - 从指定的 `root` 组件 ID 开始渲染。
    - 如果提供了 `catalogId`，确保使用相应的组件 Catalog（如果省略，则默认为标准 Catalog）。
    - 应用此消息中提供的任何全局 `styles`（例如 `font`、`primaryColor`）。
- **数据绑定解析**：
  - 为组件属性中的 `BoundValue` 对象实现解析器。
  - 如果仅存在 `literal*` 值（`literalString`、`literalNumber` 等），则直接使用它。
  - 如果仅存在 `path`，则根据 Surface 的数据模型对其进行解析。
  - 如果 `path` 和 `literal*` 同时存在，首先使用字面量值更新 `path` 处的数据模型，然后将组件属性绑定到该 `path`。
- **动态列表渲染**：
  - 对于具有 `children.template` 的容器，迭代 `template.dataBinding` 处的数据列表（该绑定解析为数据模型中的列表）。
  - 对于数据列表中的每一项，渲染 `template.componentId` 指定的组件，并使该项的数据在模板内的相对数据绑定中可用。

### 客户端到服务端的通信

- **事件处理**：
  - 当用户与定义了 `action` 的组件交互时，构造一个 `userAction` 负载。
  - 根据数据模型解析 `action.context` 中的所有数据绑定。
  - 将完整的 `userAction` 对象发送到服务端事件处理端点。
- **客户端能力上报**：
  - 在发送到服务端的 **每一条** A2A 消息（作为元数据的一部分）中，包含一个 `a2uiClientCapabilities` 对象。
  - 该对象应通过 `supportedCatalogIds` 宣告您的客户端支持的组件 Catalog（例如，包含标准 0.8 Catalog 的 URI）。
  - 如果服务端支持，可选择提供 `inlineCatalogs` 以实现自定义、即时的组件定义。
- **错误报告**：实现一种机制，向服务端发送 `error` 消息，以报告任何客户端错误（例如数据绑定失败、未知的组件类型）。

## II. 标准组件 Catalog 清单

为了确保跨平台的一致用户体验，A2UI 定义了一套标准组件。您的客户端应将这些抽象定义映射到其对应的原生 UI 小部件。

### 基础内容

- **Text**：渲染文本内容。必须支持 `text` 上的数据绑定以及用于样式的 `usageHint`（h1-h5, body, caption）。
- **Image**：渲染来自 URL 的图像。必须支持 `fit`（cover, contain 等）和 `usageHint`（avatar, hero 等）属性。
- **Icon**：渲染 Catalog 中指定的标准集合中的预定义图标。
- **Video**：为给定 URL 渲染视频播放器。
- **AudioPlayer**：为给定 URL 渲染音频播放器，可选择包含说明。
- **Divider**：渲染视觉分隔线，支持 `horizontal`（水平）和 `vertical`（垂直）轴。

### 布局与容器

- **Row**：水平排列子组件。必须支持 `distribution`（justify-content）和 `alignment`（align-items）。子组件可以具有 `weight` 属性以控制 flex-grow 行为。
- **Column**：垂直排列子组件。必须支持 `distribution` 和 `alignment`。子组件可以具有 `weight` 属性以控制 flex-grow 行为。
- **List**：渲染可滚动的项目列表。必须支持 `direction`（`horizontal`/`vertical`）和 `alignment`。
- **Card**：一个在视觉上对子组件内容进行分组的容器，通常带有边框、圆角和/或阴影。具有单个 `child`。
- **Tabs**：显示一组选项卡的容器。包含 `tabItems`，其中每个项目都有一个 `title` 和一个 `child`。
- **Modal**：出现在主内容顶部的对话框。它由 `entryPointChild`（例如按钮）触发，并在激活时显示 `contentChild`。

### 交互与输入组件

- **Button**：一个可点击的元素，触发 `userAction`。必须能够包含一个 `child` 组件（通常是 Text 或 Icon），并可根据 `primary` 布尔值改变样式。
- **CheckBox**：一个可以切换的复选框，反映一个布尔值。
- **TextField**：文本输入字段。必须支持 `label`、`text`（值）、`textFieldType`（`shortText`, `longText`, `number`, `obscured`, `date`）和 `validationRegexp`。
- **DateTimeInput**：专门用于选择日期和/或时间的输入组件。必须支持 `enableDate` 和 `enableTime`。
- **MultipleChoice**：从列表 (`options`) 中选择一个或多个选项的组件。必须支持 `maxAllowedSelections` 并将 `selections` 绑定到列表或单个值。
- **Slider**：用于从定义范围（`minValue`, `maxValue`）内选择数值 (`value`) 的滑块。
