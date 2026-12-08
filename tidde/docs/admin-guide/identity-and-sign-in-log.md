---
type: Guide
title: "Identity and the sign-in log"
description: "How people sign in to the console, the per-person key that stands in for an e-mail address, and the one sign-in log every Runink app writes to."
tags: [tidde, admin, administration, identity, sign-in]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/admin-guide/identity-and-sign-in-log/"
---

# Identity and the sign-in log

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

This page is the administrator's view of sign-in. **Sign in** in the User Guide covers what a person sees. Here: which providers the console offers, how a person is recorded without an e-mail address, what the sign-in log holds, and how FACE, PULSE and LUNA report into it.

## Sign-in providers

The console offers up to two ways in, decided by install configuration (`rust/crates/tidde-console/src/s00b_auth_tenancy/authcfg.rs`):

| Provider | Turned on by | Notes |
| --- | --- | --- |
| **Google sign-in** | the console's Google client id (`CONSOLE_GOOGLE_CLIENT_ID`, else `GOOGLE_CLIENT_ID`) and `OIDC_ISSUER` | the Google credential is verified locally against the issuer's published keys; the e-mail must be verified by Google |
| **Administrator password** (break-glass) | `CONSOLE_ADMIN_PASSWORD` (user name `CONSOLE_ADMIN_USERNAME`, default `admin`) | compared in constant time; for the person who must get in when Google is not available |

Who may sign in with Google is a list: `CONSOLE_ALLOWED_EMAILS`, otherwise a hosted domain, otherwise nobody. An unset list refuses everyone rather than admitting everyone (`authcfg.rs`, `email_allowed`).

`CONSOLE_REQUIRE_SIGN_IN=true` makes the console require sign-in even before a provider is configured.

### Bot defence

The password route can be put behind reCAPTCHA: set `RECAPTCHA_SITE_KEY` with `RECAPTCHA_SECRET_KEY` (classic) or `RECAPTCHA_API_KEY` with a project (Enterprise). A bot must clear it before the credential is even compared. If these are not set, bot defence is off and the console says so (`s00b_auth_tenancy/recaptcha.rs`).

### Sessions

A session is a server-side record in the console's sealed store. The cookie, `core_console_session`, is an opaque id that is checked against the store on every request. It is `Secure`, `HttpOnly`, `SameSite=Lax` and lasts 12 hours. A revoke reaches every replica within about 4 seconds (`s00b_auth_tenancy/sessions.rs`, `handlers.rs`).

- `POST /auth/logout` ends the caller's session.
- `POST /api/sessions/revoke-all` ends every session of one person: your own by default, or another person's with `{"subject":"..."}` when you are a session administrator.

### Platform administrators

`TIDDE_PLATFORM_ADMIN` names the platform administrator. An identity on any of the other administrator lists (`TIDDE_RUNNER_ADMINS`, `TIDDE_INTELLIGENCE_ADMINS`, `TIDDE_CONNECTION_ADMINS`, `CONSOLE_AGENT_ADMINS`, `CONSOLE_INSTANCE_ADMINS`, `CONSOLE_SESSION_ADMINS`, `TIDDE_SKILL_ADMINS`) is treated as platform too. An unset list names nobody. The lists are read on every request, so removing a name takes effect at that person's next request.

## The per-person key

The sign-in log never stores an e-mail address. A person is recorded by a **per-person key**: 32 hexadecimal characters computed as the HMAC-SHA256 of the lower-cased, trimmed e-mail address under a key derived from the install's envelope key (`TIDDE_ENVELOPE_KEK`) with HKDF-SHA256 (`rust/crates/tidde-personkey/src/lib.rs`).

- **Stable:** the same person always gets the same key, so their attempts can be followed.
- **Non-reversible:** the key cannot be turned back into an address without guessing the address and having the install's key.
- **Per app:** each app derives its own key from its own label, so the same person has a different key in the console, FACE, PULSE and LUNA. The apps cannot be joined on it (`rust/crates/tidde-signinlog/src/lib.rs`, `subject_key`).
- **Needs the key:** with no `TIDDE_ENVELOPE_KEK` set there is no key, and the console cannot compute the key it needs to delete a person's rows (see [Account deletion and erase](/tidde/admin-guide/account-deletion-and-erase)).

## The sign-in event

Every app emits the same one-line JSON event for every sign-in attempt. The fields:

