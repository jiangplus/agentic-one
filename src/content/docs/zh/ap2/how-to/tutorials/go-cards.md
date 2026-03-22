---
title: Go 示例：用户在场卡支付 (A2A)
---
# Go 示例：用户在场卡支付 (A2A)

此场景演示了使用 Go 代理实现的“用户在场” (Human Present) 银行卡支付流程。

**包含内容：**

- 商家代理 (Merchant Agent)：产品目录和购物车管理。
- 凭证提供商 (Credentials Provider)：支付凭证和钱包。
- 支付处理器 (Payment Processor)：支付处理和 OTP 挑战。

**注意：** 本示例侧重于 Go 编写的代理。请使用 Python 购物代理与这些代理互动。

## 实现的代理

- **商家代理 (Merchant Agent)** (`http://localhost:8001/a2a/merchant_agent`)
    - 处理产品目录查询。
    - 创建并管理购物车 Mandate (Cart Mandates)。
    - 公开 `search_catalog` 技能用于购物意图。
    - 支持 AP2 和示例银行卡网络 (Sample Card Network) 扩展。

- **凭证提供商代理 (Credentials Provider Agent)**
  (`http://localhost:8002/a2a/credentials_provider`)
    - 管理用户支付凭证和钱包。
    - 提供支付方式详情。
    - 提供令牌化的 (DPAN) 银行卡信息。
    - 处理支付 Mandate。

- **商家支付处理器代理 (Merchant Payment Processor Agent)**
  (`http://localhost:8003/a2a/merchant_payment_processor_agent`)
    - 代表商家处理支付。
    - 实现 OTP 挑战机制。
    - 处理支付 Mandate 和结算。

## 本示例演示的内容

1. **AP2 协议特性**
    - 完整的 Mandate 生命周期 (意图 → 购物车 → 支付)。
    - 使用 DPAN 令牌支持银行卡支付。
    - OTP 挑战流程。
    - 扩展机制 (AP2 + 支付方式扩展)。

2. **后端服务模式**
    - 模块化、可独立部署的服务。
    - 清晰的关注点分离。
    - Go 在后端服务方面的优势 (并发、类型安全、性能)。

3. **与语言无关的协议**
    - Go 后端代理可与 Python 购物代理无缝协作。
    - 演示了真正的跨语言互操作性。
    - 表明协议是与实现无关的。

## 运行示例

### 前提条件

