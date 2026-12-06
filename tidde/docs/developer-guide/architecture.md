---
type: Architecture
title: "Architecture"
description: "How Runink TIDDE is built: what runs on the cluster, and how trust, data and traffic move through it."
tags: [tidde, developer, architecture-models]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Architecture & Models"
x-runink-order: 1
resource: "https://docs.runink.org/tidde/docs/architecture/"
---

# Architecture

This page explains how Runink TIDDE is built: what runs on the cluster, and how trust, data and
traffic move through it.

## What TIDDE is, and what it is not

TIDDE is the shared **platform** for the Runink applications (Runink FACE: Fulfilment Autonomous Claims Engine, Runink PULSE: Prescriptive Unified Lead & Social Engine and Runink LUNA: Lifestyle Understanding & Navigation Assistant). Platform concerns live here: diagnosis and repair proposals, the agent fleet, secrets, the object store, inference serving, PKI and mTLS, telemetry, the Kubernetes operators and the infrastructure as code. The Build section of the console (Canvas, formerly Forge) is part of TIDDE, not a separate app: it has no domain, login, namespace or image of its own (`CLAUDE.md`, section 1).

The apps do **not** import TIDDE. Each app carries a test that fails if its module imports TIDDE. Code that more than one app runs lives in a shared library that TIDDE and the apps both import (`CLAUDE.md`, section 2).

TIDDE never calls a third-party AI service: inference is Runink's own mistral.rs plane behind the model router (`CLAUDE.md`, section 5).

## Components

| Component | Role |
| --- | --- |
| `tidde` | the CLI, the single control surface: dev stack, deploys, images, security scans, sessions, the install wizard. See the **CLI reference**. |
| `tidde-operator` (the console) | one binary that runs the `ClientInstance` controller, the provisioner (platform Secrets, CAs, object-store keys) and the TIDDE console: the HTTP and in-process gRPC-web server that serves the Flutter console (`grpc/operators/tidde/CLAUDE.md`). |
| FACE and PULSE operators | one Kubernetes operator each. All three operators share the `placement` module (labels, tolerations, affinity, priority classes) and the `envcontract` (the environment every pod must be given). |
| `devgateway` | the edge: a DaemonSet that binds node ports 80 and 443 (host network) and routes each host to its frontend (`grpc/infrastructure/apps/_shared/edge/devgateway.yaml`). Being replaced by HAProxy plus the Rust forward-auth service `tidde-edge-auth`; the existing edge serves until the cut-over (`grpc/infrastructure/apps/_shared/edge/README.md`). |
| `ambassador` | a small static mTLS TCP proxy (terminate or originate), used as a sidecar. |
| `meshissuer` | the one process that holds the mesh CA private key and signs short-lived leaves (`grpc/cmd/meshissuer/main.go`). |
| model router | the front door to the model plane, one OpenAI-compatible endpoint. A Rust service, built from the `modelrouter` crate by `.github/workflows/tidde-images-build.yml`. |
| `inference-activator` | the scale-to-zero front door of the shared inference plane (`grpc/cmd/inference-activator/main.go`). |
| `servefwd` | the node-level forwarder that lets cluster pods reach an inference server outside the cluster (`grpc/cmd/servefwd/main.go`). |
| `tidde-barnsql` | the read-only BARN SQL gateway over the PostgreSQL wire protocol, two replicas (`grpc/infrastructure/apps/tidde/kustomize/barnsql/deployment.yaml`, `rust/crates/tidde-barnsql`). |
| `forgecheck` | the verifier that central CI runs for Build projects before it posts the `core/ci` commit status (`grpc/cmd/forgecheck/main.go`). |
| `tidde-runner` | the self-hosted data-access runner. TIDDE dials it; it never dials TIDDE or a source on its own (`grpc/operators/tidde/cmd/tidde-runner/main.go`). |
| agents | the sovereign agent fleet, run as CI jobs and scheduled jobs. See **CI workflows**. |

Other services the infrastructure tree ships: `objectd` (object store), `lipsyncd` and `imagegend` (shared media services), `ttsd` (speech), the node-local registry, the MQTT broker with its `mqttstats` sidecar, and the certificate and DNS sync jobs (`certsync`, `ddnssync`).

## What runs on the cluster

