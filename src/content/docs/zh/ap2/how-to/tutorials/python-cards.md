---
title: 代理支付协议示例：使用银行卡进行用户在场购买
---
# 代理支付协议示例：使用银行卡进行用户在场购买

本示例演示了在“用户在场” (Human Present) 交易中使用银行卡作为支付方式的 A2A ap2-extension。

## 场景

“用户在场”流程是指用户在场确认所购物品详情以及所用支付方式的所有商业流程。用户对购买详情的确认使各方对交易具有高度信心。

意图 Mandate (IntentMandate) 仍被用于与商家代理共享适当的信息。这是为了保持“用户在场”和“用户不在场”流程之间的一致性。

所有“用户在场”购买都将具有经过用户签署的、授权购买的支付 Mandate (PaymentMandate)。

## 关键参与者

本示例包含：

*   **购物代理 (Shopping Agent)**：处理用户购物请求并将任务委派给专业代理的主要协调者。
*   **商家代理 (Merchant Agent)**：处理来自购物代理的产品查询。
*   **商家支付处理器代理 (Merchant Payment Processor Agent)**：代表商家接收付款。
*   **凭证提供商代理 (Credentials Provider Agent)**：凭证提供商是用户支付凭证的持有者。因此，它承担两个主要角色：
    *   向购物代理提供用户钱包中可用的支付方式列表。
    *   促进购物代理与商家支付处理器之间的支付。

## 关键特性

**1. 使用 DPAN 进行银行卡购买**

*   商家代理将通过其代理卡 (Agent Card) 以及购物完成后通过购物车 Mandate (CartMandate) 宣传对银行卡购买的支持。
*   用户钱包中首选的支付方式将是令牌化的 (DPAN) 银行卡。

**2. OTP 挑战 (OTP Challenge)**

*   商家支付处理器代理将要求用户进行 OTP 挑战以完成支付。

## 执行示例

### 设置

确保您已从 [Google AI Studio](https://aistudio.google.com/apikey) 获取 Google API 密钥。然后通过以下两种方式之一声明 `GOOGLE_API_KEY` 变量。

*   选项 1：声明为环境变量：`export GOOGLE_API_KEY=your_key_here`
*   选项 2：将其放入仓库根目录下的 `.env` 文件中：`echo "GOOGLE_API_KEY=your_key_here" > .env`

### 执行

您可以执行以下命令在一个终端中运行所有步骤：

```sh
bash samples/python/scenarios/a2a/human-present/cards/run.sh
```

或者，您可以在各自的终端中运行每个服务器：

1.  启动商家代理 (Merchant Agent)：

    ```sh
    uv run --package ap2-samples python -m roles.merchant_agent
    ```

2.  启动凭证提供商 (Credentials Provider)：

    ```sh
    uv run --package ap2-samples python -m roles.credentials_provider_agent
    ```

3.  启动商家支付处理器代理 (Merchant Payment Processor Agent)：

    ```sh
    uv run --package ap2-samples python -m roles.merchant_payment_processor_agent
    ```

4.  启动购物代理 (Shopping Agent)：

    ```sh
    uv run --package ap2-samples adk web samples/python/src/roles
    ```

打开浏览器并导航到购物代理 UI：`http://0.0.0.0:8000`。您现在可以开始与购物代理互动。

### 与购物代理互动

本节将引导您完成典型的示例交互。

1.  **启动代理开发工具包 (ADK) UI**：在计算机上打开浏览器并导航到 `0.0.0.0:8000/dev-ui`。从左上角的 `Select an agent` 下拉菜单中选择 `shopping_agent`。
1.  **初始请求**：在购物代理的终端中，系统会提示您开始对话。您可以输入类似：“我想买一台咖啡机。”
1.  **产品搜索**：购物代理将委派给商家代理，商家代理将找到匹配您意图的产品，并向您展示包含在购物车 Mandate (CartMandates) 中的选项。
1.  **创建购物车**：商家代理将创建一个或多个 `CartMandate` 并将其共享给购物代理。每个购物车 Mandate 均由商家签名，确保向用户提供的报价准确无误。
1.  **产品选择**：购物代理将向用户展示一组可供选择的产品。
1.  **链接凭证提供商**：购物代理将提示您链接首选的凭证提供商，以便访问可用的支付方式。
1.  **选择支付方式**：选择购物车后，购物代理将显示来自凭证提供商代理的可用支付方式列表。您选择一种支付方式。
1.  **创建支付 Mandate (PaymentMandate)**：购物代理将购物车和交易信息打包在支付 Mandate 中，并要求您签署该 Mandate。它将使用支付 Mandate 发起支付。
1.  **OTP 挑战**：商家支付处理器随后将请求 OTP，您将被要求向代理提供模拟 OTP。使用 `123`。
1.  **购买完成**：提供 OTP 后，支付将被处理，您将收到确认消息和数字收据。

## 高级示例操作

### 启用购物代理的详细模式 (Verbose Mode)

如果您想了解代理内部的操作或检查它们创建和共享的 Mandate 对象，可以要求购物代理以 **详细模式** 运行。

启用详细模式将指示购物代理及其委派的任何代理提供其流程的详细说明，包括：

*   其当前步骤和下一步骤的描述。
*   正在创建、发送或接收的所有数据负载 (如 `IntentMandates`、`CartMandates` 或 `PaymentMandates`) 的 JSON 表示。

#### 如何激活详细模式

要激活此模式，只需在给购物代理的初始输入内容中包含关键字 `verbose`。示例输入内容：

*“我想买一双新鞋。在执行过程中请使用详细模式，解释你在做什么，并显示所有数据负载。”*

> **💡 提示：给出详尽的指示**
>
> 虽然使用 **verbose** 一词通常就足够了，但在输入内容中提供更详尽的指示往往会让代理给出更详细、更有用的解释。

> **💡 提示：如果缺少 JSON...**
>
> 如果代理处于详细模式但未能显示 JSON Mandate，通常需要快速进行后续提示。只需说：**“记得我们处于详细模式，请显示 JSON。”** 在此提醒之后，代理通常会更可靠地显示所有数据负载。

### 查看代理通信

为了帮助工程师可视化代理服务器之间发生的准确通信，服务器启动时会自动创建一个详细的日志文件。

默认情况下，该日志文件名为 `watch.log`，位于 `.logs` 目录中。

#### 日志内容

Watch 日志是一个全面的追踪记录，包含三类主要数据：

| 类别 | 包含的详情 |
| :--- | :--- |
| **原始 HTTP 数据** | 每个请求的 **HTTP 方法** (如 `POST`) 和 **URL**，**JSON 请求体**以及 **JSON 响应体**。 |
| **A2A 消息数据** | 从 Agent-to-Agent (A2A) 消息的 `TextPart` 中提取的任何 **请求指令**，以及在消息的 `DataParts` 中发现的任何数据。 |

## 下一步

-   尝试 **[x402 加密支付](./python-x402.zh.md)** 变体。
-   探索针对移动端流程的 **[Android DPC 实现](./android-dpc.zh.md)**。
-   了解这些 Mandate 背后的 **[核心概念](../../1-getting-started/core-concepts.zh.md)**。
-   阅读完整的 **[AP2 规范](../../4-reference/specification.zh.md)**。
