---
title: 消息类型
---
# 消息类型

本参考文档提供了所有 A2UI 消息类型的详细文档。

## 消息格式

所有 A2UI 消息都是作为 JSON Lines (JSONL) 发送的 JSON 对象。每一行包含且仅包含一条消息。

=== "v0.8 消息类型"

    - `beginRendering` — 通知客户端渲染 Surface
    - `surfaceUpdate` — 添加或更新组件
    - `dataModelUpdate` — 更新应用程序状态
    - `deleteSurface` — 移除 Surface

=== "v0.9 消息类型"

    - `createSurface` — 创建 Surface 并指定其 Catalog
    - `updateComponents` — 添加或更新组件
    - `updateDataModel` — 更新应用程序状态
    - `deleteSurface` — 移除 Surface

    所有 v0.9 消息都包含一个 `"version": "v0.9"` 字段。

---

## beginRendering (v0.8) / createSurface (v0.9)

通知客户端初始化并渲染 Surface。

=== "v0.8 — `beginRendering`"

    ### Schema

    ```typescript
    {
      beginRendering: {
        surfaceId: string;      // 必填：唯一的 Surface 标识符
        root: string;           // 必填：要渲染的根组件 ID
        catalogId?: string;     // 可选：组件 Catalog 的 URL
        styles?: object;        // 可选：样式信息
      }
    }
    ```

    ### 属性

    | 属性 | 类型 | 必填 | 描述 |
    | ----------- | ------ | -------- | --------------------------------------------------------------------------------------- |
    | `surfaceId` | string | ✅        | 此 Surface 的唯一标识符。 |
    | `root` | string | ✅        | 应作为此 Surface UI 树根节点的组件 `id`。 |
    | `catalogId` | string | ❌        | 组件 Catalog 的标识符。如果省略，默认为 v0.8 标准 Catalog。 |
    | `styles` | object | ❌        | UI 的样式信息，由 Catalog 定义。 |

    ### 示例

    ```json
    {
      "beginRendering": {
        "surfaceId": "main",
        "root": "root-component"
      }
    }
    ```

    **使用自定义 Catalog：**

    ```json
    {
      "beginRendering": {
        "surfaceId": "custom-ui",
        "root": "root-custom",
        "catalogId": "https://my-company.com/a2ui/v0.8/my_custom_catalog.json"
      }
    }
    ```

    必须在组件定义之后发送。客户端会缓冲 `surfaceUpdate` 和 `dataModelUpdate` 消息，直到收到 `beginRendering`。

=== "v0.9 — `createSurface`"

    ### Schema

    ```typescript
    {
      version: "v0.9";
      createSurface: {
        surfaceId: string;      // 必填：唯一的 Surface 标识符
        catalogId: string;      // 必填：组件 Catalog 的 URL
        theme?: object;         // 可选：主题配置
        sendDataModel?: boolean; // 可选：请求客户端发送数据模型更新
      }
    }
    ```

    ### 属性

    | 属性 | 类型 | 必填 | 描述 |
    | --------------- | ------- | -------- | --------------------------------------------------------------- |
    | `surfaceId` | string | ✅        | 此 Surface 的唯一标识符。 |
    | `catalogId` | string | ✅        | 组件 Catalog 的标识符。 |
    | `theme` | object | ❌        | 主题配置（例如 `primaryColor`）。 |
    | `sendDataModel` | boolean | ❌        | 如果为 true，客户端会将数据模型更改发送回服务端。 |

    ### 示例

    ```json
    {
      "version": "v0.9",
      "createSurface": {
        "surfaceId": "main",
        "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json"
      }
    }
    ```

    在 v0.9 中，`createSurface` 取代了 `beginRendering`。根节点由约定确定：`updateComponents` 中的一个组件必须具有 `"id": "root"`。`catalogId` 是必填项。

---

## surfaceUpdate (v0.8) / updateComponents (v0.9)

在 Surface 内添加或更新组件。

