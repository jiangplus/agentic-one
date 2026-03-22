---
title: 更新日志
---
# 更新日志

## [0.4.0](https://github.com/a2aproject/A2A/compare/v0.3.0...v0.4.0) (2025-09-15)

### 新功能 (Features)

* **spec:** 添加 `tasks/list` 方法，用于通过分页检索和过滤任务

## [0.3.0](https://github.com/a2aproject/A2A/compare/v0.2.6...v0.3.0) (2025-07-30)


### ⚠ 重大更改 (BREAKING CHANGES)

* 在 SecuritySchemes 中添加 mTLS，添加 oauth2 元数据 URL 字段，允许 Skills 指定 Security ([#901](https://github.com/a2aproject/A2A/issues/901))
* 将用于托管代理卡 (Agent Card) 的 Well-Known URI 从 `agent.json` 更改为 `agent-card.json` ([#841](https://github.com/a2aproject/A2A/issues/841))
* 添加用于获取扩展卡的方法 ([#929](https://github.com/a2aproject/A2A/issues/929))

### 新功能 (Features)

* 在 `AgentCard` 中添加 `signatures` ([#917](https://github.com/a2aproject/A2A/issues/917)) ([ef4a305](https://github.com/a2aproject/A2A/commit/ef4a30505381e99b20103724cabef024389bacef))
* 添加获取扩展卡的方法 ([#929](https://github.com/a2aproject/A2A/issues/929)) ([2cd7d98](https://github.com/a2aproject/A2A/commit/2cd7d98bc8566601b9a18ca8afe92a0b4d203248))
* 向 SecuritySchemes 添加 mTLS，添加 oauth2 元数据 URL 字段，允许 Skills 指定 Security ([#901](https://github.com/a2aproject/A2A/issues/901)) ([e162c0c](https://github.com/a2aproject/A2A/commit/e162c0c6c4f609d2f4eef9042466d176ec75ebda))


### 错误修复 (Bug Fixes)

* **spec:** 将 `SendMessageRequest.request` 的 `json_name` 映射添加到 `message` ([#904](https://github.com/a2aproject/A2A/issues/904)) ([2eef3f6](https://github.com/a2aproject/A2A/commit/2eef3f6113851e690cee70a1b1643e1ffd6d2a60))
* **spec:** 在规范中添加 Transport 枚举 ([#909](https://github.com/a2aproject/A2A/issues/909)) ([e834347](https://github.com/a2aproject/A2A/commit/e834347c279186d9d7873b352298e8b19737dd5a))


### 代码重构 (Code Refactoring)

* 将托管代理卡 (Agent Card) 的 Well-Known URI 从 `agent.json` 更改为 `agent-card.json` ([#841](https://github.com/a2aproject/A2A/issues/841)) ([0858ddb](https://github.com/a2aproject/A2A/commit/0858ddb884dc4671681fd819648dfd697176abb3))

## [0.2.6](https://github.com/a2aproject/A2A/compare/v0.2.5...v0.2.6) (2025-07-17)


### 错误修复 (Bug Fixes)

* 类型修复和文档澄清 ([#877](https://github.com/a2aproject/A2A/issues/877)) ([6f1d17b](https://github.com/a2aproject/A2A/commit/6f1d17ba806c32f2b6fbe465be93ec13bfe7d83c))
* 更新 gRPC 对象的 JSON 名称以实现正确的转码 ([#847](https://github.com/a2aproject/A2A/issues/847)) ([6ba72f0](https://github.com/a2aproject/A2A/commit/6ba72f0d51c2e3d0728f84e9743b6d0e88730b51))

## [0.2.5](https://github.com/a2aproject/A2A/compare/v0.2.4...v0.2.5) (2025-06-30)


### ⚠ 重大更改 (BREAKING CHANGES)

* **spec:** 在代理卡中添加必需的协议版本。 ([#802](https://github.com/a2aproject/A2A/issues/802))
* 支持每个任务多个 pushNotification 配置 ([#738](https://github.com/a2aproject/A2A/issues/738)) ([f355d3e](https://github.com/a2aproject/A2A/commit/f355d3e922de61ba97873fe2989a8987fc89eec2))


### 新功能 (Features)

* **spec:** 在代理卡中添加必需的协议版本。 ([#802](https://github.com/a2aproject/A2A/issues/802)) ([90fa642](https://github.com/a2aproject/A2A/commit/90fa64209498948b329a7b2ac6ec38942369157a))
* **spec:** 支持每个任务多个 pushNotification 配置 ([#738](https://github.com/a2aproject/A2A/issues/738)) ([f355d3e](https://github.com/a2aproject/A2A/commit/f355d3e922de61ba97873fe2989a8987fc89eec2))


### 文档 (Documentation)

* 更新关于不可重启任务的规范和文档主题 ([#770](https://github.com/a2aproject/A2A/issues/770)) ([ebc4157](https://github.com/a2aproject/A2A/commit/ebc4157ca87ae08d1c55e38e522a1a17201f2854))

## [0.2.4](https://github.com/a2aproject/A2A/compare/v0.2.3...v0.2.4) (2025-06-30)


### 新功能 (Features)

* feat: 在 AgentCard 中添加对多个传输声明的支持 ([#749](https://github.com/a2aproject/A2A/issues/749)) ([b35485e](https://github.com/a2aproject/A2A/commit/b35485e02e796d15232dec01acfab93fc858c3ec))

## [0.2.3](https://github.com/a2aproject/A2A/compare/v0.2.2...v0.2.3) (2025-06-12)


### 错误修复 (Bug Fixes)

* 修正 gRPC 注解中的一些拼写错误 ([#747](https://github.com/a2aproject/A2A/issues/747)) ([f506881](https://github.com/a2aproject/A2A/commit/f506881c9b8ff0632d7c7107d5c426646ae31592))

## [0.2.2](https://github.com/a2aproject/A2A/compare/v0.2.1...v0.2.2) (2025-06-09)


### ⚠ 重大更改 (BREAKING CHANGES)

* 解决与 JSON-RPC 2.0 的规范不一致问题

### 新功能 (Features)

* 在 A2A 协议规范中添加 gRPC 和 REST 定义 ([#695](https://github.com/a2aproject/A2A/issues/695)) ([89bb5b8](https://github.com/a2aproject/A2A/commit/89bb5b82438b74ff7bb0fafbe335db7100a0ac57))
* 添加对扩展的协议支持 ([#716](https://github.com/a2aproject/A2A/issues/716)) ([70f1e2b](https://github.com/a2aproject/A2A/commit/70f1e2b0c68a3631888091ce9460a9f7fbfbdff2))
* **spec:** 在 AgentCard 中添加可选的 iconUrl 字段 ([#687](https://github.com/a2aproject/A2A/issues/687)) ([9f3bb51](https://github.com/a2aproject/A2A/commit/9f3bb51257f008bd878d85e00ec5e88357016039))


### 错误修复 (Bug Fixes)

* 协议应发布为 0.2.2 ([22e7541](https://github.com/a2aproject/A2A/commit/22e7541be082c4f0845ff7fa044992cda05b437e))
* 解决与 JSON-RPC 2.0 的规范不一致问题 ([628380e](https://github.com/a2aproject/A2A/commit/628380e7e392bc8f1778ae991d4719bd787c17a9))

## [0.2.1](https://github.com/a2aproject/A2A/compare/v0.2.0...v0.2.1) (2025-05-27)

### 新功能 (Features)

* 添加一个新的布尔值，用于支持经过身份验证的扩展卡 ([#618](https://github.com/a2aproject/A2A/issues/618)) ([e0a3070](https://github.com/a2aproject/A2A/commit/e0a3070fc289110d43faf2e91b4ffe3c29ef81da))
* 为任务后续添加可选的 referenceTaskIds ([#608](https://github.com/a2aproject/A2A/issues/608)) ([5368e77](https://github.com/a2aproject/A2A/commit/5368e7728cb523caf1a9218fda0b1646325f524b))
