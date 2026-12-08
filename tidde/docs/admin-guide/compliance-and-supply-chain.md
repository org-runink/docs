---
type: Security
title: "Compliance Gate, Image Supply Chain, Secure Boot & Privacy"
description: "Automated compliance gate, container image supply-chain checks, kernel lockdown, release evidence, sovereignty and privacy, each stated from what the code does today."
tags: [tidde, compliance, supply-chain, secure-boot, sovereignty, privacy, evidence]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-order: 8
related:
  - /tidde/admin-guide/security-and-release-notes
  - /tidde/admin-guide/access-and-roles
---

# Compliance Gate, Image Supply Chain, Secure Boot & Privacy

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Audit TIDDE's technical controls, the automated compliance gate, the container image supply chain, kernel lockdown, release evidence packs, and privacy commitments.

> **Nothing here is a certification.** SOC 2 and ISO/IEC 27001 are organisational certifications that need an accredited auditor and an observation window. The tooling described here checks technical controls and says what each check does **not** decide. Verify a row against the cited file before you assert it in an audit.

## Compliance Framework

The platform's technical controls, by area. It covers TIDDE and the apps that share the platform, on the single-node on-premises Kubernetes (k0s) substrate that `tidde deploy --mode onhost` targets and on a local development cluster (`--mode local`; `grpc/internal/cli/root.go`). The framework names used below (SOC 2, ISO/IEC 27001, ISO/IEC 42001) are the ones the code itself attaches to the gate's checks (`rust/crates/compliance/src/checks/`); other mappings are not asserted here.

### 1. Deployment model

| Layer | What the code does |
|---|---|
| Cluster | k0s, no managed control plane. `tidde deploy --mode onhost` targets the node's own single-node k0s; `--mode local` a multipass k0s. |
| Public edge | The `devgateway` edge terminates TLS and gates access to the console (`rust/crates/devgateway`, `grpc/cmd/devgateway`). The browser-trusted wildcard certificate is obtained by `certsync` through the DNS-01 challenge (`rust/crates/certsync`). |
| Between services | Rotating mTLS from the platform's own certificate authority (`.github/security-snapshot/pki`, a copy of the `security` library). |
| Secrets | The `security/secrets` backends plus AES-256-GCM envelope encryption: a per-object data key wrapped by a key-encryption key (`.github/security-snapshot/secrets/envelope/envelope.go`). |
| App consoles | Flutter. The web console is served by the tidde-operator; the TIDDE console also builds as an Android app that is not yet published (`flutter/android/`, `docs/android.md`). |

### 2. Identity, authentication and access control

| Control | Implementation |
|---|---|
| Console sign-in | A Google ID token, verified by the console; the address must be verified by Google. The platform's JWT verifier checks signatures against the issuer's published keys, validates `iss`/`aud`/`exp`/`nbf`, and refuses `HS*`, `none` and unknown algorithms (`.github/security-snapshot/oidc/oidc.go`). A signed session cookie follows, with a 12 hour lifetime (`rust/crates/tidde-console/src/s00b_auth_tenancy/authcfg.rs`). |
| Fail-closed sign-in | With neither `CONSOLE_ALLOWED_EMAILS` nor `CONSOLE_ALLOWED_HD` set, nobody may sign in (`authcfg.rs`, `email_allowed`). |
| Privileged writes | Every privileged console write goes through one predicate, is checked against a write list and is recorded in the audit chain whether it succeeds, fails or is refused. See [Access and roles](/tidde/admin-guide/access-and-roles). |
| Per-tenant isolation | Tenant instances carry identity labels and scheduling isolation (`rust/crates/tidde-placement`), a per-instance NetworkPolicy (`grpc/operators/tidde/internal/controller/instance_frontdoor.go`), and tenant governance policies, quota and limit range (`grpc/infrastructure/gitops/components/tenant-governance/`). |
| Members of an instance | An app instance can edit only its own instance's `spec.users`; an admission policy refuses anything else (`grpc/infrastructure/apps/tidde/kustomize/admission/clientinstance-member-writes.yaml`). |

### 3. Cryptography and data protection

| Control | Implementation |
|---|---|
| In transit | mTLS between services; TLS at the public edge. |
| At rest | AES-256-GCM envelope encryption. The object store and the connection store refuse to start without a usable `TIDDE_ENVELOPE_KEK` rather than fall back to plaintext. |
| Secrets | Backends under `security/secrets`; Kubernetes Secrets; no secrets in the client apps. |

### 4. Network security

| Control | Implementation |
|---|---|
| Default-deny ingress | A NetworkPolicy with `podSelector: {}` and `policyTypes: [Ingress]` per app (`grpc/infrastructure/apps/*/kustomize/governance/network-policies.yaml`) and for the inference plane (`grpc/infrastructure/apps/_shared/inference/`). |
| Segmentation | Per-tenant governance policies (`tenant-governance/networkpolicy.yaml`). |
| Gap | **Egress is left open** in the app policies (the policy files say so). Per-app egress allow-lists are not in place. |

### 5. Logging, monitoring and risk

