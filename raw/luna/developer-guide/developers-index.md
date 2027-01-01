---
type: Guide
title: "Developer guide"
description: "The developer view of Runink LUNA: one gRPC contract (luna.v1) between the Android app and the Rust server, with per-account scoping, streamed model work, judged proposals and confirm-first writes."
tags: [luna, developer, developer-reference]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Developer Reference"
x-runink-order: 5
resource: "https://docs.runink.org/luna/developer-guide/developers-index/"
---

# Developer guide

Runink LUNA's API is one typed gRPC contract, `luna.v1`, between the Android app and the Rust server on Runink's
infrastructure. It is built so a client cannot get the important things wrong: every call is scoped to the signed-in
account, anything a model proposes comes back with a verdict, and nothing is written without an explicit call from the
person. This guide explains the concepts; the [API services](/luna/developer-guide/developers-api-reference) page lists every call.

## The shape of the system

LUNA is a **Rust** server (`luna-server`) and one **Flutter** app for Android, published on Google Play. They speak
gRPC over one contract, `luna.proto`. All application state lives in BARN, Runink's storage engine, and every model
runs on Runink's own inference. See [LUNA architecture](/luna/developer-guide/architecture).

## API concepts

- **gRPC, package `luna.v1`.** The app speaks HTTP/2 gRPC over TLS. There is no REST API. Every service and call is listed in [LUNA API services](/luna/developer-guide/developers-api-reference).
- **Sessions.** The app signs in with a Google ID token and gets a session token that lasts 12 hours. Every other call carries it as a bearer token. The account is the Google account itself (its subject id), not the email address. Signing out ends the session on every server replica.
- **Open sign-up.** Any Google account with a verified email can sign in; Google Play manages who gets the app. A blocked account is refused and its sessions end.
- **Per account, always.** Every read and write is scoped to the session's account. No call can name another person.
- **The plan.** `WhoAmI` tells the app whether the account is `free` or `paid`. A call the plan does not include is refused with a plain reason. A free account is read-only 14 days after LUNA first sees it; a read-only account can still read everything, forget what Luna remembers, buy Luna Plus and erase its data.
- **Streaming for model work.** Calls that wait on a model stream progress as reasoning beats and put the result on the final message. A stream that ends with no result is a failure, never an empty success.
- **Proposals carry a verdict.** Anything a model proposed that a person might act on comes back with the outcome of its check (agreed, withheld, or not verified) and a short notice in Luna's own words.
- **Confirm first.** A change proposed in chat comes back as a pending action, applied only by a confirm call that carries its id.
- **Nothing is written by a model.** Writes happen only through explicit calls the person triggered: save a plan, log a set, confirm a pending change.
- **Metric on the wire.** Units are a display choice. Zero on a body reading means "not reported".
- **Localised fixed texts.** Refusals and fixed sentences follow the request's language.
- **App text from the server.** Labels and menus come from `MetaService` as versioned, cacheable rows.

## Where to go next

- [LUNA API services](/luna/developer-guide/developers-api-reference): every `luna.v1` service and call, the plan gates and the errors.
- [LUNA data model](/luna/developer-guide/developers-data-model): the per-account records and the rules that keep them honest.
- [LUNA architecture](/luna/developer-guide/architecture): the app, the on-device model, the server and the safety layer.

## Licence

LUNA is proprietary software (`LicenseRef-Runink-Proprietary`). The source is not public, and the API serves the
LUNA app.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).
