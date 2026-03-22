---
title: SDK 功能
description: TypeScript、Go 和 Python SDK 的功能对等情况
---

# SDK 功能

本页面跟踪各 SDK（TypeScript、Go、Python v2）中已实现的功能。

## 核心

| 组件 | TypeScript | Go | Python |
|-----------|------------|-----|--------|
| 服务端 | ✅ | ✅ | ✅ |
| 客户端 | ✅ | ✅ | ✅ |
| 促进者 | ✅ | ✅ | ✅ |

### HTTP 框架集成

| 角色 | TypeScript | Go | Python |
|------|------------|-----|--------|
| 服务端 | Express, Hono, Next.js | Gin | FastAPI, Flask |
| 客户端 | Fetch, Axios | net/http | httpx, requests |

## 网络

| 网络 | TypeScript | Go | Python |
|---------|------------|-----|--------|
| evm (EIP-155) | ✅ | ✅ | ✅ |
| svm (Solana) | ✅ | ✅ | ✅ |
| stellar | ✅ | ❌ | ❌ |
| aptos | ✅ | ❌ | ❌ |

## 机制

| 机制 | TypeScript | Go | Python |
|-----------|------------|-----|--------|
| exact/evm (EIP-3009) | ✅ | ✅ | ✅ |
| exact/svm (SPL) | ✅ | ✅ | ✅ |
| exact/stellar (Soroban) | ✅ | ❌ | ❌ |
| exact/aptos (Fungible Assets) | ✅ | ❌ | ❌ |

## 扩展

| 扩展 | TypeScript | Go | Python |
|-----------|------------|-----|--------|
| bazaar（服务端） | ✅ | ✅ | ✅ |
| bazaar（促进者客户端） | ✅ | ✅ | ✅ |
| sign-in-with-x | ✅ | ❌ | ❌ |
| payment-identifier | ✅ | ✅ | ✅ |

## 客户端钩子

| 钩子 | TypeScript | Go | Python |
|------|------------|-----|--------|
| onBeforePaymentCreation | ✅ | ✅ | ✅ |
| onAfterPaymentCreation | ✅ | ✅ | ✅ |
| onPaymentCreationFailure | ✅ | ✅ | ✅ |
| onPaymentRequired (HTTP) | ✅ | ❌ | ❌ |

## 服务端钩子

| 钩子 | TypeScript | Go | Python |
|------|------------|-----|--------|
| onBeforeVerify | ✅ | ✅ | ✅ |
| onAfterVerify | ✅ | ✅ | ✅ |
| onVerifyFailure | ✅ | ✅ | ✅ |
| onBeforeSettle | ✅ | ✅ | ✅ |
| onAfterSettle | ✅ | ✅ | ✅ |
| onSettleFailure | ✅ | ✅ | ✅ |
| onProtectedRequest (HTTP) | ✅ | ✅ | ❌ |

## 促进者钩子

| 钩子 | TypeScript | Go | Python |
|------|------------|-----|--------|
| onBeforeVerify | ✅ | ✅ | ✅ |
| onAfterVerify | ✅ | ✅ | ✅ |
| onVerifyFailure | ✅ | ✅ | ✅ |
| onBeforeSettle | ✅ | ✅ | ✅ |
| onAfterSettle | ✅ | ✅ | ✅ |
| onSettleFailure | ✅ | ✅ | ✅ |

## 扩展钩子

| 钩子 | TypeScript | Go | Python |
|------|------------|-----|--------|
| enrichDeclaration | ✅ | ✅ | ✅ |
| enrichPaymentRequiredResponse | ✅ | ❌ | ❌ |
| enrichSettlementResponse | ✅ | ❌ | ❌ |

## HTTP 服务端功能

| 功能 | TypeScript | Go | Python |
|---------|------------|-----|--------|
| dynamicPayTo | ✅ | ✅ | ✅ |
| dynamicPrice | ✅ | ✅ | ✅ |
| paywall（浏览器 UI） | ✅ | ✅ | ✅ |