Deployments use **k0s** with **pure kustomize** overlays (no Helm). The operators are the authoritative source of each pod's spec and environment: change what a pod gets (variables, ports, scheduling) in the operator controllers, not in the base YAML (`CLAUDE.md`, section "Architecture").

### ClientInstance

`ClientInstance` (`core.runink.org/v1alpha1`, short name `ci`) is the generic tenant instance the platform places on a shared cluster. The schema is `grpc/infrastructure/apps/tidde/kustomize/crd/core.runink.org_clientinstances.yaml`; a structural CRD prunes unknown fields, so every field below is in that schema.

| Field | Meaning |
| --- | --- |
| `app` (required) | the application identity. Drives the `core.runink.org/app` label and the dedicated-taint toleration. |
| `tenant` (required) | the tenant key. The `core.runink.org/tenant` label plus soft node affinity. |
| `image` (required) | the container image to run. |
| `role` | `controlplane` or `runner` (default `runner`): selects the PriorityClass. |
| `port` | the container and service port (default 8080). |
| `replicas` | default 1; ignored when `suspend` is true. |
| `computeUnits` | the compute-unit budget, mapped to CPU and memory limits. |
| `tags` | client labels merged onto the pod template and ServiceAccount; identity keys win. |
| `placement` | `nodeSelector`, `tolerations` (added to the defaults), `affinity` (replaces the default soft affinity). |
| `env` | extra environment variables. |
| `users` | access grants: `email`, `role` (`admin`, `writer`, `reader` or `supplier`, default `reader`), `party` (required for `supplier`, empty otherwise), optional `phone` (E.164, used only to send connection details when the grant is confirmed, never projected into a pod), optional `expiresAt` (the grant is revoked after it). A supplier is a counterparty, not a tenant member: it is projected only into `AUTH_SUPPLIER_USERS`. |
| `agents` | tenant agents declared for this instance (`datagov`, `judge`, `compliance`, `risk`, `doctor`; at most six), each with `enabled` (off by default), `schedule` and `autonomy` (`off`, `hitl`, `auto`). |
| `subscription` | `tier` (`trial`, `cloud`, `on_premises`; the retired `lite`, `dedicated` and `enterprise` are still admitted), `seats`, `status` (`active`, `suspended` or `past_due`), `periodEnd`, `annual`, `trialStart`, `presentation`. Projected onto the pod as `SUBSCRIPTION_*`. |
| `suspend` | scale the instance down without deleting it. |

`status` carries `phase`, `endpoint`, `allocatedCpu`, `allocatedMemory`, `ready` and `conditions`.

Every operator gives each pod the same isolation labels and scheduling: `core.runink.org/{app,tenant,role}`, `runink.org/{app,tenant,role}`, the toleration `core.runink.org/dedicated=<app>`, soft (anti-)affinity and a `priorityClassName`. Each namespace carries a ResourceQuota, LimitRange, PriorityClass, NetworkPolicy and PodDisruptionBudget (`grpc/infrastructure/apps/*/kustomize/governance/`).

## Trust: defence in depth

- **Certificates and mTLS.** TIDDE runs its own certificate authority. `meshissuer` is the only process holding the CA key; workloads get short-lived leaves, and verification is chain-only against the shared CA. FACE's application plane is reachable only through its mTLS ambassador: the app listens on loopback, and the Service exposes the ambassador port, never the app port. `ClientInstance` pods are not yet behind an ambassador (`CLAUDE.md`, section "Architecture"). `tidde mesh ca` creates and distributes the CA; `tidde mesh ca --verify` reports whether every mesh namespace holds the same root.
- **Encryption at rest.** The object store and the connection store apply envelope encryption (AES-GCM, with a key-encryption key) unconditionally and refuse to start without `TIDDE_ENVELOPE_KEK`. There is no switch to turn it off (`CLAUDE.md`, section "Architecture").
- **The object store.** TIDDE runs its own S3-compatible object store, `objectd`. Its access keys are minted per consumer by the provisioner, never by hand.
- **App databases.** The seal is per column, which is narrower than "the database is encrypted". FACE seals every value in its metadata database; PULSE seals the stored integration access and refresh tokens. Names, row counts and unsealed columns stay readable.
- **No third-party AI.** A guardrail in CI fails any change that adds an external AI SDK (`.github/workflows/sovereignty.yml`).

