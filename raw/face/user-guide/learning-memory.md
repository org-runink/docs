---
type: Guide
title: "What FACE has learned"
description: "The notes FACE keeps from finalised decisions, one persona at a time: read them, correct or delete them, and withdraw them from training."
tags: [face, user, user-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 20
resource: "https://docs.runink.org/face/user-guide/learning-memory/"
---

# LearnedService — FACE's learning memory

## What it is

`LearnedService` is the service behind FACE's shared "What I've learned" page: the notes FACE kept
from finalised decisions, held per persona, that a person can read, correct, delete and withdraw
from training. Every call is scoped to the instance's tenant and to **one** persona, and the
persona is derived from the caller's verified role — a caller cannot name someone else's persona.

## When you would use it, and when you would not

Use it to see what FACE has recorded about the decisions made on your instance, to correct a note
that is wrong, to withdraw one, to record an opt-in or opt-out for training use, and (as an org
admin) to export outcomes as training labels.

Do not use it expecting FACE to answer differently afterwards. The crate states plainly that
`used_in_answers()` is **false**: nothing feeds these notes into answers today. Correcting a note
corrects the record, not the model's behaviour.

## The methods and who may call them

| Method | Required tier | What it does |
|---|---|---|
| `ListPersonas` | any verified role except a supplier | The caller's own personas that have a learning memory; none if there is no note and no tombstone. |
| `ListNotes` | any verified role except a supplier | Live (not tombstoned) notes of one persona, newest first. |
| `CorrectNote` | writer / editor, org admin, or service account | Adds `new_text` as a **new** note and tombstones the old one, in one atomic write. |
| `DeleteNote` | writer / editor, org admin, or service account | Tombstones a note. Idempotent: an already-withdrawn note answers `already_withdrawn` and writes nothing. |
| `SetConsent` | writer / editor, org admin, or service account | Appends an opt-in or a withdrawal to the consent ledger. A record only — it changes nothing about who can see what. |
| `GetConsentStatus` | any verified role except a supplier | Whether the persona opted in, **according to the consent policy of record**. |
| `ExportOutcomes` | org admin only | Exported outcomes as JSON lines of labels and digests. |

Personas in this build: `face` (the application persona — every role derives this) and
`user-supplier` (an external supplier). Their labels on the page are "FACE" and "Supplier".

Field limits taken from the contract: `note_id` 1–256 bytes; `new_text` non-empty and at most
4096 characters; `request_id` on `SetConsent` 1–256 bytes; `at_unix` must not be negative and
must not be in the future; `ExportOutcomes` returns at most **10000** lines, oldest first.

## Turning it on and off

There is no environment variable that switches this service on or off. It is mounted by the FACE
server when it can be built, and two things govern whether it works:

- **The message catalogue.** The service requires fourteen message keys (`svc.learning.*`). If the
  catalogue lacks one, the service is **not mounted** and the server logs:
  `LearnedService is not mounted: the message catalogue lacks a key it requires`.
- **The backing tables.** Notes come from the app root's tenant sub-root. The audit chain, outcome
  log and consent ledger come from the tenant's sealed metastore tables. If those cannot be
  opened, the service falls back to an unwired audit sink and no outcome log, and then **every
  write, export and consent change answers UNAVAILABLE** — nothing is faked.

Two behaviours that act like switches and that you cannot currently change:

- **Raw-text export is deny-by-default.** The consent policy in the mounted configuration is
  deny-all, and FACE's policy says no for every persona, so raw text never leaves on export —
  only labels and digests. Raw text captured at or before a withdrawal is held back even after a
  later opt-in.
- **`GetConsentStatus` stays UNAVAILABLE.** The policy of record is not wired, and a ledger read
  is not a policy. The service will never report "not opted in" by guess.

What a user controls: reading their persona's notes, correcting them, deleting them, and
recording consent. A user controls neither the retention of a note nor what gets learned in the
first place — notes are appended at decision time.

## What it stores, and where — and whether it is encrypted

- **Notes** live in the per-(tenant, persona) knowledge table of the app filesystem, one sealed
  table per scope, at `var/lib/knowledge.<account>.<persona>` under the app root. Rows are
  append-only. **Every row is sealed with the application's own key; there is no plaintext
  mode.** A handle is bound to exactly one scope and no method can name another.
  The tenant part of the scope is the instance tenant, normalised: lowercased, every other
  character turned into `-`, trimmed, at most 48 characters. If it cannot be normalised the scope
  is invalid and every call fails rather than writing to another account.
- **A note is never edited in place.** A correction is a new note plus a tombstone for the old
  one, written atomically. A delete is a tombstone only. Tombstones are applied on every read, so
  a tombstoned note is never listed, never used and never exported.
- **Nothing is ever deleted by forget or edit.** Erasing the whole scope is a separate operation.
- **Confidence** on a note, when present, is computed on read — the 95% Wilson lower bound of
  supporting sources over all sources, decayed by half-life (60 days for a fact, 120 for a
  capability, 180 for a pitfall). It is absent when not measured, never defaulted.
- **Outcomes, consent events and the audit chain** are append-only tables of the tenant's sealed
  metastore: outcomes plus outcome tombstones, a consent-events table, and an audit table where
  each record is one hash-chained row. Nothing in this path calls a delete, and no payload is
  logged.
- **Audit is recorded as ids only** — no note text. **Every write is audited first: no audit row,
  no write.**
- **Logs** carry ids and counts, never statements.

## Failure modes you will actually hit

The service holds no English text of its own; the wire message is rendered from the catalogue.
The exact strings:

| Condition | gRPC code | Message |
|---|---|---|
| No verified session | `UNAUTHENTICATED` | `authorization token is not provided` |
| Session names no subject | `UNAUTHENTICATED` | `the session names no subject` |
| Role may not read | `PERMISSION_DENIED` | `this role may not read the learning memory` |
| Role may not correct/delete | `PERMISSION_DENIED` | `correcting or deleting a note needs the editor or admin role` |
| Supplier account | `PERMISSION_DENIED` | `RBAC: a supplier's account reaches only the supplier portal on this instance` |
| Export without admin | `PERMISSION_DENIED` | `exporting needs the admin role` |
| Raw text without consent | `PERMISSION_DENIED` | `raw text is not recorded without consent` |
| Not the caller's persona | `NOT_FOUND` | `unknown persona` |
| No live note with that id | `NOT_FOUND` | `no such note` |
| Malformed field | `INVALID_ARGUMENT` | `invalid {field}` |
| Idempotency key reused with other content | `ALREADY_EXISTS` | `{what} already holds different content; the first one stands` |
| Store, outcome log, ledger or policy unreachable | `UNAVAILABLE` | `the learning memory is unavailable; nothing was changed` |
| Audit row could not be appended | `UNAVAILABLE` | `the audit record could not be written; nothing was changed` |
| A blocking task died | `UNAVAILABLE` | `the request did not complete` |

Other things you will meet:

- **A persona that is not yours answers `NOT_FOUND` and reveals nothing about it** — it is not a
  separate "forbidden" answer, on purpose.
- **`outcome_audited: false`** on a successful `CorrectNote`, `DeleteNote` or `SetConsent` means
  the write stands but its outcome audit row could not be appended. The operation is not rolled
  back; investigate the audit chain.
- **`ExportOutcomes` returning fewer lines than you expect.** The response counts what was left
  out: `refused_tombstoned` (evidence reference is tombstoned), `over_cap` (beyond 10000) and
  `unencodable`.
- **An empty note list is never a read failure.** A list that could not be read is an error, never
  an empty list.

## What it does NOT do

- It does **not** feed notes back into FACE's answers. `used_in_answers()` is false today.
- It does **not** edit a note in place, and it does **not** hard-delete one — correction and
  deletion are new rows plus tombstones.
- It does **not** list, use or export a tombstoned note.
- It does **not** export raw text. Labels and digests only, under a deny-by-default consent
  policy; FACE's policy says no for every persona.
- It does **not** let any caller reach another caller's persona, and a supplier reaches none of
  these methods.
- `SetConsent` does **not** change any permission or visibility — it only appends a record.
- `GetConsentStatus` does **not** guess: until the policy of record is wired it answers
  `UNAVAILABLE`, never "not opted in".
- It does **not** write anything if the audit row cannot be written first.
- It does **not** emit any text a person reads from the crate itself; all of it comes from the
  message catalogue, so a missing key means the service is absent rather than silent.

<!--
Sources (file:line), all read on 2026-12-13:
- face/grpc/api/proto/semantics/v1/learned.proto:7-33 (what it is, scope, what is never done, the
  error list), :34-69 (the seven RPCs and their required roles), :71-93 (LearnedPersona,
  LearnedNote incl. optional confidence "never a default"), :95-182 (field limits: note_id 1-256,
  new_text <= 4096, request_id 1-256, at_unix not negative/future, outcome_audited,
  already_withdrawn, duplicate), :171-182 (ExportOutcomes cap 10000, refused_tombstoned, over_cap,
  unencodable; raw text only if the policy allows, "FACE's never does")
- face/rust/crates/face-svc-learning/src/lib.rs:5-26 (over Barn and the sealed per-(tenant,persona)
  knowledge table; the rules the tests pin; audited as ids only; deny-by-default export;
  used_in_answers() is false)
- face/rust/crates/face-svc-learning/src/mount.rs:4-16 (what is wired and what is not: DenyAllConsent,
  the sealed Barn tables, the UnwiredAudit fallback making every write UNAVAILABLE,
  GetConsentStatus stays UNAVAILABLE), :43-52 (UnwiredAudit), :54-71 (normalize_account: lowercase,
  other chars to '-', trimmed, max 48, empty = every call fails)
- face/rust/crates/face-svc-learning/src/persona.rs:17-30 (APP_PERSONA "face", SUPPLIER_PERSONA
  "user-supplier", derivation from role), :32-39 (labels "FACE" / "Supplier")
- face/rust/crates/face-svc-learning/src/error.rs:8-37 (the fourteen message keys), :39-57
  (required_keys = what the boot checks the catalogue for)
- face/rust/crates/face-svc-learning/src/barn.rs:4-5 (four append-only tables, nothing deletes,
  no payload logged), :46 (outcomes + outcome_tombstones), :133 (consent_events), :174-177
  (audit = one hash-chained row per record)
- face/rust/crates/face-svc-learning/src/handle_store.rs:4-17 (NoteStore over the sealed handle;
  correction = note + tombstone in one put; tombstone is a typed row)
- face/metadata/seed/messages-en.json:10-23 (the exact English text of every svc.learning.* key)
- face/rust/crates/face-rbac/src/learning_tiers.tsv:4-10 (method -> tier: write / admin / any)
- face/rust/crates/face-server/src/app.rs:7 (mounted services), :69, :195-204 (mount, and the
  "not mounted: the message catalogue lacks a key it requires" log line)
- store/rust/knowledge/src/lib.rs:4-27 (one sealed appfs table per scope at
  var/lib/knowledge.<account>.<persona>, append-only rows, confidence = Wilson lower bound with
  60/120/180-day half-lives, "every row is sealed by the app's appfs key (there is no plaintext
  mode)", a handle cannot name another scope, logs carry ids and counts never statements)
- store/rust/knowledge/src/handle.rs:44 (every row sealed with the app's key)
Not verified: that LearnedService is mounted and reachable on any particular instance; nothing
here was executed.
-->
