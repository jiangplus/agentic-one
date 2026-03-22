---
title: Catalog 查找能力
---
<!-- Source: docs/specification/catalog/lookup.md -->

<!--
   Copyright 2026 UCP Authors

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
-->

# Catalog 查找能力

* **能力名称:** `dev.ucp.shopping.catalog.lookup`

按标识符检索产品或变体。当您已有
标识符（例如来自保存的列表、深层链接或 cart 验证）时使用此功能。

## 操作

| 操作 | 描述 |
| :--- | :--- |
| **查找目录** | 按标识符检索产品或变体。 |

### 支持的标识符

`ids` 参数接受标识符数组。实现必须（MUST）支持
按产品 ID 和变体 ID 查找。实现可以（MAY）额外支持
次要标识符（如 SKU 或 handle），前提是这些也是
返回的产品对象上的字段。

请求中的重复标识符必须（MUST）进行去重。当一个标识符
匹配多个产品（例如跨变体共享的 SKU）时，实现
返回匹配的产品并可以（MAY）限制结果集。当多个标识符
解析到同一产品时，该产品必须（MUST）只返回一次。

### 客户端关联

响应不保证顺序。每个变体携带一个 `inputs`
数组，标识哪些请求标识符解析到了它，以及如何解析的。

| 字段 | 类型 | 描述 |
| :------ | :----- | :--------------------------------------------------- |
| `id`    | string | 解析到此变体的请求标识符 |
| `match` | string | 解析级别：`exact` 或 `featured`              |

多个请求标识符可能解析到同一变体（例如
产品 ID 和其某个变体 ID）。出现这种情况时，变体的
`inputs` 数组包含每个已解析标识符的一个条目，每个条目有其
自己的匹配类型。没有 `inputs` 条目的变体不得（MUST NOT）出现在
查找响应中。

### 批量大小

实现应当（SHOULD）接受每个请求至少 10 个标识符。实现
可以（MAY）强制执行最大批量大小，并且必须（MUST）拒绝超过其限制的请求
并返回适当的错误（REST 为 HTTP 400 `request_too_large`，MCP 为 JSON-RPC
`-32602`）。

### 解析行为

`match` 反映的是标识符的解析级别，而不是其类型：

* **`exact`**：标识符直接解析到此变体
  （例如变体 ID、SKU、条形码）。
* **`featured`**：标识符解析到父产品；服务器
  选择此变体作为代表（例如产品 ID、handle）。

## 传输绑定

* [REST 绑定](rest-api.md#post-cataloglookup)：`POST /catalog/lookup`
* [MCP 绑定](mcp.md#lookup_catalog)：`lookup_catalog` 工具
