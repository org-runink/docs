---
type: Architecture
title: "Architecture"
description: "For administrators and developers: the parts of PULSE and how they fit."
tags: [pulse, developer, architecture]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 1
resource: "https://docs.runink.org/pulse/docs/architecture/"
---

# Architecture

For administrators and developers: the parts of PULSE and how they fit.

## The parts

| Part | What it does |
| --- | --- |
| **The app** | A Flutter app, in English, Spanish, French and Portuguese. Android is the app that is built (Android is the platform for the current release). There is no web app. It talks to the backend over gRPC and keeps its sign-in token in the platform keystore. |
| **The backend** | One server per deployment, on one port: gRPC for the app and API clients, plus a few plain HTTP routes (health, media, sign-in and OAuth callbacks, the website form and website chat, the podcast feed). The backend deployed today is the Go server, which is frozen. A Rust server with the same contract is replacing it one package at a time. See **The move to Rust**. |
| **The store** | Every table, account, session and media file, sealed under PULSE's own key on the platform's object store. There is no database. One writer, so one backend instance per deployment. |
| **The models** | The platform's own inference: open-weight models on Runink's own servers. PULSE calls no outside AI service. See **Sovereign inference**. |
| **Speech and lip-sync** | The platform's shared text-to-speech, speech-to-text and lip-sync services. PULSE embeds no speech engine. |
| **The web reader** | The platform's shared crawler reads public pages for check-ups, leads and market signals, with one identity and robots.txt obeyed. See **Web reading settings**. |
| **Connections** | The customer's own accounts (Instagram, YouTube, LinkedIn, Google, Microsoft 365, HubSpot, a website repository and others), each with the customer's own grant. Tokens are sealed. |
| **TIDDE** | Runink's platform runs the deployment: it installs PULSE, keeps the accounts and the subscription, and provides the shared services above. |

## The API: two packages

- **`pulse.v1`** is what the app uses today: 61 services, served by the deployed backend.
- **`pulse.crm.v1`** is the CRM and marketing automation: pipeline, inbound triage, channels and email deliverability, journeys, autonomy levels and the kill switch, spend control, attribution, experiments and presence. Its 11 services are built in the Rust server and have screens in the app, but the deployed backend does not serve them yet, and the app says "Not available on this server yet" where they would show data. See the **API reference**.

## Every call goes through the same chain

Every gRPC call is checked for **authentication and authorization**. Every method needs a valid session
except sign-in and the model status; the caller's role is checked against each
method on every call. A method that has no row in the role table is refused for everyone, an administrator included.
In the Rust server a per-caller rate limit runs before authentication.

## From proposal to action

1. An agent proposes work (a plan, a post, a reply, a lead) from measured inputs.
2. The **plan gate** and the shared safety rules check it before it is kept.
3. A person approves it (**Drafts, approval and publishing**).
4. It goes out only if the administrator armed that channel (**Switches**).

For the CRM and marketing services the last two steps are the **autonomy level** and the kill switch: every outward act (send, post, call, spend) passes the kill switch, the level, the brand and legal guardrails, consent, the caps and an audit record, and by default every outward act waits for a person. See **Autonomy levels and the kill switch**.

## The move to Rust

PULSE's server is being rewritten in Rust, one package at a time, and the Rust server will replace the Go server. The wire contract does not change: the protos are the same and additive only. The Go server stays frozen as the reference that each Rust package is proved equal to, and is deleted at the cut-over. Where the Go behaviour had a security-relevant quirk, the Rust default is the hardened behaviour. Examples: a public method is matched by its exact name, not a prefix; a role word is read as ASCII only; a set but unsupported control makes the server refuse to start instead of being ignored; TLS is the default and plaintext is an explicit loopback development flag. Until the cut-over, what a deployment runs is the Go server.

## Where data lives

- **All PULSE data** is in its sealed store. Credential and personal fields are sealed a second time, column by column, before they are written.
- Deleting an account deletes its rows in every table that holds a person's data. See **Delete your account**.

Configuration, switches and operations are in the
**Admin guide**; the API and extension points in the
**Developer guide**.
