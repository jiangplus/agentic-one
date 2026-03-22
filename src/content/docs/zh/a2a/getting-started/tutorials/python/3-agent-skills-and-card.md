---
title: 3. 智能体技能与智能体卡片
---
# 3. 智能体技能与智能体卡片

在 A2A 智能体能够执行任何操作之前，它需要定义它 *能* 做什么（它的技能）以及其他智能体或客户端如何发现这些能力（它的智能体卡片）。

我们将使用位于 [`a2a-samples/samples/python/agents/helloworld/`](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/agents/helloworld) 的 `helloworld` 示例。

## 智能体技能

**智能体技能 (Agent Skill)** 描述了智能体可以执行的特定能力或功能。它是一个构建块，告诉客户端智能体擅长处理哪些类型的任务。

`AgentSkill` 的关键属性（在 `a2a.types` 中定义）：

- `id`：技能的唯一标识符。
- `name`：易于理解的名称。
- `description`：关于技能作用的更详细说明。
- `tags`：用于分类和发现的关键词。
- `examples`：示例提示或用例。
- `inputModes` / `outputModes`：支持的输入和输出媒体类型（例如 "text/plain", "application/json"）。

在 `__main__.py` 中，您可以看到如何定义 Helloworld 智能体的技能：

```python { .no-copy }
--8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/__main__.py:AgentSkill"
```

这个技能非常简单：它的名字是 "Returns hello world"，主要处理文本。

## 智能体卡片

**智能体卡片 (Agent Card)** 是 A2A 服务器提供的一个 JSON 文档，通常位于 `/.well-known/agent-card.json` 端点。它就像是智能体的数字名片。

`AgentCard` 的关键属性（在 `a2a.types` 中定义）：

- `name`, `description`, `version`：基本身份信息。
- `url`：可以访问 A2A 服务的端点。
- `capabilities`：指定支持的 A2A 功能，如 `streaming` 或 `pushNotifications`。
- `defaultInputModes` / `defaultOutputModes`：智能体的默认媒体类型。
- `skills`：智能体提供的 `AgentSkill` 对象列表。

`helloworld` 示例这样定义它的智能体卡片：

```python { .no-copy }
--8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/__main__.py:AgentCard"
```

这张卡片告诉我们该智能体名为 "Hello World Agent"，运行在 `http://localhost:9999/`，支持文本交互，并拥有 `hello_world` 技能。它还指示了公共 (public) 身份验证，这意味着不需要特定的凭据。

理解智能体卡片至关重要，因为它是客户端发现智能体并学习如何与其交互的方式。
