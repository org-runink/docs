---
type: Guide
title: "Sealing and keys"
description: "Everything BARN stores is encrypted before it reaches the disk or the object store. There is no switch to turn this off. This page says what is sealed, how a sealed object is tied to its place, how to rotate a key, and what an"
tags: [barn, developer]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: barn
x-runink-guide: developer-guide
x-runink-group: "Tables and Storage"
x-runink-order: 190
resource: "https://docs.runink.org/barn/developer-guide/sealing-and-keys"
---


# Sealing and keys

Everything BARN stores is encrypted before it reaches the disk or the object store. There is no switch to turn this off. This page says what is sealed, how a sealed object is tied to its place, how to rotate a key, and what an operator can still see without a key.

This page contains no key material and shows none. It describes the contract, not the keys.

## The rule

Encryption at rest is unconditional (`CLAUDE.md` of the store repository, "Invariants"). If no key is available, the process refuses to start or the root refuses to mount. It never falls back to plaintext.

In the Rust `appfs` crate:

- No key is `Error::Key`, with the text `appfs: refusing to mount without at-rest encryption`.
- A file that does not start with the appfs header is refused as not sealed (`Error::NotSealed`).
- An object that opens under another key, at another path, or after tampering is refused (`Error::Open`).

## Envelope sealing (FormatV2)

Each object is sealed with envelope encryption, format version 2:

1. A fresh data key is made for the object. The object is encrypted with it using AES-256-GCM.
2. The data key is wrapped by the key-encrypting key (the KEK). The wrapped key is stored with the ciphertext, so the object is self-contained.
3. The blob records which KEK wrapped it, so the right key is chosen on read, including during a rotation.

The KEK is 32 bytes, supplied base64-encoded. For data sealed by the client (appfs and the object store client), the object server never sees a plaintext data key or the KEK: it stores sealed bytes.

## One key per app

You give a deployment one KEK. Each app gets its own key, derived from it with HKDF-SHA256 and the app name. The consequence: a blob, or a derived key, from app A opens nothing of app B.

Tenants share their app's key. They are separated by the authenticated context below, not by a different key.

## What an object is bound to

Sealing also authenticates where the object lives. The authenticated data (AAD) of an object is built from a fixed domain label plus its place:

| Layer | Bound to |
| --- | --- |
| appfs | the app and the full key, which starts with `<app>/` and includes `tenants/<t>/` for a tenant root |
| object store client | the bucket and the key |

The result: an object copied to another path, another tenant, another table or another app does not open. It fails instead of being served. So copying sealed objects between tenants or tables does not work.

Group commit records are sealed the same way. Every object that reaches an appfs backend is sealed by it.

## What is sealed, and what is not

| Sealed (unreadable without the key) | Visible without the key |
| --- | --- |
| Row data files | Object and file **names**: app, tenant, table and stream names, log version numbers, data file names (which carry a creation time) |
| Commit log entries and checkpoints | Object **sizes** and modification times |
| Group commit records | The fixed header that marks a sealed local file |
| Session rows | Directory layout and, on a local disk, file modes (files 0600, directories 0700) |
| The wrapped data key's contents | On an objectd data directory: the per-object metadata file next to each payload (content type and ETag); not verified in code whether it is sealed |

Names are not encrypted because the store needs them to list objects and to create them atomically. Do not put secrets in an app, tenant, table or stream name. Row keys are stored inside the sealed data files and log entries, not in object names.

Session identifiers are stored only as a SHA-256 hash (`CLAUDE.md`, "appfs").

Logs and events of the BARN components are written without payloads. They carry codes, counts, sizes, versions and short hashes of keys, never object bytes, secrets or raw keys.

## Where keys come from

| Setting | Meaning |
| --- | --- |
| `TIDDE_ENVELOPE_KEK` | the current KEK; required |
| `TIDDE_ENVELOPE_KEK_RETIRED` | previous KEKs, separated by whitespace or commas; decrypt only |
| `SECRET_BACKEND` | where those secrets are read from: `file` or `env` |

(`CLAUDE.md` of the store repository.) In Rust: `app_encrypter_from_secret(&secrets, app)` reads both settings and derives the app's keys. If you hold the keys yourself, `app_encrypter(primary, retired, app)` does the same.

To make a new KEK, generate 32 random bytes and store them in your secret backend, never in a repository:

```sh
head -c 32 /dev/urandom | base64
```

The object server has its own setting for buckets marked `seal_at_rest`: a KEK file (`OBJECTD_KEK_FILE`), required if any bucket is sealed. A replicated node refuses to serve a sealed object whose KEK it does not hold (`BARN-HA-NODE-022`) and lists retired KEK files for rotation. A bucket is sealed from its creation: adding `seal_at_rest` to a bucket that already holds plaintext is refused (`BARN-HA-NODE-024`); create a new sealed bucket and copy the objects through the S3 API.

## Rotate a KEK

Because the KEK only wraps data keys, rotation re-wraps them. It does not re-encrypt bulk data. The order matters:

1. Put the **new** key in `TIDDE_ENVELOPE_KEK` and move the **old** key to `TIDDE_ENVELOPE_KEK_RETIRED`. Restart the workloads. Everything still reads, because the blob names the key that wrapped it. New writes use the new key only. For an app root, the retired KEKs derive retired app keys, so every app's tree stays readable.
2. Re-wrap what is still under the old key. Run the reseal tool as a dry run first, then for real. It rewrites only objects that need it: format version 1 objects and objects wrapped by a retired key.
3. Only when the tool reports no failures, remove `TIDDE_ENVELOPE_KEK_RETIRED`. Removing it earlier makes every object not yet re-wrapped permanently unreadable.

What runs today: the reseal tool is `reseal`, written in Rust. `reseal -mode objects` rewrites only the objects that are plaintext, in the older envelope format, or wrapped by a retired KEK, and is safe to run again after an interruption; `-n` is a dry run that prints the same counts and writes nothing, and `-force` rewrites everything. `reseal -mode credentials -dir DIR` only reports which credential bundles still need it and never writes, because a live process owns that directory. A failure is one `reseal: <why>` line and exit code 1.

For a replicated object store node the equivalent is to mount the old KEK file as a retired file (`OBJECTD_KEK_RETIRED_FILES`) until the objects are re-wrapped.

## Objects from before encryption was unconditional

The Go object store client still reads objects that have no envelope prefix and credential bundles marked unsealed. That lets a deployment start over a store that was plaintext. It does not encrypt them. Count and rewrite them with the reseal tool. The Rust appfs backend does not read unsealed files at all.

## Failure modes

| You see | Usually means | Do |
| --- | --- | --- |
| `appfs: refusing to mount without at-rest encryption` | no KEK, or a malformed one | provide a 32-byte KEK |
| `appfs: open <key>: ...` | wrong key, an object moved to another path, or tampering | check the KEK and retired KEKs; restore the object from a copy |
| `BARN-STORE-008` (object server) | a sealed object could not be opened or failed mid-read | check the KEK file; compare with the KEK the bucket was written under |
| `BARN-HA-NODE-023` | a sealed object or chunk failed authentication, or a sealed bucket holds an unsealed object | the node tries another replica; if all fail, restore from a snapshot or disaster-recovery copy |

All codes, with causes and fixes, are in the [error code registry](/barn/developer-guide/error-codes).

## Related pages

- [Tables and groups API](/barn/developer-guide/tables-and-groups-api): the sealed tables you write through.
- BARN topology and replicated objectd: how the object store under BARN is run.
