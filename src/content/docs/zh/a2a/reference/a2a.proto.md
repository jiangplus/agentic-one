---
title: A2A 协议规范 (Protobuf)
---
# A2A 协议规范 (Protobuf)

以下是 A2A 协议的规范定义，使用 Protocol Buffers (proto3 语法)。

```protobuf
// 旧版本的 protoc 编译器尚不支持 edition。
syntax = "proto3";
package lf.a2a.v1;

import "google/api/annotations.proto";
import "google/api/client.proto";
import "google/api/field_behavior.proto";
import "google/protobuf/empty.proto";
import "google/protobuf/struct.proto";
import "google/protobuf/timestamp.proto";

option csharp_namespace = "Lf.A2a.V1";
option go_package = "google.golang.org/lf/a2a/v1";
option java_multiple_files = true;
option java_outer_classname = "A2A";
option java_package = "com.google.lf.a2a.v1";

// 提供使用 A2A 协议与代理交互的操作。
service A2AService {
  // 向代理发送消息。
  rpc SendMessage(SendMessageRequest) returns (SendMessageResponse) {
    option (google.api.http) = {
      post: "/message:send"
      body: "*"
      additional_bindings: {
        post: "/{tenant}/message:send"
        body: "*"
      }
    };
  }
  // 向代理发送流式消息，允许实时交互和状态更新。
  // `SendMessage` 的流式版本。
  rpc SendStreamingMessage(SendMessageRequest) returns (stream StreamResponse) {
    option (google.api.http) = {
      post: "/message:stream"
      body: "*"
      additional_bindings: {
        post: "/{tenant}/message:stream"
        body: "*"
      }
    };
  }

  // 获取任务的最新状态。
  rpc GetTask(GetTaskRequest) returns (Task) {
    option (google.api.http) = {
      get: "/tasks/{id=*}"
      additional_bindings: {
        get: "/{tenant}/tasks/{id=*}"
      }
    };
    option (google.api.method_signature) = "id";
  }
  // 列出符合指定过滤条件的任务。
  rpc ListTasks(ListTasksRequest) returns (ListTasksResponse) {
    option (google.api.http) = {
      get: "/tasks"
      additional_bindings: {
        get: "/{tenant}/tasks"
      }
    };
  }
  // 取消正在进行中的任务。
  rpc CancelTask(CancelTaskRequest) returns (Task) {
    option (google.api.http) = {
      post: "/tasks/{id=*}:cancel"
      body: "*"
      additional_bindings: {
        post: "/{tenant}/tasks/{id=*}:cancel"
        body: "*"
      }
    };
  }
  // 订阅非终止状态任务的任务更新。
  // 如果任务已处于终止状态（已完成、失败、已取消、已拒绝），则返回 `UnsupportedOperationError`。
  rpc SubscribeToTask(SubscribeToTaskRequest) returns (stream StreamResponse) {
    option (google.api.http) = {
      get: "/tasks/{id=*}:subscribe"
      additional_bindings: {
        get: "/{tenant}/tasks/{id=*}:subscribe"
      }
    };
  }

  // (-- api-linter: client-libraries::4232::required-fields=disabled
  //     api-linter: core::0133::method-signature=disabled
  //     api-linter: core::0133::request-message-name=disabled
  //     aip.dev/not-precedent: 为了向后兼容而保留 method_signature --)
  // 为任务创建推送通知配置。
  rpc CreateTaskPushNotificationConfig(TaskPushNotificationConfig) returns (TaskPushNotificationConfig) {
    option (google.api.http) = {
      post: "/tasks/{task_id=*}/pushNotificationConfigs"
      body: "*"
      additional_bindings: {
        post: "/{tenant}/tasks/{task_id=*}/pushNotificationConfigs"
        body: "*"
      }
    };
    option (google.api.method_signature) = "task_id,config";
  }
  // 获取任务的推送通知配置。
  rpc GetTaskPushNotificationConfig(GetTaskPushNotificationConfigRequest) returns (TaskPushNotificationConfig) {
    option (google.api.http) = {
      get: "/tasks/{task_id=*}/pushNotificationConfigs/{id=*}"
      additional_bindings: {
        get: "/{tenant}/tasks/{task_id=*}/pushNotificationConfigs/{id=*}"
      }
    };
    option (google.api.method_signature) = "task_id,id";
  }
  // 获取为任务配置的推送通知列表。
  rpc ListTaskPushNotificationConfigs(ListTaskPushNotificationConfigsRequest) returns (ListTaskPushNotificationConfigsResponse) {
    option (google.api.http) = {
      get: "/tasks/{task_id=*}/pushNotificationConfigs"
      additional_bindings: {
        get: "/{tenant}/tasks/{task_id=*}/pushNotificationConfigs"
      }
    };
    option (google.api.method_signature) = "task_id";
  }
  // 获取经过身份验证的代理的扩展代理卡。
  rpc GetExtendedAgentCard(GetExtendedAgentCardRequest) returns (AgentCard) {
    option (google.api.http) = {
      get: "/extendedAgentCard"
      additional_bindings: {
        get: "/{tenant}/extendedAgentCard"
      }
    };
  }
  // 删除任务的推送通知配置。
  rpc DeleteTaskPushNotificationConfig(DeleteTaskPushNotificationConfigRequest) returns (google.protobuf.Empty) {
    option (google.api.http) = {
      delete: "/tasks/{task_id=*}/pushNotificationConfigs/{id=*}"
      additional_bindings: {
        delete: "/{tenant}/tasks/{task_id=*}/pushNotificationConfigs/{id=*}"
      }
    };
    option (google.api.method_signature) = "task_id,id";
  }
}

// 发送消息请求的配置。
message SendMessageConfiguration {
  // 客户端准备接收响应部分的媒体类型列表。
  // 代理应当使用此列表来定制其输出。
  repeated string accepted_output_modes = 1;
  // 用于代理发送任务更新推送通知的配置。
  // 在 `SendMessage` 请求中发送此配置时，任务 ID 应当为空。
  TaskPushNotificationConfig task_push_notification_config = 2;
  // 要从任务历史记录中检索的最近消息的最大数量。
  // 未设置该值意味着客户端不施加任何限制。
  // 值为零表示请求不包含任何消息。
  // 服务器返回的消息数量不得超过提供的值，但可以应用更低的限制。
  optional int32 history_length = 3;
  // 如果为 `true`，操作在创建任务后立即返回，即使处理仍在进行中。
  // 如果为 `false`（默认值），操作必须等待任务达到终止（`COMPLETED`、`FAILED`、`CANCELED`、`REJECTED`）
  // 或中断（`INPUT_REQUIRED`、`AUTH_REQUIRED`）状态后才返回。
  bool return_immediately = 4;
}

// `Task` (任务) 是 A2A 的核心行动单元。它具有当前状态，
// 并且当为任务创建结果时，它们会存储在产物中。
// 如果任务涉及多轮对话，这些内容将存储在历史记录中。
message Task {
  // 任务的唯一标识符（例如 UUID），由服务器为新任务生成。
  string id = 1 [(google.api.field_behavior) = REQUIRED];
  // 交互（任务和消息）上下文集合的唯一标识符（例如 UUID）。
  string context_id = 2;
  // `Task` 的当前状态，包括 `state` 和 `message`。
  TaskStatus status = 3 [(google.api.field_behavior) = REQUIRED];
  // `Task` 的一组输出产物 (artifacts)。
  repeated Artifact artifacts = 4;
  // protolint:disable REPEATED_FIELD_NAMES_PLURALIZED
  // `Task` 的交互历史记录。
  repeated Message history = 5;
  // protolint:enable REPEATED_FIELD_NAMES_PLURALIZED
  // 用于存储有关任务的自定义元数据的键/值对象。
  google.protobuf.Struct metadata = 6;
}

// 定义 `Task` 可能的生命周期状态。
enum TaskState {
  // 任务处于未知或不确定状态。
  TASK_STATE_UNSPECIFIED = 0;
  // 指示任务已成功提交并被确认。
  TASK_STATE_SUBMITTED = 1;
  // 指示代理正在积极处理任务。
  TASK_STATE_WORKING = 2;
  // 指示任务已成功完成。这是一个终止状态。
  TASK_STATE_COMPLETED = 3;
  // 指示任务已完成但出错。这是一个终止状态。
  TASK_STATE_FAILED = 4;
  // 指示任务在完成前被取消。这是一个终止状态。
  TASK_STATE_CANCELED = 5;
  // 指示代理需要额外的用户输入才能继续。这是一个中断状态。
  TASK_STATE_INPUT_REQUIRED = 6;
  // 指示代理已决定不执行该任务。
  // 这可能在初始任务创建期间完成，或者在代理确定无法或不愿继续后完成。这是一个终止状态。
  TASK_STATE_REJECTED = 7;
  // 指示需要身份验证才能继续。这是一个中断状态。
  TASK_STATE_AUTH_REQUIRED = 8;
}

// 任务状态的容器。
message TaskStatus {
  // 该任务的当前状态。
  TaskState state = 1 [(google.api.field_behavior) = REQUIRED];
  // 与状态关联的消息。
  Message message = 2;
  // 记录状态时的 ISO 8601 时间戳。
  // 示例："2023-10-27T10:00:00Z"
  google.protobuf.Timestamp timestamp = 3;
}

// `Part` (部分) 代表通信内容的一个章节容器。
// 部分可以是纯文本、某种文件（图像、视频等）或结构化数据块（即 JSON）。
message Part {
  oneof content {
    // `text` 部分的字符串内容。
    string text = 1;
    // 文件的 `raw` 字节内容。在 JSON 序列化中，这被编码为 base64 字符串。
    bytes raw = 2;
    // 指向文件内容的 `url`。
    string url = 3;
    // 作为 JSON 值（对象、数组、字符串、数字、布尔值或 null）的任意结构化 `data`。
    google.protobuf.Value data = 4;
  }
  // 可选。与此部分关联的元数据。
  google.protobuf.Struct metadata = 5;
  // 文件的可选 `filename` (文件名)（例如 "document.pdf"）。
  string filename = 6;
  // 部分内容的 `media_type` (媒体类型/MIME 类型)（例如 "text/plain", "application/json", "image/png"）。
  // 此字段适用于所有部分类型。
  string media_type = 7;
}

// 定义 A2A 协议通信中的消息发送者。
enum Role {
  // 角色未指定。
  ROLE_UNSPECIFIED = 0;
  // 消息从客户端发送到服务器。
  ROLE_USER = 1;
  // 消息从服务器发送到客户端。
  ROLE_AGENT = 2;
}

// `Message` (消息) 是客户端和服务器之间的一个通信单元。它可以与上下文和/或任务关联。
// 对于服务器消息，必须提供 `context_id`；只有在创建了任务时才提供 `task_id`。
// 对于客户端消息，这两个字段都是可选的，但需要注意的是，如果两者都提供，它们必须匹配（`context_id` 必须是设置在任务上的那个）。
// 如果仅提供 `task_id`，服务器将从中推断出 `context_id`。
message Message {
  // 消息的唯一标识符（例如 UUID）。这由消息创建者创建。
  string message_id = 1 [(google.api.field_behavior) = REQUIRED];
  // 可选。消息的上下文 ID。如果设置，消息将与给定的上下文关联。
  string context_id = 2;
  // 可选。消息的任务 ID。如果设置，消息将与给定的任务关联。
  string task_id = 3;
  // 标识消息的发送者。
  Role role = 4 [(google.api.field_behavior) = REQUIRED];
  // Parts 是消息内容的容器。
  repeated Part parts = 5 [(google.api.field_behavior) = REQUIRED];
  // 可选。随消息提供的任何元数据。
  google.protobuf.Struct metadata = 6;
  // 存在于此消息中或对此消息有贡献的扩展的 URI。
  repeated string extensions = 7;
  // 此消息引用的用于提供额外上下文的任务 ID 列表。
  repeated string reference_task_ids = 8;
}

// 产物 (Artifacts) 代表任务输出。
message Artifact {
  // 产物的唯一标识符（例如 UUID）。它在任务中必须是唯一的。
  string artifact_id = 1 [(google.api.field_behavior) = REQUIRED];
  // 产物的人类可读名称。
  string name = 2;
  // 可选。产物的人类可读描述。
  string description = 3;
  // 产物的内容。必须至少包含一个部分。
  repeated Part parts = 4 [(google.api.field_behavior) = REQUIRED];
  // 可选。产物包含的元数据。
  google.protobuf.Struct metadata = 5;
  // 存在于此产物中或对此产物有贡献的扩展的 URI。
  repeated string extensions = 6;
}

// 代理发送的用于通知客户端任务状态更改的事件。
message TaskStatusUpdateEvent {
  // 已更改的任务的 ID。
  string task_id = 1 [(google.api.field_behavior) = REQUIRED];
  // 任务所属上下文的 ID。
  string context_id = 2 [(google.api.field_behavior) = REQUIRED];
  // 任务的新状态。
  TaskStatus status = 3 [(google.api.field_behavior) = REQUIRED];
  // 可选。与任务更新关联的元数据。
  google.protobuf.Struct metadata = 4;
}

// 生成产物的任务增量。
message TaskArtifactUpdateEvent {
  // 此产物的任务 ID。
  string task_id = 1 [(google.api.field_behavior) = REQUIRED];
  // 此任务所属上下文的 ID。
  string context_id = 2 [(google.api.field_behavior) = REQUIRED];
  // 生成或更新的产物。
  Artifact artifact = 3 [(google.api.field_behavior) = REQUIRED];
  // 如果为 true，则此产物的内容应附加到之前发送的具有相同 ID 的产物中。
  bool append = 4;
  // 如果为 true，则这是该产物的最后一个分块。
  bool last_chunk = 5;
  // 可选。与产物更新关联的元数据。
  google.protobuf.Struct metadata = 6;
}

// 定义身份验证详情，用于推送通知。
message AuthenticationInfo {
  // 来自 [IANA 注册库](https://www.iana.org/assignments/http-authschemes/) 的 HTTP 身份验证方案。
  // 示例：`Bearer`, `Basic`, `Digest`。
  // 根据 [RFC 9110 第 11.1 节](https://www.rfc-editor.org/rfc/rfc9110#section-11.1)，方案名称不区分大小写。
  string scheme = 1 [(google.api.field_behavior) = REQUIRED];
  // 推送通知凭据。格式取决于方案（例如 Bearer 方案的令牌）。
  string credentials = 2;
}

// 声明用于与代理交互的目标 URL、传输和协议版本的组合。
// 这允许代理通过多种协议绑定机制暴露相同的功能。
message AgentInterface {
  // 此接口可用的 URL。在生产环境中必须是有效的绝对 HTTPS URL。
  // 示例："https://api.example.com/a2a/v1", "https://grpc.example.com/a2a"
  string url = 1 [(google.api.field_behavior) = REQUIRED];
  // 此 URL 支持的协议绑定。这是一个开放形式的字符串，可以轻松扩展为其他协议绑定。
  // 官方支持的核心绑定包括 `JSONRPC`、`GRPC` 和 `HTTP+JSON`。
  string protocol_binding = 2 [(google.api.field_behavior) = REQUIRED];
  // 调用代理时在请求中使用的租户 ID。
  string tenant = 3;
  // 此接口暴露的 A2A 协议版本。
  // 每个主版本请使用最新支持的次版本。
  // 示例："0.3", "1.0"
  string protocol_version = 4 [(google.api.field_behavior) = REQUIRED];
}

// 代理的自描述清单。它提供基本的元数据，
// 包括代理的身份、功能、技能、支持的通信方法和安全要求。
// Next ID: 20
message AgentCard {
  // 代理的人类可读名称。
  // 示例："Recipe Agent"
  string name = 1 [(google.api.field_behavior) = REQUIRED];
  // 代理的人类可读描述，协助用户和其他代理了解其用途。
  // 示例："协助用户处理食谱和烹饪的代理。"
  string description = 2 [(google.api.field_behavior) = REQUIRED];
  // 支持的接口的有序列表。第一个条目是首选接口。
  repeated AgentInterface supported_interfaces = 3 [(google.api.field_behavior) = REQUIRED];
  // 代理的服务提供商。
  AgentProvider provider = 4;
  // 代理的版本。
  // 示例："1.0.0"
  string version = 5 [(google.api.field_behavior) = REQUIRED];
  // 提供有关代理的其他文档的 URL。
  optional string documentation_url = 6;
  // 代理支持的 A2A 能力集。
  AgentCapabilities capabilities = 7 [(google.api.field_behavior) = REQUIRED];
  // 用于与此代理进行身份验证的安全方案详情。
  map<string, SecurityScheme> security_schemes = 8;
  // 与代理联系的安全要求。
  repeated SecurityRequirement security_requirements = 9;
  // protolint:enable REPEATED_FIELD_NAMES_PLURALIZED
  // 代理在所有技能中支持的交互模式集。这可以在每个技能中被覆盖。定义为媒体类型。
  repeated string default_input_modes = 10 [(google.api.field_behavior) = REQUIRED];
  // 此代理支持的输出媒体类型。
  repeated string default_output_modes = 11 [(google.api.field_behavior) = REQUIRED];
  // 技能 (Skills) 代表代理的能力。它主要是一个描述性概念，
  // 但代表了代理可能成功的更集中的行为集。
  repeated AgentSkill skills = 12 [(google.api.field_behavior) = REQUIRED];
  // 为此 `AgentCard` 计算的 JSON Web 签名。
  repeated AgentCardSignature signatures = 13;
  // 可选。代理图标的 URL。
  optional string icon_url = 14;
}

// 代表代理的服务提供商。
message AgentProvider {
  // 代理提供商网站或相关文档的 URL。
  // 示例："https://ai.google.dev"
  string url = 1 [(google.api.field_behavior) = REQUIRED];
  // 代理提供商组织的名称。
  // 示例："Google"
  string organization = 2 [(google.api.field_behavior) = REQUIRED];
}

// 定义代理支持的可选功能。
message AgentCapabilities {
  // 指示代理是否支持流式响应。
  optional bool streaming = 1;
  // 指示代理是否支持为异步任务更新发送推送通知。
  optional bool push_notifications = 2;
  // 代理支持的协议扩展列表。
  repeated AgentExtension extensions = 3;
  // 指示代理在经过身份验证时是否支持提供扩展代理卡。
  optional bool extended_agent_card = 4;
}

// 代理支持的协议扩展声明。
message AgentExtension {
  // 标识扩展的唯一 URI。
  string uri = 1;
  // 关于代理如何使用该扩展的人类可读描述。
  string description = 2;
  // 如果为 true，则客户端必须理解并遵守该扩展的要求。
  bool required = 3;
  // 可选。扩展特定的配置参数。
  google.protobuf.Struct params = 4;
}

// 代表代理可以执行的独特能力或功能。
message AgentSkill {
  // 代理技能的唯一标识符。
  string id = 1 [(google.api.field_behavior) = REQUIRED];
  // 技能的人类可读名称。
  string name = 2 [(google.api.field_behavior) = REQUIRED];
  // 技能的详细描述。
  string description = 3 [(google.api.field_behavior) = REQUIRED];
  // 描述技能能力的一组关键词。
  repeated string tags = 4 [(google.api.field_behavior) = REQUIRED];
  // 此技能可以处理的示例提示词或场景。
  repeated string examples = 5;
  // 此技能支持的输入媒体类型集，会覆盖代理的默认值。
  repeated string input_modes = 6;
  // 此技能支持的输出媒体类型集，会覆盖代理的默认值。
  repeated string output_modes = 7;
  // 此技能所需的安全性方案要求。
  repeated SecurityRequirement security_requirements = 8;
}

// AgentCardSignature 代表 AgentCard 的 JWS 签名。
// 这遵循 RFC 7515 JSON Web 签名 (JWS) 的 JSON 格式。
message AgentCardSignature {
  // (-- api-linter: core::0140::reserved-words=disabled
  //     aip.dev/not-precedent: 向后兼容性 --)
  // 必填。签名的受保护 JWS 标头。这始终是一个 base64url 编码的 JSON 对象。
  string protected = 1 [(google.api.field_behavior) = REQUIRED];
  // 必填。计算出的签名，base64url 编码。
  string signature = 2 [(google.api.field_behavior) = REQUIRED];
  // 不受保护的 JWS 标头值。
  google.protobuf.Struct header = 3;
}

// 将推送通知配置与特定任务关联的容器。
message TaskPushNotificationConfig {
  // 可选。租户 ID。
  string tenant = 1;
  // 推送通知配置详情。
  // 此推送通知配置的唯一标识符（例如 UUID）。
  string id = 2;
  // 与此配置关联的任务的 ID。
  string task_id = 3;
  // 应发送通知的 URL。
  string url = 4 [(google.api.field_behavior) = REQUIRED];
  // 该任务或会话唯一的令牌。
  string token = 5;
  // 发送通知所需的身份验证信息。
  AuthenticationInfo authentication = 6;
}

// protolint:disable REPEATED_FIELD_NAMES_PLURALIZED
// 字符串列表。
message StringList {
  // 单个字符串值。
  repeated string list = 1;
}
// protolint:enable REPEATED_FIELD_NAMES_PLURALIZED

// 定义代理的安全要求。
message SecurityRequirement {
  // 安全方案到所需范围 (scopes) 的映射。
  map<string, StringList> schemes = 1;
}

// 定义可用于保护代理端点的安全方案。
// 这是一个基于 OpenAPI 3.2 Security Scheme Object 的判别联合类型。
// 参见：https://spec.openapis.org/oas/v3.2.0.html#security-scheme-object
message SecurityScheme {
  oneof scheme {
    // 基于 API 密钥的身份验证。
    APIKeySecurityScheme api_key_security_scheme = 1;
    // HTTP 身份验证 (Basic, Bearer 等)。
    HTTPAuthSecurityScheme http_auth_security_scheme = 2;
    // OAuth 2.0 身份验证。
    OAuth2SecurityScheme oauth2_security_scheme = 3;
    // OpenID Connect 身份验证。
    OpenIdConnectSecurityScheme open_id_connect_security_scheme = 4;
    // 双向 TLS (mTLS) 身份验证。
    MutualTlsSecurityScheme mtls_security_scheme = 5;
  }
}

// 定义使用 API 密钥的安全方案。
message APIKeySecurityScheme {
  // 安全方案的可选描述。
  string description = 1;
  // API 密钥的位置。有效值为 "query"、"header" 或 "cookie"。
  string location = 2 [(google.api.field_behavior) = REQUIRED];
  // 要使用的标头、查询或 Cookie 参数的名称。
  string name = 3 [(google.api.field_behavior) = REQUIRED];
}

// 定义使用 HTTP 身份验证的安全方案。
message HTTPAuthSecurityScheme {
  // 安全方案的可选描述。
  string description = 1;
  // 在 Authorization 标头中使用的 HTTP 身份验证方案名称，如 RFC7235 中所定义（例如 "Bearer"）。
  // 该值应在 IANA 身份验证方案注册库中注册。
  string scheme = 2 [(google.api.field_behavior) = REQUIRED];
  // 向客户端提示标识持有者令牌的格式（例如 "JWT"）。主要用于文档目的。
  string bearer_format = 3;
}

// 定义使用 OAuth 2.0 的安全方案。
message OAuth2SecurityScheme {
  // 安全方案的可选描述。
  string description = 1;
  // 包含支持的 OAuth 2.0 流程的配置信息的对象。
  OAuthFlows flows = 2 [(google.api.field_behavior) = REQUIRED];
  // OAuth2 授权服务器元数据的 URL [RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414)。需要使用 TLS。
  string oauth2_metadata_url = 3;
}

// 定义使用 OpenID Connect 的安全方案。
message OpenIdConnectSecurityScheme {
  // 安全方案的可选描述。
  string description = 1;
  // OIDC 提供商元数据的 [OpenID Connect Discovery URL](https://openid.net/specs/openid-connect-discovery-1_0.html)。
  string open_id_connect_url = 2 [(google.api.field_behavior) = REQUIRED];
}

// 定义使用 mTLS 身份验证的安全方案。
message MutualTlsSecurityScheme {
  // 安全方案的可选描述。
  string description = 1;
}

// 定义支持的 OAuth 2.0 流程的配置。
message OAuthFlows {
  oneof flow {
    // OAuth 授权码流程配置。
    AuthorizationCodeOAuthFlow authorization_code = 1;
    // OAuth 客户端凭据流程配置。
    ClientCredentialsOAuthFlow client_credentials = 2;
    // 已弃用：请改为使用带有 PKCE 的授权码流程。
    ImplicitOAuthFlow implicit = 3 [deprecated = true];
    // 已弃用：请使用带有 PKCE 的授权码流程或设备代码流程。
    PasswordOAuthFlow password = 4 [deprecated = true];
    // OAuth 设备代码流程配置。
    DeviceCodeOAuthFlow device_code = 5;
  }
}

// 定义 OAuth 2.0 授权码流程的配置详情。
message AuthorizationCodeOAuthFlow {
  // 用于此流程的授权 URL。
  string authorization_url = 1 [(google.api.field_behavior) = REQUIRED];
  // 用于此流程的令牌 URL。
  string token_url = 2 [(google.api.field_behavior) = REQUIRED];
  // 用于获取刷新令牌的 URL。
  string refresh_url = 3;
  // OAuth2 安全方案的可用范围。
  map<string, string> scopes = 4 [(google.api.field_behavior) = REQUIRED];
  // 指示此流程是否需要 PKCE (RFC 7636)。
  // PKCE 应始终用于公共客户端，并建议所有客户端使用。
  bool pkce_required = 5;
}

// 定义 OAuth 2.0 客户端凭据流程的配置详情。
message ClientCredentialsOAuthFlow {
  // 用于此流程的令牌 URL。
  string token_url = 1 [(google.api.field_behavior) = REQUIRED];
  // 用于获取刷新令牌的 URL。
  string refresh_url = 2;
  // OAuth2 安全方案的可用范围。
  map<string, string> scopes = 3 [(google.api.field_behavior) = REQUIRED];
}

// 已弃用：请改为使用带有 PKCE 的授权码流程。
message ImplicitOAuthFlow {
  // 用于此流程的授权 URL。必须是 URL 格式。OAuth2 标准要求使用 TLS。
  string authorization_url = 1;
  // 用于获取刷新令牌的 URL。必须是 URL 格式。OAuth2 标准要求使用 TLS。
  string refresh_url = 2;
  // OAuth2 安全方案的可用范围。范围名称及其简短说明之间的映射。映射可以为空。
  map<string, string> scopes = 3;
}

// 已弃用：请使用带有 PKCE 的授权码流程或设备代码流程。
message PasswordOAuthFlow {
  // 用于此流程的令牌 URL。必须是 URL 格式。OAuth2 标准要求使用 TLS。
  string token_url = 1;
  // 用于获取刷新令牌的 URL。必须是 URL 格式。OAuth2 标准要求使用 TLS。
  string refresh_url = 2;
  // OAuth2 安全方案的可用范围。范围名称及其简短说明之间的映射。映射可以为空。
  map<string, string> scopes = 3;
}

// 定义 OAuth 2.0 设备代码流程 (RFC 8628) 的配置详情。
// 该流程专为输入受限的设备（如 IoT 设备）和用户在单独设备上进行身份验证的 CLI 工具而设计。
message DeviceCodeOAuthFlow {
  // 设备授权端点 URL。
  string device_authorization_url = 1 [(google.api.field_behavior) = REQUIRED];
  // 用于此流程的令牌 URL。
  string token_url = 2 [(google.api.field_behavior) = REQUIRED];
  // 用于获取刷新令牌的 URL。
  string refresh_url = 3;
  // OAuth2 安全方案的可用范围。
  map<string, string> scopes = 4 [(google.api.field_behavior) = REQUIRED];
}

// 表示 SendMessage 方法的请求。
message SendMessageRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
  // 要发送给代理的消息。
  Message message = 2 [(google.api.field_behavior) = REQUIRED];
  // 发送请求的配置。
  SendMessageConfiguration configuration = 3;
  // 用于传递额外上下文或参数的灵活键值映射。
  google.protobuf.Struct metadata = 4;
}

// 表示 GetTask 方法的请求。
message GetTaskRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
  // 要检索的任务的 resource ID。
  string id = 2 [(google.api.field_behavior) = REQUIRED];
  // 要检索的任务历史记录中最近消息的最大数量。
  // 未设置该值意味着客户端不施加任何限制。
  // 值为零表示请求不包含任何消息。
  // 服务器返回的消息数量不得超过提供的值，但可以应用更低的限制。
  optional int32 history_length = 3;
}

// 带有可选过滤条件的列表任务参数。
message ListTasksRequest {
  // 租户 ID，作为路径参数提供。
  string tenant = 1;
  // 按上下文 ID 过滤任务，以获取特定对话或会话中的任务。
  string context_id = 2;
  // 按当前状态过滤任务。
  TaskState status = 3;
  // 要返回的任务最大数量。服务返回的数量可能会少于此值。
  // 如果未指定，则最多返回 50 个任务。
  // 最小值为 1，最大值为 100。
  optional int32 page_size = 4;
  // 页面令牌，从之前的 `ListTasks` 调用中接收。
  // 即 `ListTasksResponse.next_page_token`。
  // 提供此令牌以检索后续页面。
  string page_token = 5;
  // 每个任务历史记录中包含的最大消息数。
  optional int32 history_length = 6;
  // 过滤在提供的 ISO 8601 格式时间戳（例如 "2023-10-27T10:00:00Z"）之后更新状态的任务。
  // 仅返回状态时间戳大于或等于该值的任务。
  google.protobuf.Timestamp status_timestamp_after = 7;
  // 是否在返回的任务中包含产物。默认为 false 以减小负载大小。
  optional bool include_artifacts = 8;
}

// `ListTasks` 方法的结果对象，包含任务数组和分页信息。
message ListTasksResponse {
  // 符合指定条件的任务数组。
  repeated Task tasks = 1 [(google.api.field_behavior) = REQUIRED];
  // 用于检索下一页结果的令牌，如果列表中没有更多结果，则为空。
  string next_page_token = 2 [(google.api.field_behavior) = REQUIRED];
  // 用于此响应的页面大小。
  int32 page_size = 3 [(google.api.field_behavior) = REQUIRED];
  // 可用任务总数（分页前）。
  int32 total_size = 4 [(google.api.field_behavior) = REQUIRED];
}

// 表示 CancelTask 方法的请求。
message CancelTaskRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
  // 要取消的任务的资源 ID。
  string id = 2 [(google.api.field_behavior) = REQUIRED];
  // 用于传递额外上下文或参数的灵活键值映射。
  google.protobuf.Struct metadata = 3;
}

// 表示 GetTaskPushNotificationConfig 方法的请求。
message GetTaskPushNotificationConfigRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
  // 父任务资源 ID。
  string task_id = 2 [(google.api.field_behavior) = REQUIRED];
  // 要检索的配置的资源 ID。
  string id = 3 [(google.api.field_behavior) = REQUIRED];
}

// 表示 DeleteTaskPushNotificationConfig 方法的请求。
message DeleteTaskPushNotificationConfigRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
  // 父任务资源 ID。
  string task_id = 2 [(google.api.field_behavior) = REQUIRED];
  // 要删除的配置的资源 ID。
  string id = 3 [(google.api.field_behavior) = REQUIRED];
}

// 表示 SubscribeToTask 方法的请求。
message SubscribeToTaskRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
  // 要订阅的任务的资源 ID。
  string id = 2 [(google.api.field_behavior) = REQUIRED];
}

// 表示 ListTaskPushNotificationConfigs 方法的请求。
message ListTaskPushNotificationConfigsRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 4;
  // 父任务资源 ID。
  string task_id = 1 [(google.api.field_behavior) = REQUIRED];
  // 要返回的配置最大数量。
  int32 page_size = 2;
  // 从之前的 `ListTaskPushNotificationConfigsRequest` 调用中接收的页面令牌。
  string page_token = 3;
}

// 表示 GetExtendedAgentCard 方法的请求。
message GetExtendedAgentCardRequest {
  // 可选。租户 ID，作为路径参数提供。
  string tenant = 1;
}

// 表示 SendMessage 方法的响应。
message SendMessageResponse {
  // 响应的有效负载。
  oneof payload {
    // 由消息创建或更新的任务。
    Task task = 1;
    // 来自代理的消息。
    Message message = 2;
  }
}

// 用于流式操作的封装对象，用于封装不同类型的响应数据。
message StreamResponse {
  // 流响应的有效负载。
  oneof payload {
    // 包含任务当前状态的 Task 对象。
    Task task = 1;
    // 包含来自代理的消息的 Message 对象。
    Message message = 2;
    // 指示任务状态更新的事件。
    TaskStatusUpdateEvent status_update = 3;
    // 指示任务产物更新的事件。
    TaskArtifactUpdateEvent artifact_update = 4;
  }
}

// 表示 ListTaskPushNotificationConfigs 方法的成功响应。
message ListTaskPushNotificationConfigsResponse {
  // 推送通知配置列表。
  repeated TaskPushNotificationConfig configs = 1;
  // 用于检索下一页结果的令牌，如果列表中没有更多结果，则为空。
  string next_page_token = 2;
}
```
