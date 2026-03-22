---
title: Universal Commerce Protocol (UCP) Official Specification
---
<!-- Source: docs/specification/overview.md -->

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

# Universal Commerce Protocol (UCP) Official Specification

## Overarching guidelines

The key words **MUST**, **MUST NOT**, **REQUIRED**, **SHALL**, **SHALL NOT**,
**SHOULD**, **SHOULD NOT**, **RECOMMENDED**, **MAY**, and **OPTIONAL** in this
document are to be interpreted as described in
[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119.html) and
[RFC 8174](https://www.rfc-editor.org/rfc/rfc8174.html).

Schema notes:

- Date format: Always specified as
    [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.html)
    unless otherwise specified
- Amounts format: Minor units (cents)

## Discovery, Governance, and Negotiation

UCP separates protocol version compatibility from capability negotiation.
The business's profile at `/.well-known/ucp` describes capabilities for
the protocol version it declares. Businesses that support older protocol
versions **SHOULD** publish version-specific profiles and advertise them
via the `supported_versions` field — a map from protocol version to
profile URI, enabling platforms to discover the exact capabilities for a
specific protocol version.

Capability negotiation follows a server-selects architecture where the
business (server) determines the active capabilities from the
intersection of both parties' declared capabilities. Both business and
platform profiles can be cached by both parties, allowing efficient
capability negotiation within the normal request/response flow between
platform and business.

### Namespace Governance

UCP uses reverse-domain naming to encode governance authority directly into
capability identifiers. This eliminates the need for a central registry.

#### Naming Convention

All capability and service names **MUST** use the format:

```text
{reverse-domain}.{service}.{capability}
```

**Components:**

- `{reverse-domain}` - Authority identifier derived from domain ownership
- `{service}` - Service/vertical category (e.g., `shopping`, `common`)
- `{capability}` - The specific capability name

**Examples:**

| Name                                | Authority   | Service  | Capability       |
| ----------------------------------- | ----------- | -------- | ---------------- |
| `dev.ucp.shopping.checkout`         | ucp.dev     | shopping | checkout         |
| `dev.ucp.shopping.fulfillment`      | ucp.dev     | shopping | fulfillment      |
| `dev.ucp.common.identity_linking`   | ucp.dev     | common   | identity_linking |
| `com.example.payments.installments` | example.com | payments | installments     |

#### Spec URL Binding

The `spec` and `schema` fields are **REQUIRED** for all capabilities. The origin
of these URLs **MUST** match the namespace authority:

| Namespace       | Required Origin           |
| --------------- | ------------------------- |
| `dev.ucp.*`     | `https://ucp.dev/...`     |
| `com.example.*` | `https://example.com/...` |

#### Governance Model

| Namespace Pattern | Authority    | Governance          |
| ----------------- | ------------ | ------------------- |
| `dev.ucp.*`       | ucp.dev      | UCP governing body  |
| `com.{vendor}.*`  | {vendor}.com | Vendor organization |
| `org.{org}.*`     | {org}.org    | Organization        |

The `dev.ucp.*` namespace is reserved for capabilities sanctioned by the UCP
governing body. Vendors **MUST** use their own reverse-domain namespace for
custom capabilities.

### Services

A **service** defines the API surface for a vertical (shopping, common, etc.).
Services include operations, events, and transport bindings defined via
standard formats:

- **REST**: OpenAPI 3.x (JSON format)
- **MCP**: OpenRPC (JSON format)
- **A2A**: Agent Card Specification
- **EP(embedded)**: OpenRPC (JSON format)

#### Service Definition

| Field             | Type   | Required | Description                         |
| ----------------- | ------ | -------- | ----------------------------------- |
| `version`         | string | Yes      | Service version (YYYY-MM-DD format) |
| `spec`            | string | Yes      | URL to service documentation        |
| `rest`            | object | No       | REST transport binding              |
| `rest.schema`     | string | Yes*     | URL to OpenAPI spec (JSON)          |
| `rest.endpoint`   | string | Yes*     | Business's REST endpoint            |
| `mcp`             | object | No       | MCP transport binding               |
| `mcp.schema`      | string | Yes*     | URL to OpenRPC spec (JSON)          |
| `mcp.endpoint`    | string | Yes*     | Business's MCP endpoint             |
| `a2a`             | object | No       | A2A transport binding               |
| `a2a.endpoint`    | string | Yes*     | Business's A2A Agent Card URL       |
| `embedded`        | object | No       | Embedded transport binding          |
| `embedded.schema` | string | Yes*     | URL to OpenRPC spec (JSON)          |

\* Required when the transport object is present

#### Endpoint Resolution

The `endpoint` field provides the base URL for API calls. OpenAPI paths are
appended to this endpoint to form the complete URL.

**Example:** With endpoint `https://business.example.com/api/v2` and
OpenAPI path `/checkout-sessions`, the resolved URL is:

```text
POST https://business.example.com/api/v2/checkout-sessions
```

**Rules:**

- `endpoint` **MUST** be a valid URL with scheme (https)
- `endpoint` **SHOULD NOT** have a trailing slash
- OpenAPI paths are relative and appended directly to endpoint

### Capabilities

A **capability** is a feature within a service. It declares what
functionality is supported and where to find documentation and schemas.

#### Extensions

An **extension** is an optional module that augments another capability.
Extensions use the `extends` field to declare their parent(s):

```json
{
  "dev.ucp.shopping.fulfillment": [
    {
      "version": "2026-01-11",
      "spec": "https://ucp.dev/2026-01-11/specification/fulfillment",
      "schema": "https://ucp.dev/2026-01-11/schemas/shopping/fulfillment.json",
      "extends": "dev.ucp.shopping.checkout"
    }
  ]
}
```

Extensions can be:

- **Official**: `dev.ucp.shopping.fulfillment` extends `dev.ucp.shopping.checkout`
- **Vendor**: `com.example.installments` extends `dev.ucp.shopping.checkout`

Multi-parent extensions **MAY** extend multiple parent capabilities by using an array:

```json
{
  "extends": ["dev.ucp.shopping.checkout", "dev.ucp.shopping.cart"]
}
```

### Profile Structure

#### Business Profile

Businesses publish their profile at `/.well-known/ucp`. Example:

```json
{
  "ucp": {
    "version": "2026-01-11",
    "services": {
      "dev.ucp.shopping": [
        {
          "version": "2026-01-11",
          "transport": "rest",
          "endpoint": "https://business.example.com/ucp/v1",
          "schema": "https://ucp.dev/2026-01-11/services/shopping/rest.openapi.json"
        },
        {
          "version": "2026-01-11",
          "transport": "mcp",
          "endpoint": "https://business.example.com/ucp/mcp",
          "schema": "https://ucp.dev/2026-01-11/services/shopping/mcp.openrpc.json"
        }
      ]
    },
    "capabilities": {
      "dev.ucp.shopping.checkout": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/checkout",
          "schema": "https://ucp.dev/2026-01-11/schemas/shopping/checkout.json"
        }
      ],
      "dev.ucp.shopping.fulfillment": [
        {
          "version": "2026-01-11",
          "spec": "https://ucp.dev/2026-01-11/specification/fulfillment",
          "schema": "https://ucp.dev/2026-01-11/schemas/shopping/fulfillment.json",
          "extends": "dev.ucp.shopping.checkout"
        }
      ]
    },
    "payment_handlers": {
      "com.example.processor_tokenizer": [
        {
          "id": "processor_tokenizer",
          "version": "2026-01-11",
          "spec": "https://example.com/specs/payments/processor_tokenizer",
          "schema": "https://example.com/specs/payments/processor_tokenizer.json",
          "available_instruments": [
            {
              "type": "card",
              "constraints": {
                "brands": ["visa", "mastercard", "amex"]
              }
            }
          ],
          "config": {
            "environment": "production",
            "business_id": "merchant_xyz789"
          }
        }
      ]
    }
  },
  "signing_keys": [
    {
      "kid": "business_2025",
      "kty": "EC",
      "crv": "P-256",
      "x": "WbbXwVYGdJoP4Xm3qCkGvBRcRvKtEfXDbWvPzpPS8LA",
      "y": "sP4jHHxYqC89HBo8TjrtVOAGHfJDflYxw7MFMxuFMPY",
      "use": "sig",
      "alg": "ES256"
    }
  ]
}
```

### Platform Advertisement on Request

Platforms **MUST** communicate their profile URI with each request to enable
capability negotiation.

**HTTP Transport:** Platforms **MUST** use Dictionary Structured Field syntax
([RFC 8941](https://datatracker.ietf.org/doc/html/rfc8941)) in the UCP-Agent header:

```text
POST /checkout HTTP/1.1
UCP-Agent: profile="https://agent.example/profiles/shopping-agent.json"
Content-Type: application/json

{"line_items": [...]}
```

**MCP Transport:** Platforms **MUST** include a `meta` object containing request
metadata:

```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "create_checkout",
    "arguments": {
      "meta": {
        "ucp-agent": {
          "profile": "https://agent.example/profiles/shopping-agent.json"
        }
      },
      "checkout": {
        "line_items": [...]
      }
    }
  },
  "id": 1
}
```

### Negotiation Protocol

#### Platform Requirements

1. **Profile Advertisement**: Platforms **MUST** include their profile URI in
    every request using the transport-appropriate mechanism.
2. **Discovery**: Platforms **MAY** fetch the business profile from
    `/.well-known/ucp` before initiating requests. If fetched, platforms
    **SHOULD** cache the profile according to HTTP cache-control directives.
3. **Namespace Validation**: Platforms **MUST** validate that capability `spec`
    URI origins match namespace authorities.
4. **Schema Resolution**: Platforms **MUST** fetch and compose schemas for
    negotiated capabilities before making requests.

#### Business Requirements

1. **Profile Resolution**: Upon receiving a request with a platform profile
    URI, businesses **MUST** fetch and validate the platform profile unless
    already cached.
2. **Capability Intersection**: Businesses **MUST** compute the intersection of
    platform and business capabilities.
3. **Extension Validation**: Extensions without their parent capability in the
    intersection **MUST** be excluded.
4. **Response Requirements**: Businesses **MUST** include the `ucp` field in
    every response containing:
    - `version`: The UCP version used to process the request
    - `capabilities`: Array of active capabilities for this response

#### Intersection Algorithm

The capability intersection algorithm determines which capabilities are active
for a session:

1. **Compute intersection**: For each business capability, include it in the
    result if a platform capability with the same `name` exists.

2. **Select version**: For each capability in the intersection, compute the
    set of version strings present in **both** the business and platform
    arrays. If the set is non-empty, select the **highest** version
    (latest date). If the set is empty (no mutual version), **exclude** the
    capability from the intersection.

3. **Prune orphaned extensions**: Remove any capability where `extends` is
    set but **none** of its parent capabilities are in the intersection.

4. **Repeat pruning**: Continue step 3 until no more capabilities are removed
    (handles transitive extension chains).

#### Error Codes

**Negotiation Errors:**

| Code                        | Description                                          | REST | MCP    |
| --------------------------- | ---------------------------------------------------- | ---- | ------ |
| `invalid_profile_url`       | Profile URL is malformed, missing, or unresolvable   | 400  | -32001 |
| `profile_unreachable`       | Resolved URL but fetch failed (timeout, non-2xx)     | 424  | -32001 |
| `profile_malformed`         | Fetched content is not valid JSON or violates schema | 422  | -32001 |
| `version_unsupported`       | Platform's protocol version not supported            | 422  | -32001 |
| `capabilities_incompatible` | No compatible capabilities in intersection           | 200  | result |

**Signature Errors:**

| Code                    | Description                                        | REST | MCP    |
| ----------------------- | -------------------------------------------------- | ---- | ------ |
| `signature_missing`     | Required signature header/field not present        | 401  | -32000 |
| `signature_invalid`     | Signature verification failed                      | 401  | -32000 |
| `key_not_found`         | Key ID not found in signer's `signing_keys`        | 401  | -32000 |
| `digest_mismatch`       | Body digest doesn't match `Content-Digest` header  | 400  | -32000 |
| `algorithm_unsupported` | Signature algorithm not supported                  | 400  | -32000 |

## See Also

- **[Getting Started: Overview](../getting-started/overview.md)** — Introduction to UCP for new integrators
- **[Getting Started: Core Concepts](../getting-started/core-concepts.md)** — Participants, capabilities, profiles
- **[Getting Started: Versioning](../getting-started/versioning.md)** — Protocol versioning details
- **[Message Signatures](../security/signatures.md)** — RFC 9421 HTTP Message Signatures
- **[Schema Authoring Guide](../advanced/schema-authoring.md)** — Conventions for schema authors
