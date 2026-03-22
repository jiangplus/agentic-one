---
title: AP2 示例：使用数字支付凭证进行用户授权
---
# AP2 示例：使用数字支付凭证进行用户授权

本示例演示了使用数字支付凭证 (DPC) 进行购买的用户身份验证。

## 场景

本仓库演示了一个对话式 Android 购物助手。它具有完整的用户体验，从自然语言产品发现 (由 Gemini 驱动) 到使用数字支付凭证 (DPC) 的安全支付。所有后端通信均通过 A2A 协议处理。

## 关键参与者

本示例包含：

*   **购物代理 (Shopping Agent)**：一个处理用户购物请求的 Android 应用。
*   **商家代理 (Merchant Agent)**：一个处理来自购物代理的产品查询并验证 DPC 签名的代理。

## 关键特性

*   使用 **数字支付凭证 (DPC)** 进行购买：这是一种使用 Android 凭证管理器 (Credential Manager) 的现代化安全支付流程，允许对显示在受信任界面上的用户意图进行签名。

## 执行示例

### 设置

1.  **安装 Android Studio**

    从 [官方网站](https://developer.android.com/studio) 下载并安装 Android Studio。这将安装 Android SDK、JDK 以及构建和运行 Android 应用所需的所有其他必要工具。

2.  **从 [Google AI Studio](https://aistudio.google.com/apikey) 获取 Google API 密钥**

    在以下位置配置此密钥：

    1.  声明为环境变量。这是启动商家代理服务器所必需的。

        ```
        export GOOGLE_API_KEY=your_key_here
        ```

    1.  将其添加到 `local.properties` 文件中。

        ```
        echo "GOOGLE_API_KEY=your_key_here" >> samples/android/shopping_assistant/local.properties
        ```

3.  **将 Android SDK 路径添加到 `local.properties` 文件中。**

    您可以在 Android Studio 的 `Settings > Languages & Frameworks > Android SDK` 下找到此路径。

    ```
    echo "sdk.dir=your_path" >> samples/android/shopping_assistant/local.properties
    ```

4.  **设置 JAVA_HOME 环境变量**

    Java 开发工具包 (JDK) 通常随 Android Studio 一起安装，但不会设置 `JAVA_HOME` 环境变量。请确保已设置该变量。

    您可以在 Android Studio 的 `Settings > Build, Execution, Deployment > Build Tools > Gradle` 下找到此路径。

    ```
    export JAVA_HOME=your_path
    ```

5.  **确保您的环境符合 [Python 示例前提条件](../../1-getting-started/quickstart.zh.md)。**

6.  **启用增强型支付确认 UI**

    要体验最现代、最安全的支付流程，您必须启用所需的功能标志：

    **加入 [Google Play 服务 Beta 计划](https://developers.google.com/android/guides/beta-program)**：确保测试设备上的 Google 帐号已加入该计划。

7.  **安装数字钱包应用 (侧载)**

    本演示需要在持有数字支付凭证的同一设备上安装一个单独的数字钱包应用 ('CM Wallet')。

    1.  下载 [最新的 CM Wallet APK](https://github.com/digitalcredentialsdev/CMWallet/actions?query=branch%3Amain)。

    1.  安装 APK 并启动应用：

        ```
        adb install app-debug.apk
        adb shell am start -n "com.credman.cmwallet/.MainActivity"
        ```

### 执行

随附了一个便捷脚本，用于自动构建、安装和启动 Android 应用，并启动本地商家服务器。

```sh
bash samples/android/scenarios/digital-payment-credentials/run.sh
```

## 如何使用该应用

1.  确保本地商家代理服务器正在运行：

    ```
    curl http://localhost:8001/a2a/merchant_agent/.well-known/agent-card.json
    ```

2.  在您的设备上启动购物助手应用。

3.  在应用的设置界面中，输入本地商家服务器的 URL。默认 URL 为 `http://10.0.2.2:8001`。

4.  点击 **Connect** 按钮。应用将从服务器获取 A2A 代理卡 (Agent Card) 并初始化聊天会话。

5.  您现在可以开始与购物助手对话。例如，尝试说：“我正在寻找一辆新车。”

## 下一步

-   了解 **[交易的生命周期](../../2-concepts/life-of-a-transaction.zh.md)**。
-   探索 **[Python 卡支付场景](./python-cards.zh.md)** 以进行对比。
-   阅读代理支付中的 **[隐私与安全](../../2-concepts/privacy-and-security.zh.md)**。
