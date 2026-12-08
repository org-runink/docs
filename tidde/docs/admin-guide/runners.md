---
type: Guide
title: "Integrations › Runners"
description: "A data-access runner is the process that reaches a data source on TIDDE's behalf. It is not a CI runner. The page is Settings › Integrations › Runners (?tab=runners)."
tags: [tidde, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/tidde/docs/admin-guide/runners/"
---

# Integrations › Runners

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

A **data-access runner** is the process that reaches a data source on TIDDE's behalf: a small process on a host you run (on-premises, at the edge, on a network TIDDE's cluster cannot see). It is **not** a CI runner; the GitHub Actions runner pools are a different list, on **DevEx › Agent runs › CI runners** (`/api/ci-runners`). The page is **Settings › Integrations › Runners** (`?tab=runners`).

> **Warning:** **Estate actions run on the Runink managed runner (`console`).** A self-hosted runner can be enrolled and reports its health, but TIDDE has no dispatch path to it yet: an action routed to it is answered `runner_offline`, and nothing runs. Choose `console` for the action (`grpc/operators/tidde/internal/console/estate_engine.go`).

## The two kinds

| Kind | What it is |
| --- | --- |
| **Runink managed** (`console`) | the console itself. It is always there and cannot be revoked. |
| **Self-hosted** | a `tidde-runner` process on a host you run, under the name you gave it |

## How a runner connects

**TIDDE dials the runner.** You enter the runner's address, and the console connects to it. The runner never connects to TIDDE, so the runner host needs no route to TIDDE and TIDDE needs no inbound port. The link is mutual TLS on TIDDE's own runner CA, and each side is identified by its certificate, not by its address (`docs/runners/self-hosted-data-runner.md`).

Before you start:

- **Reachability.** The console must be able to open a TCP connection to the address. Open the port (default 7443) on the runner host's firewall for the console's egress addresses only. The address is an IPv4 address, a bracketed IPv6 address or a fully qualified domain name, plus a port, for example `[2001:db8::63]:7443` or `runner-1.example.com:7443` (`runners_address.go`).
- **The runner CA exists.** The tidde-operator creates it on its first reconcile. If adding a runner is disabled and the page names `TIDDE_RUNNER_CA_DIR`, the CA is not mounted yet.
- **You are on the runner-admin list.** The list is `TIDDE_RUNNER_ADMINS`. When it is unset, every identity the console admits may enrol, edit and revoke runners.

## Add a self-hosted runner

1. **Add the runner.** Choose **Add runner** and give it a name (a DNS label), its address, and optionally a zone and labels. It starts **PENDING**. The console shows its one-time ticket **once**: valid for 15 minutes, usable once, and good only for this runner. TIDDE stores only the ticket's SHA-256.
2. **Start `tidde-runner` on its host.** Pass the ticket in the environment, never on the command line:

   ```sh
   TIDDE_RUNNER_TICKET='crt1.…' tidde-runner serve --listen :7443
   ```

   `tidde-runner` refuses a ticket given as an argument, and unsets the variable as soon as it has read it. A ticket can also come from a mode-0600 file named by `TIDDE_RUNNER_TICKET_FILE`. The state directory (default `/var/lib/tidde-runner`, or `--state-dir`) holds the runner's certificate and private key; the key is generated on that host and never leaves it (`grpc/operators/tidde/cmd/tidde-runner/main.go`).
3. **Check its state.** TIDDE dials the address as soon as the runner is created and retries with backoff. Choose **Connect now** to try right away. Once enrolled the runner shows **ACTIVE**, with its health as the runner reports it (TIDDE polls it every 15 seconds). If the ticket expires first, choose **Issue ticket** and restart the runner with the new ticket.

Under a supervisor (systemd, a container restart policy), pass the ticket on the first start only. After enrolment the runner needs no ticket.

TIDDE issues each runner a certificate valid for 24 hours and renews it automatically; the certificate names only the runner's identity, never an address (`runners_link.go`).

## Operate a runner

| Action | What it does |
| --- | --- |
| **Edit address** | changes where TIDDE connects; recorded in the audit chain. The certificate stays valid, because identity is not the address. |
| **Connect now** | TIDDE tries to dial the runner now |
| **Issue ticket** | issues a fresh one-time ticket; **Revoke ticket** cancels an unused one |
| **Revoke** | TIDDE tells the runner, drops the connection and never dials it again. The runner exits and refuses to start on that state. To replace it, enrol a new runner. |

Changing a PENDING runner's zone or labels revokes its ticket; issue a new one.

## Choose the runner for an action

Every estate action can name a runner: none (use the connection's own runner, by default `console`), `console`, or a runner's name. The choice is recorded in the audit chain.

| Refusal | Meaning |
| --- | --- |
| `runner_unknown` | no runner of that name |
| `runner_revoked` | the runner was revoked |
| `runner_offline` | the runner is not available for the action: not enrolled yet, not connected, or connected but with no dispatch path yet |

None of them reaches a data source, and none falls back to another runner.

## Runners TIDDE deploys

On **Add runner**, "Where does it run?" lists the targets this console can deploy to. TIDDE creates the runner and hands it its ticket inside the target, so you never see or copy it (`runners_deploy.go`):

| Target | How |
| --- | --- |
| On-premises Linux host | over SSH: a rootless Podman container or a systemd user service, never root |
| Google Cloud | a Compute Engine VM in your project |
| Snowflake, Databricks | the runner connects **out** to TIDDE's runner channel, because it cannot be dialled. Both targets need `TIDDE_RUNNER_CHANNEL_LISTEN` and `TIDDE_RUNNER_CHANNEL_ADDR` set, or they are listed unavailable. |

- Deploying needs the runner-admin list to be **set** and to **name you**; while it is unset, nobody deploys (enrolling by hand is unaffected).
- Every deploy is reviewed first: the page shows the plan (steps, minimum permissions, artifact, where the ticket goes, what Decommission removes) and runs exactly that plan. For an on-premises host, the SSH host key is shown for you to compare on the host, and pinned once you confirm.
- Credentials are referenced, never typed. An SSH key or a workload-identity-federation configuration is a secret id under `TIDDE_DEPLOY_SECRETS_DIR`. Service-account JSON keys are refused.
- A deployed runner can be **decommissioned**: TIDDE revokes the runner first, then removes what the deploy created.

Connecting and deploying runners are done by the Go console today; the Rust console port does not carry them yet (`rust/crates/tidde-console/src/s13_runners/mod.rs`).

## What a runner never does

It never dials TIDDE (except the Snowflake and Databricks channel above). It holds no source configuration and no stored credentials, schedules nothing, and its health check never touches a source.
