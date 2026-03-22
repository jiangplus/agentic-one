---
title: Catalog 搜索能力
---
<!-- Source: docs/specification/catalog/search.md -->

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

# Catalog 搜索能力

* **能力名称:** `dev.ucp.shopping.catalog.search`

对商家的产品目录执行搜索。支持自由文本
查询、按类别和价格筛选以及分页。

## 操作

| 操作 | 描述 |
| :--- | :--- |
| **搜索目录** | 使用提供的输入和筛选条件搜索产品。 |

## 搜索输入

有效的搜索请求必须（MUST）至少包含以下之一：`query` 字符串、
一个或多个 `filters`，或扩展定义的输入。当省略 `query` 时，
请求表示浏览操作——商家返回
匹配提供的筛选条件的产品，不进行文本相关性排序。
扩展可以（MAY）定义额外的输入（例如视觉相似度、
产品引用）。

实现必须（MUST）验证传入请求包含至少一个
已识别的输入，并且应当（SHOULD）拒绝空的或无效的请求并返回
适当的错误。实现定义并执行自己的输入存在和内容规则——例如，要求 `query`、拒绝
空的 `query` 字符串，或接受仅包含筛选条件的分类浏览请求。

## 搜索筛选条件

用于缩小搜索结果的筛选标准。标准筛选条件如下定义；
商家可以（MAY）通过 `additionalProperties` 支持额外的自定义筛选条件。

| 字段 | 类型 | 描述 |
| :----------- | :------ | :----------------------------------------------- |
| `categories` | array   | 按类别标识符筛选                   |
| `price`      | object  | 价格范围筛选（见下方价格筛选）      |

### 价格筛选

| 字段 | 类型 | 描述 |
| :----- | :------ | :---------------------------------------------------- |
| `min`  | integer | 以最小货币单位表示的最低价格                 |
| `max`  | integer | 以最小货币单位表示的最高价格                 |

价格筛选值以 `context.currency` 计价。当
展示货币不同时，商家应当（SHOULD）在应用前进行转换。

## 分页

基于游标的列表操作分页。游标是不透明字符串，
实现可以（MAY）将其编码为无状态键集令牌。

### 页面大小

`limit` 参数是请求的页面大小，不是保证的数量。
实现应当（SHOULD）接受至少 10 的页面大小。当
请求的限制超过实现的最大值时，实现
可以（MAY）静默地截断到其最大值——返回更少的结果而不报错。客户端不得（MUST NOT）假设响应大小等于请求的限制。

### 分页请求

| 字段 | 类型 | 描述 |
| :------- | :------ | :--------------------------------------------------- |
| `limit`  | integer | 每页请求的结果数量                 |
| `cursor` | string  | 来自上一个响应的不透明游标，用于获取下一页   |

### 分页响应

| 字段 | 类型 | 描述 |
| :-------------- | :------ | :------------------------------------------------ |
| `cursor`        | string  | 用于获取下一页的游标                 |
| `has_next_page` | boolean | 是否有更多结果可用                |
| `total_count`   | integer | 匹配结果的总数（可用时） |

## 传输绑定

* [REST 绑定](rest-api.md#post-catalogsearch)：`POST /catalog/search`
* [MCP 绑定](mcp.md#search_catalog)：`search_catalog` 工具
