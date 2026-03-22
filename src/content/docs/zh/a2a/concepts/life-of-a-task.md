---
title: 任务的生命周期
---
# 任务的生命周期

在 Agent2Agent (A2A) 协议中，交互范围可以从简单的、无状态的交换到复杂的、长时间运行的过程。当智能体收到来自客户端的消息时，它可以以两种基本方式之一做出响应：

- **响应无状态的 `Message`**：这种类型的响应通常用于即时的、自包含的交互，这些交互在结束时不需要进一步的状态管理。
- **发起有状态的 `Task`**：如果响应是一个 `Task`，智能体将通过定义的生命周期对其进行处理，根据需要传达进度并要求输入，直到它达到中断状态（例如，`input-required`, `auth-required`）或终端状态（例如，`completed`, `canceled`, `rejected`, `failed`）。

## 分组相关的交互

`contextId` 是一个关键标识符，它逻辑上将多个 `Task` 对象和独立的 `Message` 对象分组，在一系列交互中提供连续性。

- 当客户端第一次发送消息时，智能体会响应一个新的 `contextId`。如果发起了任务，它还将有一个 `taskId`。
- 客户端可以发送后续消息并包含相同的 `contextId`，以表明它们在同一个上下文中继续之前的交互。
- 客户端可以选择将 `taskId` 附加到后续消息中，以表明它继续该特定任务。

`contextId` 使得为了共同目标或在多个可能并发的任务中共享上下文会话而进行的协作成为可能。在内部，A2A 智能体（尤其是使用 LLM 的智能体）使用 `contextId` 来管理其内部对话状态或其 LLM 上下文。

## 智能体响应：消息还是任务

选择响应 `Message` 还是 `Task` 取决于交互的性质和智能体的能力：

- **简单交互使用消息**：`Message` 对象适用于不需要长时间运行处理或复杂状态管理的事务性交互。智能体可能会在致力于 `Task` 对象之前，使用消息来协商任务的接受或范围。
- **有状态交互使用任务**：一旦智能体将传入消息的意图映射到一项受支持的能力，而该能力需要在较长时间内进行实质性的、可跟踪的工作，智能体就会响应一个 `Task` 对象。

从概念上讲，智能体在不同的复杂程度下运作：

