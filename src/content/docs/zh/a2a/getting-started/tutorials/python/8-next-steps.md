---
title: 下一步
---
# 下一步

恭喜您完成了 A2A Python SDK 教程！您已经学会了如何：

- 设置您的 A2A 开发环境。
- 使用 SDK 的类型定义智能体技能 (Agent Skills) 和智能体卡片 (Agent Cards)。
- 实现一个基本的 HelloWorld A2A 服务器和客户端。
- 理解并实现流式传输功能。
- 使用 LangGraph 集成一个更复杂的智能体，演示任务状态管理和工具使用。

您现在已经有了构建和集成您自己的符合 A2A 标准的智能体的坚实基础。

## 接下来该做什么？

这里有一些想法和资源来继续您的 A2A 之旅：

- **探索其他示例：**
    - 查看 [a2a-samples GitHub 仓库](https://github.com/a2aproject/a2a-samples/tree/main/samples) 中的其他示例，了解更复杂的智能体集成和功能。
- **加深对协议的理解：**
    - 📚 阅读完整的 [A2A 协议文档网站](https://a2a-protocol.org) 以获得全面的概述。
    - 📝 查阅详细的 [A2A 协议规范](../../../4-reference/specification.md)，以了解所有数据结构和 RPC 方法的细微差别。
- **回顾 A2A 关键主题：**
    - [A2A 和 MCP](../../../2-concepts/a2a-and-mcp.md)：了解 A2A 如何补充用于工具使用的 Model Context Protocol。
    - [企业就绪特性](../../../3-how-to/enterprise-ready.md)：了解安全性、可观察性和其他企业级考量。
    - [流式传输与异步操作](../../../3-how-to/streaming-and-async.md)：获取有关 SSE 和推送通知的更多详细信息。
    - [智能体发现](../../../3-how-to/agent-discovery.md)：探索智能体发现彼此的不同方式。
- **构建您自己的智能体：**
    - 尝试使用您最喜欢的 Python 智能体框架（如 LangChain, CrewAI, AutoGen, Semantic Kernel 或自定义解决方案）创建一个新的 A2A 智能体。
    - 实现 `a2a.server.AgentExecutor` 接口，将您的智能体逻辑与 A2A 协议连接起来。
    - 思考您的智能体可以提供哪些独特的技能，以及它的智能体卡片将如何表示它们。
- **试验高级功能：**
    - 如果您的智能体处理长时间运行或多会话任务，请使用持久的 `TaskStore` 实现鲁棒的任务管理。
    - 如果您的智能体的任务非常长久，请探索实现推送通知。
    - 考虑更复杂的输入和输出模态（例如，通过文件 Parts 处理文件上传/下载，或通过数据 Parts 处理结构化数据）。
- **贡献 A2A 社区：**
    - 加入 [A2A GitHub Discussions 页面](https://github.com/a2aproject/A2A/discussions) 上的讨论。
    - 通过 [GitHub Issues](https://github.com/a2aproject/A2A/issues) 报告问题或提出改进建议。
    - 考虑贡献代码、示例或文档。请参阅 [CONTRIBUTING.md](https://github.com/a2aproject/A2A/blob/main/CONTRIBUTING.md) 指南。

A2A 协议旨在打造一个可互操作的 AI 智能体生态系统。通过构建和分享符合 A2A 标准的智能体，您可以成为这一令人兴奋的发展的一部分！
