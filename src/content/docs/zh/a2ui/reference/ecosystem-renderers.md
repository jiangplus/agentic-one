---
title: 生态系统 Renderer
---
# 生态系统 Renderer

社区和第三方 A2UI Renderer 实现。

!!! note
    这些 Renderer 由各自的作者维护，而非 A2UI 团队。请检查每个项目的兼容性、版本支持和维护状态。

## 社区 Renderer

| Renderer | 平台 | v0.8 | v0.9 | 活跃度 | 链接 |
|----------|----------|------|------|----------|-------|
| **@a2ui-sdk/react** | React (Web) | ✅ | ❌ | ![Stars](https://img.shields.io/github/stars/easyops-cn/a2ui-sdk?style=flat-square&label=⭐) ![Last commit](https://img.shields.io/github/last-commit/easyops-cn/a2ui-sdk?style=flat-square&label=updated) | [GitHub](https://github.com/easyops-cn/a2ui-sdk) · [npm](https://www.npmjs.com/package/@a2ui-sdk/react) · [文档](https://a2ui-sdk.js.org/) |
| **A2UI-Android** | Android (Compose) | ✅ | ❌ | ![Stars](https://img.shields.io/github/stars/lmee/A2UI-Android?style=flat-square&label=⭐) ![Last commit](https://img.shields.io/github/last-commit/lmee/A2UI-Android?style=flat-square&label=updated) | [GitHub](https://github.com/lmee/A2UI-Android) |
| **a2ui-react-native** | React Native | ✅ | ❌ | ![Stars](https://img.shields.io/github/stars/sivamrudram-eng/a2ui-react-native?style=flat-square&label=⭐) ![Last commit](https://img.shields.io/github/last-commit/sivamrudram-eng/a2ui-react-native?style=flat-square&label=updated) | [GitHub](https://github.com/sivamrudram-eng/a2ui-react-native) |
| **@zhama/a2ui** | React (Web) | ✅ | ❌ | — | [npm](https://www.npmjs.com/package/@zhama/a2ui) |
| **A2UI-react** | React (Web) | ✅ | ❌ | ![Stars](https://img.shields.io/github/stars/jem-computer/A2UI-react?style=flat-square&label=⭐) ![Last commit](https://img.shields.io/github/last-commit/jem-computer/A2UI-react?style=flat-square&label=updated) | [GitHub](https://github.com/jem-computer/A2UI-react) |

### 值得关注的项目

这些项目处于早期阶段或实验阶段：

- **[@xpert-ai/a2ui-react](https://www.npmjs.com/package/@xpert-ai/a2ui-react)** — 使用 ShadCN UI 组件的 React Renderer (v0.0.1，2026 年 1 月发布)
- **[a2ui-3d-renderer](https://github.com/josh-english-2k18/a2ui-3d-renderer)** — 用于 A2UI 的实验性 Three.js/WebGL 3D Renderer (~2 stars)
- **[ai-kit-a2ui](https://github.com/AINative-Studio/ai-kit-a2ui)** — 用于 AIKit 框架的 React + ShadCN Renderer (~2 stars)

### 亮点

**@a2ui-sdk/react** 是目前最成熟的社区 React Renderer，拥有 11 个发布版本、Radix UI primitives、Tailwind CSS 样式和专门的文档网站。它在 [A2UI 讨论区](https://github.com/google/A2UI/discussions/489)中宣布。

**A2UI-Android** 填补了一个重要的空白 —— 它是唯一的社区 Jetpack Compose Renderer，支持 Android 5.0+，包含 20 多个组件、Data binding 和 Accessibility support。

**a2ui-react-native** 是唯一的 React Native Renderer，能够通过单一代码库 (Single codebase) 在 iOS 和 Android 上实现 A2UI。

### Python / PyPI

截至 2026 年 3 月，在 PyPI 上未发现可信的 A2UI Renderer 包。A2UI Renderer 是 Client-Side (UI) 库，因此生态系统自然集中在 JavaScript/TypeScript 和 Native mobile frameworks。

## 提交 Renderer

构建了 A2UI Renderer？我们很乐意将其列在这里。

### 如何提交

1. **Fork** [google/A2UI](https://github.com/google/A2UI) 仓库
2. **编辑**此文件 (`docs/ecosystem/renderers.md`) —— 在“社区 Renderer”表格中添加一行，包含你的 Renderer 名称、平台、npm 包（如果有）、版本支持以及源代码链接
3. 向 `google/A2UI` **提交 PR**，并附上 Renderer 的简短说明
4. **在 [GitHub Discussions](https://github.com/google/A2UI/discussions) 中发布** —— 让社区知道你构建了什么！一段简短的演示视频会非常有帮助。

需要灵感？浏览仓库中的 **[社区示例](https://github.com/google/A2UI/tree/main/samples)** —— 这些示例涵盖了 Angular、Lit 和基于 ADK 的 Agent，是一个很好的起点。

### 优秀的社区 Renderer 具备哪些特质？

如果满足以下条件，你的项目更有可能被接受和使用：

- 拥有 **已发布的源代码**（首选开源，MIT 或 Apache 2.0）
- 清楚地说明支持 **哪个 A2UI Spec 版本**（v0.8、v0.9 或两者）
- 涵盖 **Core components**：Text、Buttons、Inputs 和基础 Layout
- 包含包含安装说明和最小使用示例的 **README**
- **积极维护** —— 如果你不再支持它，请将其标记为已存档 (Archived)

社区 Renderer 不需要达到生产就绪状态即可列出 —— 实验性和早期项目欢迎提交到“值得关注的项目”部分。
