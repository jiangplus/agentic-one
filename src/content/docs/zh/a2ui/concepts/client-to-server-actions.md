---
title: A2UI 客户端到服务端 Action (Client-to-Server Actions)
---
# A2UI 客户端到服务端 Action (Client-to-Server Actions)

A2UI 中的交互依赖于双向通信循环。虽然智能体 (Agent) 通过流式传输组件和数据更新来驱动 UI，但客户端 (Client) 则通过 **Action** 和 **数据模型同步 (Data Model Synchronization)** 将用户意图反馈给智能体。

## Action 架构 (Action Architecture)

Action 允许 UI 组件触发行为。它们定义在 [`common_types.json`](../4-reference/specification/v0_9/json/common_types.json) 的 `Action` Schema 中，分为两种形式：

1.  **服务端事件 (Server Events)**：分发给智能体进行处理（例如，点击“提交”）。
2.  **本地函数调用 (Local Function Calls)**：完全在客户端执行（例如，打开一个 URL）。

### Schema 中的 Action 绑定

像 `Button` 这样的组件会暴露一个 `action` 属性。以下是一个服务端事件的绑定方式：

```json
{
  "id": "submit-btn",
  "component": "Button",
  "child": "btn-text",
  "action": {
    "event": {
      "name": "submit_reservation",
      "context": {
        "time": { "path": "/reservationTime" },
        "size": { "path": "/partySize" }
      }
    }
  }
}
```

- **`name`**：智能体用于切换逻辑的稳定标识符。
- **`context`**：键值对映射。值可以是字面量，也可以使用 `path` 从 Data Model 的当前状态中提取。

> [!NOTE]
> **Context vs. Data Model**：虽然 Data Model 代表了 Surface 的整个状态树，但 Action 中的 `context` 实际上是一个精心挑选的**“视图 (View)”**或该状态的子集。这通过精确提供特定事件所需的值，而无需智能体去解析可能很大且复杂的 Data Model，从而简化了智能体的工作。

### 本地 Action vs. 服务端事件

虽然服务端事件是与智能体交互的主要方式，但**本地 Action** 允许在不进行网络往返的情况下立即执行客户端行为。这对于响应式 UI 模式至关重要。

```json
{
  "id": "help-btn",
  "component": "Button",
  "child": "help-text",
  "action": {
    "functionCall": {
      "call": "openUrl",
      "args": { "url": "https://a2ui.org/help" }
    }
  }
}
```

本地 Action 的常见用途包括：

- **验证 (Validation)**：在将表单提交到服务器之前验证输入。
- **格式化 (Formatting)**：使用 `formatString` 格式化本地显示值。

### Basic Catalog Action 验证 (Checks)

Basic Catalog 定义了一组可以在客户端执行的有限检查。交互式组件可以定义一个 `checks` 列表（使用 [`common_types.json`](../4-reference/specification/v0_9/json/common_types.json) 中的 `Checkable` Schema）。对于 `Button`，如果任何检查失败，该按钮将在客户端**自动禁用**。

- **UX 重点**：Action 检查旨在通过在无效交互发生之前阻止它们来管理 **UI 状态 (用户体验)**。它们不能替代**数据完整性 (Data Integrity)** 检查，后者仍必须在服务端执行。

这使得 UI 能够在用户尝试提交之前强制执行某些要求（例如非空字段）。

```json
{
  "id": "submit-button",
  "component": "Button",
  "child": "submit-text",
  "checks": [
    {
      "condition": {
        "call": "required",
        "args": { "value": { "path": "/partySize" } }
      },
      "message": "人数是必填项"
    }
  ],
  "action": { "event": { "name": "submit_booking" } }
}
```

## 本地状态更新与“写入”契约 (Local State Updates & The "Write" Contract)

在 Action 分发之前，客户端已经在本地管理 UI 的状态。A2UI 为所有输入组件（如 `TextField`、`CheckBox` 或 `Slider`）定义了**读/写契约 (Read/Write Contract)**。

1.  **读 (Model → View)**：当组件渲染时，它从 Data Model 中绑定的 `path` 提取数值。
2.  **写 (View → Model)**：一旦用户进行交互（例如，输入一个字符或勾选复选框），客户端会**立即**将新值写入本地 Data Model。

这意味着本地模型**始终**是 UI 当前状态的单一事实来源。这种“View-to-Model”同步完全发生在客户端。只有当触发用户 Action（如点击按钮）时，此状态才会同步回服务端。

