---
title: 教程
---
# 教程

## Python

教程 | 描述 | 难度
:--------|:------------|:-----------
[A2A 和 Python 快速入门](./python/1-introduction.md) | 学习构建一个简单的基于 Python 的 "echo" A2A 服务器和客户端。 | 简单
[ADK 事实](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/agents/adk_facts) | 使用 Agent Development Kit (ADK) 构建并测试一个简单的个人助手智能体，该智能体可以提供有趣的事实。 | 简单
[Cloud Run 上的 ADK 智能体](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/agents/adk_cloud_run) | 在 Google Cloud Run 上将基于 ADK 的智能体作为可扩展的无服务器服务进行部署、管理和观察。| 简单
[使用 A2A 的多智能体协作](https://github.com/a2aproject/a2a-samples/tree/main/demo) | 学习如何设置一个协调者（宿主智能体），在多个专业 A2A 兼容智能体之间路由和管理请求。 | 简单
[Airbnb 与天气多智能体](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/agents/airbnb_planner_multiagent) | 构建一个复杂的多智能体系统，智能体使用 A2A 协作计划旅行，同时查找 Airbnb 住宿和天气信息。 | 中等
[使用远程 ADK 智能体的 A2A 客户端-服务器示例](https://goo.gle/adk-a2a) | 学习本地 A2A 客户端智能体如何发现并使用另一个远程基于 ADK 的智能体的能力（例如，质数检查器）。 | 简单
[Colab 笔记本](https://github.com/a2aproject/a2a-samples/blob/main/notebooks/multi_agents_eval_with_cloud_run_deployment.ipynb) | 使用 Colab 笔记本从浏览器将 A2A 智能体部署到 Cloud Run，然后使用 Vertex AI 评估其性能。 | 简单

## Java

教程 | 描述 | 难度
:--------|:------------|:-----------
[天气智能体](https://github.com/a2aproject/a2a-samples/tree/main/samples/java/agents/weather_mcp) | 使用 MCP 服务器构建天气信息智能体。<br><br>**要在多语言、多智能体系统中使用此智能体，请查看 [weather_and_airbnb_planner 示例](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/hosts/weather_and_airbnb_planner)。** | 简单
[内容撰写智能体](https://github.com/a2aproject/a2a-samples/tree/main/samples/java/agents/content_writer) | 构建一个从大纲生成引人入胜内容的内容撰写智能体。<br><br>**要在内容创建多语言、多智能体系统中使用此智能体，请查看 [content_creation 示例](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/hosts/content_creation)。** | 简单
[内容编辑智能体](https://github.com/a2aproject/a2a-samples/tree/main/samples/java/agents/content_editor) | 构建一个校对和润色内容的内容编辑智能体。<br><br>**要在内容创建多语言、多智能体系统中使用此智能体，请查看 [content_creation 示例](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/hosts/content_creation)。** | 简单
[骰子智能体 (多传输)](https://github.com/a2aproject/a2a-samples/tree/main/samples/java/agents/dice_agent_multi_transport) | 构建一个多传输智能体，可以掷骰子并检查质数。 | 中等
[神奇 8 号球智能体 (安全)](https://github.com/a2aproject/a2a-samples/tree/main/samples/java/agents/magic_8_ball_security) | 构建一个神奇 8 号球智能体，学习如何使用 Keycloak 的持有者令牌 (bearer token) 身份验证来保护 A2A 服务器，并配置 A2A 客户端以获取并传递所需的令牌。 | 中等

## JavaScript

教程 | 描述
:--------|:------------
[使用 JavaScript 的电影研究智能体](https://github.com/a2aproject/a2a-samples/tree/main/samples/js) | 使用 Node.js 构建一个 A2A 智能体，该智能体使用 TMDB (The Movie Database) API 来处理电影搜索和查询。

## C#/.NET

教程 | 描述
:--------|:------------
[所有 .NET 示例](https://github.com/a2aproject/a2a-dotnet/tree/main/samples) | 包含基础示例的仓库，展示了如何使用 C#/.NET SDK 构建 A2A 客户端和服务器（包括 Echo 智能体）。
