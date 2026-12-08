---
type: Guide
title: "CLI reference"
description: "The tidde binary is the single control surface for the platform. This page is taken from the command tree and its help text; run tidde <command> --help for the authoritative text on your build."
tags: [tidde, developer, apis-cli-mcp]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "APIs, CLI & MCP"
x-runink-order: 15
resource: "https://docs.runink.org/tidde/docs/developer-guide/cli-reference/"
---

# CLI reference

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

The `tidde` binary is the single control surface for the platform. Everything on this page was taken from the command tree and its help text (`grpc/internal/cli`, recorded in `rust/crates/tidde-cli/tests/golden/commands.json`). Run `tidde <command> --help` for the authoritative text on your build.

The CLI is moving from Go to Rust. Command names, flags and help text are the same in both. In the Rust binary the commands `lint shell-ratchet`, `dns sync`, `images list|mirror|preflight` and `completion` are implemented; any other command still answers `--help` and otherwise stops with exit code 2 naming the command (`rust/crates/tidde-cli/src/cmds/mod.rs`, `docs/migrations/cli-rust-slicing-2026-11-29.md`).

## Configuration

Settings resolve as: flag, then `TIDDE_*` environment variable (a `.` in a key becomes `_`, so `github.repo` is `TIDDE_GITHUB_REPO`), then the config file, then the default. The config file is named `tidde.yaml`; the first one found in the current directory or the home directory is used (`grpc/internal/cli/root.go`, `initViper`). A missing config file is fine. Some flag help texts say `~/.tidde.yaml`; the code searches for `tidde.yaml` in the home directory.

### Global flags

| Flag | Default | Meaning |
| --- | --- | --- |
| `--mode` | `local` | `local` (multipass k0s, dev) or `onhost` (single-node k0s on this host) |
| `--face-repo` | none | path to the FACE repo. Resolved in order: this flag, `FACE_REPO`, `face_repo` in `tidde.yaml` (or `TIDDE_FACE_REPO`), then the `face/` sibling of the enclosing TIDDE checkout |
| `--pulse-repo` | none | the same for PULSE (`PULSE_REPO`, `pulse_repo`, the `pulse/` sibling) |
| `--control-ctx` | `face-control` | shared control-plane VM and kube context (local mode) |
| `--kubectl` | `kubectl` | the kubectl binary. In `onhost` mode outside a pod the default becomes `k0s` (`k0s kubectl`) |
| `--kustomize` | `./bin/kustomize` | path to the kustomize binary |
| `--github-repo` | none | `owner/name` for instance-request issues (or `TIDDE_GITHUB_REPO`) |
| `--github-label` | `instance-request` | issue label that marks an instance request |
| `--console-url` | none, on purpose | TIDDE console base URL for session-run reporting (or `TIDDE_CONSOLE_URL` / `console_url`) |
| `--image-pull-policy` | none | override every `imagePullPolicy` the deploy applies: `Always`, `IfNotPresent` or `Never` (or `TIDDE_IMAGE_PULL_POLICY`). Use `IfNotPresent` on an air-gapped node whose images came from the install medium |
| `--with-monitoring` | `false` | also apply the shared inference monitoring stack (ServiceMonitor and HPA metric wiring; needs the Prometheus Operator) |

`--console-url` has no default because TIDDE is deployed per client, each with its own console. Empty means "don't report": runs still record locally and `tidde session sync` delivers them later.

## Command tree

### Local development

| Command | What it does |
| --- | --- |
| `tidde dev up [face/pulse/all]` | Start the dev stack (default: all) |
| `tidde dev secure [face/pulse/all]` | Start the dev stack plus the single mTLS SNI gateway (unprivileged port) |
| `tidde dev down` | Stop everything (backends, frontends, inference, gateway, mesh pipes) |
| `tidde dev hosts [--remove]` | Map `*.runink.org.local` to 127.0.0.1 and grant the gateway port 443 (one-time sudo) |
| `tidde dev flutter <face/pulse/core>` | Hot-reload one Flutter UI against a backend. `--device chrome` (default) or `web-server`, `--endpoint`, `--port` (defaults 5551 face, 5552 pulse, 5553 core) |
| `tidde dev frontend` | Launch only the local Flutter UIs pointed at deployed instances. `--face-url`, `--pulse-url` (or `TIDDE_REMOTE_FACE_URL` / `TIDDE_REMOTE_PULSE_URL`) |
| `tidde app build/flutter/generate/proto/test <name>` | Per-app dev tasks: build the Go backend, build and stage the Flutter web bundle, proto plus build plus test, regenerate protobuf (buf), run backend tests and `flutter analyze`. An app resolves from the `apps` config map, then the face and pulse config, then `../<name>` |

### Cluster and deploy

