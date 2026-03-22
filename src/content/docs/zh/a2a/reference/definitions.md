---
title: A2A 定义/模式
---
# A2A 定义/模式

=== "Protobuf"
    <h3>Protobuf</h3>
    Protocol Buffers (proto3 语法) 中的规范 A2A 协议定义。
    这是 A2A 协议规范的可信来源。

    <h3>下载</h3>

    您可以直接下载 proto 文件：[`a2a.proto`](a2a.proto)

    <h3>定义</h3>

    ```protobuf
    --8<-- "docs/spec/a2a.proto"
    ```

=== "JSON"
    <h3>JSON</h3>
    A2A 协议 JSON Schema 定义 (符合 JSON Schema 2020-12)。
    此模式根据协议缓冲区定义自动生成，并与所有消息定义一起捆绑到单个文件中。

    <h3>定义</h3>

    ```json
    --8<-- "docs/spec/a2a.json"
    ```
