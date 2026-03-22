---
title: Quick Start by Role
---
# Quick Start by Role

Choose the path that matches your role in the UCP ecosystem.

---

## Business (UCP Server Implementer)

For retailers, merchants, and commerce platforms that want to expose their store via UCP so that platforms and agents can discover and transact with them.

1. [core-concepts.md](core-concepts.md) — understand the four UCP roles, capability model, and discovery mechanism
2. [../reference/specification-overview.md](../reference/specification-overview.md) — protocol rules, namespace governance, and capability negotiation
3. [../capabilities/catalog/overview.md](../capabilities/catalog/overview.md) — expose your product catalog to platforms and agents
4. [../capabilities/cart/overview.md](../capabilities/cart/overview.md) — cart lifecycle and line-item management
5. [../capabilities/checkout/overview.md](../capabilities/checkout/overview.md) — checkout session flow and status lifecycle
6. [../capabilities/checkout/fulfillment.md](../capabilities/checkout/fulfillment.md) — shipping and pickup fulfillment options
7. [../capabilities/checkout/discounts.md](../capabilities/checkout/discounts.md) — discount code support as a checkout extension
8. [../capabilities/checkout/ap2-mandates.md](../capabilities/checkout/ap2-mandates.md) — cryptographic payment authorization for autonomous agents
9. [../payment-handlers/guide.md](../payment-handlers/guide.md) — configure which payment methods your business accepts
10. [../capabilities/order.md](../capabilities/order.md) — post-purchase webhooks and order lifecycle events
11. [../capabilities/identity-linking.md](../capabilities/identity-linking.md) — link user accounts to your store via OAuth 2.0
12. [../security/signatures.md](../security/signatures.md) — sign and verify HTTP messages to authenticate requests

---

## Platform / Agent Developer

For AI assistants, browser extensions, and agents that drive shopping on behalf of users across one or many businesses.

1. [core-concepts.md](core-concepts.md) — understand the platform role, capability discovery, and supported transports (REST, MCP, A2A)
2. [../capabilities/catalog/overview.md](../capabilities/catalog/overview.md) + [search.md](../capabilities/catalog/search.md) + [lookup.md](../capabilities/catalog/lookup.md) — discover and retrieve products from business catalogs
3. [../capabilities/cart/overview.md](../capabilities/cart/overview.md) — build, modify, and manage carts programmatically
4. [../capabilities/checkout/overview.md](../capabilities/checkout/overview.md) — drive checkout sessions and interpret status transitions
5. [../capabilities/checkout/embedded.md](../capabilities/checkout/embedded.md) — surface embedded business UIs within browser contexts
6. [../capabilities/checkout/buyer-consent.md](../capabilities/checkout/buyer-consent.md) — handle GDPR/CCPA consent prompts during checkout
7. [../capabilities/order.md](../capabilities/order.md) — subscribe to order lifecycle events after purchase
8. [../capabilities/identity-linking.md](../capabilities/identity-linking.md) — link your platform user to a business account via OAuth 2.0
9. [../security/signatures.md](../security/signatures.md) — authenticate your outbound requests with HTTP message signatures
10. [../getting-started/versioning.md](../getting-started/versioning.md) — capability negotiation and protocol version compatibility with businesses

---

## Payment / Credential Provider

For PSPs, digital wallets, and tokenization layers that want to be discoverable as payment handlers within the UCP ecosystem.

1. [core-concepts.md](core-concepts.md) — understand where credential providers and PSPs fit in the UCP protocol
2. [../payment-handlers/guide.md](../payment-handlers/guide.md) — the full payment handler framework: participants, prerequisites, configuration, and execution
3. [../payment-handlers/examples/processor-tokenizer.md](../payment-handlers/examples/processor-tokenizer.md) — PSP-owned tokenization pattern
4. [../payment-handlers/examples/platform-tokenizer.md](../payment-handlers/examples/platform-tokenizer.md) — platform wallet tokenization pattern
5. [../payment-handlers/examples/encrypted-credential.md](../payment-handlers/examples/encrypted-credential.md) — encrypted credential pattern
6. [../payment-handlers/template.md](../payment-handlers/template.md) — starter template for authoring your own handler specification
7. [../payment-handlers/tokenization.md](../payment-handlers/tokenization.md) — tokenization implementation deep-dive
8. [../capabilities/checkout/ap2-mandates.md](../capabilities/checkout/ap2-mandates.md) — AP2 mandate signing requirements for autonomous payment authorization
9. [../advanced/ucp-and-ap2.md](../advanced/ucp-and-ap2.md) — AP2 integration architecture and how it connects to UCP checkout
10. [../security/signatures.md](../security/signatures.md) — cryptographic signing requirements for payment handler responses