| Control | Implementation |
|---|---|
| Audit trail | Every security-relevant control-plane action is an event with `time`, `seq`, `actor`, `action`, `resource`, `outcome` (`success`, `denied` or `failure`), `detail`, `sourceIp`, the hash of the previous record and its own hash. The hash is `sha256("seq\|time\|actor\|action\|resource\|outcome\|detail\|prevHash")`, so deletion or tampering is detectable. The chain continues across restarts and `verify_chain` names the first record that does not hold (`rust/crates/tidde-audit/src/lib.rs`). |
| Vulnerability scan | `tidde scan` runs govulncheck over Go modules, call-graph aware; `--fix` applies reachable-CVE dependency bumps, then tidies and build-verifies (`grpc/internal/cli/scan.go`). |
| SAST and SCA sweep | `tidde-security-sast.yml` runs weekly (cron `17 4 * * 0`, Sunday 04:17 UTC) and on demand over core and its sibling repositories. It runs `tidde security scan` (gosec and govulncheck, SARIF per module), then `tidde security gate` (a baseline ratchet that fails on a new finding at MEDIUM severity or above, or a newly unscannable module), then `tidde security report` (a NIST SP 800-218 SSDF map). A deduplicated tracking issue is updated each run. **Scope limit:** source SAST and dependency scanning only. |
| Secrets scan | `CHK-SEC-01` (below) scans the working tree on every pull request. A `gatekeeper` workflow also runs on every pull request and push to main with a gitleaks configuration (`.gitleaks.toml`); its internals live in the organisation's shared workflow repository and are not verified here. The doctor agent runs gitleaks over the working tree. |
| IaC and DAST | **Not wired.** No workflow runs a dynamic application security test. `tidde-manifest-validate.yml` schema-validates the on-host manifests, and `tidde-terraform-guard.yml` restricts Terraform to the Marketplace package format; neither is a security scanner. |

#### The per-pull-request control gate

`.github/workflows/tidde-compliance-gate.yml` builds and runs the checker (`rust/crates/compliance`, a Rust port of the Go gate) on every pull request. The workflow has no `paths:` filter and no job-level `if:`, so it always reports. It makes **no model call and no network call**: the crate depends only on `regex`, `serde` and `serde_json`. It decides source at one commit; it does not decide runtime behaviour, and its report never asserts compliance.

| Id | Check | Family it evidences | What it decides |
|---|---|---|---|
| `CHK-TLS-01` | transport security | SOC 2 CC6.6, CC6.7 | AST: `insecure.NewCredentials()`, `grpc.WithInsecure()`, `InsecureSkipVerify: true`, `MinVersion` below TLS 1.2 |
| `CHK-SEC-01` | hardcoded credentials | SOC 2 CC6.1 · ISO 27001 A.5.17, A.8.24 | issuer-defined credential formats (PEM private keys, AWS, GitHub, Google, Slack and Stripe tokens, signed JWTs) across file types, plus entropy scoring of Go string literals bound to credential-named identifiers. Working tree only: it does not read git history and cannot tell a live credential from a revoked one |
| `CHK-SEC-02` | credential provenance | SOC 2 CC6.1 · ISO 27001 A.5.17, A.8.24 | credential-named values read from the environment in scoped packages (configured per repository) |
| `CHK-AUD-01` | audit logging | SOC 2 CC7.2 · ISO 27001 A.8.15 | a ratchet at function granularity: an inventoried function that stops emitting an audit event fails |
| `CHK-SUP-01` | supplier / licensing | SOC 2 CC9.2 · ISO 27001 A.5.20, A.8.30 | a denylist of module prefixes over every `go.mod`. It is not a licence inventory and does not see transitive-only modules |
| `CHK-AUT-01` | authentication surface | SOC 2 CC6.1 · ISO 27001 A.5.15, A.5.16 | set equality, in both directions, between the endpoints that skip authentication and the approved list |
| `CHK-AUT-02` | HTTP authentication path | SOC 2 CC6.1 | every registered HTTP route and every opt-in authorizer reaches an authentication call; public routes are approved per registering file, never per path. It decides that a call is reachable, not that it is correct |
| `CHK-AUT-03` | unconditional exemptions | SOC 2 CC6.1 | a method prefix that must never be exempt is not in a bare hand-off skip block. It decides unconditionality, not adequacy |
| `CHK-CHG-01` | change control | SOC 2 CC8.1 · ISO 27001 A.8.32 | the pull request has a description and an attributed author, and edits to the controls themselves (policy, gate workflow, guard tests) are listed by name. It cannot decide reviewer approval, which is branch protection |

The checks parse Go syntax rather than grep it, so a comment that mentions an insecure call cannot trip a check. Accepted findings live in a reasoned allowlist in `.github/compliance-policy.json`; an inline `pragma: allowlist secret` is honoured, recorded in the run's evidence and flagged by `CHK-CHG-01` when a pull request adds one. Run it locally with `compliance-gate --repo <dir> --format text|md|json` (exit code 0 clean, 1 findings, 2 usage or policy error). Details: `docs/compliance-gate.md`.

### 6. AI governance (ISO/IEC 42001)