> [!IMPORTANT]
> **同步更新**：本地模型的更新是**同步的**。这保证了在任何 Action 解析其 `context` 路径或打包 `DataModelSync` Payload 之前，Data Model 已完全更新。输入和点击之间不存在竞态条件；“写入”操作总是先提交。

这种本地优先的方法提供了显著的**性能优势**。由于同步是即时且本地的，开发人员无需实现网络防抖，也不必担心用户在 `TextField` 中输入时的延迟抖动。在用户准备好分发正式 Action 之前，网络完全不受“UI 噪声”（如单个按键）的影响。

### 表单提交模式 (The Form Submission Pattern)

这种分离支持稳健的表单提交模式：

- **绑定**：`TextField` 绑定到 `/reservationTime`。
- **交互**：用户输入 "7:00 PM"。`/reservationTime` 处的本地模型立即更新。
- **提交**：用户点击“预订”按钮。按钮的 Action 从本地模型解析 `path: "/reservationTime"` 并将当前值发送到服务端。

## 用户交互流程 (User Interaction Flow)

当用户与组件交互时（例如点击按钮）：

1.  **解析 (Resolve)**：客户端根据本地 **Data Model** 解析 `context` 中所有的 `path` 引用。
2.  **构建 (Construct)**：客户端构建一个符合 [`client_to_server.json`](../4-reference/specification/v0_9/json/client_to_server.json) 的 `action` Payload。
3.  **分发 (Dispatch)**：通过选定的传输层（如 A2A、WebSockets）发送 Payload。

### 示例：Action Payload (v0.9)

如果用户点击上述按钮，且 Data Model 包含 `{"reservationTime": "7:00 PM", "partySize": 4}`，客户端将发送一条带有 `action` 键的消息：

```json
{
  "version": "v0.9",
  "action": {
    "name": "submit_reservation",
    "surfaceId": "booking-surface",
    "sourceComponentId": "submit-btn",
    "timestamp": "2026-02-25T10:40:00Z",
    "context": {
      "time": "7:00 PM",
      "size": 4
    }
  }
}
```

> [!IMPORTANT]
> **关于版本控制的说明 (v0.8 vs v0.9)**：在 v0.8 中，顶层 Payload 键是 `userAction`（例如 `{"userAction": {...}}`）。v0.9 过渡到了上述更简单的 `action` 键。标准协议解析器将期望与 Payload 中声明的版本相对应的键。

## 智能体处理 (Agent Processing)

智能体（或编排器 Orchestrator）接收此事件并对其采取行动。在智能体系中，这通常涉及将事件转换为 LLM 的隐藏用户查询。

**智能体处理示例 (Python)：**

```python
if action_name == "submit_reservation":
    time = context.get("time")
    size = context.get("size")
    # 将此喂给 LLM
    query = f"用户提交了一个预订，人数为 {size}，时间为 {time}。"
    response = await llm.generate(query)
```

## 客户端到服务端的错误报告 (Client-to-Server Error Reporting)

除了用户 Action，客户端还可以使用 [`client_to_server.json`](../4-reference/specification/v0_9/json/client_to_server.json) 中定义的 `error` Payload 将系统级错误报告给服务端。

### 验证失败 (Validation Failures)

如果智能体发送了违反 Catalog Schema 或协议规则的 A2UI JSON，客户端将发送 `VALIDATION_FAILED` 错误。这对于智能体系是一个关键的反馈循环：

```json
{
  "version": "v0.9",
  "error": {
    "code": "VALIDATION_FAILED",
    "surfaceId": "booking-surface",
    "path": "/components/0/children",
    "message": "应为字符串数组，实际得到 null。"
  }
}
```

智能体可以捕获此错误，道歉（或在内部自我修正），并重新发送修正后的 UI。

## 数据模型同步 (Data Model Sync / v0.9)

在 A2UI v0.9 中，我们引入了一个强大的“无状态”同步功能。这允许客户端在发送给服务端的每条消息的元数据中自动包含 Surface 的**整个 Data Model**。

### 开启同步

同步由智能体在 Surface 初始化期间请求。通过在 `createSurface` 消息中设置 `sendDataModel: true`，智能体会指示客户端开始同步循环。

```json
{
  "version": "v0.9",
  "createSurface": {
    "surfaceId": "booking-surface",
    "catalogId": "https://a2ui.org/catalogs/v1/basic.json",
    "sendDataModel": true
  }
}
```

### 传输中的同步

开启同步后，客户端不会将 Data Model 作为单独的消息发送。相反，它将其作为**元数据 (Metadata)** 附加到传出的传输封包（例如 A2A 消息）上。

