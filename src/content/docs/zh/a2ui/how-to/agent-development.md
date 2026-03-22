---
title: 智能体开发指南
---
# 智能体开发指南

构建能够生成 A2UI 界面的 AI 智能体。本指南涵盖了如何从 LLM 生成和流式传输 UI 消息。

## 快速概览

构建 A2UI 智能体的步骤：

1. **理解用户意图** → 决定显示哪个 UI
2. **生成 A2UI JSON** → 使用 LLM 结构化输出或提示词
3. **验证与流式传输** → 检查 Schema，发送给客户端
4. **处理 Action** → 响应用户交互

## 从简单的智能体开始

我们将使用 ADK 构建一个简单的智能体。我们将从文本开始，最后将其升级到 A2UI。

请参阅 [ADK 快速入门](https://google.github.io/adk-docs/get-started/python/) 中的分步说明。

```bash
pip install google-adk
adk create my_agent
```

然后编辑 `my_agent/agent.py` 文件，创建一个非常简单的餐厅推荐智能体。

```python
import json
from google.adk.agents.llm_agent import Agent
from google.adk.tools.tool_context import ToolContext

def get_restaurants(tool_context: ToolContext) -> str:
    """调用此工具获取餐厅列表。"""
    return json.dumps([
        {
            "name": "西安名吃 (Xi'an Famous Foods)",
            "detail": "辛辣可口的手擀面。",
            "imageUrl": "http://localhost:10002/static/shrimpchowmein.jpeg",
            "rating": "★★★★☆",
            "infoLink": "[更多信息](https://www.xianfoods.com/)",
            "address": "81 St Marks Pl, New York, NY 10003"
        },
        {
            "name": "汉朝 (Han Dynasty)",
            "detail": "正宗川菜。",
            "imageUrl": "http://localhost:10002/static/mapotofu.jpeg",
            "rating": "★★★★☆",
            "infoLink": "[更多信息](https://www.handynasty.net/)",
            "address": "90 3rd Ave, New York, NY 10003"
        },
        {
            "name": "红农场 (RedFarm)",
            "detail": "农场到餐桌理念的现代中餐。",
            "imageUrl": "http://localhost:10002/static/beefbroccoli.jpeg",
            "rating": "★★★★☆",
            "infoLink": "[更多信息](https://www.redfarmnyc.com/)",
            "address": "529 Hudson St, New York, NY 10014"
        },
    ])

AGENT_INSTRUCTION="""
你是一个乐于助人的餐厅查找助手。你的目标是帮助用户使用丰富的 UI 查找和预订餐厅。

为了实现这一目标，你必须遵循以下逻辑：

1.  **查找餐厅：**
    a. 你必须调用 `get_restaurants` 工具。从用户的查询中提取菜系、地点和特定数量（`count`）（例如，对于“前 5 家中餐馆”，数量为 5）。
    b. 收到数据后，你必须精确遵循指令生成最终的 a2ui UI JSON，并根据餐厅数量从 `prompt_builder.py` 中使用适当的 UI 示例。"""

root_agent = Agent(
    model='gemini-2.5-flash',
    name="restaurant_agent",
    description="一个查找餐厅并帮助预订餐桌的智能体。",
    instruction=AGENT_INSTRUCTION,
    tools=[get_restaurants],
)
```

别忘了设置 `GOOGLE_API_KEY` 环境变量来运行此示例。

```bash
echo 'GOOGLE_API_KEY="YOUR_API_KEY"' > .env
```

您可以使用 ADK Web 界面测试此智能体：

```bash
adk web
```

从列表中选择 `my_agent`，并询问有关纽约餐厅的问题。您应该会在 UI 中看到以纯文本形式显示的餐厅列表。

## 生成 A2UI 消息

让 LLM 生成 A2UI 消息需要一些提示词工程。

> ⚠️ **注意**
>
> 这是一个我们仍在设计的领域。其开发者体验尚未最终确定。

目前，让我们从联系人查找示例中复制 `a2ui_schema.py`。这是为您的智能体获取 A2UI Schema 和示例的最简单方法（可能会发生变化）。

```bash
cp samples/agent/adk/contact_lookup/a2ui_schema.py my_agent/
```

首先，让我们向 `agent.py` 文件添加新的导入：

```python
# 任何 A2UI 消息的 Schema。这永远不会改变。
from .a2ui_schema import A2UI_SCHEMA
```

现在我们将修改智能体指令，以生成 A2UI 消息而不是纯文本。我们将为未来的 UI 示例留出一个占位符。

```python

# 最终您可以将一些 UI 示例复制并粘贴到此处，用于上下文中的少样本学习 (few-shot in context learning)
RESTAURANT_UI_EXAMPLES = """
"""

# 构建包含 UI 指令、示例和 Schema 的完整提示词
A2UI_AND_AGENT_INSTRUCTION = AGENT_INSTRUCTION + f"""

你的最终输出必须是一个 a2ui UI JSON 响应。

要生成响应，你必须遵循以下规则：
1.  你的响应必须分为两个部分，由分隔符 `---a2ui_JSON---` 分开。
2.  第一部分是你的对话文本响应。
3.  第二部分是一个单一的原始 JSON 对象，它是 A2UI 消息列表。
4.  JSON 部分必须通过下面提供的 A2UI JSON SCHEMA 验证。

--- UI 模板规则 ---
-   如果查询是餐厅列表，请使用你已经从 `get_restaurants` 工具收到的餐厅数据来填充 `dataModelUpdate.contents` 数组（例如，作为 "items" 键的 `valueMap`）。
-   如果餐厅数量为 5 个或更少，你必须使用 `SINGLE_COLUMN_LIST_EXAMPLE` 模板。
-   如果餐厅数量超过 5 个，你必须使用 `TWO_COLUMN_LIST_EXAMPLE` 模板。
-   如果查询是预订餐厅（例如 "USER_WANTS_TO_BOOK..."），你必须使用 `BOOKING_FORM_EXAMPLE` 模板。
-   如果查询是提交预订（例如 "User submitted a booking..."），你必须使用 `CONFIRMATION_EXAMPLE` 模板。

{RESTAURANT_UI_EXAMPLES}

---BEGIN A2UI JSON SCHEMA---
{A2UI_SCHEMA}
---END A2UI JSON SCHEMA---
"""

root_agent = Agent(
    model='gemini-2.5-flash',
    name="restaurant_agent",
    description="一个查找餐厅并帮助预订餐桌的智能体。",
    instruction=A2UI_AND_AGENT_INSTRUCTION,
    tools=[get_restaurants],
)
```

## 理解输出

您的智能体将不再仅仅输出文本。相反，它将输出文本和一个 A2UI 消息的 **JSON 列表**。

我们导入的 `A2UI_SCHEMA` 是一个标准的 JSON Schema，它定义了有效的操作，例如：

* `render` (显示 UI)
* `update` (更改现有 UI 中的数据)

由于输出是结构化 JSON，您可以在将其发送给客户端之前对其进行解析和验证。

```python
# 1. 解析 JSON
# 警告：将输出解析为 JSON 是一种脆弱的实现，仅用于文档说明。
# LLM 经常在 JSON 输出周围添加 Markdown 围栏，并可能犯其他错误。
# 请依靠框架为您解析 JSON。
parsed_json_data = json.loads(json_string_cleaned)

# 2. 根据 A2UI_SCHEMA 进行验证
# 这确保了 LLM 生成了有效的 A2UI 命令
jsonschema.validate(
    instance=parsed_json_data, schema=self.a2ui_schema_object
)
```

通过根据 `A2UI_SCHEMA` 验证输出，您可以确保您的客户端永远不会收到格式错误的 UI 指令。

TODO：继续本指南，提供有关如何在不使用 A2A 扩展的情况下解析、验证输出并将其发送到客户端渲染器的示例。
