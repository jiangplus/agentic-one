---
title: 什么是 A2A？
---
# 什么是 A2A？

A2A 协议是一个开放标准，旨在实现 AI 智能体之间无缝的通信和协作。它为使用不同框架和由不同供应商构建的智能体提供了一种通用语言，促进了互操作性并打破了孤岛。智能体是在其环境中独立运行的自主问题解决者。A2A 允许来自不同开发者、基于不同框架构建且由不同组织拥有的智能体联合起来协同工作。

## 为什么使用 A2A 协议

A2A 解决了 AI 智能体协作中的关键挑战。它为智能体交互提供了一种标准化的方法。本节解释了 A2A 解决的问题及其带来的好处。

### A2A 解决的问题

考虑一个用户请求 AI 助手计划一次国际旅行。此任务涉及协调多个专业智能体，例如：

- 机票预订智能体
- 酒店预订智能体
- 当地旅游推荐智能体
- 货币兑换智能体

如果没有 A2A，整合这些多样化的智能体将面临若干挑战：

- **智能体暴露**：开发者通常将智能体包装为工具，以便将其暴露给其他智能体，类似于多智能体控制平台（Model Context Protocol）中暴露工具的方式。然而，这种方法效率低下，因为智能体旨在直接进行协商。将智能体包装为工具限制了它们的能力。A2A 允许智能体按原样暴露，而无需这种包装。
- **自定义集成**：每次交互都需要自定义的点对点解决方案，从而产生巨大的工程开销。
- **创新缓慢**：为每个新集成进行定制开发会减慢创新速度。
- **可扩展性问题**：随着智能体和交互数量的增加，系统变得难以扩展和维护。
- **互操作性**：这种方法限制了互操作性，阻碍了复杂 AI 生态系统的有机形成。
- **安全漏洞**：临时通信通常缺乏一致的安全措施。

A2A 协议通过为 AI 智能体建立可靠且安全交互的互操作性来解决这些挑战。

### A2A 示例场景

本节提供了一个示例场景，以说明使用 A2A (Agent2Agent) 协议处理 AI 智能体之间复杂交互的好处。

#### 用户的一个复杂请求

用户与 AI 助手进行交互，给出一个复杂的提示，如“计划一次国际旅行”。

```mermaid
graph LR
    User --> Prompt --> AI_Assistant[AI Assistant]
```

#### 协作的需求

AI 助手接收到提示并意识到它需要调用多个专业智能体来完成请求。这些智能体包括机票预订智能体、酒店预订智能体、货币兑换智能体和当地旅游智能体。

```mermaid
graph LR
    subgraph "Specialized Agents"
        FBA[✈️ Flight Booking Agent]
        HRA[🏨 Hotel Reservation Agent]
        CCA[💱 Currency Conversion Agent]
        LTA[🚌 Local Tours Agent]
    end

    AI_Assistant[🤖 AI Assistant] --> FBA
    AI_Assistant --> HRA
    AI_Assistant --> CCA
    AI_Assistant --> LTA
```

#### 互操作性挑战

核心问题：由于每个智能体都有自己定制的开发和部署，它们无法协同工作。

缺乏标准化协议的后果是这些智能体无法相互协作，更不用说发现它们能做什么了。单个智能体（机票、酒店、货币和旅游）是孤立的。

#### “使用 A2A”解决方案

A2A 协议为智能体相互通信提供了标准的方法和数据结构，无论其底层实现如何，因此相同的智能体可以作为一个互连系统使用，通过标准化协议进行无缝通信。

现在作为协调者的 AI 助手从所有启用 A2A 的智能体那里接收内聚的信息。然后，它展示一个完整的旅行计划，作为对用户初始提示的无缝响应。

![A2A Actors 显示用户、A2A 客户端（客户端智能体）和 A2A 服务器（远程智能体）](/assets/a2a/a2a-actors.png){ width="70%" style="margin:20px auto;display:block;" }

### A2A 的核心优势

实施 A2A 协议为整个 AI 生态系统带来了显著优势：

- **安全协作**：如果没有标准，很难确保智能体之间的安全通信。A2A 使用 HTTPS 进行安全通信并保持不透明操作，因此智能体在协作过程中无法看到其他智能体的内部运作。
- **互操作性**：A2A 打破了不同 AI 智能体生态系统之间的孤岛，使来自各种供应商和框架的智能体能够无缝地协同工作。
- **智能体自主性**：A2A 允许智能体在与其他智能体协作时保留其各自的能力并作为自主实体行动。
- **降低集成复杂度**：该协议规范了智能体通信，使团队能够专注于其智能体提供的独特价值。
- **支持 LRO**：该协议支持长时间运行操作 (LRO) 以及通过服务器发送事件 (SSE) 进行流式传输和异步执行。

### A2A 的关键设计原则

A2A 的开发遵循优先考虑广泛采用、企业级能力和面向未来的原则。

