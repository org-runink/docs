---
type: Guide
title: "Developer guide"
description: "Public-safe developer guide: what can be built on LUNA, the API concepts and the data model."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 5
resource: "https://docs.runink.org/luna/docs/developers/"
---

# Developer guide

LUNA has no public API for third parties yet; this page explains the concepts behind the API its own app uses.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.

> **Note:** **What exists today.** LUNA has no public API keys, SDK, plugin system or
> extension points for third parties. Its API is used by the LUNA app itself,
> and access is for approved accounts only. This guide explains the concepts
> behind it so that the design is clear; it will grow when outside developers
> can build on LUNA.

## The shape of the system

LUNA is a **gRPC** backend and one **Flutter** app that builds Android and iOS
(and a test-only web build). The Rust server is the one that serves new work; the first, Go implementation is frozen as a reference until the cut-over, and the API is the same. See [LUNA architecture](/luna/developer-guide/luna-architecture).

## API concepts

- **gRPC, package `luna.v1`.** Native clients use HTTP/2 gRPC; the test web build uses gRPC-Web. There is no REST API. The services and their calls are listed in [LUNA API services](/luna/developer-guide/luna-api-services); the totals are not repeated here, so they cannot go stale.
- **Sessions.** A client signs in with a Google ID token and gets a session token that lasts 12 hours. Every other call carries it as a bearer token. Signing out, or losing approval, ends the session. There are no passwords.
- **Per account, always.** Every read and write is scoped to the session's account. No call can name another person.
- **The plan.** `WhoAmI` tells the app whether the account is on the free tier or the paid plan. A call the plan does not include is refused with a plain reason. A free account is read-only 14 days after the account is first seen by LUNA, and a read-only account can still read everything, forget what Luna remembers, and erase its data.
- **Streaming for anything that waits on a model.** Such calls stream progress and put the result on the final message. A stream that ends with no result is a failure, never an empty success.
- **Proposals carry a verdict.** Anything a model proposed that you might act on comes back with the outcome of its check (agreed, withheld, or "not verified").
- **Confirm first.** A change proposed in chat comes back as a pending action. It is applied only by a confirm call that carries its id, or an explicit yes on the next turn.
- **Metric on the wire.** Units are a display choice only. Zero on a body reading means "not reported", never zero.
- **Nothing is written by a model.** Writes happen only through explicit calls the person triggered (save a plan, log a set, confirm a pending change).
- **Localised fixed texts.** Refusals and fixed sentences come in English, Spanish, French and Portuguese.

## Where to go next

- [LUNA API services](/luna/developer-guide/luna-api-services): the luna.v1 services, their calls, the plan gates and the errors.
- [LUNA data model](/luna/developer-guide/luna-data-model): the per-account records and the rules that keep them honest.
- [LUNA architecture](/luna/developer-guide/luna-architecture): the app, the on-device model, the backend and the safety layers.

## Licence

LUNA is proprietary software (`LicenseRef-Runink-Proprietary`). The source is
not public.