| Control | Implementation |
|---|---|
| Sovereign inference | The platform's code never calls a third-party AI service: inference is the platform's own model router and engines. Language tiers run on mistral.rs, speech on ONNX Runtime and images on stable-diffusion.cpp. The model files the Server serves are pinned by repository, revision, size and SHA-256 in `river-payload/models.lock`; the current set is Qwen3.8-27B for the general, coder and vision tiers, Qwen3Guard-Gen-0.6B as the guard tier, Qwen3-Reranker-0.6B, Qwen3-Embedding-0.6B, Voxtral for speech-to-text, and the text-to-speech and image models listed in `docs/inference/placement.md`. |
| Guardrails | OpenBias: a rule book of markdown files parsed at load (`rust/crates/openbias`, copied from the `security` library). A fired rule refuses whatever its severity; a rule book that cannot be loaded refuses everything. **Scope limit:** these are phrase and pattern rules over text, not an evaluation of any model. |
| Agent enforcement | The reviewer, fixer, doctor, triage, deployer, judge, curator and hunter agents enforce the OpenBias rules. The guard model screens instructions and fenced content; a human-review verdict, or content the guard could not assess, withholds a writing agent's write and annotates an advisory agent's comment. The curator runs the output rules only. The compliance and risk agents do not enforce OpenBias. **Not measured:** the guard model's accuracy and false-positive rate. |
| Bias and fairness evaluation | **Gap.** No tier has been assessed. `grpc/operators/tidde/internal/console/biasassessment.json` records `not-assessed` per tier, with what an assessment would measure, and the console refuses an `assessed` status without a committed report. |
| Human oversight | Agent autonomy defaults to human-in-the-loop. Every action class defaults to `hitl`; `auto` is recorded but not executed by this build. Hard guardrails keep secrets, keys and the certificate authority human (`secrets-and-kek`), and agents never merge (`agents-never-merge`) (`grpc/operators/tidde/internal/console/guardrails.go`). |

### 7. Agent-to-agent (A2A) security

The A2A library (a copy is `.github/mesh-snapshot/a2a`) is the inter-agent channel. Partner agents at a customer's data platform are reachable only when an administrator configured that data source on the console, every task needs a person's approval (a denial or no answer within 15 minutes is a refusal), and no credential leaves the connection store. There is no console screen for it yet; the surface is the API.

### 8. Client (Android) constraints

- **No address and no client id in the app.** The person enters their instance (https only) and the app reads that instance's public configuration at run time. The instance address and the console's session id are kept in the platform secure store and excluded from backup (`flutter/android/app/src/main/res/xml/data_extraction_rules.xml`).
- **Authentication is server-verified.** The client cannot assert its own identity.
- **Transport.** HTTPS only: cleartext traffic is off in the manifest and the network security config.
- **Permissions.** `INTERNET` and `RECORD_AUDIO` (voice input in Ask TIDDE, requested when the person taps the microphone). `MODIFY_AUDIO_SETTINGS` and the Bluetooth permissions are stripped from the merged manifest (`flutter/android/app/src/main/AndroidManifest.xml`).
- **Release build.** Backup off, R8 shrinking and Dart obfuscation on (`flutter/android/app/build.gradle.kts`); `build-android.yml` builds an obfuscated, unsigned bundle, and the upload key is held outside the repository.

### 9. Gap analysis

| Gap | Where it is recorded |
|---|---|
| The Android app's sign-in with a Google account is implemented but needs an Android OAuth client and has not been run on a device; password sign-in works. | `docs/android.md` |
| Egress NetworkPolicies are open; only ingress is default-deny. | the policy files above |
| Container images are not signed (see below). | `docs/IMAGE-SUPPLY-CHAIN.md` |
| No secrets scan over git history in this repository's own gate; no IaC scanner; no DAST. | section 5 |
| No bias or fairness evaluation of any model tier. | section 6 |
| Access reviews, change management evidence and disaster-recovery test cadence are operational processes, outside the code. | n/a |

## Image Supply Chain Integrity

Covers the images the node runs: the ones `.github/workflows/tidde-images-build.yml` builds with werf and buildah and pushes to the node-local registry as `<registry>/runink/<image>:<tag>`.

Status: **SBOM yes, scanning yes (reporting only), signing no.**

### What runs today

A matrix `scan` job in `tidde-images-scan.yml`, its own workflow and not part of the build, handles one image per entry. It submits two Kubernetes Jobs on the node and collects their output:

| Job | Image | Produces |
|---|---|---|
| `sbom-<image>` | `anchore/syft:v1.51.1` | an SPDX SBOM, `<image>.spdx.json` |
| `secscan-<image>` | `aquasec/trivy:0.74.0` | a CVE report, `<image>.trivy.json`, scanning for CRITICAL and HIGH vulnerabilities, plus a run summary table |

Both land in the `supply-chain-<image>` workflow artifact (retention is 1 day, so read them the day of the run).

### When it runs

**Nightly at 04:47 UTC** (cron `47 4 * * *`) and by hand. A build no longer starts it. The `plan` job skips dispatches sent by the bot from repositories still pinned to an older build workflow. To scan by hand:

```sh
gh workflow run tidde-images-scan.yml -R <org>/<repo> \
  -f images="face-backend pulse-backend" -f tag=latest -f origin="manual"
```

### Nothing here can fail or delay a build

The scan is its own workflow run, so nothing on a deploy path waits for it. The script ends in an explicit `exit 0`, every scanner call uses `--exit-code 0`, and a failure mode (cluster unreachable, a Job that never completes, an image missing from the registry, a truncated log) produces a warning, not a failed run.

### How you tell scans are still happening

- The run list of `tidde-images-scan.yml` is the scan history; the run name carries the tag and the origin.
- The `scan coverage` job goes red when a run produced neither a CVE report nor an SBOM for any image.

### Design choices

