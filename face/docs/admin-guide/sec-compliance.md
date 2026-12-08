---
type: Security
title: "Compliance posture"
description: "FACE's controls are designed around the concerns that SOC 2's trust services criteria address: access control, confidentiality, change and configuration integrity, and monitoring.."
tags: [face, admin, security-trust]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Security & Trust"
x-runink-order: 60
resource: "https://docs.runink.org/face/docs/architecture/security/compliance/"
---

# Compliance posture

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

## What "SOC 2-oriented" means here

FACE's controls are designed around the concerns that SOC 2's trust services
criteria address: access control, confidentiality, change and configuration
integrity, and monitoring. The earlier pages in this section describe those
controls. Some rules and log fields in the code carry ISO 27001, ISO 42001,
ISO 31000 or SOC 2 tags. Those tags are **labels a developer attached to a
control**, used for classification and reporting. They are not the result of an
assessment.

> **Warning:** **No certification is claimed.** Nothing in this documentation states or
> implies that FACE, or any deployment of it, holds a SOC 2 report, ISO 27001 or
> ISO 42001 certification, a FedRAMP authorisation or a CMMC certification, or is
> suitable for ITAR-controlled data. If your procurement requires one of these,
> ask Runink directly. This documentation is not evidence of any of them.

## Compliance environment variables are declarations

FACE's compliance analysis reads four compliance environment variables and
reports their values. Each is an operator's assertion about the deployment,
reported as such:

| Variable | What FACE does with it |
| --- | --- |
| `ENFORCE_AUDIT_LOGGING` | Reports it. It gates nothing: audit logging is always on regardless of its value. |
| `REQUIRE_HITL` | Reports it. |
| `DATABASE_ENGINE` | Reports it. It is not probed. |
| `PRIMARY_SERVER_URL` | Reports it. It is not probed. |

FACE does not refuse to start when these variables are missing. In the analysis
prompt, each value is labelled `OPERATOR DECLARATION` with the variable named,
followed by a `NOTE TO THE ASSESSOR` explaining that a declaration is not evidence
the control exists. Where FACE can observe a fact directly, such as audit logging
being always on, it reports that fact separately as `OBSERVED in code`.
`TestEnvironmentDerivedControlsAreLabelledAsDeclarationsNotFindings` pins this labelling in both directions.

The controls that keep a human in the loop are the ones described in
**AI safety**: review of proposed actions, the
per-agent action allowlists, and agent email that is only ever drafted.

## Evidence you can check

Many of the controls in this section are enforced by a named test. FACE is
proprietary; the tests are available to customers under NDA, and each name below is
what a reviewer passes to `go test -run`:

| Control | Test |
| --- | --- |
| The unauthenticated surface is exactly the documented list | `TestAuthExemptionsAreOnlyTheApprovedSet` |
| An mTLS identity never replaces a session | `TestAVerifiedMTLSPeerStillNeedsABearerToken` |
| No insecure gRPC or TLS transport in any Go package | `TestNoInsecureTransportInAnyPackage` |
| No plaintext downgrade on runner dials | `TestRunnerDialDoesNotDowngradeToAPlaintextRunner` |
| A connection that allows cleartext is refused | `TestConnectionSecurityProblemsJoinsBothHalves` and `TestConnectionNotSecured` |
| Consensus is served only over mTLS | `TestRaftServiceIsNeverOnTheApplicationListener` |
| A revocation reaches runners | `TestARevokeOnTheControlPlaneIsRefusedOnARunner` |
| Lineage records carry no data values | `TestNoResultValuesReachAnyLineageRecord` |
| Local secret-bearing files are `0600`/`0700` | `TestPersistCometUsesRestrictiveModes` and `TestKnowledgeCorpusIsNotWorldReadable` |
| No service token is ever invented | `TestFaceNeverInventsAServiceToken` |
| Guardrail docs match the code and can fire | `TestEveryRuleDocDeclaresItsEnforcement`, `TestDocumentedRulesMatchGetJudge` and the firing tests |
| Unmapped agents cannot reach the loop | `TestUnmappedAgentIdCannotReachTheLoop` |
| Voice refusals never reach the model, and transcripts are never logged | `TestRefusedUtteranceNeverReachesTheModel` |
| No address family is pinned | `TestNothingPinsAnAddressFamily` |
| Compliance env vars are labelled as declarations | `TestEnvironmentDerivedControlsAreLabelledAsDeclarationsNotFindings` |

Many of these source-scanning guards carry a **positive control** or a
**mutation test**, which deliberately breaks the protected property and requires
the guard to fail by name. Without one, a guard could pass while checking
nothing.

> **Warning:** **Scope of this page**
> 
> - **Oriented is not compliant.** A control designed with SOC 2 in mind is not a control an auditor has tested over a period of time.
> - **Tests prove code behaviour, not operations.** They say nothing about how a deployment is operated: access reviews, change management, incident response, log retention and key custody all belong to your organisation and to the platform operator.
> - **A compliance tag is a classification, not a finding.** A rule tagged `ISO42001` is a rule someone associated with that standard. Nobody has assessed it against the standard.