## Where TIDDE's own data lives

TIDDE's application data lives on BARN, the platform's application metastore, not in a database of its own and not in the code. The console's state (agent health, schedules, runs, lineage, sessions, subscriptions, audit), the Build studio's chats and audit trail, and the console's own text, catalogs and settings are all BARN tables, sealed at rest under TIDDE's own key. Console text and settings are **application metadata**: each area has its own `meta_<area>_<name>` tables, loaded from `appmeta/seed/<area>.toml`, published in one table group so a change is applied whole or not at all, and read by the Flutter app through the console. A check counts the literals still in the Dart and Rust sources and fails if the count rises.

Status: the tables, seeds, publish route, Dart read and ratchet are merged, and some screens already read their wording from BARN; the ordered migration steps for TIDDE's own tables are not written yet. Every table, key, column, writer, reader and what is sealed is on the [TIDDE data model](../data-model/) page; the publish and read API is on [Application metadata in BARN](../application-metadata-appmeta/).

## Where the console keeps its data

The console keeps its metadata as BARN tables in its own application root, sealed under a key derived from the console's own secret (`grpc/operators/tidde/CLAUDE.md`). It uses the object store when `OBJECTSTORE_ENDPOINT` and credentials are set, and fails closed if that store is configured but cannot be opened; otherwise it uses an encrypted local store on its volume. Each store (agent health, schedules, runs, lineage, governance findings, judgements, session commands and runs, GitHub config, cloud providers, connections, subscriptions) is a table. Sessions are server-side records, so `/auth/logout` and `POST /api/sessions/revoke-all` end them. The **audit chain** is a tamper-evident hash chain, continued across restarts, and `GET /api/audit/verify` walks it and names the first break.

A few ConfigMaps are still written because agents read them (`tidde-agent-schedules`, `tidde-judgement-submissions`, `tidde-console-connections`, `opsdoctor-repair-approvals`, `agent-loop-controls`). The console republishes them from its tables after every change, so change those settings in the console: an edit made to the ConfigMap is replaced on the next write.

## Traffic: the edge and the apps

Each app's web UI is served by its own small frontend. The **devgateway** edge routes each host to its frontend (gRPC-web goes to the backend) and handles TLS: internal names use a leaf from TIDDE's own CA, and public names use Let's Encrypt certificates (`grpc/infrastructure/apps/_shared/edge/README.md`). When edge sign-in is on (`DEVGW_AUTH_ENABLED`), an empty allowlist **refuses** every sign-in; admitting any verified Google account is the explicit setting `DEVGW_AUTH_ALLOW_ANY_VERIFIED` (`grpc/cmd/devgateway/auth.go`).

The Build section's Canvas runs inside the TIDDE console, on TIDDE's own session (`/api/forge-studio`, `flutter/lib/features/forge/studio/`).

## Inference

The model plane is sovereign: no hosted model is called. Every app and agent calls it by tier, through one front door, the model router. Some tiers are served by an inference server outside the cluster and some on the cluster itself; the servers are registered with the console and appear under Fleet › Clusters. See **Models & inference**.

## Delivery

There is no Argo CD (removed 2026-10-26: `grpc/infrastructure/local/kustomization.yaml`). Delivery is a CI workflow, `tidde-cd.yml`: on a merge to `main` it builds the images the merge changed, rolls the workloads, and records each deploy in the console's lineage record, which Fleet › Clusters and Build › Deploy lineage read.

## Networking

Manifests must work on IPv6 single-stack, IPv4 single-stack and dual-stack clusters: services bind `[::]` rather than `0.0.0.0`, no Service is pinned to one address family, and every IPv6 egress rule has an IPv4 twin. A test enforces this (`grpc/operators/face/internal/controller/dual_stack_manifests_test.go`).

## Images

`tidde build` builds **local podman images only**. The images the cluster runs are built in the cluster (werf and buildah in a privileged, ephemeral Job, `.github/workflows/tidde-images-build.yml`) and pushed to the node-local registry. Every Dockerfile pins its base image by `@sha256:` digest, and the base images are mirrored into the registry with `tidde images mirror` (`grpc/infrastructure/images/baseimages.yaml`).

After a delivery roll, workloads run a digest-pinned image, so a bare restart comes back on the **same** digest. To move a workload onto new images, run the delivery workflow for that image.