=== "v0.8 — `surfaceUpdate`"

    ### Schema

    ```typescript
    {
      surfaceUpdate: {
        surfaceId: string;        // 必填：目标 Surface
        components: Array<{       // 必填：组件列表
          id: string;             // 必填：组件 ID
          component: {            // 必填：组件数据的包装器
            [ComponentType]: {    // 必填：恰好一个组件类型
              ...properties       // 组件特定属性
            }
          }
        }>
      }
    }
    ```

    ### 属性

    | 属性 | 类型 | 必填 | 描述 |
    | ------------ | ------ | -------- | ------------------------------ |
    | `surfaceId` | string | ✅        | 要更新的 Surface ID |
    | `components` | array | ✅        | 组件定义数组 |

    ### 组件对象 (Component Object)

    `components` 数组中的每个对象必须包含：

    - `id` (string, 必填)：Surface 内的唯一标识符
    - `component` (object, 必填)：一个包装对象，恰好包含一个键，即组件类型（例如 `Text`, `Button`）。

    ### 示例

    **单个组件：**

    ```json
    {
      "surfaceUpdate": {
        "surfaceId": "main",
        "components": [
          {
            "id": "greeting",
            "component": {
              "Text": {
                "text": {"literalString": "你好，世界！"},
                "usageHint": "h1"
              }
            }
          }
        ]
      }
    }
    ```

    **多个组件（邻接表）：**

    ```json
    {
      "surfaceUpdate": {
        "surfaceId": "main",
        "components": [
          {
            "id": "root",
            "component": {
              "Column": {
                "children": {"explicitList": ["header", "body"]}
              }
            }
          },
          {
            "id": "header",
            "component": {
              "Text": {
                "text": {"literalString": "欢迎"}
              }
            }
          },
          {
            "id": "body",
            "component": {
              "Card": {
                "child": "content"
              }
            }
          },
          {
            "id": "content",
            "component": {
              "Text": {
                "text": {"path": "/message"}
              }
            }
          }
        ]
      }
    }
    ```

    **更新现有组件：**

    ```json
    {
      "surfaceUpdate": {
        "surfaceId": "main",
        "components": [
          {
            "id": "greeting",
            "component": {
              "Text": {
                "text": {"literalString": "你好，Alice！"},
                "usageHint": "h1"
              }
            }
          }
        ]
      }
    }
    ```

    `id` 为 `"greeting"` 的组件将被更新（而不是重复创建）。

    ### 使用注意事项

    - 必须在 `beginRendering` 消息中指定一个组件作为 `root`，作为树的根节点。
    - 组件形成一个邻接表（带有 ID 引用的扁平结构）。
    - 发送具有现有 ID 的组件会更新该组件。
    - 子组件通过 ID 引用。
    - 组件可以增量添加（流式传输）。

=== "v0.9 — `updateComponents`"

    ### Schema

    ```typescript
    {
      version: "v0.9";
      updateComponents: {
        surfaceId: string;        // 必填：目标 Surface
        components: Array<{       // 必填：组件列表
          id: string;             // 必填：组件 ID
          component: string;      // 必填：组件类型名称
          ...properties           // 组件特定属性（扁平结构）
        }>
      }
    }
    ```

    ### 属性

    | 属性 | 类型 | 必填 | 描述 |
    | ------------ | ------ | -------- | ------------------------------ |
    | `surfaceId` | string | ✅        | 要更新的 Surface ID |
    | `components` | array | ✅        | 组件定义数组 |

    ### 组件对象 (Component Object)

    在 v0.9 中，组件结构更扁平：

    - `id` (string, 必填)：Surface 内的唯一标识符
    - `component` (string, 必填)：组件类型名称（例如 `"Text"`, `"Button"`）
    - 所有其他属性都在组件对象的顶层。

    ### 示例

    **单个组件：**

    ```json
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "main",
        "components": [
          {
            "id": "greeting",
            "component": "Text",
            "text": "你好，世界！",
            "variant": "h1"
          }
        ]
      }
    }
    ```

    **多个组件：**

    ```json
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "main",
        "components": [
          {
            "id": "root",
            "component": "Column",
            "children": ["header", "body"]
          },
          {
            "id": "header",
            "component": "Text",
            "text": "欢迎"
          },
          {
            "id": "body",
            "component": "Card",
            "child": "content"
          },
          {
            "id": "content",
            "component": "Text",
            "text": {"path": "/message"}
          }
        ]
      }
    }
    ```

    **更新现有组件：**

    ```json
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "main",
        "components": [
          {
            "id": "greeting",
            "component": "Text",
            "text": "你好，Alice！",
            "variant": "h1"
          }
        ]
      }
    }
    ```

    ### 使用注意事项

    - 必须有一个组件的 `"id": "root"` 作为树的根节点（这是约定，而不是单独的消息字段）。
    - 组件类型是字符串（`"component": "Text"`），而不是包装对象。
    - 属性在组件对象上是扁平的（不在类型键下嵌套）。
    - 数据绑定使用 `{"path": "/pointer"}` (JSON Pointer) —— 键名与 v0.8 相同，但使用标准的 JSON Pointer 路径。
    - 组件可以增量添加（流式传输）。

### 错误

