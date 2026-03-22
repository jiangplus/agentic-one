---
title: "使用 x402 的 MCP 服务器"
description: "[模型上下文协议（MCP）](https://modelcontextprotocol.io/) 是一种在 LLM 和其他 AI 代理之间传递上下文的协议。本页面展示如何将 x402 支付协议与 MCP 配合使用，通过 MCP 服务器发起付费 API 请求，以及如何将其连接到 Claude Desktop。"
---

### 这个集成是什么？

本指南将引导您运行一个可以使用 x402 协议访问付费 API 的 MCP 服务器。MCP 服务器充当 Claude Desktop（或任何兼容 MCP 的客户端）与付费 API（例如 x402 仓库中的示例天气 API）之间的桥梁。当 Claude（或其他代理）调用工具时，MCP 服务器将：

1. 检测 API 是否需要付款（通过带有 `PAYMENT-REQUIRED` 头的 HTTP 402）
2. 使用您的钱包通过已注册的 x402 方案自动处理支付
3. 将付费数据返回给客户端（例如 Claude）

这让您（或您的代理）能够以编程方式访问付费 API，无需手动支付步骤。

***

### 先决条件

* Node.js v20+（通过 [nvm](https://github.com/nvm-sh/nvm) 安装）
* pnpm v10（通过 [pnpm.io/installation](https://pnpm.io/installation) 安装）
* 一个兼容 x402 的服务器（本演示中，我们将使用 x402 仓库中的[示例 Express 天气数据服务器](https://github.com/coinbase/x402/tree/main/examples/typescript/servers/express)，或任何外部 x402 API）
* 一个在 Base Sepolia 或 Base Mainnet 上有 USDC 的以太坊钱包，和/或一个在 Devnet 或 Mainnet 上有 USDC 的 Solana 钱包
* [支持 MCP 的 Claude Desktop](https://claude.ai/download)

***

### 快速开始

#### 1. 安装并构建

```bash
# 克隆 x402 仓库
git clone https://github.com/coinbase/x402.git
cd x402/examples/typescript

# 安装依赖并构建包
pnpm install && pnpm build

# 导航到 MCP 客户端示例
cd clients/mcp
```

#### 2. 配置 Claude Desktop

将 MCP 服务器添加到您的 Claude Desktop 配置中：

```json
{
  "mcpServers": {
    "demo": {
      "command": "pnpm",
      "args": [
        "--silent",
        "-C",
        "<此仓库的绝对路径>/examples/typescript/clients/mcp",
        "dev"
      ],
      "env": {
        "EVM_PRIVATE_KEY": "<在 Base Sepolia 上有 USDC 的钱包私钥>",
        "SVM_PRIVATE_KEY": "<在 Devnet 上有 USDC 的 Solana 钱包的 base58 编码私钥>",
        "RESOURCE_SERVER_URL": "http://localhost:4021",
        "ENDPOINT_PATH": "/weather"
      }
    }
  }
}
```

#### 3. 启动 x402 服务器

确保您的兼容 x402 的服务器在 `RESOURCE_SERVER_URL` 中指定的 URL 上运行：

```bash
# 在另一个终端中，从 examples/typescript 目录
cd servers/express
pnpm dev
```

#### 4. 重启 Claude Desktop

重启 Claude Desktop 以加载新的 MCP 服务器，然后让 Claude 使用 `get-data-from-resource-server` 工具。

***

### 环境变量

| 变量 | 描述 | 是否必需 |
|----------|-------------|----------|
| `EVM_PRIVATE_KEY` | 您的 EVM 钱包私钥（0x 前缀） | EVM 或 SVM 其一必需 |
| `SVM_PRIVATE_KEY` | 您的 Solana 钱包私钥（base58 编码） | EVM 或 SVM 其一必需 |
| `RESOURCE_SERVER_URL` | 付费 API 的基础 URL | 是 |
| `ENDPOINT_PATH` | 特定端点路径（例如 `/weather`） | 是 |

***

### 实现

MCP 服务器使用 `@x402/axios` 将 axios 包装为自动处理支付：

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import axios from "axios";
import { x402Client, wrapAxiosWithPayment } from "@x402/axios";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { ExactSvmScheme } from "@x402/svm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { createKeyPairSignerFromBytes } from "@solana/kit";
import { base58 } from "@scure/base";
import { config } from "dotenv";

config();

const evmPrivateKey = process.env.EVM_PRIVATE_KEY as `0x${string}`;
const svmPrivateKey = process.env.SVM_PRIVATE_KEY as string;
const baseURL = process.env.RESOURCE_SERVER_URL || "http://localhost:4021";
const endpointPath = process.env.ENDPOINT_PATH || "/weather";

if (!evmPrivateKey && !svmPrivateKey) {
  throw new Error("At least one of EVM_PRIVATE_KEY or SVM_PRIVATE_KEY must be provided");
}

/**
 * 创建一个配置了 EVM 和/或 SVM x402 支付支持的 axios 客户端。
 */
async function createClient() {
  const client = new x402Client();

  // 如果提供了私钥，注册 EVM 方案
  if (evmPrivateKey) {
    const evmSigner = privateKeyToAccount(evmPrivateKey);
    client.register("eip155:*", new ExactEvmScheme(evmSigner));
  }

  // 如果提供了私钥，注册 SVM 方案
  if (svmPrivateKey) {
    const svmSigner = await createKeyPairSignerFromBytes(base58.decode(svmPrivateKey));
    client.register("solana:*", new ExactSvmScheme(svmSigner));
  }

  return wrapAxiosWithPayment(axios.create({ baseURL }), client);
}

async function main() {
  const api = await createClient();

  // 创建 MCP 服务器
  const server = new McpServer({
    name: "x402 MCP Client Demo",
    version: "2.0.0",
  });

  // 添加一个调用付费 API 的工具
  server.tool(
    "get-data-from-resource-server",
    "Get data from the resource server (in this example, the weather)",
    {},
    async () => {
      const res = await api.get(endpointPath);
      return {
        content: [{ type: "text", text: JSON.stringify(res.data) }],
      };
    },
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
```

***

### 工作原理

MCP 服务器暴露一个工具，当被调用时，从付费 API 端点获取数据。如果端点需要付款，x402 axios 包装器会自动处理支付握手：

1. **402 响应**：服务器返回带有 `PAYMENT-REQUIRED` 头的 HTTP 402
2. **解析要求**：包装器从头中提取支付要求
3. **创建支付**：使用已注册的方案（EVM 或 SVM）创建支付载荷
4. **重试请求**：携带 `PAYMENT-SIGNATURE` 头发送原始请求
5. **返回数据**：支付验证后，数据返回给 Claude

***

### 多网络支持

该示例支持 EVM（Base、Ethereum）和 Solana 网络。x402 客户端根据支付要求自动选择合适的方案：

```typescript
import { x402Client, wrapAxiosWithPayment } from "@x402/axios";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { ExactSvmScheme } from "@x402/svm/exact/client";

const client = new x402Client();

// 为 Base/Ethereum 支付注册 EVM 方案
client.register("eip155:*", new ExactEvmScheme(evmSigner));

// 为 Solana 支付注册 SVM 方案
client.register("solana:*", new ExactSvmScheme(svmSigner));

// 现在自动处理 EVM 和 Solana 网络
const httpClient = wrapAxiosWithPayment(axios.create({ baseURL }), client);
```

当服务器返回 402 响应时，客户端检查支付要求中的 `network` 字段：
- `eip155:*` 网络使用 EVM 方案
- `solana:*` 网络使用 SVM 方案

***

### 响应处理

#### 需要付款（402）

当需要付款时，客户端接收到：

```
HTTP/1.1 402 Payment Required
PAYMENT-REQUIRED: <base64 编码的 JSON>
```

包装器自动：
1. 解析支付要求
2. 使用适当的方案创建并签署支付
3. 携带 `PAYMENT-SIGNATURE` 头重试请求

#### 成功响应

支付处理完成后，MCP 服务器返回：

```json
{
  "content": [
    {
      "type": "text",
      "text": "{\"report\":{\"weather\":\"sunny\",\"temperature\":70}}"
    }
  ]
}
```

***

### 架构图

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Claude Desktop │────▶│   MCP 服务器    │────▶│  x402 API       │
│                 │     │  (x402 客户端)  │     │  (付费端点)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        │  1. 调用工具          │  2. GET /weather      │
        │                       │                       │
        │                       │  3. 402 + 要求        │
        │                       │◀──────────────────────│
        │                       │                       │
        │                       │  4. 签署支付          │
        │                       │                       │
        │                       │  5. 携带支付重试      │
        │                       │──────────────────────▶│
        │                       │                       │
        │                       │  6. 200 + 数据        │
        │                       │◀──────────────────────│
        │                       │                       │
        │  7. 返回响应          │                       │
        │◀──────────────────────│                       │
```

***

### 依赖项

该示例使用以下 x402 v2 包：

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.9.0",
    "@x402/axios": "workspace:*",
    "@x402/evm": "workspace:*",
    "@x402/svm": "workspace:*",
    "axios": "^1.13.2",
    "viem": "^2.39.0",
    "@solana/kit": "^2.1.1",
    "@scure/base": "^1.2.6"
  }
}
```

***

### 各部分如何配合

* **兼容 x402 的服务器**：托管付费 API（例如天气数据）。如果需要付款，以 HTTP 402 和 `PAYMENT-REQUIRED` 头响应。
* **MCP 服务器（本实现）**：充当桥梁，通过 `@x402/axios` 处理支付，并向 MCP 客户端暴露工具。
* **Claude Desktop**：调用 MCP 工具，接收付费数据，并将其显示给用户。

***

### 后续步骤

* [在仓库中查看完整示例](https://github.com/coinbase/x402/tree/main/examples/typescript/clients/mcp)
* 尝试与您自己的兼容 x402 的 API 集成
* 根据需要使用更多工具或自定义逻辑扩展 MCP 服务器
* [了解构建 x402 服务器](/getting-started/quickstart-for-sellers)