| Field | Meaning |
| --- | --- |
| `msg` | always `signin` |
| `v` | version, `1` |
| `ts` | UTC time, millisecond precision |
| `app` | `tidde-console`, `face`, `pulse`, `luna` or `tidde-identity` |
| `method` | `google_sso`, `password`, `password_2fa`, `break_glass`, `service_account`, `session_refresh` or `token_exchange` |
| `outcome` | `ok`, `denied` or `error` |
| `reason` | one of a closed set, for example `ok`, `not_granted`, `grant_expired`, `bad_token`, `bad_password`, `mfa_required`, `mfa_failed`, `captcha`, `password_disabled`, `store_unavailable`, `verifier_unavailable`, `account_deleted`, `revoked`, `rate_limited` |
| `subject` | the per-person key (32 hex) |
| `client` | `web`, `android`, `ios`, `cli` or `unknown` |
| `rid`, `sid`, `amr` | a request id, a session id hash (64 hex) and the authentication method |

There is **no e-mail address and no IP address** in the event. The check is enforced when the event is built: a value that looks like an e-mail address (contains `@` or `%40`) or an IP address (IPv4, IPv6 or with a port) is refused, as is any value outside the closed sets (`rust/crates/tidde-signinlog/src/validate.rs`).

## The sign-in log

The console keeps two tables (`s00b_auth_tenancy/signins.rs`):

- **Events:** one row per attempt, the event as sent, append-only.
- **Counts:** per app, method, outcome and day, with no person on them, plus the time each app's last event arrived.

### Retention

| What | Kept for |
| --- | --- |
| a successful sign-in | 24 hours |
| break-glass, service-account, and every denied or error row | 30 days |
| the counts | 13 months |

A person's rows are also removed when their account is deleted.

### Read the log

`GET /api/signins` serves the page. Only the platform administrator or a session administrator may read it. Filters are query parameters: `app`, `method`, `outcome` and `since` (hours, at most 720, which is the default). The answer holds:

- `apps`: for each app, whether it is reporting. An app with no event for 24 hours is "not reporting".
- `events`: the newest rows first, at most 500, with `truncated` set when there were more.
- `counts`: daily counts, newest day first.
- `retention`, `methods` and `outcomes`: the values above, for the page to label.

## How FACE, PULSE and LUNA report

The console writes its own events directly. FACE, PULSE and LUNA send **signed batches** to `POST /identity/signin-events`. This is the one append door.

A batch is a token of four dot-separated parts, `sl1.<kid>.<payload>.<signature>`:

- `kid` is `signin-<app>`: the sending app's key name. **The app of every event is taken from the key, never from the body.** An event whose app differs from the signing key's is refused.
- The signature is Ed25519 over the first three parts.
- The payload holds an issue time, a nonce of 32 hex characters and 1 to 100 events.
- A batch is accepted for 300 seconds after its issue time and not more than 30 seconds before it. A nonce is remembered, so a replayed batch is refused.
- The token is at most 128 KiB.

### The sender keyset

The console holds only the senders' **public** keys, read from the directory `/etc/runink/signin-keys` (the `tidde-signin-keys` ConfigMap, optional). Each sender app has `signin-<app>.pub` (standard base64 of the 32-byte key) and optionally `signin-<app>.previous.pub`. To rotate, publish the new key as current and keep the old one as `.previous` until every batch signed with it has aged out. A key file with a problem leaves that sender out and is named, not silently ignored. If the directory is not mounted, no app can report and its tile shows "not reporting".

## Who is a member

Which person belongs to which purchaser account is a separate file that the console produces for the apps: `accounts.json`, projected as a read-only ConfigMap at `/etc/runink/accounts` and named by `RUNINK_ACCOUNTS_FILE`. It maps a member to an account and each account to its plan (`grpc/operators/tidde/internal/accountfile/accountfile.go`). The apps read it to decide what a signed-in person may use.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Nobody can sign in with Google | `CONSOLE_ALLOWED_EMAILS` (or the hosted domain) is empty, the client id or `OIDC_ISSUER` is missing, or Google could not be reached |
| The log page answers 403 | the signed-in person is neither the platform administrator nor a session administrator |
| The log page answers 503 | the sign-in tables could not be read; check the console's store |
| An app shows "not reporting" | the sender key is missing from the keyset, the app has not sent for 24 hours, or its batches are refused (stale, replayed, or an app/key mismatch) |
| Subjects are empty | `TIDDE_ENVELOPE_KEK` is not set |
