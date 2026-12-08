---
type: Runbook
title: "Deployment, Kubernetes Namespace & Security Reference"
description: "How FACE is deployed and where it runs (the face-system namespace, runners, the variables that matter) and the security controls it enforces in code, with the gaps that are still open."
tags: [face, deployment, kubernetes, security]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Deployment & Security"
x-runink-order: 95
---

# Deployment, Kubernetes Namespace & Security Reference

## Deployment and infrastructure

FACE by Runink (the Flutter web app, the Android app and the Go gRPC backend) is deployed by **TIDDE**. TIDDE's operator creates FACE: a `ControlPlane` resource becomes the control plane (`face-control-plane`), a `FaceInstance` resource becomes a tenant's runner, and a customer instance is a `ClientInstance`. FACE's own continuous delivery only rolls what the operator already created. There is no docker-compose, Makefile, HAProxy, Cloud Run or GKE path for FACE. The customer-facing summary is in **Deployment**.

Around FACE:

- **The model plane** runs in its own `inference` namespace. FACE reaches it through `INFERENCE_REMOTE_URL`, which is required at start, and launches no inference process of its own. `INFERENCE_API_KEY` is the only token source and is never generated.
- **Shared data sources** (PostgreSQL, MySQL, Kafka and a Schema Registry used by the test estate) live in a `data-systems` namespace. FACE's connections to them are TLS or SASL_SSL only; no plaintext connector is offered.
- **The edge** (gateway TLS, certificates, dynamic DNS) belongs to TIDDE, not to FACE.

## Runners

A fetch never runs on the control plane; it is dispatched to a runner, a FACE process with `SERVICE_ROLE=runner`.

1. **The managed runner.** `face-runner` in `face-system`, reached at `MANAGED_RUNNER_ENDPOINT`. It is listed first by `ConfigService/ListRunners` as `Runink Managed Runner` (shown in the app as **Runink managed**).
2. **Per-tenant runners.** `FaceInstance` resources, reconciled by TIDDE's FACE operator into a Deployment with a Compute-Unit budget mapped to CPU and memory limits.
3. **Self-hosted data runners.** Registered in **Settings › Integrations › Runners** with a single-use ticket that lives 15 minutes. FACE either dials the runner at the address an admin entered, or the runner connects out to FACE's runner channel (`FACE_RUNNER_CHANNEL_ADDR`). Either way FACE signs the runner's certificate on its own runner CA (`FACE_RUNNER_CA_DIR`) and dials it with mutual TLS; credentials travel sealed per dispatch.

`runink runner create --type snowflake` provisions a Snowflake (Snowpark Container Services) runner. It needs `--registry-url` and `--compute-pool` (or `RUNNER_COMPUTE_POOL`) and stops at the first failed statement. The `Runner` message still carries a `CloudRunRunnerConfig`, but no FACE code provisions a Cloud Run runner.

## FACE's namespace: `face-system`

FACE runs in **`face-system`**. Nothing creates another namespace for it.

| Where | Variable | Default |
| --- | --- | --- |
| Deployment workflows and hand-run tools | `FACE_NAMESPACE` | `face-system` |
| The FACE pods | `POD_NAMESPACE` (from the Kubernetes downward API) | their own namespace |

Leave `FACE_NAMESPACE` unset. Setting it to a namespace that does not exist points the deployment tooling at nothing. The MQTT broker the platform provides for devices runs in `face-system`, beside the control plane whose ingest password it reads; the key of its device CA is kept in the edge's namespace, and the two never share one.

## Security and compliance

The controls FACE enforces in code, each with where it is enforced, and the gaps that are still open.

### AI governance and traceability

