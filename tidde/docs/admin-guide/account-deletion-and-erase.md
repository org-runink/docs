---
type: Guide
title: "Account deletion and erase"
description: "How a person deletes their own account from the console, who is refused, what is deleted, what stays and why, and what erasure of storage means."
tags: [tidde, admin, administration, privacy, erase]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 50
resource: "https://docs.runink.org/tidde/docs/admin-guide/account-deletion-and-erase/"
---

# Account deletion and erase

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A person can delete **their own** account from inside the console. This is the in-app deletion that Google Play requires of an app where a Google sign-in creates an account. This page says what the deletion does, who it refuses, what it keeps, and what "erase" means for stored data (`grpc/operators/tidde/internal/console/account_delete.go`).

> **Note:** **Go, being ported to Rust.** Today the Go console serves `POST /api/account/delete`. The Rust console has the route mounted but withheld: it answers 503 until every per-person store has a deleter there (`rust/crates/tidde-console/src/s05_audit_sessions/mod.rs`). See [Console migration to Rust](/tidde/developer-guide/console-rust-migration).

## What the person does

On the account page the person chooses **Delete my account…**, types the e-mail of the account to confirm, and confirms. The caller can delete only their own account: the request is `POST /api/account/delete` with `{"confirmEmail":"..."}`, and the e-mail is taken from the session, never from the body (`flutter/lib/features/auth/views/account_view.dart`). The console must have sign-in configured; with none, there is no account to delete and the answer is 403.

If the typed e-mail does not match, nothing is deleted.

## Who is refused

A refusal deletes **nothing** and says why:

| Who | Why |
| --- | --- |
| the break-glass password administrator | it is not a person's account and cannot be deleted from the app |
| the installation's platform administrator (`TIDDE_PLATFORM_ADMIN`) | name another platform administrator in the install configuration first |
| the only session administrator | make another person a session administrator first |
| a purchaser with a live subscription | end it in Manage billing first |

If a check cannot be read, the answer is 503 and nothing is deleted.

## What happens, in order

1. **Every session of the person ends first.** A session that outlived the deletion could write new rows under the deleted person. If the sessions cannot be ended, nothing is deleted.
2. **Each per-person store deletes the person's rows** through the deleter that store registered. Today these are the personas document, the person's briefs and their appearance as a recipient, brief sends, the brief inbox, the person's seat, their place on the session-administrator list, and the person's home area (chats and Ask history) in the console's root and in the Studio's root. A store added later declares its own deleter; a test fails the build for a store that is neither deleted nor listed as kept with a reason.
3. **Touched tables are compacted**, so the superseded data files are no longer referenced.
4. **Storage erasure** is called last (see below).
5. **The record of the deletion** is written to the audit trail. It names the person by their per-person key (an HMAC of the e-mail under a key from the install's envelope key), never by the e-mail.

The deleters stop at the first failure and say which store failed. The person has been signed out, and the answer lists what was deleted so far. Every deleter is idempotent, so signing in again and retrying finishes the rest.

The answer to a successful deletion reports `deleted` (rows per store), `compaction` (per table), `storageErasure`, the access-grant sentence, and, when storage was not erased, what stays.

## What stays, and why

- **The organisation's access grant.** Who may sign in is the organisation's grant (the allowed e-mails, the approved GitHub access issue, or an instance's user list). Deleting the account does not remove it; the administrator removes it.
- **Records the law or the books need:** the audit chain, subscriptions, subscription admissions, billed agent-run grants, held billing items and periods, marketplace entitlements and Google Play purchases. The audit chain is append-only: removing a record would break every later hash. Earlier records keep the actor as recorded; the deletion's own record names the person only by key.
- **Organisation records** that hold no person's own data, where a person appears only as the actor of an organisational act (who approved a rule, who ran an agent).
- **Sign-in counts**, which carry no person (kept 13 months).

Every kept store is listed in `accountDataKept` with the reason it is kept, and every kept row is sealed at rest under the console's own key.

## Erase, compaction and vacuum

Deleting a row in the store writes a new version; the files that held the old rows remain until they are merged away and vacuumed.

- **Compaction** merges data files and keeps the winning row per key. The console compacts in process, because only it can read its sealed tables. A periodic pass compacts every table the console writes, starting 3 minutes after boot and repeating hourly with jitter (`compactor.go`).
- **Vacuum** deletes the files that a compaction merged away. For tables that hold person rows the retention before a file may be deleted is **24 hours** (`personRowRetention`). Every other table keeps the store's minimum retention. The audit chain is never vacuumed.
- **The erase service.** The console does not hold the storage vacuum credential. Deletes go through the store-side erase service, which holds the vacuum key, deletes after its own checks and audits each request. It is configured by `STORE_ERASE_URL`, `STORE_ERASE_SERVICE_KEY`, `STORE_ERASE_CLAIM_KEY_FILE` and `STORE_ERASE_CLAIM_KID`, plus the mesh identity settings. The four are all-or-none: a partial set refuses to start, so a typo cannot silently fall back. With `STORE_ERASE_URL` unset the console vacuums with its own credential (`compaction_client.go`).
- **Erasing a person's storage history** is a separate call to the erase service scoped to the caller's own owner with a signed claim. **It is not available yet**: until that service is in place the console never claims an erasure it cannot read back. The deletion says so, and two things stay: append-only log entries (the audit chain) and the storage history of the deleted rows, which the store keeps until its own compaction removes them.

## What to tell a person who asks

The rows are deleted now and their sessions are gone. The organisation's access grant stays until an administrator removes it. Financial and audit records stay because they must. Storage history is removed by the store's own compaction and vacuum, at least 24 hours later for person tables, and the platform's storage-erasure service will remove it on demand once it lands.

## Related

- **Identity and the sign-in log**: the sign-in rows of a deleted person are removed too, and the log needs the install's envelope key to compute their key.