- Go 1.21 或更高版本
- Make
- 来自 [Google AI Studio](https://aistudio.google.com/apikey) 的 Google API 密钥

### 快速开始

1. **设置您的 API 密钥：**

   ```sh
   export GOOGLE_API_KEY=your_key_here
   ```

   或者在 `samples/go/` 中创建一个 `.env` 文件：

   ```sh
   echo "GOOGLE_API_KEY=your_key_here" > samples/go/.env
   ```

2. **运行所有 `go` 代理：**

   ```sh
   # 从仓库根目录执行
   bash samples/go/scenarios/a2a/human-present/cards/run.sh
   ```

   这将启动所有三个后端代理：

   - 端口 8001 上的商家代理。
   - 端口 8002 上的凭证提供商。
   - 端口 8003 上的支付处理器。

### 手动构建与运行

```sh
cd samples/go

# 下载依赖
go mod download

# 构建所有代理
make build

# 运行单个代理 (在独立的终端中)
./bin/merchant_agent
./bin/credentials_provider_agent
./bin/merchant_payment_processor_agent
```

## 完整购物流程

为了演示使用 Go 代理的完整端到端购物流程，我们可以利用 Python 购物代理。

### Python 购物代理 + `go` 代理

这演示了 **跨语言互操作性**。

1. **启动 Go 后端代理** (参见 [快速开始](#快速开始))

2. **在另一个终端中启动 Python 购物代理：**

   ```sh
   # 从仓库根目录执行
   uv run --package ap2-samples adk web samples/python/src/roles
   ```

   Python 购物代理已在 `samples/python/src/roles/shopping_agent/remote_agents.py` 中预先配置为连接 Go 后端：

   ```python
   merchant_agent_client = PaymentRemoteA2aClient(
       name="merchant_agent",
       base_url="http://localhost:8001/a2a/merchant_agent",  # Go 代理
       required_extensions={EXTENSION_URI},
   )

   credentials_provider_client = PaymentRemoteA2aClient(
       name="credentials_provider",
       base_url="http://localhost:8002/a2a/credentials_provider",  # Go 代理
       required_extensions={EXTENSION_URI},
   )
   ```

3. **打开浏览器** 访问 `http://localhost:8000` 并开始购物！

   您现在将拥有：

   - **购物代理 (Shopping Agent)**：Python (带 ADK Web UI)。
   - **后端代理 (Backend Agents)**：Go (商家、凭证、支付处理器)。

   尝试一下：
   - 从左上角的下拉菜单中选择 "Shopping Agent"。
   - 提问：“你好，我想买一双红色的跑步鞋。”
   - 按照对话完成购买流程。

### 直接 API 测试

您可以直接通过 HTTP 请求测试 Go 代理：

**获取商家代理信息：**

```sh
curl -X POST http://localhost:8001/a2a/merchant_agent \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "agent.info",
    "params": {},
    "id": 1
  }'
```

**搜索产品：**

```sh
curl -X POST http://localhost:8001/a2a/merchant_agent \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "agent.invoke",
    "params": {
      "skill": "search_catalog",
      "input": {
        "shopping_intent": "{\"product_type\": \"coffee maker\"}"
      }
    },
    "id": 2
  }'
```

**获取支付方式：**

```sh
curl -X POST http://localhost:8002/a2a/credentials_provider \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "agent.invoke",
    "params": {
      "skill": "get_payment_method"
    },
    "id": 3
  }'
```

## 项目结构

```text
samples/go/
├── cmd/                                  # 代理入口点
│   ├── merchant_agent/main.go
│   ├── credentials_provider_agent/main.go
│   └── merchant_payment_processor_agent/main.go
├── pkg/
│   ├── ap2/types/                       # AP2 协议类型
│   │   ├── mandate.go                   # Mandate 结构
│   │   ├── payment_request.go
│   │   └── contact_address.go
│   ├── common/                          # 共享基础设施
│   │   ├── base_executor.go            # 基础代理执行
│   │   ├── message_builder.go          # A2A 消息构建
│   │   ├── server.go                   # HTTP/JSON-RPC 服务器
│   │   └── function_resolver.go        # 工具/技能处理
│   └── roles/                           # 代理实现
│       ├── merchant_agent/
│       │   ├── agent.json              # 能力与技能
│       │   ├── executor.go             # 业务逻辑
│       │   ├── tools.go                # 代理工具
│       │   └── storage.go              # 产品目录
│       ├── credentials_provider_agent/
│       │   ├── agent.json
│       │   └── executor.go
│       └── merchant_payment_processor_agent/
│           ├── agent.json
│           └── executor.go
└── scenarios/a2a/human-present/cards/
    ├── README.md                        # 此文件
    └── run.sh                           # 启动所有代理
```

## 开发

### 运行测试

```sh
cd samples/go
make test
```

### 代码格式化

```sh
make fmt
```

### 添加新的后端代理

1. 在 `cmd/your_agent/main.go` 中创建入口点。
2. 在 `pkg/roles/your_agent/executor.go` 中实现执行器 (executor)。
3. 在 `agent.json` 中定义能力和技能。
4. 将构建目标添加到 `Makefile`。
5. 更新 `run.sh` 以启动新代理。

## 停止代理

如果您使用了 `run.sh`，请按 `Ctrl+C` 停止所有代理。

如果是手动运行，请单独停止每个进程。

## 下一步

- **体验完整流程**：使用 Python 购物代理配合这些 Go 后端。
- **探索代码**：查看 AP2 协议在 Go 中的实现方式。
- **构建您自己的代理**：将这些作为您自己的 AP2 代理的参考。

## 资源

- [AP2 协议文档](../../4-reference/specification.zh.md)
- [Python 示例 (带购物代理)](./python-cards.zh.md)
- [Go 实现详情](#手动构建与运行)

## 下一步

-   将您的 Go 代理与 **[Python 购物代理](./python-cards.zh.md)** 集成。
-   探索 **[A2A 扩展详情](../../4-reference/a2a-extension.zh.md)**。
-   了解 **[可验证凭证](../../1-getting-started/core-concepts.zh.md#信任锚可验证数字凭证-vdc)**。

## 许可

版权所有 2025 Google LLC。根据 Apache 2.0 许可授权。