- **A2A cross-agent tracing: not implemented.** No interceptor injects or records an agent-to-agent trace id, so the sandbox or production distinction for an agent call is not recorded. Do not claim it to an auditor until it is built.
- **Prompt-injection screening.** `ai.SanitizePrompt` rejects known injection phrasing (for example "ignore all previous instructions") on the user-command entry points: `RunFetch` (the command and the persona's perspective), `StreamTwins` and the agent loop. Records an agent reads are passed to the model as fenced, untrusted data, and each agent's requests are checked against its OpenBias guardrail rules.
- **Decision authority and a tamper-evident decision log.** `ExecuteAction` evaluates a versioned decision-authority policy on the stored card before any side effect: `ADVISORY` (never executed), `GUARDED` (one named approver; the default when no rule matches), `DUAL` (two different named approvers, never a service account) or `DENY`. `AUTONOMOUS` (no approver) applies only by an explicit rule. The default policy file is `grpc/cmd/decision_authority_policy.json`; `FACE_AUTHORITY_POLICY_FILE` overrides it, and a policy that cannot be loaded evaluates every action to `DENY`. Every decision is chained onto an append-only, SHA-256 hash-linked decision log before it runs. Admins read it, with its chain verification, through `TwinsService.ListDecisionLog`. It is tamper-evident, not signed.
- **The one exemption.** FACE's own self-healing (restart a runner, trip a breaker, scale, roll back) runs without an approval card, limited to the actions the self-healing allowlist names. `SELF_HEAL_AUTONOMOUS=false` narrows it to unhealthy-endpoint events only.
- **Generation records.** `GenerateRequest` carries `prompt_version`, `trace_id` and the sampling parameters. The app marks model-written content with an **AI-Generated** tag.
- **Human in the loop.** Every proposed action waits on **Actionable Twins** for the approver its policy names, except the self-healing exemption above.

### Secrets

No secret is hardcoded, and no repository may require one. Connector credentials and integration keys are entered in the app and sealed in FACE's credential store; they are never environment variables, and a connection record cannot hold a secret. Platform secrets resolve through the secrets package (`SECRET_BACKEND`).

### Transport

- **On the cluster**, the application plane is bound to loopback behind TIDDE's mutual-TLS ambassador (`FACE_BIND_HOST`); the ambassador admits only a client certificate that chains to the mesh CA. Behind it the bearer JWT authenticates every call except `IdentityService/Login` and `ActivationService/ValidateLicense`. The node-to-node Raft service is not user traffic and is reached only over the mutual-TLS mesh.
- **Internal mesh.** FACE refuses to start without a mesh identity (`MESH_CA_CERT` plus either `MESH_ISSUER_URL` or `MESH_CA_KEY`): there is no setting that produces a plaintext mesh dial. Raft runs over its own mTLS listener.
- **Self-hosted runners** are enrolled with a single-use ticket and dialled with mutual TLS on FACE's own runner CA.
- **Data sources** are reached over TLS or SASL_SSL only. FACE refuses to save or use a connection that would send data or a credential unencrypted (see **Connector security**).

### Data layer

- **SQL injection prevention.** `ValidateSQL` runs on every executable SQL path (the SQL service, PostgreSQL, MySQL, Snowflake, Databricks, BigQuery and each statement of a batch). It blocks destructive commands and allows read-only statements only. The MySQL connector keeps multi-statement mode off to prevent stacked queries. Dynamically built SQL keeps an allowlist on identifiers.
- **Encryption at rest.** Everything FACE persists (the metadata store, the application file store, the object store, the credential store, the live-sensor spool) is sealed with AES-256-GCM envelope encryption under the key `TIDDE_ENVELOPE_KEK`, and FACE does not start without it. Rotation uses `TIDDE_ENVELOPE_KEK_RETIRED`: add the old key there, roll the workloads, reseal, then remove it. Local directories are `0700`.
- **PII in audit events.** `RecordAuditLog` hashes the actor and target identifiers and masks the details map: e-mail addresses, phone numbers in international or North-American form, Luhn-valid card numbers, US social security numbers and UK national insurance numbers become hashed tokens. **Not masked**: names, postal addresses, IP addresses, other countries' national identifiers, bare digit-run phone numbers and non-string values. Per-call-site review is still required for those.
- **BigQuery: one read-only statement per call.** The connector speaks the BigQuery REST API with a service-account key and a read-only scope. A query runs as one job and stops at 100,000 rows or 256 MiB with a TRUNCATED message. A batch of statements is refused. It has not been run against a live BigQuery project from the test estate.
