---
title: 文档代理说明
---
# 文档代理说明

## 包身份
- Mintlify 文档源，用于 docs.x402.org
- MDX/Markdown 文件，以 `docs.json` 作为导航配置

## 目录结构
- `advanced-concepts/` — 高级主题（生命周期钩子等）
- `core-concepts/` — 协议说明（HTTP 402、客户端-服务端、促进者、钱包）
- `extensions/` — x402 扩展文档（Bazaar 发现及未来扩展）
- `getting-started/` — 买家和卖家快速入门指南（带标签页的 MDX 文件）
- `guides/` — 操作指南（MCP 服务器、v1→v2 迁移）
- `introduction.md` — 欢迎/首页
- `faq.md` — 常见问题
- `docs.json` — Mintlify 导航和配置
- `sdk-features.md` - SDK 功能列表

## 代码与文档映射
- `typescript/packages/core/src/` 的变更影响核心概念文档
- `typescript/packages/extensions/src/` 的变更影响扩展文档（Bazaar 等）
- `typescript/packages/*/src/` 的变更影响 SDK 参考和快速入门指南
- `python/x402/` 的变更影响 Python SDK 参考
- `python/x402/extensions/` 的变更影响扩展文档
- `go/` 的变更影响 Go SDK 参考
- `go/extensions/` 的变更影响扩展文档
- 促进者端点的变更影响快速入门指南
- `specs/` 的变更可能需要更新核心概念文档

## 风格指南
- 主要代码示例使用 TypeScript（它是参考 SDK）
- 所有 API 示例中包含错误处理
- 面向具有 2-5 年经验的开发者撰写
- 使用 MDX 组件（`<Tabs>`、`<Tab>`、`<Callout>`、`<Card>`）创建交互式内容
- 针对 API 端点展示成功和错误响应示例
- 在示例中使用真实的参数值（不要用 foo/bar 占位符）

## 约定
- 应做：将新页面添加到 `docs.json` 导航
- 应做：引用真实 SDK 文件中的代码示例（不要编造片段）
- 应做：链接到 `specs/` 中相关规范以获取协议详情
- 应做：对多语言代码示例使用 `<Tabs>`
- 应做：在所有页面添加 frontmatter（title、description）
- 不应做：从 `specs/` 复制协议细节——改为链接
- 不应做：添加页面时不更新 `docs.json`
- **Git：创建 PR 供审查；绝不直接提交到 main 分支**

## 关键接触点 / 关键文件
- `introduction.md` — 首页
- `faq.md` — 常见问题
- `docs.json` — 导航和配置（添加页面时必须更新）
- `core-concepts/*.md` — 概念文档
- `extensions/*.mdx` — 扩展文档（Bazaar、未来扩展）
- `advanced-concepts/*.mdx` — 高级主题（自定义工作流的生命周期钩子等）
- `getting-started/*.mdx` — 快速入门指南（带标签组件的 MDX）
- `guides/*.md` — 操作指南
- `sdk-features.md` — SDK 能力发生变化时更新

## 文件扩展名
- 标准 Markdown 页面使用 `.md`
- 包含 React 组件（Tabs、Cards 等）的页面使用 `.mdx`

## 常见注意事项
- `docs.json` 控制 Mintlify 导航；未列出的页面不会显示
- 图片/图表放在项目根目录的 `static/` 目录下
- 代码示例应引用实际的 SDK 文件路径
- 页面间的链接应省略文件扩展名（例如使用 `../core-concepts/http-402` 而非 `../core-concepts/http-402.md`）

## 提交 PR 前检查
- 所有链接有效（无断链）
- 新页面已添加到 `docs.json` 导航
- 代码示例来自真实 SDK 文件且可编译
- 所有页面有 frontmatter（title、description）
- MDX 语法有效（运行 `mint dev` 验证）

## 代理行为规则（自动化工作流）

当由 GitHub Actions 或其他自动化工作流触发时：

### 应做
- 仅更新与特定代码变更直接相关的文档
- 专注于触发器中提到的文件和提交
- 如果 API 签名发生变化，更新 SDK 参考
- 如果 SDK 使用模式发生变化，更新快速入门指南
- 如果协议行为发生变化，更新核心概念

### 不应做
- 执行通用文档审计或同步操作
- 为代码变更中未提及的生态系统合作伙伴添加文档
- 为触发器无关的功能添加文档
- 为细微变更创建 PR（注释删除、格式调整等）
- 从 `typescript/site/app/ecosystem/` 同步生态系统合作伙伴数据，除非明确发生变更

### 代码与文档映射（用于自动化更新）

| 代码变更 | 需要更新的文档 |
|-------------|---------------------|
| `typescript/packages/core/src/*.ts` API 变更 | 核心概念、快速入门指南 |
| `typescript/packages/extensions/src/*.ts` 扩展变更 | 扩展文档（Bazaar 等） |
| `typescript/packages/*/src/*.ts` API 变更 | SDK 参考、快速入门指南 |
| `python/x402/*.py` API 变更 | Python SDK 参考 |
| `python/x402/extensions/*.py` 扩展变更 | 扩展文档 |
| `go/*.go` API 变更 | Go SDK 参考 |
| `go/extensions/*.go` 扩展变更 | 扩展文档 |
| `java/src/**/*.java` API 变更 | Java SDK 参考 |
| `specs/*.md` 协议变更 | 核心概念文档 |
| `specs/extensions/*.md` 扩展变更 | 扩展文档（仅当 SDK 实现存在时） |
| 注释删除、格式调整 | 无需更新 |
| 测试文件变更 | 无需更新 |
| 构建/CI 配置变更 | 无需更新 |
| 仅生态系统合作伙伴元数据 | 无需更新（由网站处理） |

### 何时跳过（不创建 PR）

如果代码变更仅限于以下情况：
- 删除或添加代码注释
- 格式/风格变更（prettier、linting）
- 仅测试文件（`*.test.ts`、`__tests__/` 等）
- 仅 CI/构建配置（`.github/`、`turbo.json` 等）
- 无 API 变更的依赖更新（`package.json`、`go.mod` 等）
- 生态系统合作伙伴元数据（`typescript/site/app/ecosystem/partners-data/`）
- 遗留包（`typescript/packages/legacy/*`、`go/legacy`、`python/legacy`）

则报告"无需更新文档"，**不创建 PR**。

### SDK 功能对等文档

当 SDK 代码变更涉及：
- `*/mechanisms/` 中的新机制
- `*/extensions/` 中的新扩展
- 客户端/服务端/促进者文件中的新钩子

更新 `sdk-features.md` 以反映当前状态。更新时检查所有三个 SDK（typescript/、go/、python/）。