| 错误 | 原因 | 解决方案 |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Surface not found | `surfaceId` 不存在 | 确保对给定的 Surface 一致使用唯一的 `surfaceId`。Surface 在第一次更新时隐式创建。 |
| Invalid component type | 未知的组件类型 | 检查协商的 Catalog 中是否存在该组件类型。 |
| Invalid property | 该类型不存在该属性 | 根据 Catalog Schema 进行验证。 |
| Circular reference | 组件将自身引用为子组件 | 修复组件层级结构。 |

---

## dataModelUpdate (v0.8) / updateDataModel (v0.9)

更新组件绑定的数据模型。

=== "v0.8 — `dataModelUpdate`"

    ### Schema

    ```typescript
    {
      dataModelUpdate: {
        surfaceId: string;      // 必填：目标 Surface
        path?: string;          // 可选：模型中位置的路径
        contents: Array<{       // 必填：数据条目
          key: string;
          valueString?: string;
          valueNumber?: number;
          valueBoolean?: boolean;
          valueMap?: Array<{...}>;
        }>
      }
    }
    ```

    ### 属性

    | 属性 | 类型 | 必填 | 描述 |
    | ----------- | ------ | -------- | ---------------------------------------------------------------------------------------------------- |
    | `surfaceId` | string | ✅        | 要更新的 Surface ID。 |
    | `path` | string | ❌        | 数据模型中位置的路径（例如 `user`）。如果省略，更新将应用于根节点。 |
    | `contents` | array | ✅        | 邻接表格式的数据条目数组。每个条目都有一个 `key` 和一个有类型的 `value*` 属性。 |

    ### `contents` 邻接表

    `contents` 数组是一个键值对列表。数组中的每个对象必须有一个 `key` 和恰好一个 `value*` 属性（`valueString`, `valueNumber`, `valueBoolean`, 或 `valueMap`）。这种结构对 LLM 友好，并避免了从通用 `value` 字段推断类型的问题。

    ### 示例

    **初始化整个模型：**

    ```json
    {
      "dataModelUpdate": {
        "surfaceId": "main",
        "contents": [
          {
            "key": "user",
            "valueMap": [
              { "key": "name", "valueString": "Alice" },
              { "key": "email", "valueString": "alice@example.com" }
            ]
          },
          { "key": "items", "valueMap": [] }
        ]
      }
    }
    ```

    **更新嵌套属性：**

    ```json
    {
      "dataModelUpdate": {
        "surfaceId": "main",
        "path": "user",
        "contents": [
          { "key": "email", "valueString": "alice@newdomain.com" }
        ]
      }
    }
    ```

    这将更改 `/user/email` 而不影响 `/user/name`。

    ### 使用注意事项

    - 数据模型是每个 Surface 独立的。
    - 当绑定的数据发生变化时，组件会自动重新渲染。
    - 建议对特定路径进行粒度更新，而不是替换整个模型。
    - 使用有类型的数值字段（`valueString`, `valueNumber`, `valueBoolean`, `valueMap`）—— 对 LLM 友好，无需类型推断。
    - 任何数据转换（例如格式化日期）必须在发送消息之前由服务端完成。

=== "v0.9 — `updateDataModel`"

    ### Schema

    ```typescript
    {
      version: "v0.9";
      updateDataModel: {
        surfaceId: string;      // 必填：目标 Surface
        path?: string;          // 可选：JSON Pointer 路径（默认为 "/"）
        value?: any;            // 可选：要设置的值（省略则删除）
      }
    }
    ```

    ### 属性

    | 属性 | 类型 | 必填 | 描述 |
    | ----------- | ------ | -------- | ----------------------------------------------------- |
    | `surfaceId` | string | ✅        | 要更新的 Surface ID。 |
    | `path` | string | ❌        | JSON Pointer 路径（例如 `/user/email`）。默认为 `/`（根节点）。 |
    | `value` | any | ❌        | 要设置的值。如果省略，`path` 处的键将被移除。 |

    ### 示例

    **初始化整个模型：**

    ```json
    {
      "version": "v0.9",
      "updateDataModel": {
        "surfaceId": "main",
        "path": "/",
        "value": {
          "user": {
            "name": "Alice",
            "email": "alice@example.com"
          },
          "items": []
        }
      }
    }
    ```

    **更新嵌套属性：**

    ```json
    {
      "version": "v0.9",
      "updateDataModel": {
        "surfaceId": "main",
        "path": "/user/email",
        "value": "alice@newdomain.com"
      }
    }
    ```

    ### 使用注意事项

    - v0.9 使用标准的 JSON Pointer 路径和纯 JSON 值 —— 没有有类型的包装器。
    - 如果省略，`path` 默认为 `"/"`（根节点）。
    - `value` 可以是任何 JSON 类型（字符串、数字、布尔值、对象、数组、null）。省略则删除。
    - 比 v0.8 的 `contents` 邻接表更简单 —— 更接近标准的 JSON Patch 语义。
    - 引用 `{"path": "/user/email"}` 的组件在该路径更改时会自动更新。