- **In-cluster Jobs, not steps on the runner.** The runner pod has no `hostNetwork`, so it cannot reach the node-local registry, and it drops all capabilities with privilege escalation off, so rootless container builds fail there. The scan Jobs use `hostNetwork` but run unprivileged (`privileged: false`, `allowPrivilegeEscalation: false`).
- **Two Jobs, not one.** syft and trivy fail independently, so one tool misreading the registry's plain-HTTP endpoint cannot lose both outputs.
- **Registry precheck.** The Job asks the registry for `/v2/runink/<image>/tags/list`, not `/v2/_catalog`, because the catalogue lists repositories, not tags: an image holding only a build intermediate tag would read as present.
- **Payload integrity.** Both artifacts travel through pod logs, so the CVE report is checked against a `sha256sum` the pod prints and the SBOM with `jq -e`; a corrupt artifact is discarded rather than published.
- **SPDX, not CycloneDX.** SPDX is ISO/IEC 5962 and is the format the SBOM minimum-elements guidance names.
- **Do not chain the scanner off the SBOM.** The scan reads the image itself; scanning from the SBOM undercounts.
- **Trivy cache.** The vulnerability database is cached on the node (`hostPath`) so it is downloaded once, not per image.

### The scan gate is not armed

A gate that is red on arrival gets disabled, so the scan reports and blocks nothing. Arming it needs, in order: base images with no fixable findings, then `--exit-code 1` with `--ignore-unfixed` (which makes the scan run go red, a signal that still blocks nothing), and only then a structural change so a roll consults the scan's verdict, because the scan runs in its own workflow precisely so no roll waits on it.

### Signing: not implemented

No workflow signs an image and no cosign step exists. No admission policy in the manifests verifies image signatures; the admission policies present narrow `ClientInstance` member writes and the runner's Job grant in one namespace. Keyless signing would also need `id-token: write` granted through `tidde-deploy.yml` to the reusable build workflow, a reachable Sigstore from the build pod, and a decision on publishing to a public transparency log. Signing without admission-time verification would not close the gap.

## Evidence Collection & Verification

### Release evidence: `runink.release-evidence/1`

This section is for the **producer** side: the harnesses that test River and distribution artifacts and write one evidence document per run. It describes exactly what TIDDE accepts. The rules are enforced by `rust/crates/tidde-evidence` (ported from the in-repo module `grpc/operators/evidence`), shared by the `tidde` CLI and the console. Check a document offline:

```sh
tidde evidence validate  run.json                          # accept / refuse / quarantine, with every reason
tidde evidence lint      run.json                          # the public-field lint only
tidde evidence public-view --scope private-artifact run.json   # what a scope would allow out
```

Evidence publication is not a regular workflow. Nothing in TIDDE publishes evidence on every run; `PublicView` builds bytes only for a scope its caller names. When evidence is published, it goes through the on-premises Server's self-hosted GitHub Actions runner to the public River repository, set up in the install wizard. The cloud marketplace edition has neither.

#### The document

One JSON object per harness run.

```json
{
  "schema": "runink.release-evidence/1",
  "run_id": "01K6M8Z3Q4R5S6T7V8W9X0Y1Z2",
  "harness_version": "9c1e0b7a4d3f2e1c0b9a8f7e6d5c4b3a29180716",
  "harness": "river-packages",
  "verdict": "pass",
  "started_at": "2026-10-03T14:21:08Z",
  "ended_at": "2026-10-03T14:29:55Z",
  "subject": {
    "kind": "pacman-repo",
    "name": "runink",
    "version": "runink-os-2026.10",
    "commit": "5aff1f21943836fbdd22d6f787ef866622342d9f",
    "artifact_sha256": "<64 lowercase hex>",
    "artifact_path": "repo-runink-os-2026.10"
  },
  "environment": {
    "host_kind": "server-node",
    "arch": "x86_64",
    "runner": "tidde-runner",
    "container_image": "runink-os-builder",
    "kvm": true
  },
  "declared_checks": ["db-resolves", "install-all", "versions-match", "signature-chain"],
  "checks": [
    { "name": "db-resolves",     "verdict": "pass", "detail": "pacman -Sy saw 12 packages" },
    { "name": "install-all",     "verdict": "pass", "detail": "12 installed, 0 conflicts" },
    { "name": "versions-match",  "verdict": "pass", "detail": "linux-runink 7.2.7.zen1-1" },
    { "name": "signature-chain", "verdict": "skip", "detail": "unsigned: the release key is held offline" }
  ],
  "totals": { "pass": 3, "fail": 0, "skip": 1 },
  "signing": { "signed": false, "reason": "the release key is held offline; no agent signs" },
  "logs": [ { "name": "pacman.log", "sha256": "<64 lowercase hex>", "path": "pacman.log" } ]
}
```

A complete example with real hex values is `grpc/operators/evidence/testdata/contract-example.json`, the golden test fixture, so it is always a document TIDDE accepts.

