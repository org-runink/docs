---
type: Security
title: "Encryption at rest"
description: "FACE encrypts what it persists before it is written. It does this with one envelope scheme, from Runink's shared envelope-encryption library, under one key-encryption key (KEK) tha."
tags: [face, admin, security-trust]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Security & Trust"
x-runink-order: 60
resource: "https://docs.runink.org/face/docs/architecture/security/encryption/"
---

# Encryption at rest

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE encrypts what it persists before it is written. It does this with one
envelope scheme, from Runink's shared envelope-encryption library, under one
key-encryption key (KEK) that the platform supplies. FACE does not start without
that key.

## The envelope scheme

Every sealed value is an independent **envelope**:

1. A fresh random 32-byte data-encryption key (DEK) is generated for each seal.
2. The plaintext is encrypted with **AES-256-GCM** under that DEK.
3. The DEK is wrapped with AES-GCM under a key derived from the KEK.
4. The wrapped DEK, the nonces and the ciphertext are stored together, so one envelope is self-describing.

FACE writes the scheme's **version 2** format everywhere it seals. That covers
the encrypted application root (and the metadata tables inside it) and the
object store. Each of those writers opts in to version 2 in code, not through a
setting.

Version 2 adds the following:

- **A per-envelope wrap key.** The KEK never keys AES-GCM directly. Each envelope wraps its DEK under `HKDF-SHA256(KEK, salt, "runink/envelope/v2/wrap")` with a fresh 256-bit salt. No GCM key ever encrypts more than one message, so no per-key message budget needs tracking.
- **A key identifier.** Each envelope carries an 8-byte key ID derived from the KEK by HMAC. Opening selects the right key directly, and a blob sealed under an unknown key says so. The ID reveals nothing about the key.
- **An authenticated header.** The version, key ID, salt and nonces are all covered by the GCM tag, so they cannot be edited or spliced between envelopes.
- **Context binding (AAD).** The caller's additional authenticated data is bound in last. FACE uses it to tie each ciphertext to *where it lives*, so a sealed blob copied to another key, table or path fails to open. It is not merely hidden there.

### Key rotation

The KEK is a 32-byte key the platform delivers to FACE as a secret.
To rotate it, the platform publishes the new key and moves the old
one into a retired-key slot. Existing envelopes still open because
the key ID selects the retired key. Because only DEKs are wrapped by the KEK,
rotation never requires re-encrypting bulk data. A retired key stays in
the retired-key slot until the shared store's `reseal` tool has rewritten
everything sealed under it.

### A required KEK

- Mounting the encrypted application root needs the KEK. Without it FACE stops, because that root holds the session store and a process without it could authenticate nobody.
- The backend exits specifically on `envelope.ErrKEKUnavailable`, and its log line names the missing key. Opening a legacy `face.db` without the KEK is fatal for the same reason.

No code path runs FACE with sealing switched off, and there is no setting that
switches it off.

## Where sealing applies

### The encrypted application root

FACE's sessions and application metadata live in its own **appfs** root, from
Runink's `appfs` library, mounted at the backend's application root:

- **An app-specific key.** The root's key is `HKDF-SHA256(KEK, info="runink/appfs/face")`. A key or blob leaked from another Runink application opens nothing of FACE's, even on a shared object store.
- **Path-bound blocks.** The AAD of every block includes the application and the block's full path, tenant segment included. A block moved to another path, tenant or application fails to open.
- **Two backends.** With an object store configured, the root is a scoped view of the object store. Without it, the root is appfs's **encrypted** local backend, in a local data directory. FACE has no in-memory mode.

The root holds sessions, user accounts, the compute-budget ledger and, under
`tenants/<tenant>/`, everything the customer configured or produced:
connections and their credentials, application metadata, fetch snapshots,
briefs and personas, remediation overlays and routes, rule policies, and call
transcripts.

### Application metadata tables

FACE keeps no database of its own. Its application metadata (accounts,
schedules, operator overlays, fetch snapshots, compute budgets and the
application-metadata record) is a set of append-only tables inside the appfs
root above, so every object they write is sealed in the version 2 format under
FACE's derived key and bound to its full path. There is no plaintext mode.

A runner keeps its own state the same way, in its own tables under the tenant
(`tenants/<tenant>/var/lib/runners.<id>.*`), not on its image layer.

FACE no longer uses SQLite. An
instance upgraded from an older build may still have its old `face.db` file. At
startup FACE imports its rows once into the appfs tables, opens it only if it
exists, and never writes to it again.

### The object store

The object-store client from the shared `store` library seals every object it
writes with the same envelope scheme (version 2), bound to its bucket and key.
FACE's durable records go through it: the appfs root itself when
an object store is configured, the observed lineage records, the fetch run
history, and (when an object store is configured) the tenant's indexed knowledge.

## Credentials

Connector credentials get stricter handling than any other data FACE holds:

- **A connection record cannot hold a secret.** The connection type in the connection record has no field a secret would fit in. When a connection arrives over the wire, the connection translator lifts every secret-named field (password, client secret, API key, token, service-account JSON) into a separate credential bundle. The secret-bearing fields in the wire schema are read on the way in and never written on the way out. A client that reads a connection back gets them empty.
- **Credentials are sealed rows, not files.** Each credential bundle is a row in FACE's appfs connections table, sealed under FACE's derived key and bound to its path.
- **Credentials are not replicated through consensus.** Only connection metadata goes through the raft log. Credential bundles do not.
- **Credentials never come from the server's environment.** A connector reads its credentials only from its own connection's sealed bundle, never from the backend's process environment. A person enters them in **Settings › Integrations › Data sources** in the FACE app. An operator can also register connections from a connection manifest file. A manifest cannot carry a credential: it names an environment variable for each one, the value is read from that variable at registration time and stored sealed, and it is never printed.
- **Local files are owner-only.** Where FACE writes local files (credential compatibility paths, and the knowledge corpus when no object store is configured), directories are created `0700` and files `0600`. `TestKnowledgeCorpusIsNotWorldReadable` writes real corpus content through the real code path, then checks every file and directory mode.
- **The inference service token is never invented.** The configured service token is the only source of the token FACE presents to the inference plane. FACE never generates a fallback, and `TestFaceNeverInventsAServiceToken` guards that.

> **Warning:** **Scope of these controls**
> 
> - **Sealing at rest and encryption in transit are separate layers.** Sealing happens before a write. Where a sealed payload crosses a network, it is ciphertext because it was sealed for storage, not because of any transport decision. Transport confidentiality comes from TLS (see [Defence in depth](/face/admin-guide/sec-zero-trust)).
> - **Key custody belongs to the platform.** Whoever holds the KEK can open everything sealed under it. Generating, storing, distributing and rotating that key happens outside FACE.
> - **Re-sealing does not reach old copies.** The `reseal` tool rewrites live objects. It does not rewrite copies that already exist in older backups, or a legacy `face.db` an upgraded instance still keeps. Removing those is an operator step.
> - **File modes are not encryption.** `0600`/`0700` protects local files from other users on the host. It does not protect them from the host's administrator or from someone who has the disk.
