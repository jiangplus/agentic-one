---
title: UCP (Universal Commerce Protocol) Documentation
---
# UCP (Universal Commerce Protocol) Documentation

Universal Commerce Protocol (UCP) is an open standard for agentic commerce interoperability. It enables AI agents, platforms, and businesses to communicate using a common language for shopping: discovering products, managing checkouts, processing payments, and tracking orders — all without custom integrations.

This documentation is extracted from the official UCP docs at https://ucp.dev/

---

## Table of Contents

### Getting Started

- [Overview](getting-started/overview.md) — What UCP is and why it exists
- [Core Concepts](getting-started/core-concepts.md) — Participants, capabilities, profiles, and the discovery model
- [Versioning](getting-started/versioning.md) — Protocol versioning and capability negotiation

### Capabilities

#### Checkout

- [Checkout Overview](capabilities/checkout/overview.md) — Core checkout session lifecycle
- [Checkout REST API](capabilities/checkout/rest-api.md) — HTTP REST binding for checkout
- [Checkout MCP Binding](capabilities/checkout/mcp.md) — JSON-RPC MCP binding for checkout
- [Checkout A2A Binding](capabilities/checkout/a2a.md) — Agent-to-Agent binding for checkout
- [Embedded Checkout Protocol](capabilities/checkout/embedded.md) — Browser-embedded checkout via postMessage
- [AP2 Mandates Extension](capabilities/checkout/ap2-mandates.md) — Cryptographic payment authorization using JWS
- [Buyer Consent Extension](capabilities/checkout/buyer-consent.md) — GDPR/CCPA consent management
- [Discounts Extension](capabilities/checkout/discounts.md) — Discount codes and allocation details
- [Fulfillment Extension](capabilities/checkout/fulfillment.md) — Shipping and pickup method configuration

#### Cart

- [Cart Overview](capabilities/cart/overview.md) — Shopping cart before checkout conversion
- [Cart REST API](capabilities/cart/rest-api.md) — HTTP REST binding for cart operations
- [Cart MCP Binding](capabilities/cart/mcp.md) — JSON-RPC MCP binding for cart

#### Catalog

- [Catalog Overview](capabilities/catalog/overview.md) — Product catalog search and lookup
- [Catalog Search](capabilities/catalog/search.md) — Search for products by query, filters, and context
- [Catalog Lookup](capabilities/catalog/lookup.md) — Retrieve products and variants by identifier
- [Catalog REST API](capabilities/catalog/rest-api.md) — HTTP REST binding for catalog
- [Catalog MCP Binding](capabilities/catalog/mcp.md) — JSON-RPC MCP binding for catalog

#### Other Capabilities

- [Order](capabilities/order.md) — Post-checkout order management with fulfillment events and webhooks
- [Identity Linking](capabilities/identity-linking.md) — OAuth 2.0 account linking between platforms and businesses

### Payment Handlers

- [Payment Handler Guide](payment-handlers/guide.md) — Framework for specifying payment handlers
- [Payment Handler Template](payment-handlers/template.md) — Starter template for new handler specifications
- [Tokenization Guide](payment-handlers/tokenization.md) — Guide for building tokenization payment handlers

#### Payment Handler Examples

- [Processor Tokenizer](payment-handlers/examples/processor-tokenizer.md) — Business or PSP runs tokenization and processing
- [Platform Tokenizer](payment-handlers/examples/platform-tokenizer.md) — Platform tokenizes credentials for businesses and PSPs
- [Encrypted Credential Handler](payment-handlers/examples/encrypted-credential.md) — Platform encrypts credentials for business decryption

### Security

- [Message Signatures](security/signatures.md) — RFC 9421 HTTP Message Signatures for authentication and integrity

### Reference

- [Specification Overview](reference/specification-overview.md) — Full protocol specification: governance, negotiation, profiles
- [API Reference](reference/api-reference.md) — Schema reference for all capability data models and types

### Advanced

- [UCP and AP2](advanced/ucp-and-ap2.md) — Integration with Agent Payments Protocol for cryptographic trust
- [Schema Authoring Guide](advanced/schema-authoring.md) — Conventions for authoring UCP JSON schemas
- [Roadmap](advanced/roadmap.md) — Upcoming priorities and future directions

---

## Key Concepts at a Glance

**Protocol version:** `2026-01-11`

**Participants:**
- **Business** — Merchant or service provider implementing the UCP server
- **Platform** — AI agent, assistant, or application acting on behalf of users

**Discovery:** Businesses publish their capabilities at `/.well-known/ucp`. Platforms advertise their profile URI in each request via the `UCP-Agent` header.

**Transports:** REST (HTTP), MCP (JSON-RPC over HTTP), A2A (Agent-to-Agent), Embedded Checkout (postMessage)

**Authentication:** RFC 9421 HTTP Message Signatures using ECDSA (P-256/ES256)

**Versioning:** Date-based (`YYYY-MM-DD`), with capability intersection negotiation

---

## Quick Links

| I want to... | Go to... |
| :----------- | :------- |
| Understand UCP basics | [Getting Started: Overview](getting-started/overview.md) |
| Implement checkout as a business | [Checkout Overview](capabilities/checkout/overview.md) |
| Search products as a platform | [Catalog Search](capabilities/catalog/search.md) |
| Add a payment method | [Payment Handler Guide](payment-handlers/guide.md) |
| Sign HTTP requests | [Message Signatures](security/signatures.md) |
| Add AP2 mandate support | [AP2 Mandates Extension](capabilities/checkout/ap2-mandates.md) |
| Understand the full protocol spec | [Specification Overview](reference/specification-overview.md) |