| Field | Required | Rule |
|---|---|---|
| `schema` | yes | a known version; today only `runink.release-evidence/1` |
| `run_id` | yes | a ULID: 26 characters of canonical uppercase Crockford base32, first character `0` to `7`. A new one for every run; TIDDE refuses a `run_id` it already stored |
| `harness_version` | yes | the harness's own commit, 40 lowercase hex characters (the commit of the checkout under test is acceptable when the binary has no VCS stamp); a `-dirty` suffix is refused |
| `harness` | yes | lowercase `[a-z0-9-]` segments joined by `/`, at most 128 characters, for example `river-packages` or `river-tier1/memtune`. Storage maps each `/` to `_`. A name with `..`, `.` or an empty segment is refused |
| `verdict` | yes | `pass` or `fail`; it must equal the verdict TIDDE recomputes |
| `started_at`, `ended_at` | yes | UTC RFC 3339 ending in `Z` (offsets such as `+00:00` are refused); `ended_at` not before `started_at` |
| `subject.kind` | yes | `source`, `pacman-repo`, `iso` or `image` |
| `subject.name` | yes | free text, linted |
| `subject.commit` | yes | 40 lowercase hex characters |
| `subject.artifact_sha256` | no | 64 lowercase hex characters when present |
| `environment.host_kind` | yes | `server-node`, `dev-box` or `ci`; a category, never a hostname |
| `environment.arch` | yes | `x86_64` or `aarch64` (Go's `amd64` and `arm64` are refused) |
| `declared_checks` | yes, non-empty | the check names the harness will run, declared up front, no duplicates |
| `checks[]` | | `name`, `verdict` (`pass`, `fail` or `skip`), `detail` |
| `totals` | yes | counts of `checks[]` by verdict |
| `signing.signed` | yes | must be present and `false`; `true` is refused |
| `logs[]` | no | `name`, `sha256` (64 hex characters, required), `path` (a relative basename) |

**Strict decoding.** An unknown field anywhere is an error that names the field. A repeated key is an error (with last-wins JSON, a repeated `verdict` would read as a pass). Trailing data after the object is an error, and so is a document over 4 MiB (`rust/crates/tidde-evidence/src/decode.rs`).

#### The verdict is recomputed, never trusted

The verdict is `pass` only if at least one check is declared, every declared check has an entry, no check has verdict `fail`, no undeclared check appears, and no check name appears twice. A `skip` is never a pass; it does not fail the run by itself, and it must carry a non-empty `detail`. A document whose stated `verdict` or `totals` disagree with the recomputed ones is **refused**:

| What happened | How it reads | Result |
|---|---|---|
| the harness never ran | `checks: []` | recomputed `fail`; a stated `fail` is accepted as a fail, a stated `pass` is refused |
| a declared check silently did not run | `pass` with a name missing | refused (`verdict-mismatch`, `check-missing`) |
| a wrapper hid a failure | `verdict: pass`, `totals.fail: 1` | refused (`verdict-mismatch`) |

A producer should report a missing check explicitly as `{"name": "...", "verdict": "fail", "detail": "did not run"}`.

#### The public-field lint

Every string field is linted before storage and again before publication. A document with any finding is **quarantined**: stored privately with the reasons and never published. Findings name the field and the category, never the value.

| Rule | Rejects |
|---|---|
| `lint-absolute-path` | any absolute POSIX path, `file:/…`, `C:\…`, `C:/…`, UNC paths |
| `lint-private-ip` | RFC 1918, IPv6 ULA, the 100.64.0.0/10 shared range, link-local, loopback, unspecified |
| `lint-internal-hostname` | `*.svc.cluster.local`, `*.cluster.local`, `*.ts.net`, `*.lan`, `*.local`, `*.internal`, `*.localdomain`, `*.home.arpa`, `*.intranet`, `*.corp`, `localhost` |
| `lint-token` | GitHub token prefixes, AWS access key ids, PEM blocks, JWT-shaped strings, Slack tokens, Google API keys, live Stripe keys, long `Bearer` values |
| `lint-high-entropy` | a hex run of 32 or more characters, or a long base64-like run with mixed case, a digit and high entropy |
| `lint-log-path` | a `logs[].path` that is not a relative basename |

The hash and id fields (`run_id`, `harness_version`, `subject.commit`, `subject.artifact_sha256`, `logs[].sha256`) are format-checked instead, so the entropy rule skips them. Put full SHAs in those fields, not in a `detail`: a 40-hex commit inside a detail is indistinguishable from a secret and is quarantined. Short SHAs in prose are fine. Redaction placeholders such as `~/kit` and `<repo>/cli/go.mod` name no host and are not flagged.

#### Publication scopes

`PublicView(doc, scope)` re-runs validation and the lint, then returns one of two projections. There is no default scope.

| Scope | For | What leaves TIDDE |
|---|---|---|
| `public-artifact` | the public River ISO and packages | the whole document, after lint |
| `private-artifact` | Server, TIDDE and FACE images | `schema`, `harness`, `verdict`, `started_at`, `ended_at`, `totals`, and `checks[]` as `{name, verdict}`; every `detail`, plus `run_id`, `subject`, `environment`, `declared_checks`, `signing` and `logs`, is stripped |

#### Writing the file

Write to a temporary file in the same directory named `.<name>.json.tmp`, `fsync` it, then `rename(2)` it to `<name>.json`. TIDDE's reader refuses a file unless all four hold: the **name** ends in `.json` and is not hidden or marked in-progress (`.tmp`, `.part`, `.partial`, `.swp`, `~`, `.inprogress`); it is a **regular file** (no symlinks, FIFOs or devices); it is **stable** (size, mtime and inode unchanged across the read, bytes read equal to size); and it is **complete** (one whole JSON object).

#### Dispositions

| Disposition | When | What TIDDE does |
|---|---|---|
| `refuse` | it does not decode, a validation rule fails, or the `run_id` was already stored | not stored as evidence; kept privately under `quarantine/` with its reasons (admins only), so a refused run shows as refused |
| `quarantine` | valid, but the lint found something | stored privately with the reasons, never published |
| `accept` | valid and lint-clean | stored; may later be projected through a named scope |

### Running a harness from TIDDE (DevEx › Agent runs › Evidence)

The console's `runink.core.evidence.v1.EvidenceService` runs a **registered** harness on demand, as a one-shot Kubernetes Job, and shows what it found. An admin presses Run; nothing runs on a schedule.

**The registry** is the ConfigMap `tidde-system/tidde-evidence-harnesses` (`grpc/infrastructure/apps/tidde/kustomize/evidence/harnesses.json`). Each entry names an image and an argv with three placeholders, `{out}`, `{run_id}` and `{harness}`. An entry with `pending` set is listed but cannot run; the `river-packages` entry is pending today. The `fake-*` entries run `tidde-runner evidence fake-harness`, which emits a synthetic document per rule (`--verdict pass|fail|skip-missing-detail|undeclared|stale-run-id|lint-leak`) so a producer can see each outcome.

**What a harness must do:**

1. Accept `--evidence <out>` and write exactly one document there, atomically.
2. Accept the run id TIDDE minted (`--run-id <ULID>`, also in `$RUNINK_EVIDENCE_RUN_ID`) and use it verbatim. TIDDE refuses a document carrying another run id (`run-id-not-dispatched`), naming another harness (`harness-not-dispatched`), or starting more than two minutes before TIDDE dispatched it (`started-before-dispatch`).
3. Exit as it likes: the exit status is recorded, the verdict is recomputed from the document. No document at all is stored as **no evidence**, a failure, never a pass.

Also exported to the harness: `RUNINK_EVIDENCE_OUT`, `RUNINK_EVIDENCE_HARNESS`, `RUNINK_EVIDENCE_SUBJECT_NAME`, `RUNINK_EVIDENCE_SUBJECT_VERSION`, `RUNINK_EVIDENCE_SUBJECT_COMMIT`.

**The Job** runs in `tidde-system`: one try, no service-account token, an init container that copies `tidde-runner` into a shared volume, then `tidde-runner harness --run-id <id> --evidence /evidence/evidence.json -- <argv>`. `tidde-runner` prefixes every line the harness prints with `harness| `, reads the document with the atomic reader, and prints one frame carrying the size and sha256 of the exact bytes, which the console reads from the pod log.

**The store** is append-only on the console's object-store bucket (create-once objects, sealed like the console's app file root):

