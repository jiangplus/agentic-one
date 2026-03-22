---
title: 如何向 A2UI 贡献力量 (How to contribute to A2UI)
---
# 如何向 A2UI 贡献力量 (How to contribute to A2UI)

我们非常欢迎您向本项目提交补丁和贡献。

## 在您开始之前

### 签署我们的贡献者许可协议 (Contributor License Agreement)

向本项目提交贡献必须附带 [贡献者许可协议](https://cla.developers.google.com/about) (CLA)。您（或您的雇主）保留贡献内容的版权；这只是授予我们作为项目的一部分使用和重新分发您的贡献的许可。

如果您或您当前的雇主已经签署了 Google CLA（即使是针对不同项目的），您可能不需要再次签署。

访问 <https://cla.developers.google.com/> 查看您当前的协议或签署新协议。

### 查看我们的社区准则

本项目遵循 [Google 开源社区准则](https://opensource.google/conduct/)。

## 贡献流程

### 代码审查 (Code reviews)

所有提交的内容（包括项目成员的提交）都需要经过审查。我们为此使用 GitHub 的 Pull Request (PR)。有关使用 PR 的更多信息，请咨询 [GitHub 帮助](https://help.github.com/articles/about-pull-requests/)。

### 贡献者指南

您可以按照以下步骤进行贡献：

1. **Fork 官方仓库**：这将在您的个人帐户中创建官方仓库的副本。
2. **同步分支 (Sync the branches)**：这将确保您的仓库副本与官方仓库的最新更改保持同步。
3. **在 Fork 仓库的特性分支 (Feature branch) 上进行开发**：这是您对代码进行更改的地方。
4. **在 Fork 仓库的特性分支上提交 (Commit) 您的更新**：这将把更改保存到您的仓库副本中。
5. **向官方仓库的主分支 (Main branch) 提交 Pull Request**：这将请求将您的更改合并到官方仓库中。
6. **解决任何 Lint 错误**：这将确保您的更改格式正确。

在整个过程中，请记住以下几点：

- **测试您的更改**：在提交 Pull Request 之前，请确保您的更改按预期工作。
- **保持耐心**：您的 Pull Request 可能需要一些时间才能被审查和合并。

## 代码风格 (Coding Style)

为了保持代码库的一致性和可维护性，我们为 Python 和 TypeScript 遵循特定的编码标准。

请参阅 [STYLE_GUIDE.md](STYLE_GUIDE.md)（注：如果该文件存在）以获取有关以下内容的详细指南：
*   **Python**：特定的格式化、Lint 检查和命名约定（Google Python Style）。
*   **TypeScript**：`gts` 的使用、命名约定和代码组织（Google TypeScript Style）。
*   **许可头部 (License Headers)**：必需的版权声明。

我们期望所有贡献者都遵守这些风格。
