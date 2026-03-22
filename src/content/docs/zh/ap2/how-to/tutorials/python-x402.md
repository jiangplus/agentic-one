---
title: 代理支付协议示例：使用 x402 进行用户在场购买
---
# 代理支付协议示例：使用 x402 进行用户在场购买

本示例演示了在“用户在场” (Human Present) 交易中使用兼容 x402 支付方式的 A2A ap2-extension。

**注意：** 兼容 AP2 的 x402 扩展即将推出。目前的 x402 扩展将进行增强，以确保创建 AP2 中概述的所有关键 Mandate。请查看当前的 x402 A2A 扩展仓库：[x402 A2A 扩展仓库](https://github.com/google-agentic-commerce/a2a-x402/)。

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

### 1. x402 购买

*   商家代理将通过其代理卡 (Agent Card) 以及购物完成后通过购物车 Mandate (CartMandate) 宣传对 x402 购买的支持。
*   用户钱包中首选的支付方式将是兼容 x402 的支付方式。

## 执行示例

### 设置

确保您已从 [Google AI Studio](https://aistudio.google.com/apikey) 获取 Google API 密钥。然后通过以下两种方式之一声明 `GOOGLE_API_KEY` 变量。

*   选项 1：声明为环境变量：`export GOOGLE_API_KEY=your_key_here`
*   选项 2：将其放入仓库根目录下的 `.env` 文件中：`echo "GOOGLE_API_KEY=your_key_here" > .env`

### 执行

您可以执行以下命令在一个终端中运行所有步骤：

```sh
samples/python/scenarios/a2a/human-present/cards/run.sh --payment-method x402
```

或者，您可以在各自的终端中运行每个服务器 (确保所有进程都设置了 `PAYMENT_METHOD=x402`)：

1.  启动商家代理 (Merchant Agent)：

    ```sh
    export PAYMENT_METHOD=x402
    uv run --package ap2-samples python -m roles.merchant_agent
    ```

2.  启动凭证提供商 (Credentials Provider)：

    ```sh
    export PAYMENT_METHOD=x402
    uv run --package ap2-samples python -m roles.credentials_provider_agent
    ```

3.  启动商家支付处理器代理 (Merchant Payment Processor Agent)：

    ```sh
    export PAYMENT_METHOD=x402
    uv run --package ap2-samples python -m roles.merchant_payment_processor_agent
    ```

4.  启动购物代理 (Shopping Agent)：

    ```sh
    export PAYMENT_METHOD=x402
    uv run --package ap2-samples adk web samples/python/src/roles
    ```

打开浏览器并导航到购物代理 UI：[http://0.0.0.0:8000](http://0.0.0.0:8000)。您现在可以开始与购物代理互动。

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
1.  **购买完成**：支付将被处理 (x402 演示跳过了 OTP 挑战)，您将收到确认消息和数字收据。

## 下一步

-   将此流程与 **[传统卡支付](./python-cards.zh.md)** 流程进行比较。
-   在 **[A2A 扩展](../../4-reference/a2a-extension.zh.md)** 中了解这些 Mandate 的结构。
-   探索 **[AP2 核心概念](../../1-getting-started/core-concepts.zh.md)**。