| Key under `core-console/evidence/` | What |
|---|---|
| `dispatch/<run_id>.json` | what TIDDE started, when, by whom |
| `<StorageKey(harness)>/<run_id>.json` | an accepted document, byte for byte |
| `quarantine/<run_id>.json` | a quarantined or refused document with its reasons (admins only) |
| `index/<run_id>.json` | the run's outcome: `stored`, `quarantined`, `refused` or `no-evidence` |
| `published/<run_id>.json` | the publication record (target, sha256, who, when) |

### Publication: the `repository_dispatch` payload

`PublishRun` (admin only, after `PreviewPublication` showed the exact bytes) builds `PublicView(doc, scope)` for the harness's registered scope and POSTs it to the GitHub dispatches API of `TIDDE_EVIDENCE_PUBLISH_REPO`, with the credential read from the file named by `TIDDE_EVIDENCE_DISPATCH_TOKEN_FILE` (Secret `tidde-system/tidde-evidence-dispatch`, key `token`). Both are written by the on-premises install wizard; without them the call answers `FailedPrecondition: publication is configured in the on-prem install wizard`. A run is published once; a quarantined or refused run never.

```json
{
  "event_type": "runink-evidence",
  "client_payload": {
    "schema": "runink.evidence-dispatch/1",
    "scope": "public-artifact",
    "harness": "river-packages",
    "run_id": "01K6QZ…",
    "verdict": "pass",
    "sha256": "<hex sha256 of the view bytes>",
    "path": "evidence/<StorageKey(harness)>/<run_id>.json",
    "view_b64": "<base64 of the exact PublicView bytes>"
  }
}
```

`verdict` is TIDDE's recomputed verdict. The receiving workflow must accept only `schema == runink.evidence-dispatch/1`, base64-decode `view_b64`, refuse unless its sha256 equals `sha256`, refuse a `path` that is not `evidence/<one segment>/<ULID>.json`, and commit the decoded bytes unchanged at `path` without re-serialising the JSON. Views over 32 KiB are refused by TIDDE rather than truncated (`grpc/operators/tidde/internal/console/evidence_publish.go`).

## Sovereignty Roadmap

Where the platform stands on "no external dependency". Each line names the file that shows it.

### Already sovereign

- **Compute**: single-node k0s on your own hardware (`tidde deploy --mode onhost`). No managed Kubernetes.
- **Inference**: the platform's own engines behind the model router, in the `inference` namespace (`grpc/infrastructure/apps/_shared/inference/`). No external AI API.
- **Deploy path**: an issue, then the self-hosted runner on the node, then a `ClientInstance` that the tidde-operator reconciles (`.github/workflows/tidde-bare-deploy.yml`). Delivery is GitHub Actions (`tidde-cd.yml`); Argo CD and Argo Workflows were removed (`grpc/infrastructure/gitops/README.md`).
- **Images**: built in-cluster by `tidde-images-build.yml` and pushed to the node-local registry (`grpc/infrastructure/apps/_shared/registry/`); base images are mirrored there (`tidde images mirror`).
- **Object storage**: the platform's own filesystem-backed, S3-compatible object store; only the `minio-go` client remains, pointed at it.
- **Edge and PKI**: the devgateway edge terminates TLS and the mesh runs on the platform's own certificate authority.

