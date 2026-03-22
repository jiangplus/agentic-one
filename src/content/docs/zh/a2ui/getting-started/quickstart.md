---
title: 快速入门：5 分钟运行 A2UI
---
# 快速入门：5 分钟运行 A2UI

通过运行餐厅查找器 Demo，亲身体验 A2UI。本指南将让您在不到 5 分钟的时间内体验到智能体生成的 UI。

## 您将构建的内容

完成此快速入门后，您将拥有：

- ✅ 一个运行 A2UI Lit Renderer 的 Web 应用程序
- ✅ 一个生成动态 UI 的 Gemini 驱动智能体
- ✅ 一个具有表单生成、时间选择和确认流程的交互式餐厅查找器
- ✅ 对 A2UI 消息如何从智能体流向 UI 的初步理解

## 前提条件

在开始之前，请确保您已具备：

- **Node.js** (v18 或更高版本) — [在此下载](https://nodejs.org/)
- **uv** (Python 包管理器) — [在此安装](https://docs.astral.sh/uv/getting-started/installation/)（用于运行 Python 智能体后端）
- **Gemini API Key** — [从 Google AI Studio 免费获取](https://aistudio.google.com/apikey)

> ⚠️ **安全须知**
>
> 此 Demo 运行一个使用 Gemini 生成 A2UI 响应的 A2A 智能体。该智能体可以访问您的 API Key，并将向 Google 的 Gemini API 发起请求。在生产环境中运行任何智能体代码之前，请务必进行审核。

## 第 1 步：克隆仓库

```bash
git clone https://github.com/google/a2ui.git
cd a2ui
```

## 第 2 步：设置 API Key

将您的 Gemini API Key 导出为环境变量：

```bash
export GEMINI_API_KEY="您的_gemini_api_key"
```

## 第 3 步：进入 Lit 客户端目录

```bash
cd samples/client/lit
```

## 第 4 步：安装并运行

运行一键启动命令：

```bash
npm install
npm run demo:all
```

此命令将：

1. 安装所有依赖项
2. 构建 A2UI Renderer
3. 启动 A2A 餐厅查找器智能体（Python 后端）
4. 启动开发服务器
5. 在浏览器中打开 `http://localhost:5173`

> ✅ **Demo 已启动**
>
> 如果一切顺利，您应该能在浏览器中看到 Web 应用程序。智能体现在已准备好生成 UI！

## 第 5 步：尝试交互

在 Web 应用程序中，尝试输入以下提示：

1. **"预订一张 2 人桌"** - 观察智能体如何生成预约表单
2. **"找找我附近的意大利餐厅"** - 查看动态搜索结果
3. **"你们的营业时间是？"** - 体验不同意图下的不同 UI 布局

### 幕后原理

```
┌─────────────┐         ┌──────────────┐         ┌────────────────┐
│   用户输入  │────────>│ A2A Agent    │────────>│  Gemini API    │
│    消息     │         │  (Python)    │         │  (LLM)         │
└─────────────┘         └──────────────┘         └────────────────┘
                               │                         │
                               │ 生成 A2UI JSON          │
                               │<────────────────────────┘
                               │
                               │ 流式传输 JSONL 消息
                               v
                        ┌──────────────┐
                        │   Web App    │
                        │ (A2UI Lit    │
                        │  Renderer)   │
                        └──────────────┘
                               │
                               │ 渲染原生组件
                               v
                        ┌──────────────┐
                        │   您的 UI    │
                        └──────────────┘
```

1. **您通过 Web UI 发送消息**
2. **A2A Agent** 接收消息并将对话发送给 Gemini
3. **Gemini 生成** 描述 UI 的 A2UI JSON 消息
4. **A2A Agent 将这些消息流式传回** Web 应用程序
5. **A2UI Renderer** 将其转换为原生 Web 组件
6. **您在浏览器中看到 UI** 被渲染出来

## A2UI 消息解析

让我们看看智能体发送的内容。这是一个简化的 JSON 消息示例：

=== "v0.8 (稳定版)"

    **定义 UI：**

    ```json
    {"surfaceUpdate": {"surfaceId": "main", "components": [
      {"id": "header", "component": {"Text": {"text": {"literalString": "预订您的餐桌"}, "usageHint": "h1"}}},
      {"id": "date-picker", "component": {"DateTimeInput": {"label": {"literalString": "选择日期"}, "value": {"path": "/reservation/date"}, "enableDate": true}}},
      {"id": "submit-text", "component": {"Text": {"text": {"literalString": "确认预订"}}}},
      {"id": "submit-btn", "component": {"Button": {"child": "submit-text", "action": {"name": "confirm_booking"}}}}
    ]}}
    ```

    **填充数据：**

    ```json
    {"dataModelUpdate": {"surfaceId": "main", "contents": [
      {"key": "reservation", "valueMap": [
        {"key": "date", "valueString": "2025-12-15"},
        {"key": "time", "valueString": "19:00"},
        {"key": "guests", "valueInt": 2}
      ]}
    ]}}
    ```

    **触发渲染：**

    ```json
    {"beginRendering": {"surfaceId": "main", "root": "header"}}
    ```

=== "v0.9 (草案)"

    **创建 Surface：**

    ```json
    {"version": "v0.9", "createSurface": {"surfaceId": "main", "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json"}}
    ```

    **定义 UI：**

    ```json
    {"version": "v0.9", "updateComponents": {"surfaceId": "main", "components": [
      {"id": "header", "component": "Text", "text": "# 预订您的餐桌", "variant": "h1"},
      {"id": "date-picker", "component": "DateTimeInput", "label": "选择日期", "value": {"path": "/reservation/date"}, "enableDate": true},
      {"id": "submit-text", "component": "Text", "text": "确认预订"},
      {"id": "submit-btn", "component": "Button", "child": "submit-text", "variant": "primary", "action": {"event": {"name": "confirm_booking"}}}
    ]}}
    ```

    **填充数据：**

    ```json
    {"version": "v0.9", "updateDataModel": {"surfaceId": "main", "path": "/reservation", "value": {"date": "2025-12-15", "time": "19:00", "guests": 2}}}
    ```

    注意：在 v0.9 中，`createSurface` 取代了 `beginRendering`，组件使用更扁平的格式，且 Data Model 使用纯 JSON 值而非带类型的邻接表。

> 💡 **它只是 JSON**
>
> 注意到这种结构多么易读且有序了吗？LLM 可以轻松生成它，而且传输和渲染都非常安全——无需执行任何代码。

## 探索其他 Demo

代码库还包含其他几个 Demo：

### 组件库 (无需智能体)

查看所有可用的 A2UI 组件：

```bash
npm start -- gallery
```

这将运行一个仅限客户端的 Demo，展示所有标准组件（Card、Button、TextField、Timeline 等），并附带实时示例和代码片段。

### 联系人查询 Demo

尝试不同的智能体使用场景：

```bash
npm run demo:contact
```

这展示了一个生成搜索表单和结果列表的联系人查询智能体。

## 下一步行动

既然您已经亲眼见证了 A2UI 的运行，您可以：

- **[学习核心概念](../2-concepts/overview.zh.md)**：深入理解 Surface、Component 和数据绑定
- **[设置您自己的客户端](../3-how-to/client-setup.zh.md)**：将 A2UI 集成到您的应用中
- **[构建智能体](../3-how-to/agent-development.zh.md)**：创建能生成 A2UI 响应的智能体
- **[探索协议](../4-reference/messages.zh.md)**：深入研究技术规范

## 故障排除

### 端口已被占用

如果端口 5173 已被占用，开发服务器会自动尝试下一个可用端口。请查看终端输出以获取实际 URL。

### API Key 问题

如果您看到有关缺少 API Key 的错误：

1. 验证 Key 是否已导出：`echo $GEMINI_API_KEY`
2. 确保它是来自 [Google AI Studio](https://aistudio.google.com/apikey) 的有效 Gemini API Key
3. 尝试重新导出：`export GEMINI_API_KEY="您的_key"`

### 启动时的连接错误

如果您在浏览器打开时看到 `ERR_CONNECTION_REFUSED` 错误，**请不要担心** —— 这是一个已知的竞态问题 ([#587](https://github.com/google/A2UI/issues/587))。Web 应用程序的启动速度快于 Python 智能体后端。只需等待几秒钟并刷新页面即可。

### Python / uv 问题

Demo 智能体需要 [uv](https://docs.astral.sh/uv/) 才能运行。如果您看到 `uv: command not found`：

```bash
# 安装 uv
curl -LsSf https://astral.sh/uv/install.sh | sh

# 验证
uv --version
```

如果您遇到其他 Python 错误：

```bash
# 确保 Python 3.10+ 可用
python3 --version

# 尝试手动运行智能体
cd samples/agent/adk/restaurant_finder
uv run .
```

### 仍然有问题？

- 查看 [GitHub Issues](https://github.com/google/a2ui/issues)
- 阅读 [samples/client/lit/README.md](https://github.com/google/a2ui/tree/main/samples/client/lit)
- 加入社区讨论

## 理解 Demo 代码

想看看它是如何运作的吗？请查看：

- **智能体代码**: `samples/agent/adk/restaurant_finder/` — Python A2A 智能体
- **客户端代码**: `samples/client/lit/` — 使用 A2UI Renderer 的 Lit Web 客户端
- **A2UI Renderer**: `renderers/lit/` (Lit) 和 `renderers/web_core/` (框架无关核心)

每个目录都有其自己的 README，包含详细文档。

---

**恭喜您！** 您已成功运行了第一个 A2UI 应用程序。您已经见证了 AI 智能体如何生成丰富的、跨平台的交互式 UI，而这一切都是通过安全、声明式的 JSON 消息实现的。