- **仅消息智能体**：始终响应 `Message` 对象。它们通常不管理复杂的状态或长时间运行的执行，并使用 `contextId` 将消息连接在一起。这些智能体可能会直接封装 LLM 调用和简单的工具。
- **任务生成智能体**：始终响应 `Task` 对象，即使是响应也被建模为已完成的任务。一旦创建了任务，智能体将仅响应发送的消息返回 `Task` 对象，并且一旦任务完成，就不能再发送消息。这种方法避免了在 `Task` 还是 `Message` 之间做出选择，但即使是简单的交互也会创建已完成的任务对象。
- **混合智能体**：同时生成 `Message` 和 `Task` 对象。这些智能体使用消息来协商智能体能力和任务的工作范围，然后发送 `Task` 对象以跟踪执行并管理 `input-required` 或错误处理等状态。一旦创建了任务，智能体将仅响应发送的消息返回 `Task` 对象，并且一旦任务完成，就不能再发送消息。混合智能体使用消息来协商任务的范围，然后生成任务来跟踪其执行。
    更多关于混合智能体的信息，请参见 [A2A 协议：揭秘任务与消息](https://discuss.google.dev/t/a2a-protocol-demystifying-tasks-vs-messages/255879)。

## 任务细化 (Task Refinements)

客户端通常需要根据任务结果发送新请求或细化先前任务的输出。这通过使用与原始任务相同的 `contextId` 开始另一次交互来建模。客户端通过在 `Message` 对象中使用 `referenceTaskIds` 提供对原始任务的引用，进一步提示智能体。然后智能体响应一个新的 `Task` 或一条 `Message`。

## 任务不可变性

一旦任务达到终端状态（completed, canceled, rejected, 或 failed），它就不能重新开始。任何与该任务相关的后续交互（如细化）必须在相同的 `contextId` 内启动一个新任务。这一原则提供了几个好处：

- **任务不可变性。** 客户端可以可靠地引用任务及其关联的状态、产物和消息，提供输入到输出的清晰映射。这对于编排和可追溯性非常有价值。
- **明确的工作单元。** 每个新请求、细化或后续行动都成为一个独立的任务。这简化了记账工作，允许对智能体的工作进行细粒度跟踪，并能够将每个产物追溯到特定的工作单元。
- **更易于实现。** 这消除了智能体开发者关于是创建新任务还是重新开始现有任务的模糊性。

## 并行后续行动

A2A 通过使智能体能够为在相同 `contextId` 内发送的每个后续消息创建独立的、并行的任务来支持并行工作。这允许客户端跟踪单个任务，并在先决任务完成后立即创建新的依赖任务。

例如：

- 任务 1：预订飞往赫尔辛基的航班。
- 任务 2：基于任务 1，预订酒店。
- 任务 3：基于任务 1，预订雪地摩托活动。
- 任务 4：基于任务 2，在酒店预订中增加水疗预约。

## 引用先前的产物 (Artifacts)

服务智能体从引用的任务或从 `contextId` 中推断相关的产物。作为领域专家，服务智能体最适合解决歧义或识别缺失的信息。如果存在歧义，智能体会通过返回 `input-required` 状态向客户端寻求澄清。然后客户端在其响应中指定产物，（可选地）在 `Part` 元数据中填充产物引用（`artifactId`, `taskId`）。

## 跟踪产物演变 (Artifact Mutation)

后续或细化任务通常会导致基于旧产物创建新产物。跟踪这些演变对于确保在随后的交互中仅使用产物的最新版本非常重要。这可以被概念化为版本历史，其中每个新产物都链接到其前身。

然而，客户端最适合管理这种产物链接。客户端确定什么是可接受的结果，并有能力接受或拒绝新版本。因此，服务智能体不应负责跟踪产物演变，并且这种链接不是 A2A 协议规范的一部分。客户端应在自己的一端维护此版本历史，并将最新的可接受版本呈现给用户。

为了方便客户端跟踪，服务智能体在生成现有产物的细化版本时，应使用一致的 `artifact-name`。

在启动后续或细化任务时，客户端应明确引用他们打算细化的特定产物，理想情况下是从他们的角度来看的“最新”版本。如果未提供产物引用，服务智能体可以：

- 尝试基于当前的 `contextId` 推断预期的产物。
- 如果存在歧义或上下文不足，智能体应响应 `input-required` 任务状态，以向客户端请求澄清。

## 示例后续行动场景

以下示例说明了一个带有后续行动的典型任务流：

1. 客户端向智能体发送消息：

    ```json
    {
      "jsonrpc": "2.0",
      "id": "req-001",
      "method": "SendMessage",
      "params": {
        "message": {
          "role": "user",
          "parts": [
            {
              "text": "生成一张海洋上帆船的图像。"
            }
          ],
          "messageId": "msg-user-001"
        }
      }
    }
    ```

2. 智能体响应一张船的图像（已完成的任务）：

    ```json
    {
      "jsonrpc": "2.0",
      "id": "req-001",
      "result": {
        "task": {
          "id": "task-boat-gen-123",
          "contextId": "ctx-conversation-abc",
          "status": {
            "state": "TASK_STATE_COMPLETED"
          },
          "artifacts": [
            {
              "artifactId": "artifact-boat-v1-xyz",
              "name": "sailboat_image.png",
              "description": "生成的一张海洋上帆船的图像。",
              "parts": [
                {
                  "filename": "sailboat_image.png",
                  "mediaType": "image/png",
                  "raw": "base64_encoded_png_data_of_a_sailboat"
                }
              ]
            }
          ]
        }
      }
    }
    ```

3. 客户端要求将船涂成红色。这个细化请求引用了先前的 `taskId` 并使用相同的 `contextId`。

    ```json
    {
      "jsonrpc": "2.0",
      "id": "req-002",
      "method": "SendMessage",
      "params": {
        "message": {
          "role": "user",
          "messageId": "msg-user-002",
          "contextId": "ctx-conversation-abc",
          "referenceTaskIds": [
            "task-boat-gen-123"
          ],
          "parts": [
            {
              "text": "请将帆船修改为红色。"
            }
          ]
        }
      }
    }
    ```

4. 智能体响应一个新的图像产物（新任务，相同上下文，相同产物名称）：智能体在同一个 `contextId` 内创建一个新任务。新的船图像产物保留相同的名称，但具有新的 `artifactId`。

    ```json
    {
      "jsonrpc": "2.0",
      "id": "req-002",
      "result": {
        "task": {
          "id": "task-boat-color-456",
          "contextId": "ctx-conversation-abc",
          "status": {
            "state": "TASK_STATE_COMPLETED"
          },
          "artifacts": [
            {
              "artifactId": "artifact-boat-v2-red-pqr",
              "name": "sailboat_image.png",
              "description": "生成的一张海洋上红色帆船的图像。",
              "parts": [
                {
                  "filename": "sailboat_image.png",
                  "mediaType": "image/png",
                  "raw": "base64_encoded_png_data_of_a_RED_sailboat"
                }
              ]
            }
          ]
        }
      }
    }
    ```
