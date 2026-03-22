---
title: A2A 中的扩展 (Extensions)
---
# A2A 中的扩展 (Extensions)

Agent2Agent (A2A) 协议为智能体间的通信提供了坚实的基础。然而，特定的领域或高级用例通常需要通用方法之外的额外结构、自定义数据或新的交互模式。扩展是 A2A 的强大机制，用于在基础协议之上分层提供新的能力。

扩展允许使用新数据、新要求、RPC 方法和状态机来扩展 A2A 协议。智能体在其智能体卡片中声明其对特定扩展的支持，然后客户端可以作为其向智能体发出的请求的一部分，选择加入由扩展提供的行为。扩展由 URI 标识，并由其自身的规范定义。任何人都可以定义、发布和实现扩展。

扩展的灵活性允许在不分裂核心标准的情况下自定义 A2A，从而促进创新和特定领域的优化。

## 扩展的范围

使用扩展的具体方式有意设计得非常广泛，以便能够将 A2A 扩展到已知的用例之外。然而，一些可以预见的应用程序包括：

- **仅数据扩展 (Data-only Extensions)**：在智能体卡片中暴露新的结构化信息，而不影响请求-响应流。例如，一个扩展可以添加关于智能体 GDPR 合规性的结构化数据。
- **协议剖面扩展 (Profile Extensions)**：在核心请求-响应消息之上叠加额外的结构和状态更改要求。这种类型实际上充当了核心 A2A 协议的一个剖面（Profile），缩小了允许值的空间（例如，要求所有消息都使用遵循特定模式的 `DataParts`）。这也可以包括通过使用元数据来增强任务状态机中的现有状态。例如，一个扩展可以定义一个”生成图像”子状态，当 `TaskStatus.state` 为 'working' 且 `TaskStatus.message.metadata[“generating-image”]` 为 true 时生效。
- **方法扩展（扩展技能）**：添加完全超出协议定义的核心集合的新 RPC 方法。**扩展技能 (Extended Skill)** 指的是智能体专门通过实现定义了新 RPC 方法的扩展而获得或暴露的能力或功能。例如，一个 `task-history` 扩展可能会添加一个 `tasks/search` RPC 方法来检索以前的任务列表，从而有效地为智能体提供了一项新的扩展技能。
- **状态机扩展**：向任务状态机添加新的状态或转换。

## 示例扩展列表

