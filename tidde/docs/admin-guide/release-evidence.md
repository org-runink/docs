---
type: Guide
title: "Release evidence"
description: "The runink.release-evidence/1 contract: what a harness must write, how TIDDE decodes, recomputes, lints and admits it, and what it may publish."
tags: [tidde, admin, evidence, release]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 45
resource: "https://docs.runink.org/tidde/docs/admin-guide/release-evidence/"
---

# Release evidence

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A release harness (a package, installer or image test) writes **one evidence document per run**. TIDDE reads it under a strict rule: **a run that did not happen must never look like a pass.** This page is the consumer's contract, `runink.release-evidence/1`. The rules are enforced by the shared evidence module (`grpc/operators/evidence`, ported in `rust/crates/tidde-evidence`) and used by both the `tidde` CLI and the console. For where it appears in the console, see [DevEx › Audit chain](/tidde/user-guide/devex-audit-chain) and **Agent runs**.

Nothing in TIDDE publishes evidence on every run. Publication is explicit, by an admin, and goes through the install wizard's configuration.

## Check a document offline

```sh
tidde evidence validate run.json                                # accept, refuse or quarantine, with every reason
tidde evidence lint run.json                                    # the public-field lint only
tidde evidence public-view --scope private-artifact run.json    # what a scope would let out
```

`tidde evidence fake-harness --verdict <mode> --evidence <out.json>` writes a synthetic document for each rule (`pass`, `fail`, `skip-missing-detail`, `undeclared`, `stale-run-id`, `lint-leak`), so you can see each refusal.

## The document

| Field | Rule |
| --- | --- |
| `schema` | required; the only version is `runink.release-evidence/1` |
| `run_id` | required; a ULID (26 uppercase Crockford base32 characters, the first `0` to `7`), new for every run. A `run_id` TIDDE already stored is refused |
| `harness_version` | required; the harness's own commit, 40 lowercase hex characters; a `-dirty` suffix is refused |
| `harness` | required; lowercase segments of `[a-z0-9-]` joined by `/`, at most 128 characters |
| `verdict` | required; `pass` or `fail`, and it must equal the verdict TIDDE recomputes |
| `started_at`, `ended_at` | required; UTC RFC 3339 ending in `Z` (offsets such as `+00:00` are refused); `ended_at` is not before `started_at` |
| `subject.kind` | `source`, `pacman-repo`, `iso` or `image` |
| `subject.name`, `subject.commit` | the name is free text, linted; the commit is 40 lowercase hex characters |
| `subject.artifact_sha256` | optional; 64 lowercase hex characters |
| `environment.host_kind` | `server-node`, `dev-box` or `ci`: a category, never a hostname |
| `environment.arch` | `x86_64` or `aarch64` (`amd64` and `arm64` are refused) |
| `declared_checks` | required, non-empty, no duplicates: the checks the harness will run, declared up front |
| `checks[]` | `name` (a slug), `verdict` (`pass`, `fail` or `skip`), `detail` |
| `totals` | the count of `checks[]` entries by verdict |
| `signing.signed` | required, and it must be `false`; `true` is refused |
| `logs[]` | optional: `name`, `sha256`, `path` (a relative basename) |

**Strict decoding.** An unknown field anywhere is an error that names the field, so adding one means a new schema version. A repeated key is an error (with last-wins JSON, a repeated `verdict` could read as a pass). Trailing data after the object, and a document over 4 MiB, are errors.

## The verdict is recomputed, never trusted

The verdict is `pass` only if at least one check is declared, every declared check has an entry, no check failed, no undeclared check appears, and no check name appears twice. A `skip` is never a pass; it must carry a non-empty `detail`. A document whose stated verdict or totals disagree with the recomputed ones is **refused**:

| What happened | How it reads | Result |
| --- | --- | --- |
| the harness never ran | `checks: []` | recomputed `fail`; a stated `fail` is accepted, a stated `pass` is refused |
| a declared check silently did not run | `pass` with a name missing | refused (`verdict-mismatch`, `check-missing`) |
| a wrapper exited 0 over a failure | `verdict: pass`, `totals.fail: 1` | refused (`verdict-mismatch`) |

## The public-field lint

Every string is linted before storage and again before publication. A finding names the field and the category, never the value.

| Rule | Rejects |
| --- | --- |
| `lint-absolute-path` | absolute paths (POSIX, `file:/`, drive letters, UNC) |
| `lint-private-ip` | private, unique-local, shared-address, link-local, loopback and unspecified addresses |
| `lint-internal-hostname` | cluster, tailnet and other internal-only names, and `localhost` |
| `lint-token` | token and key shapes (code-host tokens, cloud access keys, PEM headers, JWTs, chat tokens, API keys, long bearer values) |
| `lint-high-entropy` | a hex run of 32 or more characters, or a mixed base64 run of 32 or more with high entropy |
| `lint-log-path` | a `logs[].path` that is not a relative basename |