---

## deleteSurface

移除 Surface 及其所有组件和数据。

=== "v0.8 — `deleteSurface`"

    ### Schema

    ```typescript
    {
      deleteSurface: {
        surfaceId: string;        // 必填：要删除的 Surface
      }
    }
    ```

    ### 示例

    ```json
    {
      "deleteSurface": {
        "surfaceId": "modal"
      }
    }
    ```

=== "v0.9 — `deleteSurface`"

    ### Schema

    ```typescript
    {
      version: "v0.9";
      deleteSurface: {
        surfaceId: string;        // 必填：要删除的 Surface
      }
    }
    ```

    ### 示例

    ```json
    {
      "version": "v0.9",
      "deleteSurface": {
        "surfaceId": "modal"
      }
    }
    ```

### 属性

| 属性 | 类型 | 必填 | 描述 |
| ----------- | ------ | -------- | --------------------------- |
| `surfaceId` | string | ✅        | 要删除的 Surface ID |

### 使用注意事项

- 移除与该 Surface 关联的所有组件
- 清除该 Surface 的数据模型
- 客户端应从 UI 中移除该 Surface
- 删除不存在的 Surface 是安全的（无操作）
- 在关闭模态框、对话框或离开页面时使用
- 两个版本的结构相同（v0.9 只是添加了 `version` 字段）

---

## 消息顺序

### 要求

1. `beginRendering` 必须在针对该 Surface 的初始 `surfaceUpdate` 消息之后。
2. `surfaceUpdate` 可以出现在 `dataModelUpdate` 之前或之后。
3. 不同 Surface 的消息是独立的。
4. 多条消息可以增量更新同一个 Surface。

### 推荐顺序

=== "v0.8"

    ```jsonl
    { "surfaceUpdate":    { "surfaceId": "main", "components": [...] } }
    { "dataModelUpdate":  { "surfaceId": "main", "contents": {...} } }
    { "beginRendering":   { "surfaceId": "main", "root": "root-id" } }
    ```

=== "v0.9"

    ```jsonl
    { "version": "v0.9", "createSurface":    { "surfaceId": "main", "catalogId": "..." } }
    { "version": "v0.9", "updateComponents": { "surfaceId": "main", "components": [...] } }
    { "version": "v0.9", "updateDataModel":  { "surfaceId": "main", "path": "/", "value": {...} } }
    ```

### 渐进式构建

=== "v0.8"

    ```jsonl
    { "surfaceUpdate":   { "surfaceId": "main", "components": [...] } }  // 页眉 (Header)
    { "surfaceUpdate":   { "surfaceId": "main", "components": [...] } }  // 主体 (Body)
    { "beginRendering":  { "surfaceId": "main", "root": "root-id" } }   // 渲染
    { "surfaceUpdate":   { "surfaceId": "main", "components": [...] } }  // 页脚 (Footer)
    { "dataModelUpdate": { "surfaceId": "main", "contents": {...} } }    // 数据
    ```

=== "v0.9"

    ```jsonl
    { "version": "v0.9", "createSurface":    { "surfaceId": "main", "catalogId": "..." } }
    { "version": "v0.9", "updateComponents": { "surfaceId": "main", "components": [...] } }  // 页眉
    { "version": "v0.9", "updateComponents": { "surfaceId": "main", "components": [...] } }  // 主体 + 页脚
    { "version": "v0.9", "updateDataModel":  { "surfaceId": "main", "path": "/", "value": {...} } }
    ```

## 验证

=== "v0.8"

    验证依据：

    - **[server_to_client.json](https://a2ui.org/specification/v0_8/server_to_client.json)**：消息包装 Schema
    - **[standard_catalog_definition.json](https://a2ui.org/specification/v0_8/standard_catalog_definition.json)**：组件 Schema

=== "v0.9"

    验证依据：

    - **[server_to_client.json](https://a2ui.org/specification/v0_9/server_to_client.json)**：消息包装 Schema
    - **[basic_catalog.json](https://a2ui.org/specification/v0_9/basic_catalog.json)**：组件 Schema

## 延伸阅读

- **[组件库](components.zh.md)**：所有可用的组件类型
- **[数据绑定指南](../2-concepts/data-binding.zh.md)**：数据绑定如何工作
- **[智能体开发指南](../3-how-to/agent-development.zh.md)**：生成有效的消息
