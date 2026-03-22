---
title: 6. 与服务器交互
---
# 6. 与服务器交互

随着 Helloworld A2A 服务器的运行，让我们向它发送一些请求。SDK 包含一个客户端 (`A2AClient`) 来简化这些交互。

## Helloworld 测试客户端

`test_client.py` 脚本演示了如何：

1. 从服务器获取智能体卡片 (Agent Card)。
2. 创建一个 `A2AClient` 实例。
3. 发送非流式 (`message/send`) 和流式 (`message/stream`) 请求。

打开一个**新的终端窗口**，激活您的虚拟环境，并导航到 `a2a-samples` 目录。

激活虚拟环境（请确保在创建虚拟环境的同一目录中执行此操作）：

=== "Mac/Linux"

    ```sh
    source .venv/bin/activate
    ```

=== "Windows"

    ```powershell
    .venv\Scripts\activate
    ```

运行测试客户端：

```bash
# 从 a2a-samples 目录运行
python samples/python/agents/helloworld/test_client.py
```

## 理解客户端代码

让我们看看 `test_client.py` 的关键部分：

1. **获取智能体卡片并初始化客户端**：

    ```python { .no-copy }
    --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/test_client.py:A2ACardResolver"
    ```

    `A2ACardResolver` 是一个便利类。它首先从服务器的 `/.well-known/agent-card.json` 端点（基于提供的基本 URL）获取 `AgentCard`，然后使用它初始化客户端。

2. **发送非流式消息 (`send_message`)**：

    ```python { .no-copy }
    --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/test_client.py:send_message"
    ```

    - `send_message_payload` 构建了 `MessageSendParams` 的数据。
    - 这被包装在 `SendMessageRequest` 中。
    - 它包含一个 `message` 对象，其 `role` 设置为 "user"，内容在 `parts` 中。
    - Helloworld 智能体的 `execute` 方法将排入单个 "Hello World" 消息。`DefaultRequestHandler` 将检索此消息并将其作为响应发送。
    - `response` 将是一个 `SendMessageResponse` 对象，它包含一个 `SendMessageSuccessResponse`（将智能体的 `Message` 作为结果）或一个 `JSONRPCErrorResponse`。

3. **处理任务 ID (Helloworld 的说明性注释)**：

    Helloworld 客户端 (`test_client.py`) 没有直接尝试 `get_task` 或 `cancel_task`，因为简单的 Helloworld 智能体的 `execute` 方法，在通过 `message/send` 调用时，会导致 `DefaultRequestHandler` 直接返回 `Message` 响应而不是 `Task` 对象。更复杂的明确管理任务的智能体（如 LangGraph 示例）将从 `message/send` 返回一个 `Task` 对象，然后它的 `id` 可用于 `get_task` 或 `cancel_task`。

4. **发送流式消息 (`send_message_streaming`)**：

    ```python { .no-copy }
    --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/helloworld/test_client.py:send_message_streaming"
    ```

    - 此方法调用智能体的 `message/stream` 端点。`DefaultRequestHandler` 将调用 `HelloWorldAgentExecutor.execute` 方法。
    - `execute` 方法排入一条 "Hello World" 消息，然后事件队列关闭。
    - 客户端将接收这条单个消息作为一个 `SendStreamingMessageResponse` 事件，然后流将终止。
    - `stream_response` 是一个 `AsyncGenerator`。

## 预期输出

当您运行 `test_client.py` 时，您将看到以下内容的 JSON 输出：

- 非流式响应（单个 "Hello World" 消息）。
- 流式响应（单个 "Hello World" 消息作为一个块，之后流结束）。

输出中的 `id` 字段每次运行都会有所不同。

```console { .no-copy }
// 非流式响应
{"jsonrpc":"2.0","id":"xxxxxxxx","result":{"message":{"role":"ROLE_AGENT","parts":[{"text":"Hello World"}],"messageId":"yyyyyyyy"}}}
// 流式响应 (单个块)
{"jsonrpc":"2.0","id":"zzzzzzzz","result":{"message":{"role":"ROLE_AGENT","parts":[{"text":"Hello World"}],"messageId":"wwwwwwww"}}}
```

_（实际的 ID，如 `xxxxxxxx`, `yyyyyyyy`, `zzzzzzzz`, `wwwwwwww`，将是不同的 UUID/请求 ID）_

这确认了您的服务器正在正确处理具有更新后 SDK 结构的基本 A2A 交互！

现在您可以在运行 `__main__.py` 的终端窗口中输入 Ctrl+C 来关闭服务器。