| 扩展 | 描述 |
| :-------- | :------------ |
| [安全护照扩展 (Secure Passport Extension)](https://github.com/a2aproject/a2a-samples/tree/main/extensions/secure-passport) | 添加了一个受信任的、上下文相关的层，用于即时个性化并减少开销 (v1)。 |
| [Hello World 或时间戳扩展 (Timestamp Extension)](https://github.com/a2aproject/a2a-samples/tree/main/extensions/timestamp) | 一个简单的扩展，演示了如何通过在 `Message` 和 `Artifact` 对象的 `metadata` 字段中添加时间戳来增强基础 A2A 类型 (v1)。 |
| [可追溯性扩展 (Traceability Extension)](https://github.com/a2aproject/a2a-samples/tree/main/samples/python/extensions/traceability) | 探索可追溯性扩展的 Python 实现和基本用法 (v1)。 |
| [智能体网关协议 (AGP) 扩展](https://github.com/a2aproject/a2a-samples/tree/main/extensions/agp) | 一个核心协议层或路由扩展，引入了自主小队 (Autonomous Squads, ASq)，并根据声明的能力路由 Intent 有效载荷，增强了可扩展性 (v1)。 |

## 扩展治理

A2A 协议在规范中提供了扩展点，允许智能体宣告和协商扩展能力。本节定义了一个正式的治理框架，规定了如何在 A2A 组织内提议、开发、推广和维护扩展。

### 扩展层级

此框架在 A2A 组织内定义了两个层级的扩展。任何人都可以独立开发和发布自己的扩展；这些层级专门适用于托管在 `a2aproject` GitHub 组织下的扩展。

#### 官方扩展 (Official Extensions)

官方扩展是在 `a2aproject` GitHub 组织下开发和维护的，由 TSC 正式推荐，并使用 `https://a2a-protocol.org/extensions/` URI 前缀。

**仓库结构：**

- 扩展仓库使用 `ext-` 前缀：`github.com/a2aproject/ext-{name}`
- 示例：`ext-ui`, `ext-payments`, `ext-auth`
- 每个仓库在 `MAINTAINERS.md` 中都有指定的维护者。

**要求：**

- 扩展规范必须使用与核心规范相同的语言 ([RFC 2119](https://tools.ietf.org/html/rfc2119))。
- 扩展必须根据 Apache 2.0 许可。
- 扩展必须至少有一个参考实现。
- 扩展应当在 A2A 网站上有相关的文档。

#### 实验性扩展 (Experimental Extensions)

实验性扩展为社区贡献者在毕业成为官方状态之前，提供了一个对扩展想法进行原型设计和协作的孵化路径。

**仓库结构：**

- 实验性仓库使用 `experimental-ext-` 前缀：`github.com/a2aproject/experimental-ext-{name}`
- 示例：`experimental-ext-orchestration`

**创建要求：**

- 只有在 A2A 维护者的赞助下才能创建实验性扩展仓库。
- 赞助维护者负责对实验性扩展进行初步监督。
- 实验性仓库必须在 README 中明确指出其实验性/非官方状态。
- 任何发布的包必须使用明确指示实验性状态的命名。
- TSC 保留监督权，包括归档或移除实验性仓库的能力。

### 扩展生命周期

扩展经历以下阶段：

#### 提议阶段

任何社区成员都可以提议扩展：

1. **提交 Issue**：在主 `a2aproject/A2A` 仓库中创建一个 issue，描述：
    - 描述扩展目的的摘要。
    - 解释为什么核心协议无法实现此功能的动机。
    - 初始的技术方案或规范草案。
2. **社区讨论**：提议开放给社区反馈和完善。

#### 维护者赞助

提议要进入实验性状态：

1. **确保赞助商**：一名 A2A 维护者必须同意赞助该扩展提议。
2. **仓库创建**：赞助维护者在 `a2aproject` 下创建 `experimental-ext-*` 仓库。
3. **监督**：赞助维护者提供初步监督，并确保与 A2A 设计原则保持一致。

#### 实验性开发

在实验性状态期间：

- 贡献者迭代规范和参考实现。
- 早期采用者可以使用实验性扩展，但需要理解预期会有破坏性变更。
- 收集并纳入社区反馈。
- 实验性仓库必须明确指示其非官方状态。

#### 毕业成为官方扩展

要将实验性扩展毕业为官方状态：

1. **成熟度要求**：
    - 至少有一个生产质量的参考实现。
    - 文档符合 A2A 标准。
    - 有社区采用或感兴趣的证据。
    - 明确的维护者承诺进行持续维护。
2. **毕业提议**：在 `a2aproject/A2A` 中提交一个 issue，包含：
    - 引用实验性仓库及其实现。
    - 社区反馈和采用情况的摘要。
    - 为官方扩展提议的维护者。
3. **TSC 投票**：
    - 提议被加入 TSC 会议议程。
    - **法定人数要求**：至少 50% 的 TSC 投票成员必须出席。
    - **批准**：需要出席者的多数票通过（根据 A2A 治理规则）。
    - TSC 可能会在最终投票前要求进行修订。
4. **接受**：
    - 获得批准后，仓库将从 `experimental-ext-*` 重命名为 `ext-*`。
    - 文档被添加到 A2A 网站的扩展页面。

#### 官方扩展迭代

一旦成为官方，扩展可以继续迭代：

- 扩展仓库维护者负责日常治理。
- 变更应当通过相关的工作组（如果存在）进行协调。
- 破坏性变更需要一个新的扩展标识符。
- 破坏性变更需要 TSC 审查。
- 维护者应当与 SDK 维护者协调实现更新。

#### 晋升为核心协议

某些扩展最终可能会过渡为核心协议功能。这由现有的 A2A 规范增强过程管理：

- 按照标准规范变更流程提交提议。
- 提议引用官方扩展及其采用情况。
- 应用具有标准法定人数和多数票要求的 TSC 投票。
- 并非所有扩展都适合纳入核心；许多扩展将无限期地保留为扩展。

### SDK 扩展支持

A2A SDK 可以实现扩展。在实现的情况下：

- 扩展必须默认禁用，并需要显式选择加入。
- SDK 文档应当列出支持的扩展。
- SDK 维护者对扩展支持决策拥有完全自主权。
- 协议一致性不要求支持扩展。

### 法律要求

#### 许可

官方扩展必须在 Apache 2.0 许可下提供，这与核心 A2A 项目一致。

#### 贡献者许可授权

通过向官方 A2A 扩展仓库提交贡献，贡献者声明：

1. 他们拥有授予权利的法律授权。
2. 该贡献是原创作品，或者他们拥有足够的权利提交该作品。
3. 他们授予 Linux 基金会和接收者永久的、全球性的、非排他的、免版税的许可，用于使用、复制、修改和分发该贡献。

#### 反垄断

扩展开发者承认：

- 他们可能与其他参与者竞争。
- 他们没有义务实现任何扩展。
- 他们可以自由开发竞争扩展。
- 作为官方扩展的状态并不产生排他性关系。

## 局限性

为了防止破坏核心类型验证，扩展不允许对协议进行某些更改：

- **更改核心数据结构的定义**：例如，向协议定义的数据结构添加新字段或删除必需字段。扩展应将自定义属性放在核心数据结构中存在的 `metadata` 映射中。
- **向枚举类型添加新值**：扩展应使用现有的枚举值，并在 `metadata` 字段中注释额外的语义。

## 扩展声明

智能体通过在其 `AgentCapabilities` 对象中包含 `AgentExtension` 对象，在其智能体卡片中声明其对扩展的支持。

{{ proto_to_table("AgentExtension") }}

以下是一个带有扩展的智能体卡片示例：

```json
{
  "name": "Magic 8-ball",
  "description": "一个可以告诉你未来的智能体……也许吧。",
  "version": "0.1.0",
  "url": "https://example.com/agents/eightball",
  "capabilities": {
    "streaming": true,
    "extensions": [
      {
        "uri": "https://example.com/ext/konami-code/v1",
        "description": "提供作弊码以解锁新的命运",
        "required": false,
        "params": {
          "hints": [
            "当你的模拟市民需要快速获得额外现金时",
            "你可能会否认，但我们已经看到了那些奶牛的证据。"
          ]
        }
      }
    ]
  },
  "defaultInputModes": ["text/plain"],
  "defaultOutputModes": ["text/plain"],
  "skills": [
    {
      "id": "fortune",
      "name": "占卜师",
      "description": "寻求神秘神奇 8 号球的建议",
      "tags": ["mystical", "untrustworthy"]
    }
  ]
}
```

## 必需扩展 (Required Extensions)

虽然扩展通常提供可选功能，但某些智能体可能有更严格的要求。当智能体卡片将扩展声明为 `required: true` 时，它向客户端发出信号，表明该扩展的某些方面影响了请求的结构或处理方式，并且客户端必须遵守它。智能体不应将仅数据扩展标记为必需。如果客户端未请求激活必需的扩展，或未能遵循其协议，智能体应以适当的错误拒绝传入请求。

## 扩展规范 (Extension Specification)

扩展的详细行为和结构由其 **规范** 定义。虽然不强制要求确切的格式，但它应至少包含：

- 标识扩展的特定 URI。
- `AgentExtension` 对象的 `params` 字段中指定的对象的模式（schema）和含义。
- 客户端与智能体之间通信的任何额外数据结构的模式（schema）。
- 实现扩展所需的新请求-响应流、额外端点或任何其他逻辑的详细信息。

## 扩展依赖关系

扩展可能依赖于其他扩展。这可以是一个必需的依赖项（扩展没有被依赖项就无法运行）或一个可选的依赖项（如果存在另一个扩展，则启用额外功能）。扩展规范应记录这些依赖关系。客户端负责按照扩展规范中的列出，激活扩展及其所有必需的依赖项。

## 扩展激活

扩展默认为非激活状态，为不感知扩展的客户端提供基础体验。客户端和智能体进行协商，以确定哪些扩展对特定请求处于激活状态。

1. **客户端请求**：客户端通过在发往智能体的 HTTP 请求中包含 `A2A-Extensions` 标头来请求扩展激活。其值是客户端打算激活的以逗号分隔的扩展 URI 列表。
2. **智能体处理**：智能体负责识别请求中受支持的扩展并执行激活。智能体不支持的任何请求扩展都可以被忽略。
3. **响应**：一旦智能体识别了所有激活的扩展，响应 **应当** 包含 `A2A-Extensions` 标头，列出该请求成功激活的所有扩展。

![A2A 扩展流程图](https://storage.googleapis.com/gweb-developer-goog-blog-assets/images/Screenshot_2025-09-04_at_13.03.31.original.png){ width="70%" style="margin:20px auto;display:block;" }

**显示扩展激活的示例请求：**

```http
POST /agents/eightball HTTP/1.1
Host: example.com
Content-Type: application/json
A2A-Extensions: https://example.com/ext/konami-code/v1
Content-Length: 519
{
  "jsonrpc": "2.0",
  "method": "SendMessage",
  "id": "1",
  "params": {
    "message": {
      "messageId": "1",
      "role": "ROLE_USER",
      "parts": [{"text": "噢神奇的 8 号球，今天会下雨吗？"}]
    },
    "metadata": {
      "https://example.com/ext/konami-code/v1/code": "motherlode"
    }
  }
}
```

**回显已激活扩展的对应响应：**

```http
HTTP/1.1 200 OK
Content-Type: application/json
A2A-Extensions: https://example.com/ext/konami-code/v1
Content-Length: 338
{
  "jsonrpc": "2.0",
  "id": "1",
  "result": {
    "message": {
      "messageId": "2",
      "role": "ROLE_AGENT",
      "parts": [{"text": "太棒了！(That's a bingo!)"}]
    }
  }
}
```

## 实现考量

虽然 A2A 协议定义了扩展的功能，但本节提供了关于其实现的指导——编写、版本控制和分发扩展实现的最佳实践。

- **版本控制**：扩展规范会不断演进。制定清晰的版本控制策略对于确保客户端和智能体能够协商兼容的实现至关重要。
    - **建议**：使用扩展的 URI 作为主版本标识符，理想情况下包含版本号（例如 `https://example.com/ext/my-extension/v1`）。
    - **破坏性变更**：在对扩展的逻辑、数据结构或必需参数引入破坏性变更时，必须使用新的 URI。
    - **处理不匹配**：如果客户端请求的版本不受智能体支持，智能体 **应当** 忽略该扩展的激活请求；它 **绝不能** 回退到不同的版本。
- **可发现性与发布**：
    - **规范托管**：扩展规范文档 **应当** 托管在扩展的 URI 处。
    - **永久标识符**：鼓励作者为其扩展 URI 使用永久标识符服务（如 `w3id.org`），以防止链接失效。
    - **社区注册表**：A2A [扩展治理](#extension-governance) 框架定义了托管在 `a2aproject` 组织下的官方和实验性扩展的层级系统，包括提议和推广扩展的生命周期。
- **打包与可重用性 (A2A SDK 与库)**：为了促进采用，扩展逻辑应打包到可重用的库中，这些库可以集成到现有的 A2A 客户端和服务器应用程序中。
    - 扩展实现应作为其语言生态系统的标准包进行分发（例如，针对 Python 的 PyPI 包，针对 TypeScript/JavaScript 的 npm 包）。
    - 目标是为开发者提供简化的集成体验。设计良好的扩展包应允许开发者以极少的代码将其添加到其服务器中，例如：

        ```python
        --8<-- "https://raw.githubusercontent.com/a2aproject/a2a-samples/refs/heads/main/samples/python/agents/adk_expense_reimbursement/__main__.py"
        ```

        此示例展示了 A2A SDK 或库（如 Python 中的 `a2a.server`）如何促进 A2A 智能体和扩展的实现。

- **安全性**：扩展修改了 A2A 协议的核心行为，因此引入了新的安全考量：

    - **输入验证**：扩展引入的任何新数据字段、参数或方法都 **必须** 经过严格验证。将所有来自外部方的扩展相关数据视为不受信任的输入。
    - **必需扩展的范围**：在智能体卡片中将扩展标记为 `required: true` 时要谨慎。这为所有客户端创建了硬性依赖，应仅用于对智能体核心功能和安全至关重要的扩展（例如消息签名扩展）。
    - **身份验证与授权**：如果扩展添加了新方法，实现 **必须** 确保这些方法受到与核心 A2A 方法相同的身份验证和授权检查。扩展 **绝不能** 提供绕过智能体主要安全控制的方法。

欲了解更多信息，请参阅 [A2A 扩展：赋予自定义智能体功能](https://developers.googleblog.com/en/a2a-extensions-empowering-custom-agent-functionality/) 博客文章。