### External dependencies that are inherent trade-offs

- **DNS**: the public app subdomains live in Hurricane Electric DNS (`docs/dns-namecheap.md`); a public domain needs a registrar and authoritative DNS.
- **Public TLS**: the edge's browser-trusted wildcard comes from Let's Encrypt by DNS-01 (`rust/crates/certsync`); browsers do not trust the platform's own CA.
- **GitHub**: the self-hosted runner removes the compute from GitHub, but source control and workflow orchestration remain GitHub.

### Open infrastructure hardening

- **Static IP**: a residential public IPv4 lease is handled by `ddnssync`, which keeps the A records current (`rust/crates/ddnssync`).
- **High availability**: single node; multi-node k0s is the path to resilience.
- **GPU acceleration**: the on-premises Server's language tiers run on CPU through mistral.rs, with image generation on Vulkan (`docs/inference/placement.md`).

## Privacy Notice

This policy covers the **Runink TIDDE** console, on the web and, once Runink publishes it, as the Android app (application id `org.runink.tidde`; not yet available), and the TIDDE deployment it connects to. For the rest of the Runink platform, see the [general privacy policy](https://runink.org/privacy/).

TIDDE is a console for a deployment that you or your organisation run. The app is a window onto that deployment. We do not host a deployment you run, and we do not receive your data through the app. During a trial, or when you use a shared instance that Runink runs, your workspace is hosted by Runink, and Runink holds its data on your behalf.

### Who can use TIDDE

TIDDE is not open to the public. An administrator of your organisation's deployment adds you. The app has no sign-up form.

### What TIDDE handles

**Your account**

- **Sign-in.** You enter the address of your deployment, then your user name and password, if your deployment enables password sign-in. If your deployment offers Google sign-in, you can use that instead. The app sends only Google's signed identity token to your deployment, which checks it. We never see your Google password.
- **Your account record.** Your deployment holds your email address and your role. The app shows your email address.
- **Your session.** Your deployment sets it, and it ends after 12 hours. Signing out ends it.

**What you do in TIDDE.** The questions you ask, the chat text you type, the commands you run and the notes you save go to your deployment and are kept there. On the web you can also choose a file to import (for example, a spreadsheet); the file goes to your deployment.

**On your device.** The console keeps a few interface choices: your language, light or dark theme, the last instance you chose, and whether the side rail is collapsed. On the web these live in your browser's local storage. The Android app also keeps your instance address and session id in the platform secure store. Clear your browser data, or the app's data on Android, to remove them.

**Microphone.** The web console and the Android app can use the microphone for voice input in Ask TIDDE, and only when you press the microphone control (the Android app asks for the permission at that moment). The recording goes to your deployment, which turns it into text, and the app does not keep the audio.

### What TIDDE does not collect

- **No advertising, no analytics and no crash-reporting service** in the app: it declares no Firebase, Crashlytics or Sentry dependency (`flutter/pubspec.yaml`).
- **No location, contacts, calendar, messages, photos or device identifiers.** The Android app asks for two permissions: internet access and, for voice input, the microphone.
- **No backup of app data.** Android backup and device transfer are switched off for the app.

### Where your data goes

**The app talks to one server: the deployment whose address you entered.** It connects over an encrypted connection only (the address must be `https://`; cleartext is refused). We do not receive what you send. The owner of your deployment is responsible for that data under their own policy, and the [general policy](https://runink.org/privacy/) covers what Runink handles for your organisation's account.

The one outside party the app can contact is **Google**, for sign-in, and only when you choose Google sign-in. Google's privacy policy applies to that step.

We do not sell your data, and we do not share it with anyone for advertising.

### Deleting your data

- **On your device:** uninstall the app, or clear its storage.
- **On your deployment:** ask your administrator to delete your account or the data it holds.
- **Anything Runink can do:** write to the contact below.

### Children

TIDDE is a business console for administrators. It is not meant for children.

### Changes to this policy

We post changes on this page and update the date below.

### Your rights and complaints

Runink is published by **Technologies Runink Inc.**, Montréal, Québec, Canada.

You can ask us to show you the personal information we hold about you, to correct it, to delete it, or to give you a copy. For privacy requests, email **contact@runink.org**. We read that mailbox, and we answer within 30 days.

If you are not satisfied with our answer, you can complain to the **Commission d'accès à l'information du Québec** or to the **Office of the Privacy Commissioner of Canada**.

This policy is governed by the laws of Québec and the federal laws of Canada that apply there.

### Contact

- **Email:** contact@runink.org

*Last updated: December 2026*

## Secure Boot Lockdown Audit

An audit of what TIDDE and the apps ask of the Server's kernel, read from the manifests, source and payload scripts in this repository (`docs/security/secure-boot-lockdown-audit.md`). It reads code and manifests; it does not inspect any running machine.

### The posture being checked

The Server image is designed to boot with UEFI Secure Boot enforced, with the fleet's own keys, and the kernel command line `lockdown=integrity module.sig_enforce=1`, with the boot loader, kernel and ZFS modules signed by the installer. The signing and installer work belong to the OS image build, not to this repository, and are not verified here. This repository's half is whether anything TIDDE or the apps run would break under that kernel (`grpc/internal/lockdownguard/lockdown_guard_test.go`).

**Result:** nothing in the manifests, Go source or first-boot scripts that the guard reads loads a kernel module, opens `/dev/mem`, `/dev/kmem` or `/dev/port`, does port I/O, writes an MSR, kexecs, hibernates, overrides ACPI tables, writes debugfs, or writes an EFI variable. The only out-of-tree kernel modules the guard's allowlist expects are `zfs` and `spl`, which the image loads and a pod never does.

### What `lockdown=integrity` refuses

Refused, to root as well: loading an unsigned module; `/dev/mem`, `/dev/kmem`, `/dev/port`; `ioperm` and `iopl`; writes to `/dev/cpu/*/msr`; unsigned `kexec_load` and `kexec_file_load`; hibernation; ACPI table override and `custom_method`; unsafe module parameters that carry hardware addresses; debugfs writes; `bpf_probe_write_user`; `/dev/efi_test`; direct PCI BAR access through sysfs. Still allowed under integrity (refused only under `confidentiality`): perf with kernel addresses, kprobes, tracefs, `/proc/kcore`, `bpf_probe_read_kernel`. cgroup v2 writes, sysctl writes, netfilter, overlayfs and DRM devices are not lockdown interfaces.

### Privileged pods and device access

Two entries are recorded as reviewed decisions; any other privileged container fails the guard.

| Where | What it needs | Why it is safe under lockdown |
|---|---|---|
| ZFS janitor and disk steward (`grpc/infrastructure/apps/_shared/registry/keeper/zfs-janitor.yaml`) | a privileged host-PID pod running `zfs list`, `zfs holds`, `zfs destroy` of one snapshot, `zpool list`, bounded `du` of the registry and container stores, and `ctr` image listing and removal of unused node-local images, all through `nsenter` | no module load, no restricted device, no hostPath; ZFS ioctls on `/dev/zfs` are not lockdown-gated |
| PULSE model runner Vulkan path (`grpc/operators/pulse/internal/controller/modelrunner_controller.go`) | privileged with a DRM render node under `/dev/dri` | DRM is not lockdown-gated and the i915 and xe drivers are in-tree; the path is opt-in (`spec.gpu`) and off on the Server |

An NVIDIA path would need a signed out-of-tree driver and is not used.

### The guard

`grpc/internal/lockdownguard` runs under `go test` in `grpc/` and fails when:

- a Kubernetes manifest under `grpc/`, `river-payload/` or `deploy/` mounts a restricted host path (`/`, `/dev`, `/sys`, `/proc`, `/dev/mem`, `/dev/kmem`, `/dev/port`, `/dev/cpu`, `/sys/kernel/debug`, `/sys/kernel/tracing`, `/sys/kernel/security`, `/sys/firmware`, `/proc/sysrq-trigger`, `/lib/modules`, `/usr/lib/modules`, `/boot`, `/efi`), adds `SYS_MODULE` or `SYS_RAWIO`, runs a privileged container that is not on the allowlist, uses `insmod`, or runs `modprobe` of a module not on the in-tree allowlist;
- a Go file (literals and calls, not comments) names a restricted path, runs `modprobe` or `insmod`, calls the module, port-I/O or kexec syscalls, or sets `SecurityContext.Privileged` outside the Go allowlist;
- a payload script or workflow loads a module, writes EFI variables (`efibootmgr`, `mokutil`, `efivar`), kexecs, hibernates or writes an MSR;
- the first-boot scripts or the install wizard touch the disk layer: partitioning or formatting tools, `cryptsetup`, `systemd-cryptenroll`, `clevis`, `tpm2_*`, `/dev/tpm*`, `zpool`, `efibootmgr`, `bootctl`, `grub-install`, or the EFI system partition. The one sanctioned touch point is the cloud hook `firstboot.d/20-cloud-disk-seal`, which calls the OS image's helper and none of those tools.

The checkers are mutation-tested on inline bad input, and each walk has a floor so a moved tree fails instead of passing on nothing.

### Whole-disk encryption and the boot chain

Nothing in this repository's payload or install wizard partitions or formats a disk, reads or writes the EFI system partition or `/boot`, writes EFI variables, opens the TPM or a FIDO2 device, calls `cryptsetup`, `zfs load-key` or `zpool`, or updates the kernel, initramfs or boot loader. So nothing here changes the Secure Boot or boot-path measurements, and the disk layer is invisible to the wizard, which runs after unlock. This is the guard's disk-layer rule above, not a statement about the OS image.

### Cloud images

The cloud marketplace image runs a Shielded VM with **Secure Boot off**, the vTPM on and integrity monitoring on (`deploy/marketplace/gcp/node-contract.json`, `shielded_vm`); the contract and the deploy test refuse the vTPM or integrity monitoring off. Measured boot and integrity monitoring detect a changed boot chain; they do not prevent it, so describe the cloud image as "measured boot and integrity monitoring", never "Secure Boot". Its pool uses ZFS native encryption with a per-instance wrapping key sealed to the vTPM and escrowed to a write-only secret by `firstboot.d/20-cloud-disk-seal` (`docs/marketplace/gcp-vm-image.md`, "Disk unlock"). Physical on-premises installs keep Secure Boot and whole-disk encryption.
