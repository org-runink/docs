---
type: Guide
title: "Security controls and open gaps"
description: "Each security control FACE enforces in its code (AI governance, secrets, transport, data layer) and the gaps still open, written for administrators and reviewers."
tags: [face, admin, security]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Security"
x-runink-order: 95
---

# Security controls and open gaps

This page is part of the FACE admin guide. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts decisions for a named person to approve (see [What FACE is](/face/user-guide/overview-what-is-face)). Here is each security control FACE enforces in its code, and the gaps that are still open. How FACE is deployed is on the [Deployment](/face/admin-guide/deployment) page; Runink operates the platform and its infrastructure for you.


The controls FACE enforces in code, each with where it is enforced, and the gaps that are still open.

### AI governance and traceability

- **A2A cross-agent tracing: not implemented.** No interceptor injects or records an agent-to-agent trace id, so the sandbox or production distinction for an agent call is not recorded. Do not claim it to an auditor until it is built.
- **Prompt-injection screening.** `ai.SanitizePrompt` rejects known injection phrasing (for example "ignore all previous instructions") on the user-command entry points: `RunFetch` (the command and the persona's perspective), `StreamTwins` and the agent loop. Records an agent reads are passed to the model as fenced, untrusted data, and each agent's requests are checked against its OpenBias guardrail rules.
- **Decision authority and a tamper-evident decision log.** `ExecuteAction` evaluates a versioned decision-authority policy on the stored card before any side effect: `ADVISORY` (never executed), `GUARDED` (one named approver; the default when no rule matches), `DUAL` (two different named approvers, never a service account) or `DENY`. `AUTONOMOUS` (no approver) applies only by an explicit rule. The default policy file is `grpc/cmd/decision_authority_policy.json`; `FACE_AUTHORITY_POLICY_FILE` overrides it, and a policy that cannot be loaded evaluates every action to `DENY`. Every decision is chained onto an append-only, SHA-256 hash-linked decision log before it runs. Admins read it, with its chain verification, through `TwinsService.ListDecisionLog`. It is tamper-evident, not signed.
- **The one exemption.** FACE's own self-healing (restart a runner, trip a breaker, scale, roll back) runs without an approval card, limited to the actions the self-healing allowlist names. A setting can narrow it to unhealthy-endpoint events only.
- **Generation records.** `GenerateRequest` carries `prompt_version`, `trace_id` and the sampling parameters. The app marks model-written content with an **AI-Generated** tag.
- **Human in the loop.** Every proposed action waits on **Actionable Twins** for the approver its policy names, except the self-healing exemption above.

### Secrets

No secret is hardcoded, and no repository may require one. Connector credentials and integration keys are entered in the app and sealed in FACE's credential store; they are never environment variables, and a connection record cannot hold a secret.

### Transport

- **On the platform**, the application plane is reachable only through a mutual-TLS front door that admits a client certificate chaining to the platform CA. the ambassador admits only a client certificate that chains to the mesh CA. Behind it the bearer JWT authenticates every call except `IdentityService/Login` and `ActivationService/ValidateLicense`. The node-to-node Raft service is not user traffic and is reached only over the mutual-TLS mesh.
- **Internal mesh.** FACE refuses to start without a mesh identity: there is no setting that produces a plaintext mesh dial. Raft runs over its own mTLS listener.
- **Self-hosted runners** are enrolled with a single-use ticket and dialled with mutual TLS on FACE's own runner CA.
- **Data sources** are reached over TLS or SASL_SSL only. FACE refuses to save or use a connection that would send data or a credential unencrypted (see [Connector security](/face/developer-guide/api-connections#connector-security)).

### Data layer

- **SQL injection prevention.** `ValidateSQL` runs on every executable SQL path (the SQL service, PostgreSQL, MySQL, Snowflake, Databricks, BigQuery and each statement of a batch). It blocks destructive commands and allows read-only statements only. The MySQL connector keeps multi-statement mode off to prevent stacked queries. Dynamically built SQL keeps an allowlist on identifiers.
- **Encryption at rest.** Everything FACE persists (the metadata store, the application file store, the object store, the credential store, the live-sensor spool) is sealed with AES-256-GCM envelope encryption under a platform-supplied key, and FACE does not start without it. Key rotation: add the old key there, roll the workloads, reseal, then remove it. Local directories are `0700`.
- **PII in audit events.** `RecordAuditLog` hashes the actor and target identifiers and masks the details map: e-mail addresses, phone numbers in international or North-American form, Luhn-valid card numbers, US social security numbers and UK national insurance numbers become hashed tokens. **Not masked**: names, postal addresses, IP addresses, other countries' national identifiers, bare digit-run phone numbers and non-string values. Per-call-site review is still required for those.
- **BigQuery: one read-only statement per call.** The connector speaks the BigQuery REST API with a service-account key and a read-only scope. A query runs as one job and stops at 100,000 rows or 256 MiB with a TRUNCATED message. A batch of statements is refused. It has not been run against a live BigQuery project from the test estate.
