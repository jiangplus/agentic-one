---
title: 4. 智能体执行器
---
# 4. 智能体执行器

A2A 智能体如何处理请求并生成响应/事件的核心逻辑由 **智能体执行器 (Agent Executor)** 处理。A2A Python SDK 提供了一个抽象基类 `a2a.server.agent_execution.AgentExecutor` 供您实现。

## `AgentExecutor` 接口

`AgentExecutor` 类定义了两个主要方法：

- `async def execute(self, context: RequestContext, event_queue: EventQueue)`：处理期望得到响应或事件流的传入请求。它处理用户的输入（通过 `context` 获取），并使用 `event_queue` 发回 `Message`、`Task`、`TaskStatusUpdateEvent` 或 `TaskArtifactUpdateEvent` 对象。
- `async def cancel(self, context: RequestContext, event_queue: EventQueue)`：处理取消正在进行的任务的请求。

`RequestContext` 提供了有关传入请求的信息，例如用户的消息和任何现有的任务详细信息。执行器使用 `EventQueue` 将事件发回客户端。

## Helloworld 智能体执行器

让我们看看 `agent_executor.py`。它定义了 `HelloWorldAgentExecutor`。

1. **智能体 (`HelloWorldAgent`)**：
    这是一个封装了实际“业务逻辑”的简单辅助类。

    ```python { .no-copy }
    --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/agent_executor.py:HelloWorldAgent"
    ```

    它有一个简单的 `invoke` 方法，返回字符串 "Hello World"。

2. **执行器 (`HelloWorldAgentExecutor`)**：
    该类实现了 `AgentExecutor` 接口。

    - **`__init__`**：

        ```python { .no-copy }
        --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/agent_executor.py:HelloWorldAgentExecutor_init"
        ```

        它实例化了 `HelloWorldAgent`。

    - **`execute`**：

        ```python { .no-copy }
        --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/agent_executor.py:HelloWorldAgentExecutor_execute"
        ```

        当 `message/send` 或 `message/stream` 请求进来时（在这个简化的执行器中，两者都由 `execute` 处理）：

        1. 它调用 `self.agent.invoke()` 来获取 "Hello World" 字符串。
        2. 它使用 `new_agent_text_message` 实用函数创建一个 A2A `Message` 对象。
        3. 它将此消息排入 `event_queue`。底层的 `DefaultRequestHandler` 随后将处理此队列，以将响应发送给客户端。对于像这样的一条消息，它将为 `message/send` 生成一个响应，或者在流关闭之前为 `message/stream` 生成一个事件。

    - **`cancel`**：
        Hello World 示例的 `cancel` 方法只是抛出一个异常，表明这个基础智能体不支持取消操作。

        ```python { .no-copy }
        --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/agent_executor.py:HelloWorldAgentExecutor_cancel"
        ```

`AgentExecutor` 充当了 A2A 协议（由请求处理程序和服务器应用程序管理）与智能体特定逻辑之间的桥梁。它接收有关请求的上下文，并使用事件队列将结果或更新传回。
