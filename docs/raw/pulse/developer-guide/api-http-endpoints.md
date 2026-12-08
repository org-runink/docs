---
type: API Reference
title: "HTTP endpoints"
description: "Besides gRPC and gRPC-Web, the backend answers a short, fixed list of plain HTTP routes on the same port. None of them is a data API. Campaigns, content, leads, and everything else."
tags: [pulse, developer, api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: developer-guide
x-runink-group: "API Reference"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/api-reference/http-endpoints/"
---

# HTTP endpoints

Besides gRPC and gRPC-Web, the backend answers a short, fixed list of plain
HTTP routes on the same port. **None of them is a data API.** Campaigns,
content, leads, and everything else are gRPC only.

This page describes the backend that is deployed today. The Rust server that
is replacing it serves `GET /health`, `GET /auth/config` and `POST /auth/refresh`;
the other routes are not ported yet, and `POST /auth/google` answers 501 there.

| Route | Auth | Purpose |
| --- | --- | --- |
| `GET /health` | None | Always 200. Body: `{"status":"ok","model_ready":<bool>,"port":<int>}` plus status blocks for `erase`, `call_guard`, `video`, `image_generation`, `speech` and `meta_webhook`. |
| `GET /auth/config` | None | `{"google_client_id":"…","password_auth":<bool>}` for the login screen |
| `POST /auth/google` | None (it is the sign-in) | Exchanges a Google ID token (JSON field `id_token`) for a PULSE session. Same JSON shape as `Login`. A refusal is JSON `{"error": <code>, "message": …}` (plus `"email"` for `not_allowed`), with codes `not_configured` (503), `missing_token` (400), `invalid_token`, `wrong_client`, `email_unverified` (401), `sso_closed` and `not_allowed` (403) and `server_error`. |
| `POST /auth/refresh` | Refresh token | Exchanges a refresh token (JSON field `refresh_token`, at most 16 KiB) for a new pair in the same session. Refused once the session is signed out. |
| `/creatives/<name>`, `/media/<name>` | The owner's session, or a server-signed URL | Generated media, decrypted from the sealed store |
| `GET /podcast/feed.xml` | None, on purpose | The podcast RSS feed that podcast platforms poll. Needs the deployment's public address. |
| `POST /voice/webrtc/offer` | Session | Starts a voice call with the assistant. 503 when calling is not set up. |
| `POST /voice/transcribe` | Session | Audio in, `{"text":"…"}` out |
| `GET /.well-known/agent-card.json` | None | The A2A agent card |
| `/a2a` | Session (bearer header only) | A2A JSON-RPC. See **Calling the API**. |
| `POST /twilio/message` | Twilio signature | Inbound WhatsApp and SMS |
| `POST /inbound/leads/<secret>` (and `OPTIONS`) | The secret in the path; no session, no cookie | A website enquiry becomes a lead. Form-encoded, multipart or JSON, at most 16 KiB. CORS only for the sites listed on the link. See **Website form**. |
| `/site-chat/widget.js`, `/site-chat/v1/<site key>/<action>` | The site key, pinned to the origins the account listed | The website chat widget and its visitor API: a static script and JSON, rate limited, at most 16 KiB a request. Answers 503 until the deployment has its chat limits configured. See **Website chat**. |
| `GET` and `POST /meta/webhook` | `GET`: the verify token. `POST`: the `X-Hub-Signature-256` signature | Meta's notifications (Instagram story mentions, story replies, comments, direct messages). The route exists only while an administrator has armed `PULSE_META_WEBHOOK`; otherwise it answers 404 as if it did not exist. |
| `POST /comms/twilio/status` | Twilio signature | Delivery-status callbacks for messages and calls sent from the Send / Call panel. An unsigned callback is refused and changes nothing. |
| `POST /comms/twilio/inbound` | Twilio signature | Replies to PULSE's SMS sender: STOP and START (and their synonyms) are recorded for the number; other replies are not stored. Refuses everything (503) while no Twilio auth token is set. |
| `POST /pulse/aicall/twilio/answer`, `POST /pulse/aicall/twilio/status` | Twilio signature | An AI call's answer and its final status. |
| `/pulse/aicall/twilio/stream/<token>` | A single-use token | The AI call's audio. |
| `/first-response/unsubscribe/<token>`, `/outreach/unsubscribe/<token>`, `/vendor-pitch/unsubscribe/<token>` | A signed token in the path; public | The one-click unsubscribe link in every first-response acknowledgement, outreach email and vendor-pitch reply. It puts the address on the account's suppression list. |
| `GET /oauth/mail/callback` | The single-use state from the connect link | Google or Microsoft returns here after **Connect Gmail** or **Connect Microsoft 365**. |
| `GET /oauth/social/callback` | The single-use state from `StartSocialConnect` | Meta, Google or LinkedIn returns here after **Connect with Instagram**, **YouTube** or **LinkedIn**; the tokens are sealed and the window shows the result. |
| `GET /oauth/search-console/callback` | The single-use state from `StartSearchConsoleConnect` | Google returns here after **Connect Search Console**. |
| `GET /oauth/google-business/callback` | The single-use state from `StartGBPConnect` | Google returns here after the Google Business Profile connect; the tokens are sealed and the locations are listed. |
| `/loops/v1/report`, `/runs`, `/handoffs`, `/engines` (`GET`), `/controls`, `/handoffs/resolve` | An administrator's bearer session; the reads also accept the operator console's token | The agent-loop interface for operators: the report, runs, hand-offs and engines, and the admin writes that lower a loop's level, pause it or resolve a hand-off. Nothing here can raise a level. |
| anything else | None | Not found (404). The backend serves no web app; PULSE is an Android app. |

Requests with gRPC-Web content types go to the gRPC server before any of these
routes are checked.

There is no `/auth/logout` route and no cookie session: the app keeps its
token in the platform keystore, and a `Cookie` header grants nothing. Sign out
with `IdentityService.Logout`.

The four `/oauth/…/callback` routes are what you register as redirect URIs
in each developer console, under your deployment's public address. The social and Search Console sign-ins are
offered only when that address is https. The public edge routes them to the backend. See **Public address and redirects**.
