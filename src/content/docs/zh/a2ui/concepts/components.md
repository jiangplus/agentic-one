---
title: 组件与结构 (Components & Structure)
---
# 组件与结构 (Components & Structure)

A2UI 为组件层次结构使用**邻接表模型 (adjacency list model)**。组件不是嵌套的 JSON 树，而是一个带有 ID 引用的扁平列表。

## 为什么使用扁平列表？

**传统的嵌套方法：**

- LLM 必须一次性生成完美的嵌套结构
- 难以更新深层嵌套的组件
- 难以进行增量流式传输

**A2UI 邻接表：**

- ✅ 扁平结构，易于 LLM 生成
- ✅ 可以增量发送组件
- ✅ 可以通过 ID 更新任何组件
- ✅ 结构与数据清晰分离

## 邻接表模型 (The Adjacency List Model)

=== "v0.8"

    ```json
    {
      "surfaceUpdate": {
        "components": [
          {
            "id": "root",
            "component": {
              "Column": {
                "children": { "explicitList": ["greeting", "buttons"] }
              }
            }
          },
          {
            "id": "greeting",
            "component": {
              "Text": { "text": { "literalString": "你好" } }
            }
          },
          {
            "id": "buttons",
            "component": {
              "Row": {
                "children": { "explicitList": ["cancel-btn", "ok-btn"] }
              }
            }
          },
          {
            "id": "cancel-btn",
            "component": {
              "Button": {
                "child": "cancel-text",
                "action": { "name": "cancel" }
              }
            }
          },
          {
            "id": "cancel-text",
            "component": {
              "Text": { "text": { "literalString": "取消" } }
            }
          },
          {
            "id": "ok-btn",
            "component": {
              "Button": {
                "child": "ok-text",
                "action": { "name": "ok" }
              }
            }
          },
          {
            "id": "ok-text",
            "component": {
              "Text": { "text": { "literalString": "确定" } }
            }
          }
        ]
      }
    }
    ```

=== "v0.9"

    ```json
    {
      "version": "v0.9",
      "updateComponents": {
        "surfaceId": "main",
        "components": [
          {
            "id": "root",
            "component": "Column",
            "children": ["greeting", "buttons"]
          },
          {
            "id": "greeting",
            "component": "Text",
            "text": "你好"
          },
          {
            "id": "buttons",
            "component": "Row",
            "children": ["cancel-btn", "ok-btn"]
          },
          {
            "id": "cancel-btn",
            "component": "Button",
            "child": "cancel-text",
            "action": { "event": { "name": "cancel" } }
          },
          {
            "id": "cancel-text",
            "component": "Text",
            "text": "取消"
          },
          {
            "id": "ok-btn",
            "component": "Button",
            "child": "ok-text",
            "action": { "event": { "name": "ok" } }
          },
          {
            "id": "ok-text",
            "component": "Text",
            "text": "确定"
          }
        ]
      }
    }
    ```

    v0.9 使用了更扁平的组件格式：使用 `"component": "Text"` 而不是嵌套的 `{"Text": {...}}`，并且子组件是简单的数组而不是 `{"explicitList": [...]}`。

组件通过 ID 引用子组件，而不是通过嵌套。

## 组件基础 (Component Basics)

每个组件都有：

1. **ID**: 唯一标识符（如 `"welcome"`）
2. **Type (类型)**: 组件类型（如 `Text`, `Button`, `Card`）
3. **Properties (属性)**: 该类型特有的配置

=== "v0.8"

    ```json
    {
      "id": "welcome",
      "component": {
        "Text": {
          "text": { "literalString": "你好" },
          "usageHint": "h1"
        }
      }
    }
    ```

=== "v0.9"

    ```json
    {
      "id": "welcome",
      "component": "Text",
      "text": "你好",
      "variant": "h1"
    }
    ```

## 标准 Catalog (The Standard Catalog)

A2UI 定义了一个按用途组织的标准组件 Catalog：

- **布局 (Layout)**: Row, Column, List - 排列其他组件
- **展示 (Display)**: Text, Image, Icon, Video, Divider - 显示信息
- **交互 (Interactive)**: Button, TextField, CheckBox, DateTimeInput, Slider - 用户输入
- **容器 (Container)**: Card, Tabs, Modal - 分组和组织内容

有关包含示例的完整组件库，请参阅[组件参考 (Component Reference)](../4-reference/components.zh.md)。

## 静态 vs. 动态子组件 (Static vs. Dynamic Children)

**静态 (`explicitList`)** - 固定子组件 ID 列表：
```json
{
  "children": {
    "explicitList": ["back-btn", "title", "menu-btn"]
  }
}
```

**动态 (`template`)** - 从数据数组生成子组件：
```json
{
  "children": {
    "template": {
      "dataBinding": "/items",
      "componentId": "item-template"
    }
  }
}
```

对于 `/items` 中的每一项，渲染 `item-template`。详见[数据绑定 (Data Binding)](data-binding.zh.md)。

## 填充数值 (Hydrating with Values)

组件通过两种方式获取数值：

- **字面量 (Literal)** - 固定值：`{"text": {"literalString": "欢迎"}}`
- **数据绑定 (Data-bound)** - 来自 Data Model：`{"text": {"path": "/user/name"}}`

LLM 可以生成带有字面量值的组件，或者将它们绑定到数据路径以实现动态内容。

## 组合 Surface (Composing Surfaces)

组件组合成 **Surface** (小部件)：

=== "v0.8"

    1. LLM 通过 `surfaceUpdate` 生成组件定义
    2. LLM 通过 `dataModelUpdate` 填充数据
    3. LLM 通过 `beginRendering` 发出渲染信号
    4. 客户端将所有组件渲染为原生小部件

=== "v0.9"

    1. LLM 通过 `createSurface` 创建一个 Surface（指定 Catalog）
    2. LLM 通过 `updateComponents` 生成组件定义
    3. LLM 通过 `updateDataModel` 填充数据
    4. 客户端将所有组件渲染为原生小部件

Surface 是一个完整、内聚的 UI（表单、仪表板、聊天等）。

## 增量更新 (Incremental Updates)

- **添加** - 发送带有新 ID 的新组件定义
- **更新** - 发送带有现有 ID 和新属性的组件定义
- **删除** - 更新父组件的 `children` 列表以排除已删除的 ID

扁平结构使所有更新都成为简单的基于 ID 的操作。

## 自定义组件 (Custom Components)

除了标准 Catalog，客户端还可以为特定领域需求定义自定义组件：

- **方式**：在您的 Renderer 中注册自定义组件类型
- **内容**：图表、地图、自定义可视化、专用小部件
- **安全性**：自定义组件仍然是客户端受信任 Catalog 的一部分

自定义组件会从客户端的 Renderer _宣告_ 给 LLM。LLM 随后可以在标准 Catalog 之外使用它们。

有关实现细节，请参阅[自定义组件指南 (Custom Components Guide)](../3-how-to/custom-components.zh.md)。

## 最佳实践 (Best Practices)

1. **描述性 ID**：使用 `"user-profile-card"` 而不是 `"c1"`
2. **浅层次结构**：避免深层嵌套
3. **结构与内容分离**：使用数据绑定，而非字面量
4. **使用模板复用**：一个模板，通过动态子组件实现多个实例
