---
title: 快速入门
---
# 快速入门

只需几分钟，即可在您的机器上运行 AP2 参考示例。

## 前提条件

请确保您已安装以下软件：

-   **Python 3.10+**
-   **[`uv`](https://docs.astral.sh/uv/)** (强烈推荐用于依赖管理)
-   **Go 1.21+** (如果运行 Go 示例)
-   **Android Studio** (如果运行 Android 示例)

## 1. 设置身份验证

AP2 示例使用 Gemini 模型进行代理推理。您需要配置 Google API 密钥或 Vertex AI。

### 选项 1：Google API 密钥 (推荐)

1.  从 [Google AI Studio](http://aistudio.google.com/apikey) 获取密钥。
2.  在终端中设置：
    ```sh
    export GOOGLE_API_KEY='your_key_here'
    ```

### 选项 2：Vertex AI

如果您更喜欢使用 Google Cloud Vertex AI：
```sh
export GOOGLE_GENAI_USE_VERTEXAI=true
export GOOGLE_CLOUD_PROJECT='your_project_id'
gcloud auth application-default login
```

## 2. 运行 Python 卡支付示例

查看 AP2 运行效果最快的方法是 Python "用户在场" (Human Present) 卡支付场景。

1.  **克隆并进入仓库：**
    ```sh
    git clone https://github.com/google-agentic-commerce/AP2.git
    cd AP2
    ```

2.  **运行自动化脚本：**
    ```sh
    bash samples/python/scenarios/a2a/human-present/cards/run.sh
    ```

3.  **开始购物：**
    在浏览器中打开 `http://localhost:8000/dev-ui`。 
    - 从下拉列表中选择 **`shopping_agent`**。
    - 输入：`"我想买一双红色的鞋子。"`

## 3. 探索其他场景

一旦基础功能运行正常，请尝试以下教程：

-   **[Android DPC](../3-how-to/tutorials/android-dpc.zh.md)**：了解 AP2 如何与 Android 的凭据管理器 (Credential Manager) 集成。
-   **[Go 后端代理](../3-how-to/tutorials/go-cards.zh.md)**：探索高性能代理实现。
-   **[x402 加密支付](../3-how-to/tutorials/python-x402.zh.md)**：安全的数字货币交易。

## 下一步

-   阅读 **[核心概念](core-concepts.zh.md)** 以了解协议架构。
-   深入研究 **[协议规范](../4-reference/specification.zh.md)**。
