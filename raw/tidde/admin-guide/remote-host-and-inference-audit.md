---
type: Runbook
title: "Remote Host Install & Agent Connection Inference Audit"
description: "Design and operational audit for remote host installation, agent connections, and sovereign inference routing across TIDDE."
tags: [tidde, remote-host, inference, audit]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 96
---
# Remote Host Install & Agent Connection Inference Audit

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

This page covers two operational questions: how TIDDE looks at a host it could install the Runink OS onto, and how TIDDE's agents reach inference and your data connections. Both sections say what exists in the code today and what does not.

## Remote host install

**Status: only the read-only probe exists.** `tidde host probe` connects over SSH, reads facts about a host and says which install path applies and what blocks it. Nothing that writes to the host (staging an installer, a boot entry, a reboot) is built; `tidde host` has one subcommand, `probe` (`tidde host --help`). The design for the later phases is `docs/design/remote-host-install.md` in the TIDDE repository.

"The Runink OS" here means the Runink Server image: River plus the TIDDE payload (`river-payload/`).

### Probe a host

```sh
tidde host probe <user@host[:port]>
```

| Flag | Meaning |
| --- | --- |
| `--json` | print the report as JSON |
| `-i, --identity <file>` | private key file (unencrypted; an encrypted key goes through `ssh-agent`) |
| `--no-agent` | do not use the running `ssh-agent` |
| `--known-hosts <file>` | the `known_hosts` file the host key is checked against |
| `--host-key <SHA256:...>` | accept only this host key fingerprint instead of `known_hosts` |
| `--host-key-alias <name>` | look the host key up under this name (OpenSSH `HostKeyAlias`) |
| `--jump <user@host[:port]>` | reach the host through this SSH host, for a host only another machine can reach |
| `--jump-host-key-alias <name>` | `HostKeyAlias` for the jump host |
| `--timeout <duration>` | connect and handshake timeout (default 20s) |

The host key must already be known or pinned: there is **no trust on first use**. Password logins are not supported (`grpc/internal/cli/host_install.go`).

### What the probe reads

The probe runs a fixed list of read-only commands, each a plain command with no shell syntax, and a test holds every entry to a read-only verb (`grpc/internal/hostinstall/probe.go`). On Linux it reads the kernel and OS release, the boot command line, whether the firmware is UEFI, memory, the CPU, disks (`lsblk`), the root device, network addresses, the SSH account's privilege (`id -u`, `sudo -n true`), kernel lockdown, and whether ZFS, Tailscale and a Runink payload manifest are present. On Windows (over OpenSSH) it reads the OS, firmware, Secure Boot, disks, network and BitLocker state.

A fact that cannot be read is reported as `unknown`, never guessed.

The report gives: architecture, firmware (UEFI or BIOS), Secure Boot, CPU features, memory, each disk (with whether it is eligible and what data it holds), network interfaces, the current OS, and the install verdict (path, whether it is ready, reasons and blockers).

### The four install paths

| Path | Host state | What the verdict says |
| --- | --- | --- |
| **a** Reinstall | a running Linux reachable over SSH | reinstall in place from a RAM-booted Runink live environment, handed off by a one-shot UEFI boot entry |
| **b** Redeploy | already runs River or Runink Server | River has no in-place upgrade yet, so a redeploy is a reinstall that keeps or re-imports the pool |
| **c** Bootstrap | nothing TIDDE can take over over SSH, or a host already booted into the Runink live installer | needs the bootstrap (LAN netboot or the bootstrap stick); a host already in the live installer is ready |
| **d** Windows | Windows reachable through OpenSSH Server | take over through OpenSSH; BitLocker-protected volumes are flagged because a wipe destroys them |

### What blocks an install

The verdict lists a blocker for each of these (`grpc/internal/hostinstall/decide.go`):

- the SSH account is not root and has no passwordless sudo (on Windows, not an Administrator);
- the architecture is not x86_64 (Runink Server images are x86_64 only today);
- the firmware is not UEFI;
- Secure Boot is on or kernel lockdown is active (River images are not Secure Boot signed yet);
- the CPU lacks AVX2, FMA or F16C;
- no disk is eligible: a target disk must not be USB-attached, removable or read-only, and must be at least 64 GiB;
- on Windows, BitLocker state could not be read.

A disk that holds data is listed with what it holds, so you see what an install would erase.

## How agents reach inference

Every model-calling agent reaches the inference plane through the **model router**, a service in the cluster's inference namespace on port 8080 (`grpc/infrastructure/apps/onhost/12-model-router.yaml`). The agent is told where it is by `INFERENCE_URL`; the workflows take it from the `TIDDE_INFERENCE_URL` variable and fall back to the cluster bridge address (for example `.github/workflows/tidde-code-review.yml`). TIDDE never calls a third-party AI.

- **Tier tokens.** The reviewer and the fixer ask for the `coder` tier (`REVIEW_MODEL`, default `coder`: `rust/crates/agent-reviewer/src/run.rs`). Other model-calling agents ask for the general tier (`"default"`).
- **Queue.** The router queues requests per tier. A request that finds no slot in time is answered `503` with `Retry-After`, and the agents wait that out inside their own window. The coder tier waits up to `QUEUE_MAX_WAIT` (15 minutes) and the general tier up to `QUEUE_MAX_WAIT_GENERAL` (8 minutes) (`12-model-router.yaml`).
- **Two deliberate exceptions go straight to the inference engine, not the router:** the inference benchmark (`eval bench`, which measures the engine's own latency and decode rate) and the ops doctor (it must not depend on a hop it exists to report on).
- **A missing setting is loud.** The reviewer exits with "INFERENCE_URL not set" rather than skipping, and a run that could not reach the model reports itself as degraded instead of passing (`rust/crates/agent-reviewer/src/run.rs`).

To point the agents at a different inference plane, set the `TIDDE_INFERENCE_URL` variable. Do not hard-code a host address in a workflow.

## How agents reach connections

Most agents need no data connection. The one that reads connections is **datagov**, and it uses no model (`rust/crates/agent-datagov/src/lib.rs`):

- It reads a **snapshot of the connection registry**, from the file named by `CONNECTIONS_PATH` (default `/etc/runink/connections.json`). The workflow projects the console's connections ConfigMap (`tidde-console-connections` in `tidde-system` by default, overridable with `TIDDE_CONNECTIONS_CONFIGMAP` and `TIDDE_AGENT_CONFIG_NAMESPACE`) into that file.
- The snapshot holds each connection's id, type, environment and non-secret settings. It holds no credentials, and the agent cannot reach them (`.github/workflows/tidde-agent-datagov.yml`).
- It reads the console's estate projection with `CONSOLE_URL` and `CONSOLE_TOKEN`, assesses every connection on four axes, files one living issue and posts its findings to the console.
- **If the registry cannot be read, the report says "UNABLE TO ASSESS"**, not a clean estate (`rust/crates/agent-datagov/src/report.rs`).

Data-source work for a person's action goes through a [runner](/tidde/admin-guide/runners), not through an agent.
