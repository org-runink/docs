---
type: Security
title: "Security & trust"
description: "This section describes the security controls FACE implements. It is written for the security reviewers, assessors and architects who have to decide whether FACE can hold their data."
tags: [face, admin, security-trust]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Security & Trust"
x-runink-order: 59
resource: "https://docs.runink.org/face/docs/architecture/security/"
---

# Security & trust

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

This section describes the security controls FACE implements. It is written for
the security reviewers, assessors and architects who have to decide whether FACE
can hold their data.

Every page follows the same rule. It describes a control that exists in the code,
names the setting, RPC or error text the control uses, and ends with the **scope of the control**: what it covers, and what stays with your
deployment. If a property is not stated here, do not assume
FACE has it. Ask us instead.

> **Note:** FACE is **SOC 2-oriented** in its design. These pages do **not** claim any
> certification, attestation or authorisation: SOC 2, ISO 27001, ISO 42001,
> FedRAMP, CMMC or ITAR. See [Compliance posture](/face/admin-guide/sec-compliance) for what that
> wording means and what it does not.

## Design principles

- **Fail closed at startup.** FACE will not start without a mesh identity (the mesh CA certificate plus either a certificate issuer or the CA key), its at-rest key-encryption key, its session signing key, its encrypted application root and an inference endpoint. No fallback mode runs with any of these missing.
- **No switch that turns a control off.** Mesh mTLS, at-rest sealing and the instance-metadata refusal cannot be disabled by any environment variable.
- **Sovereign inference.** FACE calls no outside AI service. Text, vision and speech recognition go to the inference endpoint the deployment configures, and FACE links no AI vendor SDK.
- **The lineage log records structure, never values.** It records which source was read, what shape came back and where it went. It never records the data itself.
- **Say what a control does not do.** A green check is worth only what it actually proves.

## Pages in this section

- **Defence in depth**: Authenticated, role-checked requests, mesh mTLS with rotating ECDSA identities, no plaintext downgrade.
- **Identity & access**: Sessions, OIDC, MFA, allowlists, RBAC, and the exact unauthenticated surface.
- **Encryption at rest**: Envelope encryption, the required KEK, sealed metadata, objects and credentials.
- **Sovereign inference**: Platform-run models, no third-party LLM API, and where data does leave.
- **AI safety**: Prompt fencing, OpenBias guardrails, the voice line, review of proposed actions.
- **Auditability & lineage**: Always-on audit events, and an observed lineage log that carries no data values.
- **Network egress controls**: Encrypted connectors only, the connector address policy, read-only SQL checks, and IPv6-first dialling.
- **Compliance posture**: What SOC 2-oriented means here, and why the compliance env vars are declarations.

## Where the platform ends and FACE begins

FACE runs on the Runink platform layer, which ships with FACE: you do not buy Runink TIDDE (Trusted Intelligence for
Developer & Data Experience) separately. The platform provides the edge that terminates browser TLS, the mesh
certificate authority, the envelope key, the object store and the inference plane.
These pages describe what the FACE backend enforces itself, together with the shared
libraries it links. Where a property depends on how the platform is deployed, the page
says so. Where FACE runs is covered in **Deployment**.

> **Warning:** **Scope of this section.** It describes the code. It is not a
> penetration test or an audit report, and it says nothing about the deployment
> you run. Network policy, log retention, key custody and backups all belong to
> your installation, and you have to verify them there.
