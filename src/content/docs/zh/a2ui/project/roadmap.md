---
title: 路线图 (Roadmap)
---
# 路线图 (Roadmap)

本路线图概述了 A2UI 项目的现状及未来计划。项目目前正处于活跃开发中，优先级可能会根据社区反馈和新出现的用例而有所调整。

## 当前状态 (Current Status)

### 协议 (Protocol)

| 版本 | 状态 | 备注 |
|---------|--------|-------|
| **v0.8** | ✅ 稳定 | 初始公开版本 |
| **v0.9** | 🚧 进行中 | 草案规范改进 |

关键特性：

- ✅ 流式 JSONL 消息格式
- ✅ 四种核心消息类型 (`surfaceUpdate`, `dataModelUpdate`, `beginRendering`, `deleteSurface`)
- ✅ 邻接表 (Adjacency list) 组件模型
- ✅ 基于 JSON Pointer 的数据绑定
- ✅ 结构与状态分离

### 渲染器 (Renderers)

| 客户端库 | 状态 | 平台 | 备注 |
|-----------------|--------|----------|-------|
| **Web Components (Lit)** | ✅ 稳定 | Web | 框架无关，随处可用 |
| **Angular** | ✅ 稳定 | Web | 完整的 Angular 集成 |
| **Flutter (GenUI SDK)** | ✅ 稳定 | 多平台 | 支持移动端、Web、桌面端 |
| **React** | 🚧 进行中 | Web | 预计 2026 年第一季度 |
| **SwiftUI** | 📋 计划中 | iOS/macOS | 预计 2026 年第二季度 |
| **Jetpack Compose** | 📋 计划中 | Android | 预计 2026 年第二季度 |
| **Vue** | 💡 提议中 | Web | 社区兴趣 |
| [**Svelte/Kit**](https://svelte.dev/docs/kit/introduction) | 💡 提议中 | Web | [社区兴趣](https://news.ycombinator.com/item?id=46287728) |
| **ShadCN (React)** | 💡 提议中 | Web | 社区兴趣 |

### 传输层 (Transports)

| 传输方式 | 状态 | 备注 |
|-------------|--------|-------|
| **A2A Protocol** | ✅ 完成 | 原生 A2A 传输 |
| **AG UI** | ✅ 完成 | 零日兼容性 |
| **REST API** | 📋 计划中 | 双向通信 |
| **WebSockets** | 💡 提议中 | 双向通信 |
| **SSE (Server-Sent Events)** | 💡 提议中 | Web 流式传输 |
| **MCP (Model Context Protocol)** | 💡 提议中 | 社区兴趣 |

### Agent UI 工具包

| Agent UI 工具包 | 状态 | 备注 |
|-------------|--------|-------|
| **CopilotKit** | ✅ 完成 | 得益于 AG UI 的零日兼容性 |
| **Open AI ChatKit** | 💡 提议中 | 社区兴趣 |
| **Vecel AI SDK UI** | 💡 提议中 | 社区兴趣 |

### Agent 框架 (Agent Frameworks)

| 集成情况 | 状态 | 备注 |
|-------------|--------|-------|
| **任何支持 A2A 的 Agent** | ✅ 完成 | 得益于 A2A 协议的零日兼容性 |
| **ADK** | 📋 计划中 | 仍在设计开发者体验，参见 [示例](https://github.com/google/A2UI/tree/main/samples/agent/adk) |
| **Genkit** | 💡 提议中 | 社区兴趣 |
| **LangGraph** | 💡 提议中 | 社区兴趣 |
| **CrewAI** | 💡 提议中 | 社区兴趣 |
| **AG2** | 💡 提议中 | 社区兴趣 |
| **Claude Agent SDK** | 💡 提议中 | 社区兴趣 |
| **OpenAI Agent SDK** | 💡 提议中 | 社区兴趣 |
| **Microsoft Agent Framework** | 💡 提议中 | 社区兴趣 |
| **AWS Strands Agent SDK** | 💡 提议中 | 社区兴趣 |

## 近期里程碑

### 2025 年第二季度

多个 Google 团队开展了多项研究项目，包括将其集成到内部产品和 Agent 中。

### 2025 年第四季度

- v0.8.0 规范发布
- A2A 扩展（感谢 Google A2A 团队！在 [a2asummit.ai](https://a2asummit.ai) 预告）
- Flutter 渲染器（感谢 Flutter 团队！）
- Angular 渲染器（感谢 Angular 团队！）
- Web components (Lit) 渲染器（感谢 Opal 团队及朋友们！）
- AG UI / CopilotKit 集成（感谢 CopilotKit 团队！）
- GitHub 公开发布 (Apache 2.0)

## 未来里程碑

### 2026 年第一季度

#### A2UI v0.9

- 0.9 规范的发布候选版本 (Release candidate)
- 改进渲染器的主题支持（已完成）
- 改进 Agent 的服务端主题支持（最小化实现）
- 改进开发者体验

#### React 渲染器

一个具有基于 Hook 的 API 和完整 TypeScript 支持的原生 React 渲染器。

- 常用组件的 React 支持
- 自定义组件的 React 支持
- 用于消息处理的 `useA2UI` Hook
- React 的主题支持

### 2026 年第二季度

#### 原生移动端渲染器

适用于 iOS 和 Android 平台的原生渲染器。

**SwiftUI 渲染器 (iOS/macOS):**

- 原生 SwiftUI 组件
- 支持 iOS 设计语言
- macOS 兼容性

**Jetpack Compose 渲染器 (Android):**

- 原生 Compose UI 组件
- 支持 Material Design 3
- Android 平台集成

#### 性能优化

- 渲染器性能基准测试
- 大型组件树的懒加载 (Lazy loading)
- 列表的虚拟滚动 (Virtual scrolling)
- 组件记忆 (Memoization) 策略

### 2026 年第四季度

#### 协议 v1.0

最终确定协议的 v1.0 版本，包括：

- 稳定性保证
- 从 v0.9 迁移的路径
- 全面的测试套件
- 渲染器认证计划

## 长期愿景 (Long-Term Vision)

### 多 Agent 协作 (Multi-Agent Coordination)

增强对多个 Agent 共同贡献于同一个 UI 的支持：

- 推荐的 Agent 组合模式
- 冲突解决策略
- 共享表面 (Shared surface) 管理

### 无障碍特性 (Accessibility Features)

一等公民的无障碍支持：

- ARIA 属性生成
- 屏幕阅读器优化
- 键盘导航标准
- 对比度和颜色指南

### 高级 UI 模式

支持更复杂的 UI 交互：

- 拖放 (Drag and drop)
- 手势与动画
- 3D 渲染
- AR/VR 界面（探索性）

### 生态系统增长

- 更多框架集成
- 第三方组件库
- Agent 市场集成
- 企业级特性与支持

## 社区需求

社区请求的功能（排名不分先后）：

- **更多渲染器集成**：将您的客户端库映射到 A2UI
- **更多 Agent 框架**：将您的 Agent 框架映射到 A2UI
- **更多传输方式**：将您的传输层映射到 A2UI
- **社区组件库**：与社区分享自定义组件
- **社区示例**：与社区分享自定义示例
- **社区评估**：生成式 UI 评估场景和标注数据集
- **开发者体验**：如果您能构建更好的 A2UI 体验，请分享给社区

## 如何影响路线图

我们欢迎社区对优先级的建议：

1. **为 Issue 投票**：为您关心的 GitHub Issue 点赞 (👍)
2. **提议功能**：在 GitHub 上发起讨论（请先搜索现有讨论）
3. **提交 PR**：构建您需要的功能（请先搜索现有 PR）
4. **加入讨论**：分享您的用例和需求（请先搜索现有讨论）

## 发布周期 (Release Cycle)

- **主版本 (Major versions)** (1.0, 2.0)：年度发布，或在需要重大破坏性变更时发布
- **次版本 (Minor versions)** (1.1, 1.2)：季度发布，包含新功能
- **补丁版本 (Patch versions)** (1.1.1, 1.1.2)：根据需要发布，用于 Bug 修复

## 版本政策

A2UI 遵循 [语义化版本 (Semantic Versioning)](https://semver.org/)：

- **MAJOR**：不兼容的协议变更
- **MINOR**：向后兼容的功能添加
- **PATCH**：向后兼容的 Bug 修复

## 参与其中

想要为路线图做贡献吗？

- 在 [GitHub Discussions](https://github.com/google/A2UI/discussions) 中 **提议功能**
- **构建原型** 并与社区分享
- **加入** GitHub Issues 上的对话

## 保持更新

- 关注 [GitHub 仓库](https://github.com/google/A2UI) 以获取更新
- 收藏 (Star) 仓库以表示支持
- 关注发布 (Releases) 以获取新版本的通知

---

**最后更新时间：** 2025 年 12 月

对路线图有疑问？[在 GitHub 上发起讨论](https://github.com/google/A2UI/discussions)。
