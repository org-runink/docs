---
type: Guide
title: "Data runners"
description: "How TIDDE reaches a tenant's data through a runner: the built-in Runink managed runner, self-hosted runners, how a connection is bound to one, and what leaves the runner."
tags: [tidde, admin, administration, runners, data-access]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 12
resource: "https://docs.runink.org/tidde/docs/admin-guide/data-runners/"
---

# Data runners

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **data runner** is where the last hop of a data action runs: the connection to a tenant's database, file store or service. It is **not** a CI runner (see [CI runner pools and cloud runners](/tidde/admin-guide/rust-runners-and-runner-pools)). The step-by-step enrolment of a self-hosted runner, with the page and its buttons, is on **Runners**. This page explains how the model works, so you can decide where a connection should run (`docs/design/tidde-data-runners.md`, `docs/runners/self-hosted-data-runner.md`).

> **Status.** The registry, the runner certificate authority, the dial-out link with its enrolment, mutual TLS, live health, renewal, revocation, the `tidde-runner` program and the per-action runner choice are built. **Dispatch is not.** A self-hosted runner that is connected still refuses work: an action routed to it is answered `runner_offline` with the detail "connected; dispatch arrives in rollout step 6". Run estate actions on the Runink managed runner (`console`) until then (`grpc/operators/tidde/internal/console/estate_engine.go`).

## One audited path

TIDDE has exactly one connector runtime: the console's estate service, acting on an administrator's action (Test, Explore, Access, Map). A runner does not add a second path to tenant data. It **moves where the last hop runs**. Everything before that hop stays in the console, so a runner cannot skip it: the administrator-write policy, the audit record, the deadlines, the secret scrubbing, and the lock that allows one map run at a time.

A runner has no way to start a dial. It has no local source configuration, no scheduler and no credential store, and the only API it serves answers TIDDE's client certificate alone. It acts only on an assignment that carries one connection, one operation and a deadline, and that traces back to an administrator's request. Nothing dials on a page load, a timer or a read, and that includes health.

## The two kinds

| Kind | What it is |
| --- | --- |
| **Runink managed** (`console`) | the console process itself. It exists from boot, is never stored, and cannot be revoked, re-addressed or enrolled. A connection with no runner runs here |
| **Self-hosted** | a `tidde-runner` process on a host you run: on premises, at the edge, on a network TIDDE's cluster cannot see. TIDDE dials it |

The registry also reserves a kind for an in-cluster pod the operator would place on a node or zone, enrolled by the same token flow. It is not built.

## Bind a connection to a runner

The binding lives on the connection, as a runner **name**. An empty value means `console`. It is not filled in for existing connections, so a manifest that leaves it empty does not report drift. `/api/connections` refuses a binding to a name that is not in the registry.

**There is no fallback.** If the named runner is unusable, the action fails with a recorded state. It never runs somewhere else instead:

| Runner | Result |
| --- | --- |
| none, or `console` | runs in the console |
| active, connected, and able | runs on that runner only |
| pending, or active but not connected | `runner_offline` |
| revoked | `runner_revoked` |
| not in the registry | `runner_unknown` (this also covers a free-text name set before the registry existed) |
| up, but lacks the capability for this connection type | `unsupported`, naming the runner |
| at its in-flight cap | `runner_busy`; never queued silently |

These outcomes are recorded and audited like any other. A map run splits its sources by runner, and a source whose runner is unusable becomes a **gap** in the map with that reason; it is never skipped silently.

## How a runner is trusted

- **TIDDE dials the runner.** The runner never connects to TIDDE, so the runner host needs no route to TIDDE, and TIDDE has no inbound port, hostname or DNS record for runners.
- **A runner certificate authority**, separate from the mesh authority (a mesh peer must not be able to act as a runner). The tidde-operator creates it once and only the operator mounts it. Back it up off the machine: losing it means every runner enrols again. It holds no tenant data.
- **Identity is the certificate, not the address.** A runner's server certificate carries one identity of the form `spiffe://core.runink/runner/<id>` and no DNS or IP name. TIDDE accepts the runner only if the certificate chains to the runner CA, names the runner it meant to dial, and matches the registry's current (or next) fingerprint. IPv4, IPv6 and DNS addresses all work, and changing an address is only a reconnect. A spoofed DNS answer yields a refused peer.
- **The runner accepts one client identity**, the console's, from the same CA.
- **The runner holds its own key.** It generates the key and sends a certificate request; the private key never leaves it, and the CA signs only the public half. Certificates last 24 hours and are renewed automatically.
- **Enrolment is channel-bound.** The one-time ticket yields a proof key, and each side proves it holds the token with an HMAC bound to that TLS connection's exporter, so a proof cannot be relayed or reflected. A refusal on either side consumes nothing.

The ticket is `crt1.` plus the encoded token, runner id and name, expiry and the runner CA's SHA-256. It carries no endpoint. It is valid for 15 minutes, works once and enrols only that runner. TIDDE stores only its SHA-256, and the proof key is kept in memory only: a console restart forgets it and the administrator issues a new ticket.

## What leaves the runner

The estate adapter that strips values is compiled into the runner. Test, Explore and Access send the console only the same structure and counts they return when run in-process. **Cells stay on the runner.** Only Pull returns cells, as it does in-process.

Credentials are sealed in the console's store. A connection whose credentials a runner would need is opened for one call and dropped, with an audited credential read; credentials are never shown to a person.

## Health

The console polls each connected runner every 15 seconds. Health measures the runner and the link and never touches a source. Every figure is **the runner's own claim** and is labelled so, with the round-trip time and clock skew measured by TIDDE.

## Who may manage runners

`TIDDE_RUNNER_ADMINS` lists the identities allowed to enrol, edit and revoke runners. When it is unset, every identity the console admits may. The registry is stored in the console's sealed store (a document with limits of 100 runners and 100 tokens, enforced by refusing, never truncating). Liveness is kept in memory only, because it means nothing after a restart.

The console runs as a single replica; with more than one, a dispatch would have to reach the replica that holds the connection, and nothing here builds that.

## What is not built

- **Dispatch** to a self-hosted runner (see the status above).
- Connector runtimes for eight connection types that the estate service has no runtime for. For these, the action is recorded as `unsupported`, whether it runs on the console or on a runner (`docs/design/tidde-data-runners.md`, section 1).
- Runner-side schedules or any runner-initiated work.
- A command-line dialer: `tidde connection register` keeps reporting "not checked", because a CLI dialer would be a second, unaudited path to tenant data.

## Related

- **Runners**: add a runner, copy the ticket, start it, renew and revoke.
- **CI runner pools and cloud runners**: the runners that run workflows.
