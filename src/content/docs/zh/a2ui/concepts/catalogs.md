---
title: A2UI Catalog (组件库)
---
# A2UI Catalog (组件库)

## 概述 (Overview)

本指南定义了 A2UI Catalog 的架构，并提供了实现路线图。它解释了 Catalog Schema 的结构，概述了使用预构建的 "Basic Catalog" 与定义特定于应用程序的 Catalog 的策略，并详细介绍了 Catalog 协商、版本控制和运行时验证的技术协议。

## Catalog 定义 (Catalog Definition)

Catalog 是一个 [JSON Schema 文件](../4-reference/specification/v0_9/json/client_capabilities.json#L62C5-L95C6)，列出了智能体 (Agent) 可以用来通过服务端驱动 UI (Server-driven UI) 定义 A2UI Surface 的组件 (Component)、函数 (Function) 和主题 (Theme)。智能体发送的所有 A2UI JSON 都会根据所选的 Catalog 进行验证。

[Catalog JSON Schema](../4-reference/specification/v0_9/json/client_capabilities.json#L62C5-L95C6) 如下：

```json
{
  "Catalog": {
    "type": "object",
    "description": "组件和函数定义的集合。",
    "properties": {
      "catalogId": {
        "type": "string",
        "description": "此 Catalog 的唯一标识符。"
      },
      "components": {
        "type": "object",
        "description": "此 Catalog 支持的 UI 组件定义。",
        "additionalProperties": {
          "$ref": "https://json-schema.org/draft/2020-12/schema"
        }
      },
      "functions": {
        "type": "array",
        "description": "此 Catalog 支持的函数定义。",
        "items": {
          "$ref": "#/$defs/FunctionDefinition"
        }
      },
      "theme": {
        "title": "A2UI 主题",
        "description": "定义 A2UI 主题属性库的 Schema。",
        "type": "object",
        "additionalProperties": {
          "$ref": "https://json-schema.org/draft/2020-12/schema"
        }
      }
    },
    "required": [
      "catalogId"
    ],
    "additionalProperties": false
  }
}
```

## Catalog 策略 (Catalog Strategy)

每个 A2UI Surface 均由 Catalog 驱动。Catalog 只是一个 JSON Schema 文件，它告诉智能体有哪些组件、函数和主题可供使用。

无论您是在构建简单的原型还是复杂的生产应用程序，要求都是一样的：您必须提供一个 Catalog 定义，智能体使用它来表达 UI。

### Basic Catalog (基础组件库)

为了帮助开发人员快速入门，A2UI 团队维护了 [Basic Catalog](../4-reference/specification/v0_9/json/basic_catalog.json)。

这是一个预定义的 Catalog 文件，包含了一组标准的通用组件（Button、Input、Card）和函数。它不是一种特殊的 Catalog “类型”；它只是我们已经编写好并提供开源渲染器的 Catalog 版本。

Basic Catalog 允许您引导应用程序或验证 A2UI 概念，而无需从头编写自己的 Schema。它被有意设计得非常精简，以便不同的渲染器都能轻松实现。

由于 A2UI 设计用于让 LLM 在设计时或运行时生成 UI，我们认为可移植性并不要求在多个客户端之间使用标准化的 Catalog；LLM 可以为每个单独的前端解释相应的 Catalog。

[查看 A2UI v0.9 Basic Catalog](../4-reference/specification/v0_9/json/basic_catalog.json)

### 定义您自己的 Catalog (Defining Your Own Catalog)

虽然 Basic Catalog 对于起步很有用，但大多数生产应用程序都会定义自己的 Catalog，以反映其特定的设计系统。

通过定义自己的 Catalog，您可以限制智能体仅使用应用程序中存在的组件和视觉语言，而不是通用的输入框或按钮。这个 Catalog 可以完全从头开始构建，也可以从 Basic Catalog 导入定义以节省时间（例如，在定义您独特的 Card 组件时使用 Basic Catalog 的 Text 定义）。

为了简单起见，我们建议构建直接反映客户端设计系统的 Catalog，而不是尝试通过适配器将 Basic Catalog 映射到其上。由于 A2UI 是为 GenUI 设计的，我们预计 LLM 可以为不同的客户端解释不同的 Catalog。

[查看 Rizzcharts Catalog 示例](../samples/agent/adk/rizzcharts/rizzcharts_catalog_definition.json)

### 建议 (Recommendations)

| 使用场景                             | 建议                                                                 | 工作量                         |
| :---------------------------------- | :----------------------------------------------------------------------------- | :----------------------------- |
| 向成熟的前端添加 A2UI    | 定义一个镜像您现有设计系统的 Catalog。                     | 中等                         |
| 向新项目/全新应用添加 A2UI | 从 Basic Catalog 开始，然后随着应用的发展演变为您自己的 Catalog | 低（假设渲染器已存在） |

## 构建 Catalog (Building a Catalog)

Catalog 是一个符合 [Catalog schema](../4-reference/specification/v0_9/json/client_capabilities.json#L62C5-L95C6) 的 JSON Schema 文件，定义了智能体在构建 Surface 时可以使用的组件、主题和函数。

### 示例：最小化 Catalog (A Minimal Catalog)

这是一个定义了单个组件的简单 Catalog。

```json
{
  "$id": "https://github.com/.../hello_world/v1/catalog.json",
  "components": {
    "HelloWorldBanner": {
      "type": "object",
      "description": "一个简单的横幅问候。",
      "properties": {
        "message": {
          "type": "string",
          "description": "横幅文本。"
        },
        "backgroundColor": {
          "type": "string",
          "default": "#f0f0f0"
        }
      },
      "required": [
        "message"
      ]
    }
  }
}
```

当智能体使用该 Catalog 时，它会生成严格符合该结构的 Payload：

```json
[
  {
    "version": "v0.9",
    "createSurface": {
      "surfaceId": "hello-world-surface",
      "catalogId": "https://github.com/.../hello_world/v1/catalog.json"
    }
  },
  {
    "version": "v0.9",
    "updateComponents": {
      "surfaceId": "hello-world-surface",
      "components": [
        {
          "id": "root",
          "component": "HelloWorldBanner",
          "message": "Hello, world! Welcome to your first catalog.",
          "backgroundColor": "#4CAF50"
        }
      ]
    }
  }
]
```

### 独立 Catalog (Freestanding Catalogs)

A2UI Catalog 必须是独立的（不引用外部文件），以简化 LLM 推理和依赖管理。

虽然最终的 Catalog 必须是独立的，但您仍然可以在本地开发期间使用指向外部文档的 JSON Schema `$ref` 模块化地编写 Catalog。在分发 Catalog 之前，请运行 `scripts/build_catalog.py` 将所有外部文件引用打包成一个独立的 JSON Schema 文件：

```bash
uv run scripts/build_catalog.py <path-to-your-catalog.json>
```

### 组合与导入 (Composition & Imports)

您不必从头定义所有内容。您可以定义一个 Catalog，它使用来自 Basic 或其他 Catalog 的现有组件，并重用现有的渲染逻辑。

#### 示例：扩展 Basic Catalog

此 Catalog 导入了 Basic Catalog 中的所有元素，并添加了一个新的 `SuggestionChips` 组件。

```json
{
  "$id": "https://github.com/.../hello_world_with_all_basic/v1/catalog.json",
  "components": {
    "allOf": [
      { "$ref": "basic_catalog_definition.json#/components" },
      {
        "SuggestionChips": {
          "type": "object",
          "description": "建议提示列表",
          "properties": {
            "suggestions": {
              "type": "array",
              "description": "建议的提示文本。"
            }
          },
          "required": [ "suggestions" ]
        }
      }
    ]
  }
}
```

**在发布之前，请务必运行 `scripts/build_catalog.py` 以解析外部 $ref。**

#### 示例：精选组件 (Cherry-picking Components)

此 Catalog 仅从 Basic Catalog 导入了 `Text`，以构建一个简单的 Popup Surface。

```json
{
  "$id": "https://github.com/.../hello_world_with_some_basic/v1/catalog.json",
  "components": {
    "allOf": [
      { "$ref": "basic_catalog.json#/components/Text" },
      {
        "Popup": { 
          "type": "object",
          "description": "显示图标和文本的模态叠加层。",
          "properties": {
            "text": { "$ref": "common_types.json#/$defs/ComponentId" }
          },
          "required": [ "text" ]
        }
      }
    ]
  }
}
```

**在发布之前，请务必运行 `scripts/build_catalog.py` 以解析外部 $ref。**

### 实现渲染器 (Implementing Renderers)

客户端渲染器通过将 Schema 定义映射到实际代码来实现 Catalog。

Hello World Catalog 的 TypeScript 渲染器示例：

```typescript
import { Catalog, DEFAULT_CATALOG } from '@a2ui/angular'; 
import { inputBinding } from '@angular/core'; 

export const RIZZ_CHARTS_CATALOG = {   
  ...DEFAULT_CATALOG, // 包含基础 Catalog   
  HelloWorldBanner: {     
    type: () => import('./hello_world_banner').then((r) => r.HelloWorldBanner),     
    bindings: ({ properties }) => [       
      inputBinding('message', () => ('message' in properties && properties['message']) || undefined)
    ],   
  }, 
} as Catalog;
```

以及 `hello_world_banner` 的实现：

```typescript
import { DynamicComponent } from '@a2ui/angular';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'hello-world-banner',
  imports: [], 
  template: `
    <div>
      <h2>Hello World 横幅</h2>
      <p>{{ message }}</p>
    </div>
  `,
})
export class HelloWorldBanner extends DynamicComponent {
  @Input() message?: string;
}
```

您可以在 [Rizzcharts 演示](../samples/client/angular/projects/rizzcharts/src/a2ui-catalog/catalog.ts)中看到客户端渲染器的运行示例。

## A2UI Catalog 协商 (Negotiation)

由于客户端和智能体可以支持多个 Catalog，它们必须通过 Catalog 协商握手来商定使用哪个 Catalog。

### 第 1 步：智能体宣告其支持的 Catalog（可选）

智能体可以可选地宣告它能够“交流”哪些 Catalog（例如，在 A2A Agent Card 中）。这是信息性的；它帮助客户端了解智能体是否支持其特定功能，但客户端不必使用它。

A2A AgentCard 宣告智能体支持 Basic 和 Rizzcharts Catalog 的示例：

```json
{
  "name": "电子商务仪表板智能体",
  "description": "此智能体可视化电子商务数据...",
  "capabilities": {
    "extensions": [
      {
        "uri": "https://a2ui.org/a2a-extension/a2ui/v0.8",
        "description": "使用 A2UI JSON 格式提供智能体驱动的 UI。",
        "params": {
          "supportedCatalogIds": [
            "https://a2ui.org/specification/v0_9/basic_catalog.json",
            "https://github.com/.../rizzcharts_catalog_definition.json"
          ]
        }
      }
    ]
  }
}
```

### 第 2 步：客户端宣告其支持的 Catalog（必需）

客户端在每条消息的元数据中向智能体发送按首选项排序的 `supportedCatalogIds` 列表。这告诉智能体客户端目前准备好渲染什么。

元数据中包含 `supportedCatalogIds` 的 A2A 消息示例：

```json
{
  "parts": [
    {
      "text": "我航班的当前状态是什么？"
    }
  ],
  "metadata": {
    "a2uiClientCapabilities": {
      "supportedCatalogIds": [
        "https://a2ui.org/specification/v0_9/basic_catalog.json",
        "https://github.com/.../rizzcharts_catalog_definition.json"
      ]
    }
  }
}
```

### 第 3 步：智能体选择

当智能体创建一个新的 Surface 时，它会从客户端的 `supportedCatalogIds` 列表中选择最佳匹配。此选择在该 Surface 的生命周期内是锁定的。如果找不到兼容的 Catalog，智能体将不会发送 UI。

智能体定义 Surface 中使用的 `catalogId` 的 A2UI 消息示例：

```json
{
  "createSurface": {
    "surfaceId": "salesDashboard",
    "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json"
  }
}
```

## Catalog 命名与版本控制 (Naming & Versioning)

A2UI 组件库需要版本控制，因为 Catalog 定义通常是在编译时内置的，因此智能体生成的内容与客户端能够渲染的内容之间的任何不匹配都会导致 UI 崩溃。

### CatalogId 命名规范

`catalogId` 是用于客户端和智能体之间协商的唯一文本标识符。

* **格式**：虽然 `catalogId` 在技术上是一个字符串，但 A2UI 的惯例是使用 **URI** (例如 `https://example.com/catalogs/mysurface/v1/catalog.json`)。
* **目的**：我们使用 URI 是为了使 ID 全局唯一，并方便开发人员在浏览器中检查。
* **无运行时获取**：此 URI 并不意味着智能体或客户端在运行时下载 Catalog。**Catalog 定义必须预先（在编译/部署时）为智能体和客户端所知**。URI 仅充当稳定的标识符。

### 版本控制指南

与标准的 JSON 解析器（通常会安全地忽略多余数据）不同，A2UI 需要严格的版本控制以防止语义错误。如果客户端因为不认识而静默丢弃了一个新组件（如新的 "Itinerary" 组件），用户就会错过关键信息。

为了确保智能体仅生成客户端能够完全渲染的 UI，任何结构性更改——甚至是纯粹添加性的更改——都需要一个新的 Catalog 版本。这由 A2UI JSON Schema 强制执行，该 Schema 通常不允许出现未识别的属性。

* **结构性更改（需要新版本）**：任何改变 A2UI JSON Payload 语义含义的更改都需要一个新的 Catalog 版本。这确保了智能体永远不会发送客户端无法渲染的组件。以下情况需要新的 Catalog 版本：
    * **添加新组件**：(例如，添加 `FacePile` 或 `Itinerary`)。
    * **添加新属性**：即使是可选属性，如果智能体生成了它，就期望它被渲染。
    * **重命名/删除字段**：这些是标准的破坏性更改。

* **元数据更改（允许保持相同版本）**：只有当更改对生成的 JSON 结构或渲染器的行为没有影响时，才可以保持相同的 Catalog 版本。以下情况可以保持版本不变：
    * 更新 `description` 字段（以帮助 LLM 更好地理解组件）。
    * 修复注释或文档中的拼写错误。

### 带有 CatalogId 的版本控制

我们建议在 `catalogId` 中包含版本号。这允许使用 A2UI Catalog 协商在迁移期间同时支持多个版本，确保零停机时间。

**推荐模式：**

| 更改类型  | URI 示例                    | 描述                                                        |
| :----------- | :----------------------------- | :----------------------------------------------------------------- |
| **当前版本**  | .../rizzcharts/v1/catalog.json | 稳定的、生产环境的 Schema。                                     |
| **破坏性更改** | .../rizzcharts/v2/catalog.json | 引入重命名组件或结构性更改的新 Schema。 |

### 处理迁移

要在不中断活动智能体的情况下升级 Catalog，请使用 A2UI Catalog 协商：

1. **客户端更新**：客户端更新其 `supportedCatalogIds` 列表，以同时包含旧版本和新版本（例如 [".../v2/...", ".../v1/..."]）。
2. **智能体更新**：使用 v2 Schema 重新构建智能体。当它们看到客户端支持 v2 时，会优先选择它。
3. **遗留支持**：尚未重新构建的旧智能体将继续与客户端列表中的 v1 匹配，确保它们保持功能正常。

## A2UI Schema 验证与回退 (Validation & Fallback)

为了确保稳定的用户体验，A2UI 采用了两阶段验证策略。这种“深度防御”方法可以尽早捕获错误，同时确保客户端在面对意外 Payload 时保持鲁棒性。

### 两阶段验证

1. **智能体侧（发送前）**：在传输任何 UI Payload 之前，智能体运行时会根据 Catalog 定义验证生成的 JSON。
   * 目的：从源头捕获幻觉属性或格式错误的结构。
   * 结果：如果验证失败，智能体可以尝试修复或重新生成 A2UI JSON，或者在对话式应用中优雅降级（如回退到文本）。
2. **客户端侧**：收到 Payload 后，客户端库会根据其本地的 Catalog 定义验证 JSON。
   * 目的：安全性和稳定性。这确保了在用户设备上执行的代码严格符合预期契约，防止版本不匹配或受损的智能体输出。
   * 结果：此处的失败会通过 “error” 客户端消息报告给智能体。

### 优雅降级 (Graceful Degradation)

即使 Payload 通过了 Schema 验证，渲染器仍可能遇到运行时问题（例如，缺少资源、尚未加载组件实现或平台特定的限制）。

客户端在遇到这些错误时不应崩溃，而应采用优雅降级：

* **未知组件**：如果组件在 Schema 中被识别但在渲染器中未实现，则渲染一个“安全”的回退（例如，带有组件调试名称的通用卡片）或完全跳过该特定节点的渲染。
* **文本回退**：如果整个 Surface 渲染失败，则显示原始文本描述（如果可用）或通用错误消息：*“此界面无法显示。”*

### 客户端到服务端的错误报告

当客户端检测到验证错误或运行时失败时，它可以将其报告给智能体。这允许智能体系记录失败信息供开发人员使用，或调整其未来的行为。

客户端使用标准的 A2UI 客户端到服务端事件 Schema 发送 `VALIDATION_FAILED` 事件。

客户端报告缺少必填字段的示例：

```json
{
  "version": "v0.9",
  "error": {
    "code": "VALIDATION_FAILED",
    "surfaceId": "flight-status-card-123",
    "path": "/components/FlightCard/flightNumber",
    "message": "组件 'FlightCard' 中缺少必填属性 'flightNumber'。"
  }
}
```

## 内联 Catalog (Inline Catalogs)

支持客户端在运行时发送内联 Catalog，但不建议在生产环境中使用。有关它们的更多详情可以在 [此处](../4-reference/specification/v0_9/docs/a2ui_protocol.zh.md#client-capabilities--metadata) 找到。