- **简单性**：A2A 利用了现有的标准，如 HTTP、JSON-RPC 和服务器发送事件 (SSE)。这避免了重复造轮子，并加速了开发者的采用。
- **企业就绪**：A2A 解决了关键的企业需求。它与标准 Web 实践保持一致，以实现强大的身份验证、授权、安全性、隐私、追踪和监控。
- **异步**：A2A 原生支持长时间运行的任务。它处理了智能体或用户可能无法保持持续连接的场景。它使用流式传输和推送通知等机制。
- **模态无关**：该协议允许智能体使用各种内容类型进行通信。这实现了纯文本之外的丰富且灵活的交互。
- **不透明执行**：智能体在不暴露其内部逻辑、内存或专有工具的情况下有效地进行协作。交互依赖于声明的能力和交换的上下文。这保护了知识产权并增强了安全性。

### 理解智能体栈：A2A, MCP, 智能体框架和模型

A2A 位于更广泛的智能体栈中，其中包括：

- **A2A:** 规范了在不同组织中部署以及使用不同框架开发的智能体之间的通信。
- **MCP:** 将模型连接到数据和外部资源。
- **框架（如 ADK）:** 提供构建智能体的工具包。
- **模型:** 智能体推理的基础，可以是任何大语言模型 (LLM)。

![ADK 与 MCP](/assets/a2a/agentic-stack.png){ width="70%" style="margin:20px auto;display:block;" }

#### A2A 和 MCP

在更广泛的 AI 通信生态系统中，您可能熟悉旨在促进智能体、模型和工具之间交互的协议。值得注意的是，Model Context Protocol (MCP) 是一个新兴标准，专注于将大语言模型 (LLM) 与数据和外部资源连接起来。

Agent2Agent (A2A) 协议旨在规范 AI 智能体之间的通信，特别是那些部署在外部系统中的智能体。A2A 被定位为 MCP 的补充，解决了智能体交互中一个独特但相关的方面。

- **MCP 的重点：** 降低将智能体与工具和数据连接所涉及的复杂性。工具通常是无状态的，并执行特定的、预定义的功能（例如，计算器、数据库查询）。
- **A2A 的重点：** 使智能体能够在它们的原生模态内进行协作，允许它们作为智能体（或作为用户）进行通信，而不是受限于类似工具的交互。这实现了复杂的多轮交互，智能体可以在其中进行推理、计划并将任务委派给其他智能体。例如，这促进了涉及谈判或下单时澄清的多轮交互。

![ADK + MCP](/assets/a2a/a2a-mcp-readme.png){ width="70%" style="margin:20px auto;display:block;" }

将智能体封装为一个简单的工具从根本上是受限的，因为它无法捕获智能体的全部能力。这一关键区别在博文 [为什么智能体不是工具](https://discuss.google.dev/t/agents-are-not-tools/192812) 中有所探讨。

如需更深入的对比，请参考 [A2A 与 MCP 对比](../2-concepts/a2a-and-mcp.md) 文档。

#### A2A 和 ADK

[Agent Development Kit (ADK)](https://google.github.io/adk-docs) 是由 Google 开发的一个开源智能体开发工具包。A2A 是智能体之间的通信协议，无论使用何种框架（例如 ADK、LangGraph 或 Crew AI）构建，都能实现智能体间的通信。ADK 是一个用于开发和部署 AI 智能体的灵活且模块化的框架。虽然针对 Gemini AI 和 Google 生态系统进行了优化，但 ADK 是模型无关、部署无关的，并且旨在与其他框架兼容。

### A2A 请求生命周期

A2A 请求生命周期是一个序列，详细说明了请求遵循的四个主要步骤：智能体发现、身份验证、`sendMessage` API 和 `sendMessageStream` API。下图深入展示了操作流程，说明了客户端、A2A 服务器和身份验证服务器之间的交互。

```mermaid
sequenceDiagram
    participant Client
    participant A2A Server
    participant Auth Server

    rect rgb(240, 240, 240)
    Note over Client, A2A Server: 1. 智能体发现
    Client->>A2A Server: 获取智能体卡片（例如：/.well-known/agent-card）
    A2A Server-->>Client: 返回智能体卡片
    end

    rect rgb(240, 240, 240)
    Note over Client, Auth Server: 2. 身份验证
    Client->>Client: 解析智能体卡片中的 securitySchemes
    alt securityScheme 为 "openIdConnect"
        Client->>Auth Server: 根据 "authorizationUrl" 和 "tokenUrl" 请求令牌。
        Auth Server-->>Client: 返回 JWT
    end
    end

    rect rgb(240, 240, 240)
    Note over Client, A2A Server: 3. sendMessage API
    Client->>Client: 解析智能体卡片中的 "url" 参数，以便向其发送 API 请求。
    Client->>A2A Server: POST /sendMessage (携带 JWT)
    A2A Server->>A2A Server: 处理消息并创建任务
    A2A Server-->>Client: 返回任务响应
    end

    rect rgb(240, 240, 240)
    Note over Client, A2A Server: 4. sendMessageStream API
    Client->>A2A Server: POST /sendMessageStream (携带 JWT)
    A2A Server-->>Client: 流：任务 (已提交)
    A2A Server-->>Client: 流：任务状态更新事件 (处理中)
    A2A Server-->>Client: 流：任务产物更新事件 (产物 A)
    A2A Server-->>Client: 流：任务产物更新事件 (产物 B)
    A2A Server-->>Client: 流：任务状态更新事件 (已完成)
    end
```

## 下一步

了解构成 A2A 协议基础的 [核心概念](../2-concepts/key-concepts.zh.md)。