| Command | What it does |
| --- | --- |
| `tidde cluster up/status/shell NAME/models/import VM IMG…/down/rm` | Local multipass k0s lifecycle (alias `clusters`). `models` bind-mounts host GGUF model directories into the VMs; `import` loads images into a VM's k0s |
| `tidde deploy platform` | Provision, mesh CA, CRDs and the TIDDE operator (no app instances) |
| `tidde deploy face` / `tidde deploy pulse` | Deploy one app instance |
| `tidde deploy all` | Platform plus FACE plus PULSE |
| `tidde deploy down` | Tear down the overlays (local: stop VMs) |
| `tidde build ambassador` | Build the shared static mTLS-proxy image |
| `tidde build operator <runink/pulse/core>` | Build an operator image (and the shared ambassador) |
| `tidde build app <face/pulse>` | Build an app's images from its sibling repo |
| `tidde build inference-activator` | Build the scale-to-zero inference front-door image |
| `tidde bump-fleet-image <app> <sha>` | Bump the image reference in a k0s-fleet overlay |
| `tidde mesh ca [--namespace NS] [--verify]` | Mint the shared mesh CA; with `--namespace`, distribute it to that namespace as `secret/tidde-mesh-ca`; with `--verify`, read-only: report whether every mesh namespace holds the same root (non-zero if not) |
| `tidde node dedicate --node N --app face/pulse [--tenant T]` | Dedicate a node to one app (label and taint) |
| `tidde gitops render` | Render every GitOps kustomization offline |
| `tidde local up/down` | Apply or remove the local suite (Calico, KEDA, Knative) on a fresh cluster with no CNI. Never on a cluster that already has one: it would install a second CNI. Its help text still names Argo, which was removed |
| `tidde status` | Show the reconciling desired state (platform plus both app instances) |
| `tidde smoke` | Security-surface smoke test (mesh CA and rotating-mTLS ambassador) |
| `tidde dns sync` | Point endpoint hostnames at the edge IP via Namecheap (get, merge, set). `--domain` (default `runink.org`), `--host` (repeatable), `--ip`, `--ttl` (default 300, minimum 60), `--dry-run` |

> **Warning:** `tidde build app` builds local podman images (`localhost/…`). The images the cluster runs are built in the cluster. See [CI workflows](/tidde/developer-guide/ci-workflows).

`tidde dns sync` reads `NAMECHEAP_API_USER`, `NAMECHEAP_API_KEY` and `NAMECHEAP_CLIENT_IP` from the environment and publishes public DNS. It merges with the existing records, so MX, TXT and apex records are never destroyed. Review `--dry-run` first:

```sh
tidde dns sync --domain example.org --ip 203.0.113.10 --host face --host pulse --dry-run
```

### Base images

`tidde images list/mirror/preflight` handles the sovereign base-image mirror. The declared set is `grpc/infrastructure/images/baseimages.yaml`.

| Flag (all subcommands) | Default | Meaning |
| --- | --- | --- |
| `--file` | `infrastructure/images/baseimages.yaml` | the declared base-image set |
| `--ipv4` | `true` | force IPv4 for upstream pulls |
| `--json` | `false` | machine-readable output |
| `--only` | none | restrict to these images (upstream reference or mirror name; repeatable) |
| `--registry` | the set's own | destination registry override, for example `198.51.100.5:5000` |
| `--timeout` | `30m0s` | per-request timeout |

`mirror` adds `--dry-run` and `--force`. `preflight` reports which declared images are absent from the registry at the pinned digest and exits non-zero if any is not OK. It reads each repository's tag list and resolves the manifest; it never trusts the registry catalogue.

### Instances and access

