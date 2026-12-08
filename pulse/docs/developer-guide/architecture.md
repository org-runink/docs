---
type: Architecture
title: "Architecture"
description: "Developer and administrator overview of how PULSE is built: the app, the backend, the sealed store, app metadata, models, connections, the two API packages and the chain every call goes through."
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

This page describes how PULSE is built, for administrators and developers: the app, the backend that serves it, the store that holds its data, the models and shared services it relies on, and how a call travels through them.

## The parts

| Part | What it does |
| --- | --- |
| **The app** | A Flutter app, in English, Spanish, French and Portuguese. Android is the app that is built (Android is the platform for the current release). There is no web app. It talks to the backend over gRPC and keeps its sign-in token in the platform keystore. |
| **The backend** | One server per deployment, on one port: gRPC for the app and API clients, plus a few plain HTTP routes (health, media, sign-in and OAuth callbacks, the website form and website chat, the podcast feed). The backend deployed today is the Go server, which is frozen. A Rust server with the same contract is replacing it one package at a time. See **The move to Rust**. |
| **The store** | Every table, account, session and media file, sealed under PULSE's own key on the platform's object store. There is no database. One writer, so one backend instance per deployment. |
| **App metadata** | The app's labels, sentences and menus (the text a person reads), stored as tables in the same store and read by the app while it runs, per area and language. See **App text and labels**. |
| **The models** | The platform's own inference: open-weight models on Runink's own servers. PULSE calls no outside AI service. See **Sovereign inference**. |
| **Speech and lip-sync** | The platform's shared text-to-speech, speech-to-text and lip-sync services. PULSE embeds no speech engine. |
| **The web reader** | The platform's shared crawler reads public pages for check-ups, leads and market signals, with one identity and robots.txt obeyed. See **Web reading settings**. |
| **Connections** | The customer's own accounts (Instagram, YouTube, LinkedIn, Google, Microsoft 365, HubSpot, a website repository and others), each with the customer's own grant. Tokens are sealed. |
| **TIDDE** | Runink's platform runs the deployment: it installs PULSE, keeps the accounts and the subscription, and provides the shared services above. |

## The API: two packages

- **`pulse.v1`** is what the app uses today: the services the app uses, served by the Go backend and the Rust server as it replaces it.
- **`pulse.crm.v1`** is the CRM and marketing automation: pipeline, inbound triage, channels and email deliverability, journeys, autonomy levels and the kill switch, spend control, attribution, experiments and presence. Its services are built in the Rust server and have screens in the app, but the Go backend does not serve them, and the app says "Not available on this server yet" where they would show data. See the **API reference**.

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

## App text and labels

PULSE keeps the text a person reads (labels, sentences, menus, value statements and the four languages) as **app metadata in BARN**, the platform's storage engine, not in the app's code. Each area of the app has its own table, `meta_<area>_strings`; a row is one text key with its English, Spanish, French and Portuguese values. All of the tables are written in one table group, one commit per area, by ordered migration steps that run once each, so a change is applied whole or not at all.

How it is built:

1. **Seeds**: the text is generated from the app's translation files into `appmeta/seed/<area>.toml`, every area and key in each language, checked byte for byte against the source.
2. **Loader**: the `pulse-appmeta` crate loads each seed as one migration step into BARN. A step that fails writes nothing, a second run changes nothing, and data from a newer version is refused.
3. **Read service and client**: a read-only service serves one area in the language asked for, with a version tag so the app can cache and revalidate; the app keeps the last text it received on the device. Only a short bootstrap set (about ten words: connecting, retry, cannot reach the server) stays in the app, so it can say something when it has nothing else.
4. **Ratchet**: a check counts the text still baked into the app and fails if the count rises; it can only go down.

Status: seeds, the loader and the ratchet are merged. The read service and the app client are in review, and the app still shows its bundled translations until each area is switched over. No user data is ever in a seed or in the app: metadata is product text only.

## Where data lives

- **All PULSE data** is in its sealed store. Credential and personal fields are sealed a second time, column by column, before they are written.
- Deleting an account deletes its rows in the tables the deployed server owns. The newer CRM and marketing tables are being wired to the same delete and export path, with tests, before the Rust server serves them. See **Delete your account**.

Configuration, switches and operations are in the
**Admin guide**; the API and extension points in the
**Developer guide**.
