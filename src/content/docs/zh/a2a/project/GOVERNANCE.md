---
title: Agent2Agent (A2A) 治理
---
# Agent2Agent (A2A) 治理

Agent2Agent 项目由技术指导委员会（Technical Steering Committee）管理。委员会拥有八个席位，分别由以下公司持有：

| 公司 | 代表 | 职位 | 联系方式 |
| :--- | :--- | :--- | :--- |
| **Google** | Todd Segal | 首席工程师 | [@ToddSegal](https://github.com/ToddSegal) |
| **Microsoft** | Darrel Miller | Partner API 架构师 | [@darrelmiller](https://github.com/darrelmiller) |
| **Cisco** | Luca Muscariello | 首席工程师 | [@muscariello](https://github.com/muscariello) |
| **Amazon Web Services** | Abhimanyu Siwach | 高级软件工程师 | [@siwachabhi](https://github.com/siwachabhi) |
| **Salesforce** | Stephen Petschulat | 首席架构师 | [@spetschulatSFDC](https://github.com/spetschulatSFDC) |
| **ServiceNow** | Sean Hughes | 开放科学总监 | [@hughesthe1st](https://github.com/hughesthe1st) |
| **SAP** | Sivakumar N. | 副总裁 | [@SivaNSAP](https://github.com/SivaNSAP) |
| **IBM Research** | Kate Blair | 孵化总监 | [@geneknit](https://github.com/geneknit) |

## 项目使命与范围

1. 项目的使命是帮助跨不同生态系统的 AI 代理相互通信。项目包括协作开发以下组件：

   1. Agent2Agent 协议（简称“协议”）；

   2. 用于设计协议实现及相关软件组件的 SDK；以及

   3. 与项目相关的文档和其他产物。

2. 项目的范围包括在支持该使命的项目许可证（定义见下文）下的协作开发，包括文档、测试、集成以及有助于开发、部署、运行或采用该开源项目的其他产物的创建。

## 技术指导委员会

1. 技术指导委员会（简称“TSC”）将负责开源项目的所有技术监督。
2. **TSC 组成**

    a. **“启动阶段”。** 在项目启动时，项目治理仓库中 [`GOVERNANCE`](GOVERNANCE.md) 文件里列出的每个组织都有权委派（以及撤换和更换）一名员工担任 TSC 的投票成员。

    b. **“稳定状态”。** TSC 将决定 TSC 的“稳定状态”组成（无论是通过选举、子项目技术负责人还是 TSC 确定的其他方法），自项目启动之日起 18 个月后生效，或在 TSC 确定的其他时间点生效。

    c. TSC 可以选择另一种方法来确定 TSC 的投票成员，任何此类替代方法都将记录在 GOVERNANCE 文件中。技术指导委员会的任何会议都旨在向公众开放，并可以通过电子方式、电话会议或亲临现场的方式进行。

3. TSC 项目通常涉及贡献者（Contributors）和维护者（Maintainers）。TSC 可以采用或修改角色，只要这些角色记录在 CONTRIBUTING 文件中。除非另有说明：

    a. **贡献者** 包括技术社区中为项目贡献代码、文档或其他技术产物的任何人；

    b. **维护者** 是那些通过努力获得在项目仓库中修改（“commit”）源代码、文档或其他技术产物能力的贡献者；以及

    c. 贡献者可以通过 TSC 投票成为维护者。维护者可以通过 TSC 投票被撤换。

    d. 只要遵守本章程的条款，任何人都可以通过成为贡献者和维护者来参与项目。
4. TSC 可以：
    1. 建立项目提交、批准和关闭/归档的工作流程序，
    2. 设置将贡献者晋升为维护者状态的要求（如适用），以及
    3. 根据其认为合适的情况，修订、调整、细化和/或消除贡献者和维护者的角色，并创建新角色，公开记录任何 TSC 角色。
5. TSC 可以选举一名 TSC 主席，负责主持 TSC 会议，任期至其辞职或被 TSC 更换为止。
6. **职责：** TSC 将负责项目监督的所有方面，可能包括：
    1. 协调项目的技术方向；
    2. 批准项目或系统提议（包括但不限于孵化、废弃以及子项目范围的变更）；
    3. 组织和移除子项目；
    4. 创建小组委员会或工作组，以专注于跨项目的技术问题和要求；
    5. 委派代表与其他开源或开放标准社区合作；
    6. 建立社区规范、工作流、发布版本以及安全问题报告策略；
    7. 批准并实施贡献策略和流程（发布在 [`CONTRIBUTING`](CONTRIBUTING.md) 文件中），并与项目系列经理（根据系列协议提供，简称“系列经理”）协调，以解决本章程第 7 节所述可能出现的问题或疑虑；
    8. 讨论、寻求共识，并在必要时对影响多个项目的代码库技术事项进行投票；以及
    9. 协调有关项目的任何营销、活动或通讯。

### TSC 投票

虽然项目旨在作为一个基于共识的社区运行，但如果任何 TSC 决策需要投票才能推动项目进展，TSC 的投票成员将按照每名投票成员一票的原则进行投票。

TSC 会议的法定人数要求至少有百分之五十的 TSC 投票成员出席。如果未达到法定人数， TSC 可以继续开会，但将无法在会议上做出任何决定。除第 7.c. 和 8.a 节另有规定外，会议上的投票决策需要出席者的多数票，前提是满足法定人数。通过电子投票（无会议）做出的决策需要所有 TSC 投票成员的多数票。

### TSC 会议
TSC 会议在 Linux 基金会的会议平台上举行。[https://zoom-lfx.platform.linuxfoundation.org/meetings/agent2agent](https://zoom-lfx.platform.linuxfoundation.org/meetings/agent2agent) 包含会议详情和过去会议的录音。
我们的 [TSC 会议议程工作文档](https://docs.google.com/document/d/1Dx6qYfCjSChHKRMwLJcvtDjq6igYTAKFW9Vg1IMPCUk/view) 位于 Google Docs 中。

## 项目沟通

A2A 项目利用 Discord 进行关于项目的聊天交流。欢迎并鼓励所有人加入 [A2A Discord](http://discord.gg/a2aprotocol)。虽然鼓励讨论，但我们提醒社区，聊天是瞬态的，并非项目的所有成员都会同时活跃在聊天中。

因此，任何关于功能提议、项目架构或治理的重大变更等的讨论都应在 GitHub 中进行，并留出足够的通知和评论时间。随着 TSC 的推进，请关注即将发布的关于具体时间的详情。请记住 - 我们的目标是将 GitHub 作为项目重大决策的可信来源。

未来可能会增加其他的沟通渠道 - 请保持关注。
