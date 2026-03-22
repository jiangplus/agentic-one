---
title: 组件库 (Component Gallery)
---
# 组件库 (Component Gallery)

本页面展示了所有 A2UI 组件及其示例和用法。

> **Schema 文件**
> 
    === "v0.8"

        [:material-code-json: 标准 Catalog 定义 (JSON Schema)](https://a2ui.org/specification/v0_8/standard_catalog_definition.json)

    === "v0.9"

        [:material-code-json: 基础 Catalog 定义 (JSON Schema)](https://a2ui.org/specification/v0_9/basic_catalog.json)

---

## 布局组件

### Row (行)

水平布局容器。子组件从左到右排列。

=== "v0.8"

    **属性：** `children` (`explicitList` 或 `template`), `distribution`, `alignment`

    ```json
    {
      "id": "toolbar",
      "component": {
        "Row": {
          "children": { "explicitList": ["btn1", "btn2", "btn3"] },
          "distribution": "spaceBetween",
          "alignment": "center"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `children` (数组或模板), `justify`, `align`

    ```json
    {
      "id": "toolbar",
      "component": "Row",
      "children": ["btn1", "btn2", "btn3"],
      "justify": "spaceBetween",
      "align": "center"
    }
    ```

### Column (列)

垂直布局容器。子组件从上到下排列。

=== "v0.8"

    **属性：** `children` (`explicitList` 或 `template`), `distribution`, `alignment`

    ```json
    {
      "id": "content",
      "component": {
        "Column": {
          "children": { "explicitList": ["header", "body", "footer"] },
          "distribution": "start",
          "alignment": "stretch"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `children` (数组或模板), `justify`, `align`

    ```json
    {
      "id": "content",
      "component": "Column",
      "children": ["header", "body", "footer"],
      "justify": "start",
      "align": "stretch"
    }
    ```

### List (列表)

可滚动的项目列表。支持静态子组件和动态模板。

=== "v0.8"

    **属性：** `children` (`explicitList` 或 `template`), `direction`, `alignment`

    ```json
    {
      "id": "message-list",
      "component": {
        "List": {
          "children": {
            "template": {
              "dataBinding": "/messages",
              "componentId": "message-item"
            }
          },
          "direction": "vertical"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `children` (数组或模板), `direction`, `align`

    ```json
    {
      "id": "message-list",
      "component": "List",
      "children": {
        "componentId": "message-item",
        "path": "/messages"
      },
      "direction": "vertical"
    }
    ```

---

## 显示组件

### Text (文本)

带有样式提示的文本显示。

=== "v0.8"

    **属性：** `text` (BoundValue), `usageHint`

    `usageHint` 可选值：`h1`, `h2`, `h3`, `h4`, `h5`, `caption`, `body`

    ```json
    {
      "id": "title",
      "component": {
        "Text": {
          "text": { "literalString": "欢迎使用 A2UI" },
          "usageHint": "h1"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `text` (字符串或 DataBinding), `variant`

    `variant` 可选值：`h1`, `h2`, `h3`, `h4`, `h5`, `caption`, `body`

    ```json
    {
      "id": "title",
      "component": "Text",
      "text": "欢迎使用 A2UI",
      "variant": "h1"
    }
    ```

### Image (图像)

从 URL 显示图像。

=== "v0.8"

    **属性：** `url` (BoundValue), `fit`, `usageHint`

    ```json
    {
      "id": "hero",
      "component": {
        "Image": {
          "url": { "literalString": "https://example.com/hero.png" },
          "fit": "cover",
          "usageHint": "hero"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `url` (字符串或 DataBinding), `fit`, `variant`

    ```json
    {
      "id": "hero",
      "component": "Image",
      "url": "https://example.com/hero.png",
      "fit": "cover",
      "variant": "hero"
    }
    ```

### Icon (图标)

显示 Catalog 中定义的标准图标集中的图标。

=== "v0.8"

    **属性：** `name` (BoundValue)

    ```json
    {
      "id": "check-icon",
      "component": {
        "Icon": {
          "name": { "literalString": "check" }
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `name` (字符串或 DataBinding)

    ```json
    {
      "id": "check-icon",
      "component": "Icon",
      "name": "check"
    }
    ```

### Divider (分隔线)

视觉分隔线。

=== "v0.8"

    **属性：** `axis` (轴)

    ```json
    {
      "id": "separator",
      "component": {
        "Divider": {
          "axis": "horizontal"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `axis` (轴)

    ```json
    {
      "id": "separator",
      "component": "Divider",
      "axis": "horizontal"
    }
    ```

---

## 交互组件

### Button (按钮)

可点击的按钮，触发一个 Action。

=== "v0.8"

    **属性：** `child` (组件 ID), `primary` (布尔值), `action`

    ```json
    {
      "id": "submit-btn",
      "component": {
        "Button": {
          "child": "submit-text",
          "primary": true,
          "action": {
            "name": "submit_form"
          }
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `child` (组件 ID), `variant`, `action`

    ```json
    {
      "id": "submit-btn",
      "component": "Button",
      "child": "submit-text",
      "variant": "primary",
      "action": {
        "event": {
          "name": "submit_form"
        }
      }
    }
    ```

### TextField (文本框)

带有可选验证功能的文本输入框。

=== "v0.8"

    **属性：** `label` (BoundValue), `text` (BoundValue), `textFieldType`, `validationRegexp`

    `textFieldType` 可选值：`shortText`, `longText`, `number`, `obscured`, `date`

    ```json
    {
      "id": "email-input",
      "component": {
        "TextField": {
          "label": { "literalString": "电子邮件地址" },
          "text": { "path": "/user/email" },
          "textFieldType": "shortText"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `label` (字符串), `value` (字符串或 DataBinding), `textFieldType`, `validationRegexp`

    `textFieldType` 可选值：`shortText`, `longText`, `number`, `obscured`, `date`

    ```json
    {
      "id": "email-input",
      "component": "TextField",
      "label": "电子邮件地址",
      "value": { "path": "/user/email" },
      "textFieldType": "shortText"
    }
    ```

### CheckBox (复选框)

布尔值切换器。

=== "v0.8"

    **属性：** `label` (BoundValue), `value` (BoundValue, 布尔值)

    ```json
    {
      "id": "terms-checkbox",
      "component": {
        "CheckBox": {
          "label": { "literalString": "我同意上述条款" },
          "value": { "path": "/form/agreedToTerms" }
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `label` (字符串), `value` (DataBinding, 布尔值)

    ```json
    {
      "id": "terms-checkbox",
      "component": "CheckBox",
      "label": "我同意上述条款",
      "value": { "path": "/form/agreedToTerms" }
    }
    ```

### Slider (滑块)

数值范围输入。

=== "v0.8"

    **属性：** `value` (BoundValue), `minValue`, `maxValue`

    ```json
    {
      "id": "volume",
      "component": {
        "Slider": {
          "value": { "path": "/settings/volume" },
          "minValue": 0,
          "maxValue": 100
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `value` (DataBinding), `minValue`, `maxValue`

    ```json
    {
      "id": "volume",
      "component": "Slider",
      "value": { "path": "/settings/volume" },
      "minValue": 0,
      "maxValue": 100
    }
    ```

### DateTimeInput (日期时间输入)

日期和/或时间选择器。

=== "v0.8"

    **属性：** `value` (BoundValue), `enableDate`, `enableTime`

    ```json
    {
      "id": "date-picker",
      "component": {
        "DateTimeInput": {
          "value": { "path": "/booking/date" },
          "enableDate": true,
          "enableTime": false
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `value` (DataBinding), `enableDate`, `enableTime`

    ```json
    {
      "id": "date-picker",
      "component": "DateTimeInput",
      "value": { "path": "/booking/date" },
      "enableDate": true,
      "enableTime": false
    }
    ```

### MultipleChoice (v0.8) / ChoicePicker (v0.9) (多项选择)

从列表中选择一个或多个选项。

=== "v0.8"

    **属性：** `options` (数组), `selections` (BoundValue), `maxAllowedSelections`

    ```json
    {
      "id": "country-select",
      "component": {
        "MultipleChoice": {
          "options": [
            { "label": { "literalString": "美国" }, "value": "us" },
            { "label": { "literalString": "加拿大" }, "value": "ca" }
          ],
          "selections": { "path": "/form/country" },
          "maxAllowedSelections": 1
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `options` (数组), `selections` (DataBinding), `maxAllowedSelections`

    ```json
    {
      "id": "country-select",
      "component": "ChoicePicker",
      "options": [
        { "label": "美国", "value": "us" },
        { "label": "加拿大", "value": "ca" }
      ],
      "selections": { "path": "/form/country" },
      "maxAllowedSelections": 1
    }
    ```

---

## 容器组件

### Card (卡片)

带有海拔/边框和内边距的容器。

=== "v0.8"

    **属性：** `child` (组件 ID)

    ```json
    {
      "id": "info-card",
      "component": {
        "Card": {
          "child": "card-content"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `child` (组件 ID)

    ```json
    {
      "id": "info-card",
      "component": "Card",
      "child": "card-content"
    }
    ```

### Modal (模态框)

由入口组件触发的叠加对话框。

=== "v0.8"

    **属性：** `entryPointChild` (组件 ID), `contentChild` (组件 ID)

    ```json
    {
      "id": "confirmation-modal",
      "component": {
        "Modal": {
          "entryPointChild": "open-modal-btn",
          "contentChild": "modal-content"
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `entryPointChild` (组件 ID), `contentChild` (组件 ID)

    ```json
    {
      "id": "confirmation-modal",
      "component": "Modal",
      "entryPointChild": "open-modal-btn",
      "contentChild": "modal-content"
    }
    ```

### Tabs (选项卡)

用于将内容组织成可切换面板的选项卡界面。

=== "v0.8"

    **属性：** `tabItems` (由 `{ title, child }` 组成的数组)

    ```json
    {
      "id": "settings-tabs",
      "component": {
        "Tabs": {
          "tabItems": [
            { "title": { "literalString": "常规" }, "child": "general-tab" },
            { "title": { "literalString": "隐私" }, "child": "privacy-tab" }
          ]
        }
      }
    }
    ```

=== "v0.9"

    **属性：** `tabItems` (由 `{ title, child }` 组成的数组)

    ```json
    {
      "id": "settings-tabs",
      "component": "Tabs",
      "tabItems": [
        { "title": "常规", "child": "general-tab" },
        { "title": "隐私", "child": "privacy-tab" }
      ]
    }
    ```

---

## 通用属性

所有组件共享：

- `id` (必填)：Surface 内的唯一标识符
- `accessibility`：可访问性属性 (label, role)
- `weight`：在 Row 或 Column 内部时的 flex-grow 值

## 版本差异总结

跨版本的组件名称和属性大部分相同。结构差异如下：

| 方面 | v0.8 | v0.9 |
|--------|------|------|
| 组件包装器 | `"component": { "Text": { ... } }` | `"component": "Text", ...props` |
| 字符串值 | `{ "literalString": "你好" }` | `"你好"` |
| 子组件 | `{ "explicitList": ["a", "b"] }` | `["a", "b"]` |
| 数据绑定 | `{ "path": "/data" }` | `{ "path": "/data" }` (相同) |
| 文本/图像样式 | `usageHint` | `variant` |
| 按钮样式 | `primary: true` | `variant: "primary"` |
| Action 格式 | `{ "name": "..." }` | `{ "event": { "name": "..." } }` |
| 选择组件 | `MultipleChoice` | `ChoicePicker` |
| 布局对齐 | `distribution`, `alignment` | `justify`, `align` |
| TextField 值 | `text` | `value` |

## 运行示例

要查看所有运行中的组件：

```bash
cd samples/client/angular
npm start -- gallery
```

## 延伸阅读

> **Schema 文件**
> 
    === "v0.8"

        [:material-code-json: 标准 Catalog 定义 (JSON Schema)](https://a2ui.org/specification/v0_8/standard_catalog_definition.json)

    === "v0.9"

        [:material-code-json: 基础 Catalog 定义 (JSON Schema)](https://a2ui.org/specification/v0_9/basic_catalog.json)

- **[自定义组件指南](../3-how-to/custom-components.zh.md)**：构建您自己的组件
- **[主题指南](../3-how-to/theming.zh.md)**：自定义组件样式以匹配您的品牌