| Command | What it does |
| --- | --- |
| `tidde instance request` | Open a GitHub issue requesting a new instance. Required: `--app`, `--tenant`. Also `--namespace` (default `tidde-system`), `--role`, `--image`, `--replicas`, `--compute-units`, `--tag k=v` (repeatable), `--user email[:role]` (repeatable; role `admin`, `writer` or `reader`), `--billing-account` (the purchaser the instance's model time is billed to; never empty) |
| `tidde instance list [--issues]` | List reconciled ClientInstances, or open requests with `--issues` |
| `tidde instance status` | Show reconciled ClientInstances on the cluster |
| `tidde instance reconcile` | Provision `instance-request` issues and apply user-request grants, then report back |
| `tidde instance add-user` | Open an issue granting users access to an existing instance: `--user email[:role]` (required, repeatable, default role reader), and `--instance`, or `--app` with `--tenant`, plus `--namespace` |

### Data connections

`tidde connection register <manifest>` registers data-source connections into TIDDE's console registry from a committed TOML manifest. It stores records and never dials a source. Flags: `--dry-run`, `--adopt-drift` (overwrite a console connection whose settings differ from the manifest), `--rotate-credentials` (replace the credential bundle of an existing connection). A manifest carries non-secret settings and the names of the environment variables each credential is read from, never a credential. The console is named with `--console-url` or `TIDDE_CONSOLE_URL`. The session comes from `TIDDE_CONSOLE_SESSION`, or from `TIDDE_CONSOLE_USER` plus `TIDDE_CONSOLE_PASSWORD`, and is never read from a config file. The manifest format and a template are in `connections/README.md`. Full guide: **Connections**.

### Console data

`tidde console reset --fresh [--confirm <instance>]` starts the console's metadata afresh: it deletes user data and keeps what the console needs to run. It is a dry run that lists what would be deleted and kept; `--confirm <instance>` (the name the dry run prints) scales the console to zero, runs the reset in a one-off pod, scales it back and starts a new audit chain whose genesis records the old chain's head hash. The old chain is never truncated. Flags: `--namespace` (default `tidde-system`), `--deployment` (default `tidde-operator`), `--container` (default `manager`), `--repo`, `--timeout` (default 30m).

### Security and compliance

| Command | What it does |
| --- | --- |
| `tidde scan [repo…]` | govulncheck across repos. `--fix` applies reachable-CVE bumps (go get to the fixed version, tidy, build-verify), `--json`, `--repo` (repeatable), `--timeout` (default 10m) |
| `tidde scan-sweep` | `scan --fix` across platform repos. `--owner` (default `org-runink`), `--repos`, `--branch` (default `security/auto-update`) |
| `tidde security scan` | govulncheck and gosec per Go module per root, emitting SARIF. `--roots`, `--sarif-dir` |
| `tidde security gate` | Ratchet the gosec SARIF against the committed baseline; exit 1 on new findings or new coverage holes. `--baseline-dir`, `--sarif-dir`, `--gate-severity` (`HIGH`, `MEDIUM` default, `LOW`), `--stale-days` (default 90), `--update` |
| `tidde security report` | Aggregate SARIF into a report with the NIST SSDF (SP 800-218) practice map. `--sarif-dir`, `--out` |
| `tidde security autoupdate` | Auto-update vulnerable dependencies |
| `tidde compliance gate` | Deterministic control checks over a repo (no model, no network); non-zero exit on findings. `--repo`, `--changed-files`, `--format text/md/json`, `--summary` |
| `tidde compliance inventory` | Recompute the audit-emitter inventory (`--write` updates the policy). Commit the result in the same pull request as the change |
| `tidde evidence validate/lint/public-view/fake-harness` | Check release-evidence documents (`runink.release-evidence/1`). `validate <file>` decodes strictly, recomputes the verdict, lints, and prints the disposition (accept, refuse or quarantine); `lint <file>` runs only the public-field lint; `public-view --scope public-artifact/private-artifact <file>` prints what a scope permits; `fake-harness --verdict … --evidence <out.json>` writes a synthetic document for tests, never real evidence |

### Coding agent

| Command | What it does |
| --- | --- |
| `tidde auth login/logout/status` | GitHub device-flow sign-in; the token is cached for your own use. `login` takes `--force` and `--no-browser` |
| `tidde session start` | Start a coding session against a repo: it works the task turn by turn in a clone and opens a branch and a draft pull request. Every shell or browser call needs human approval |
| `tidde session resume <id>` | Resume a persisted session with a new instruction |
| `tidde session list` | List persisted sessions |
| `tidde session serve` | Run instructions queued from the TIDDE console on this machine. It opens no listener; shell and browser calls are always denied; landing a pull request needs `--allow-land` |
| `tidde session sync` | Re-send pending session reports to the console |

Main `session start` / `session resume` flags: `--repo owner/name` (required), `--prompt`, `--issue`, `--model` (a tier, default `coder`), `--inference-url`, `--max-turns` (default 40), `--timeout` (default 2h), `--turn-timeout` (default 15m), `--base`, `--branch`, `--dry-run` (print the diff, push nothing), `--ready` (open the pull request ready for review instead of as a draft; the session never merges), `--verify off/build/test` (let the agent check its own work unattended; `test` runs workspace code only inside the bwrap sandbox), `--browser` and its `--browser-*` flags. `session serve` requires at least one `--repo`; there is no default and no wildcard. The session flags are covered in **Coding sessions**.

### Install medium and wizard

| Command | What it does |
| --- | --- |
| `tidde guide-bundle build/sign BUNDLE/verify BUNDLE [SIG]/keygen/source` | Build and sign TIDDE's install guide as a private guide bundle (ed25519) |
| `tidde host probe <user@host[:port]>` | Read-only SSH probe of a host's architecture, firmware, disks, RAM, network and OS, and how it can be installed. The host key must already be known or pinned (`--host-key`, `--host-key-alias`); there is no trust on first use and no password login. `--jump`, `--identity`, `--json`, `--timeout` |
| `tidde wizard` | Install Runink applications on a River node and create their admin logins. Run it as `sudo tidde wizard` after the admin logs in. `--serve` runs the graphical wizard on a loopback-only page opened with a one-time link; `--answers` runs scripted; `--dry-run` runs against an in-memory fake node |
| `tidde wizard status/skip` | Show what was installed; remove the first-boot login hint |

Selected `tidde wizard` flags: `--apps` (from `face,pulse,luna,forge`; TIDDE is implied), `--role server/runner` (runner installs only the CI runner pool), `--offline`, `--online`, `--payloads`, `--passphrase-file`, `--state` (default `/etc/runink/wizard-state.json`), `--plan`, `--inference standalone/routed/auto`, `--installation-admin`, `--licence-file`, `--admin` (default on), `--admin-user`, `--luna-owner-email`, `--domain` (default `runink.org`), `--listen` (loopback only; a non-loopback address is refused), `--firstboot`, `--health-timeout` (default 15m), `--redeploy`, `--accept-ram-warning`.

`tidde marketplace …` holds the first-boot steps of the cloud Marketplace image: `secret-access`, `admin-credentials deliver/show`, `admin-email`, `licence install`, `disk-seal`, `models-fetch` and `ready`.

### Platform operations

Run `tidde <command> --help` for each command's subcommands and flags.

| Command | What it does |
| --- | --- |
| `tidde payload images/bundle/no-reuse-check/repo` | Build the private stick's payloads (per-app images and application bundles, always from source at the pinned commits) and the guard against reuse. `payload repo import/verify/status/rollback` manages the node's signed `[runink-server]` package repository: it installs a bundle only after the manifest signature, every file's sha256 and size and every package signature verify, swaps it in atomically and keeps the old tree as `.previous` |
| `tidde models check/pin-gated/convert/rows/adapters/fetch` | The Runink Server's model set. `check` parses `models.lock` and fails on a malformed or pending row; `fetch` downloads the set at install, every file sha256-verified; `convert` converts safetensors to a mistral.rs UQFF once, off the node (it refuses to start when memory is below its measured peak); `adapters check/rows/verify/render` handles the trained LoRA adapters |
| `tidde mqtt device-cert` | Issue a device client certificate from the MQTT broker's device CA. `--cn` and `--out` required; `--csr` certifies a device-generated key; `--days` default 365, maximum 825 |
| `tidde node report` / `tidde node clean` | Report a managed host's disk use to the console's disk steward; run only the cleaning actions an admin approved there. Nothing is deleted without approval, except dangling image layers with `--prune-dangling`. `--dry-run` prints the report and sends nothing |
| `tidde registry-keeper retention/disk-check` | Keep the node-local registry and the node's disk inside their budget: delete unreferenced old images and garbage-collect, or start a retention run before the kubelet would evict |
| `tidde zfs-janitor run` | One disk-steward pass over the node's ZFS pool. A dry run unless `DISKSTEWARD_DRY_RUN=false` |
| `tidde review-trigger` | Kick the TIDDE review sweep (`repository_dispatch` `tidde-review-sweep`) unless one is already waiting. `--api`, `--key-file`, `--org`, `--repo` |
| `tidde snapshot sync/verify` | Re-sync one committed sibling snapshot from a checkout, or fail if one contains anything named `.git` |
| `tidde lint shell-ratchet` | Every tracked shell script is listed in `scripts/shell-ratchet.txt`, and the list only shrinks |
| `tidde sim refute` | Report review findings of pull requests as refuted into the self-improvement memory |
| `tidde rename` | The one cut-over to the TIDDE object names: copy, stop, swap, apply, verify, retire. A dry run unless `--apply`; `--step` selects one step |
| `tidde migrate-namespace` | Move FACE from its legacy namespace to `face-system`, one step at a time. A dry run unless `--apply`; `--step` runs preflight, namespace, copy, verify-data, stop-old, start-new, edge, verify, rollback or retire |
| `tidde bench audit` | Time the console audits end to end: p50 and p95 per phase. `--runs` (default 5), `--audit all/platform/model-agent/data`, `--gate` (default 3m; exit non-zero if any run's total exceeds it), `--json`; `--judge` times the judge agent instead |

## Command-name quick index

`app` · `auth` · `bench` · `build` · `bump-fleet-image` · `cluster` · `completion` · `compliance` · `connection` · `console` · `deploy` · `dev` · `dns` · `evidence` · `gitops` · `guide-bundle` · `host` · `images` · `instance` · `lint` · `local` · `marketplace` · `mesh` · `migrate-namespace` · `models` · `mqtt` · `node` · `payload` · `registry-keeper` · `rename` · `review-trigger` · `scan` · `scan-sweep` · `security` · `session` · `sim` · `smoke` · `snapshot` · `status` · `wizard` · `zfs-janitor`