The hash and id fields are format-checked instead of entropy-checked, but the token rules still apply. Put full commit hashes in those fields, never in a `detail`; short hashes (7 to 12 characters) in prose are fine. Redaction placeholders such as `~/kit` and `<repo>/cli/go.mod` are clean on purpose.

## Dispositions

| Disposition | When | What TIDDE does |
| --- | --- | --- |
| `refuse` | it does not decode, a rule fails, or the `run_id` was stored before | not stored as evidence; kept privately under quarantine with its reasons (admins only), so a refused run shows as refused |
| `quarantine` | valid, but the lint found something | stored privately with the reasons, never published |
| `accept` | valid and clean | stored; may later be projected through a named scope |

## Publication scopes

`public-view` re-runs validation and the lint, then returns one projection. There is no default scope: every caller names one.

| Scope | For | What leaves TIDDE |
| --- | --- | --- |
| `public-artifact` | the public River ISO and public packages | the whole document, after the lint |
| `private-artifact` | the Server, TIDDE and FACE images | only `schema`, `harness`, `verdict`, `started_at`, `ended_at`, `totals` and each check's name and verdict; every `detail`, the `run_id`, `subject`, `environment`, `declared_checks`, `signing` and `logs` are stripped |

## Writing the file safely

Write to a temp file in the same directory named `.<name>.json.tmp`, `fsync` it, then `rename` it to `<name>.json`. TIDDE refuses a file unless it passes four tests: the **name** ends in `.json` and is not hidden (a leading dot or a `.tmp`, `.part`, `.partial`, `.swp`, `~` or `.inprogress` suffix means "still being written"); it is a **regular file** (not a symlink, FIFO or device); it is **stable** (size, mtime and inode are the same before and after the read); and it is **complete** (the bytes decode as one JSON object).

## Running a harness from the console

The console's evidence service runs a **registered** harness on demand as a one-shot Kubernetes Job, and shows what it found. An admin presses Run; nothing runs on a schedule. The registry is a ConfigMap of entries, each naming an image and an argument list with the placeholders `{out}`, `{run_id}` and `{harness}`; an entry marked pending is listed but cannot be run.

A harness must:

1. accept `--evidence <out>` and write exactly one document there, atomically;
2. accept the `run_id` TIDDE minted (`--run-id <ULID>`, also in `RUNINK_EVIDENCE_RUN_ID`) and use it verbatim. TIDDE refuses another run id (`run-id-not-dispatched`), another harness name (`harness-not-dispatched`), or a start more than two minutes before dispatch (`started-before-dispatch`);
3. exit as it likes: the exit status is recorded, but the verdict comes from the document. No document at all is stored as **no evidence**, a failure, never a pass.

The Job runs with one try, no service-account token and an init container that copies the runner into a shared volume. The runner prefixes every harness line with `harness| `, reads the document, and prints one framed copy with its size and sha256 for the console to read from the pod log.

### The store

Append-only and sealed, on the console's object store:

| Key | Holds |
| --- | --- |
| `dispatch/<run_id>.json` | what was started, when, by whom |
| `<harness>/<run_id>.json` | an accepted document, byte for byte |
| `quarantine/<run_id>.json` | a quarantined or refused document with its reasons (admins only) |
| `index/<run_id>.json` | the run's one outcome: `stored`, `quarantined`, `refused` or `no-evidence` |
| `published/<run_id>.json` | the publication record: target, sha256, who, when |

## Publishing

An admin previews the exact bytes, then publishes. TIDDE sends a `repository_dispatch` event `runink-evidence` to the publication repository configured in the on-premises install wizard; without that configuration the call is refused. A run is published once, and a quarantined or refused run never. The payload carries `schema` (`runink.evidence-dispatch/1`), `scope`, `harness`, `run_id`, the recomputed `verdict`, the `sha256` and `path` of the view, and the view itself as base64. The receiving workflow must check the schema, decode, refuse unless the digest matches, refuse a path that is not `evidence/<one segment>/<ULID>.json`, and commit the bytes unchanged without re-serialising. A view over 32 KiB is refused rather than truncated.

The Rust ports are `rust/crates/tidde-evidence` (the pipeline: read, decode, validate, lint, admit, public view) and `rust/crates/tidde-evidenceapi` (the wire messages); the Go module is what the console calls today. The source is `docs/evidence/README.md`.