在 A2A (Agent-to-Agent) 绑定中，Data Model 被放置在封包 `metadata` 字段内的 `a2uiClientDataModel` 对象中。

**带同步的 A2A 封包示例：**

```json
{
  "parts": [{ "text": "提交预订" }],
  "metadata": {
    "a2uiClientDataModel": {
      "version": "v0.9",
      "surfaces": {
        "booking-surface": {
          "reservationTime": "7:00 PM",
          "partySize": 4,
          "notes": "优先选靠窗座位"
        }
      }
    }
  }
}
```

### 为什么使用数据模型同步？

- **更简单的绑定**：您无需手动将每个输入字段映射到按钮的 `context` 属性中。智能体只需检查元数据即可查看所有字段的当前状态。
- **无状态智能体**：智能体无需为每个用户会话维护本地状态；它在每次交互时都会收到完整的当前上下文。
- **口头快捷方式**：允许用户通过语音或文本触发 Action（例如“好的，提交”），即使不点击特定按钮。由于智能体会随文本消息收到更新后的 Data Model，它可以立即处理请求。

## 客户端元数据与能力 (Client Metadata & Capabilities)

在智能体安全发送 UI 之前，客户端必须宣告它支持哪些组件库 (Catalog)。这是通过 `a2uiClientCapabilities` 对象处理的。

### 宣告能力

客户端在其发送给服务端的消息**元数据**中包含一个 `a2uiClientCapabilities` 对象（例如，在 A2A 封包的 `metadata` 字段中）。

```json
{
  "v0.9": {
    "supportedCatalogIds": [
      "https://a2ui.org/specification/v0_9/basic_catalog.json",
      "https://my-company.com/catalogs/v1/custom.json"
    ],
    "inlineCatalogs": []
  }
}
```

- **`supportedCatalogIds`**：客户端可以渲染的 Catalog URI 数组。
- **`inlineCatalogs`**：（可选）用于开发或特殊环境，允许内联发送完整的 Catalog Schema。

如果没有这个握手，智能体无法确定渲染器是否能处理发送的特定组件。

## 传输与编码 (Transport & Encoding)

A2UI 与传输层无关，但最常用于 **A2A (Agent-to-Agent)** 或 WebSockets。了解 Payload 如何包装对于实现至关重要。

### A2A 编码

在标准 A2A 绑定中，A2UI 消息被编码为 A2A **DataPart**。为了将其识别为 A2UI Payload，该 Part 必须包装特定的元数据：

- **mimeType**: `application/json+a2ui`

`DataPart` 的 `data` 字段包含一个 A2UI 消息**列表**。这允许在单个网络包中发送多个更新（例如 `createSurface` 后跟 `updateComponents`）。

> [!NOTE]
> **A2A 版本控制**：在 `data` 字段中使用**列表**是在 **A2A v1.0** 中引入的。早期版本的 A2A 协议期望 `data` 字段包含单个 JSON 对象。

```json
{
  "kind": "data",
  "metadata": {
    "mimeType": "application/json+a2ui"
  },
  "data": [
    {
      "version": "v0.9",
      "action": { ... }
    }
  ]
}
```

## 安全注意事项 (Security Considerations)

A2UI 的核心设计原则是安全、沙箱化的通信。由于该协议依赖于在网络上传递用户状态和交互触发器，它对数据可见性和执行施加了严格的界限。

### 沙箱化执行

A2UI 的核心卖点是通过限制实现安全。通过禁止智能体执行任意代码（如注入原始 JavaScript），A2UI 确保智能体只能触发预先注册的客户端行为。`functionCall` 机制充当了一种安全的、沙箱化的方式，让智能体与客户端环境交互，而不会让用户面临恶意脚本的风险。

### 数据模型隔离与编排器路由

开启 `sendDataModel: true` 后，客户端会在传出的消息中包含 Surface 的整个 Data Model。开发人员必须理解这些数据的可见性：

- **点对点可见性**：只有接收传输封包的后端（创建 Surface 的智能体或中间编排器 Orchestrator）才能读取此 Payload。
- **编排器的责任**：在多智能体架构中，中央编排器通常将用户意图路由到专门的子智能体。编排器必须执行**数据隔离**。它负责解析 `a2uiClientDataModel`，识别 `surfaceId`，并确保 Data Model 仅传递给拥有该 Surface 的特定子智能体。来自一个智能体 Surface 的数据绝不能泄露给另一个智能体。

## 编排与路由 (Orchestration & Routing)

