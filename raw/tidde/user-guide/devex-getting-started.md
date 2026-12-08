---
type: Guide
title: "CLI quickstart"
description: "Your first half hour as a platform developer: build the tidde CLI, bring up the local dev stack, sign in to GitHub, and run a first coding session that changes nothing."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/getting-started/"
---

# CLI quickstart

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Your first half hour as a platform developer: build the `tidde` CLI, bring up the local dev stack, sign in to GitHub, and run a first coding session that changes nothing.

1. **Check the CLI.** Config resolves from `./tidde.yaml` or `~/.tidde.yaml`, overridden by `TIDDE_*` environment variables, overridden by flags (see [CLI reference](/tidde/developer-guide/cli-reference); `grpc/internal/cli/root.go`).
   ```sh
   tidde --help
   ```
2. **Run the apps locally.** `tidde dev up` runs the apps **natively** (no VMs, no images, no sudo in the run loop): both app backends, the shared inference server (`mistralrs-server`), the Flutter UIs, and the security stack. Run state goes under `.dev/`: logs are `.dev/*-{backend,frontend}.log`, ports are written to `.dev/ports.env`. On first run it mints a dev mesh CA and generates a per-machine encryption key under `.dev/secrets/` (delete it to rotate it) (`grpc/internal/devstack/devstack.go`).
   ```sh
   tidde dev up            # everything (the default is all)
   tidde dev up face       # one app
   tidde dev down          # stop everything
   ```
   What `tidde dev up` needs:
   - The app checkouts. It resolves each app's repo in this order: the `--face-repo` / `--pulse-repo` flag, then the `FACE_REPO` / `PULSE_REPO` environment variable, then `face_repo` / `pulse_repo` in `tidde.yaml`, then the `face/` or `pulse/` sibling of the checkout (`grpc/internal/cli/repos.go`).
   - A `mistralrs-server` binary and GGUF weights. Without them it logs `mistralrs-server binary or model not found under … — apps spawn their own if configured.` and carries on.
   - Flutter, for the console UI. Without it you see `console skipped (flutter not found).`
3. **Get portless URLs (one-time sudo).** The success banner ends with `TIDDE dev up (envelope + pipe-mesh + rotating raft mTLS + eBPF + diagnostics/MCP + self-heal).` followed by the per-app URLs. The TIDDE console runs as a shell only (`/api/*` needs the operator and a cluster).
   ```sh
   tidde dev hosts         # map *.runink.org.local → 127.0.0.1 and grant the gateway :443
   tidde dev secure        # optional: add the single mTLS SNI gateway (unprivileged port)
   ```
   `tidde dev hosts --remove` undoes the `/etc/hosts` entry.
4. **Sign in to GitHub.** `tidde session` uses this token by default. Unattended runs can use GitHub App installation tokens instead (`TIDDE_GH_APP_ID` plus `TIDDE_GH_APP_PRIVATE_KEY` or `TIDDE_GH_APP_PRIVATE_KEY_FILE`); the [GitHub Marketplace configuration guide](/tidde/admin-guide/github-marketplace-configuration) covers App setup, credentials, and Device Flow.
   ```sh
   tidde auth login        # GitHub Device Flow, cached in ~/.core/auth.json
   tidde auth status
   ```
5. **Run a first coding session, safely.** `--dry-run` runs the full loop but never pushes or opens a PR; it prints the diff instead. With no `--inference-url`, the CLI probes local endpoints and logs `using inference endpoint … (auto-discovered)`. Every `run_shell` and `browser_*` call stops at an `approve? [y/N]` prompt. See [Coding sessions](/tidde/user-guide/devex-coding-sessions).
   ```sh
   tidde session start --repo <owner>/<repo> \
     --prompt "Summarise the README, then call done" \
     --dry-run
   ```

## Where the DevEx pages are

In the console, open the **DevEx** group in the rail. Each page can be deep-linked as `?tab=<name>` (for example `?tab=gitops`). The DevEx rows are described on the **DevEx** page, and the whole rail is mapped in the **console map**.

> **Regrouped rail:** the DevEx group is replaced by the Fleet, Build and Improve groups. The `?tab=` links keep working.

## Deploying to a cluster instead

`tidde dev` is the local run loop. Deploying to k0s is a different layer: `tidde deploy platform|face|pulse|all` with `--mode local` (multipass VMs) or `--mode onhost` (a single-node k0s on the host itself), and `tidde deploy down` to tear the overlays down. See [CLI reference](/tidde/developer-guide/cli-reference).