在多智能体系统中，中央**编排器 (Orchestrator)** 通常管理用户与多个专业子智能体之间的交互。一个关键挑战是确保来自客户端的 `action` 消息能够路由回生成 UI Surface 的特定子智能体。

### Surface 所有权模式 (The Surface Ownership Pattern)

为了处理这个问题，编排器必须维护 `surfaceId` 到其所属子智能体的映射。这通常存储在**会话状态 (Session State)** 中。

#### 1. 映射所有权

当子智能体发出 `createSurface` 消息时，编排器拦截并记录所有权。

```python
# 简化编排器逻辑：记录所有权
def on_surface_created(surface_id, agent_name, session):
    # 在编排器的会话状态中存储映射
    session.state.update({f"owner_of_{surface_id}": agent_name})
```

#### 2. 路由用户 Action

当客户端将 `action` 发送回编排器时，编排器查找 `surfaceId` 并将请求转移给正确的子智能体。

```python
# 简化编排器逻辑：路由 Action
async def handle_incoming_action(payload, session):
    action = payload.get("action")
    surface_id = action.get("surfaceId")
    
    # 查找所属智能体
    target_agent = session.state.get(f"owner_of_{surface_id}")
    
    if target_agent:
        # 以编程方式将请求路由到子智能体
        return transfer_to(target_agent)
```

这种模式确保即使在复杂的多智能体环境中，每个功能区域的双向通信循环也能保持完整且有状态。

### 通过元数据剥离防止数据泄露

在多智能体环境中，`a2uiClientDataModel` 可能包含由不同智能体拥有的多个 Surface 的状态。为了防止敏感数据泄露，编排器必须**剥离 (Strip)** Data Model 元数据，仅保留被调用的特定子智能体所拥有的 Surface。

这最好在出站元数据拦截器中实现：

```python
# 简化编排器拦截器：剥离数据模型
async def intercept(self, request_payload, target_agent, session):
    message = request_payload["params"]["message"]
    data_model = message.get("metadata", {}).get("a2uiClientDataModel")
    
    if data_model:
        # 仅过滤出由 target_agent 拥有的 Surface
        filtered_surfaces = {
            surface_id: state for surface_id, state in data_model["surfaces"].items()
            if session.state.get(f"owner_of_{surface_id}") == target_agent.name
        }
        
        # 替换为剥离后的数据模型
        message["metadata"]["a2uiClientDataModel"]["surfaces"] = filtered_surfaces

    return request_payload
```

通过剥离元数据，编排器确保子智能体仅接收其授权查看的 Data Model 部分。

> [!CAUTION]
> **安全风险：状态抓取 (State Scraping)**：如果编排器未能剥离 `a2uiClientDataModel`，恶意或受损的子智能体可能会“抓取”其他活动 Surface 的状态。例如，如果编排器泄露了整个多 Surface Data Model，天气子智能体就可以读取银行 Surface 的敏感数据。剥离是多智能体系统中强制性的安全要求。

---

## 综合示例

### 1. 按钮提交（显式上下文）

此示例显示了一个显式收集其所需发送数据的按钮。

**组件定义：**
```json
{
  "id": "submit-button",
  "component": "Button",
  "child": "submit-text",
  "action": {
    "event": {
      "name": "submit_booking",
      "context": {
        "partySize": { "path": "/partySize" },
        "reservationTime": { "path": "/reservationTime" }
      }
    }
  }
}
```

**生成的 Action Payload：**
智能体会收到一个 `action` 对象，其 `context` 字段中直接包含 `partySize` 和 `reservationTime`。

### 2. 口头提交（数据模型同步）

在这种情况下，用户不点击按钮。相反，他们说：“好的，提交表单。”

**初始化：**
智能体创建 Surface 时设置了 `sendDataModel: true`：

```json
{
  "version": "v0.9",
  "createSurface": {
    "surfaceId": "booking-surface",
    "catalogId": "...",
    "sendDataModel": true
  }
}
```

**客户端传输：**
客户端发送一条 A2A 消息，其中包含用户的文本和元数据中的 Data Model：

```json
{
  "parts": [{ "text": "好的，提交表单" }],
  "metadata": {
    "a2uiClientDataModel": {
      "version": "v0.9",
      "surfaces": {
        "booking-surface": {
          "partySize": 4,
          "reservationTime": "7:00 PM"
        }
      }
    }
  }
}
```

**智能体 Action：**
智能体识别出用户的意图（“提交”），并查看 `metadata` 以查找 `partySize` 和 `reservationTime` 的当前值，从而无需进一步澄清即可完成操作。
