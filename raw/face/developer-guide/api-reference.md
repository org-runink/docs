---
type: API Reference
title: "gRPC API reference"
description: "How to call FACE's gRPC API: transports, authentication, roles and the least role of every RPC, status codes, streaming, shared types, and which services are not served or not yet documented."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 20
resource: "https://docs.runink.org/face/developer-guide/api-reference/"
---

# gRPC API reference

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

FACE is a gRPC API first. The FACE app uses the same public services described here, so any
action in the app can also be done by an integration. This section is the reference for that
API: how to connect and authenticate, the conventions every service follows, and one page per
domain listing each RPC with its messages, fields and errors.

The reference comes from the `.proto` definitions and the server implementation. Where the two
disagree, the page describes what the server does.

## At a glance

|  |  |
| --- | --- |
| Protobuf package | `semantics.v1` |
| API version | `1.0.0` (see **Versioning**) |
| Transports | Native gRPC over HTTP/2 with TLS; gRPC-web for browsers |
| Authentication | `authorization: Bearer <session token>` metadata on every call except three |
| Services | These pages document most of the services the protos define in full. The rest are listed by name in **Not yet documented here**, and the internal ones in **Internal services**. |

## Domains

- **Identity, licences & landing**: Login, sessions, TOTP, service-account keys, licence validation, dashboard.
- **Configuration, connections & runners**: Data-source connections, runners, integrations, runner enrolment.
- **Fetch & traces**: Run the fetch pipeline, stream progress, read traces and SOPs.
- **Twins, simulation & claims**: Digital twins, action queue, hypotheses, claims triage.
- **Analysis, posture & rules**: Statistical analysis, estate posture, rule reconciliation.
- **Compliance, finance & operations**: Domain analyses and remediation routing.
- **SQL**: Read-only SQL against configured engines.
- **Lineage & activity**: What each source delivered. The live agent-activity stream is defined but not served in the current build.
- **CCTV, surveillance & documents**: Camera sources, evidence frames, recognition, thermal video, OCR, receipts.
- **Calling & support**: Call signalling and the support log.
- **Agent orchestrator**: The streamed agent loop and its tool gate.
- **Metering & schedules**: Compute usage and budgets; briefs (recurring fetch schedules).
- **Crawler, metasearch & CRM**: Sovereign crawl and search, bias rules.
- **Ask attachments**: Chunked upload of a file attached on the Ask input.
- **Store interest**: Aggregate-only customer-interest counts per store zone, layout suggestions, market signals.
- **Supplier portal**: A linked supplier's view of its own orders and its proposals.
- **Factory model and application metadata**: A proposed factory information model (IFC4) built from the tenant's twin data, and the app's own text served before sign-in.

## Connecting

Connect to your FACE instance **through the platform edge, over TLS**. The edge address is the
host name your instance is published at. This reference uses the placeholder
`face.example.internal:443`. Both transports reach the same services on that address:

- **Native gRPC (HTTP/2 + TLS).** Use this for server-to-server integrations, runners and command-line tools. It is the only transport for client-streaming and bidirectional RPCs.
- **gRPC-web.** Use this for browser clients. The FACE app is a gRPC-web client served from the same origin as the API, and it sends the same bearer token as any other client. gRPC-web carries unary and server-streaming RPCs only.

The FACE app also sends an `x-agent-trace-id` metadata header on every call. The value is a
random id minted once per app session. `ActivityService` (defined, not served in the current build) is meant to use it to scope a subscription to
the runs that session started (see [Lineage & activity](/face/developer-guide/api-lineage-activity)).
Other clients may send their own id or omit the header.

> **Note:** Do not build a client on server reflection. It is restricted to platform-internal callers.
> Build your client from the published `.proto` files instead (see
> **Getting the protos**).

## Authentication

Every RPC requires a session token in the `authorization` metadata, **except** these three:

| RPC | Why it is open |
| --- | --- |
| `semantics.v1.IdentityService/Login` | It is how a session is obtained. |
| `semantics.v1.ActivationService/ValidateLicense` | It checks a licence before anyone can sign in. |
| `semantics.v1.FaceMetadataService/GetMetadata` | It serves the app's public text to the login screen, before anyone can sign in. It carries no tenant data. See [Factory model and application metadata](/face/developer-guide/api-factory-model-and-metadata). |

Nothing else is exempt, including the landing dashboard. Server reflection is not bearer-token
authenticated, but it answers only verified mutual-TLS mesh peers. Any other caller gets
`UNAUTHENTICATED` (`server reflection requires a verified mTLS peer`). It is not an anonymous
surface.

**Getting a token.** Call **`IdentityService/Login`**
with one of these methods:

- **Email and password**, followed by a TOTP code if the account has two-factor enabled.
- **An OIDC ID token** from the identity provider configured for your deployment. The email in the token must be verified and must be on the deployment's allowlist.

A successful login returns a signed session token that is valid for 12 hours. Send it on every
call:

```text
authorization: Bearer <token>
```

Sessions are checked against the server's session store on every request. A token that was
revoked by `Logout`, or by an admin changing the account, stops working within seconds on every
replica.

**Machine clients.** An org admin can mint a service-account token with
**`GenerateServiceAccountKey`**.
It is valid for 365 days and scoped to the admin's tenant. Store it as a secret.

**Tenant scope.** The tenant comes from the verified session, never from a request field. A
request field that names a tenant is accepted only when it matches the session's tenant.

### Roles

Each session carries one role:

| Role | Summary |
| --- | --- |
| `ROLE_ORG_ADMIN` | Everything, including the admin-only RPCs below. |
| `ROLE_WRITER` | Every RPC except the admin-only ones. |
| `ROLE_READER` | Only the RPCs that change nothing and dial no customer source. A reader cannot run a fetch. |
| `ROLE_SERVICE_ACCOUNT` | Machine credential. Allowed what a writer is allowed, except the management surfaces (below). |
| `ROLE_SUPPLIER` | An external supplier. Admitted only to the three supplier methods of `SupplierPortalService` and `Logout`, and only when its approved party and its contact link name the same party. See [Supplier portal](/face/developer-guide/api-supplier-portal). |

**One role table for the whole API.** Every `semantics.v1` RPC has a least role, checked before
the handler runs. An RPC with no entry in that table is refused, so nothing ships ungated. A
refusal is `PERMISSION_DENIED` with `this action needs the editor or admin role on this instance`
or `this action needs the admin role on this instance`. Every RPC not listed below is open to any
signed-in role.

**Admin only (`ROLE_ORG_ADMIN`):**

| Service | RPCs |
| --- | --- |
| `ActivationService` | `ActivateLicense`, `GenerateLicense` |
| `AdminService` | `ArchiveRunDerivedMetadata` |
| `ComplianceService` | `SetRemediationRoute`, `DeleteRemediationRoute` |
| `ConfigService` | `RunDatabricksJob`, `CreateRunner`, `CreateDatabricksCluster`, `SetIntegrationConfig`, `StartMailboxConnect`, `ConnectSmtpMailbox`, `DisconnectMailbox`, `SetConnectionActive`, `SetRunnerActive`, `ConfirmConnectionProposal` |
| `FetchService` | `ArchiveFetchRuns`, `RestoreFetchRuns` |
| `IdentityService` | `CreateInstance`, `GenerateServiceAccountKey`, `RevokeServiceAccountKey` |
| `LiveSensorService` | `GetIngestHealth` |
| `LoopService` | `ListLoopRuns` |
| `MarketDiligenceService` | `SetMarketDiligencePolicy` |
| `MetasearchService` | `EvaluateBias`, `ListBiasRules`, `SetExternalSearchPolicy` |
| `PostureService` | `GetContext`, `ListIncidents` |
| `RulesService` | `UpdateRulePolicy` |
| `SchedulesService` | `CheckPublicEvents`, `RunBriefFromPublicEvent` |
| `StoreInterestService` | `SetInterestCamera`, `SetInterestDpia` |
| `SupplierPortalService` | `LinkSupplierContact`, `UnlinkSupplierContact` |
| `SupportService` | `ClearSupportLog` |
| `TwinsService` | `GenerateRoadmap`, `RunPersonaGoal`, `ListDecisionLog`, `ApproveStandingRule`, `RevokeStandingRule` |

**Writer, admin or service account:**

| Service | RPCs |
| --- | --- |
| `AskAttachmentService` | `BeginAskAttachment`, `PutAskAttachmentChunk`, `CommitAskAttachment`, `DeleteAskAttachment`, `SaveAskAttachmentAsSource` |
| `BimService` | `GenerateBimProposal` |
| `CallingService` | `EndCall`, `Signal` |
| `ClaimsAgentService` | `TriageReturnItem` |
| `ComplianceService` | `AssignRemediation`, `DecideRemediation` |
| `ConfigService` | `CreateConnection`, `DeleteConnection`, `TestConnection`, `ExploreConnection`, `SampleConnectionDataset`, `DismissConnectionProposal`, `ListContactImportSources`, `PreviewContactImport`, `ImportContacts` |
| `CrawlerService` | `Crawl`, `Scrape` |
| `DocumentIngestService` | `IngestFromConnection` |
| `FetchService` | `QueueDeductionDispute`, `RunFetch`, `RunFetchStream`, `Talk`, `ForecastItemDemand`, `ListRelatedItems`, `ProposeVitrine`, `ListVitrineLocations`, `AssessLandedCost`, `DraftLandedCostLever` |
| `FollowupsService` | `SaveFollowup`, `DeleteFollowup`, `SetFollowupArmed`, `ProposeFollowup`, `DecideFollowupProposal`, `DeleteFollowupChatEntry`, `RunFollowupNow`, `CancelFollowupRun`, `CompleteFollowupTask` |
| `FraudLeakageService` | `ReviewClaimsLeakage`, `ReviewFraudIndicators` |
| `HypothesisService` | `SendToTwins`, `SetTwinsHandoffExclusion`, `SaveCustomScenario`, `AddScenarioItem`, `AddScenarioTerm` |
| `KnowledgeService` | `IngestConnection` |
| `LiveSensorService` | `AcknowledgeFinding` |
| `MarketDiligenceService` | `AnalyzeFreightMarket`, `CheckCounterparty`, `AnalyzeCustomers`, `QueueRecommendedAction`, `ScreenTradeCompliance` |
| `MetasearchService` | `SetTrendTopicIncluded` |
| `MeteringService` | `SetComputeBudget` |
| `OCRService` | `ExtractCode`, `ExtractExcelCode`, `ExtractText`, `ExtractStructured`, `SaveStructuredCorrections`, `ReadReceipt` |
| `SchedulesService` | `CreateSchedule`, `UpdateSchedule`, `SetScheduleActive`, `DeleteSchedule`, `SavePersona`, `DeletePersona` |
| `SensorTelemetryService` | `StreamSensorReadings`, `GetReaderStatus` |
| `SqlService` | `Execute`, `ExecuteBatch`, `ExecuteSelect` |
| `StoreInterestService` | `ProposeStoreLayout`, `GetMarketSignals` |
| `SupplierPortalService` | `ListSupplierContactLinks` |
| `SurveillanceService` | `IdentifyItem`, `ReadVitrineScene`, `AnalyzeFleetFrames`, `AnalyseStorageArea`, `GradeEvidence`, `IngestSurveillanceFeed`, `TriggerSensorCueing` |
| `ThermalVideoService` | `AnalyseThermalClip` |
| `TwinGraphService` | `UpsertTwinEntity`, `LinkTwinEntities` |
| `TwinsService` | `PlanFleetRoutes`, `ExecuteAction`, `AcceptVoiceQuote`, `ProposeStandingRule`, `UploadAnalyze` |

**Gated by the handler itself:** `IdentityService/UpdateUser` (org admin only), `RalphOrchestratorService/ExecuteLoop` (each tool the loop calls is gated
on its own), `RunnerEnrollmentService/Enroll` (service accounts only), and
`FetchService/GetDispatchKey`, `ApplyDataListener` and `ListDataListeners` (verified mesh peers
only).

Further checks apply across the whole API:

- **Service accounts**, on unary calls, are refused on every `ConfigService` RPC except `ListRunners` and `ListConnections`, on all of `ActivationService`, on every `IdentityService` RPC, on member and role management, and on messages and calls to people. On streaming calls they are refused on all `ConfigService`, `ActivationService` and `IdentityService` streams and on member and role management.
- **An unrecognised role** grants nothing. The session is refused with `PERMISSION_DENIED`.
- **Subscription tier.** On a TRIAL, `ConfigService/CreateDatabricksCluster` is refused with `PERMISSION_DENIED`.
- **Licence.** When the deployment has a licence configured and it is expired or invalid, every authenticated call fails with `PERMISSION_DENIED` (`license expired or invalid`).

## Status codes

FACE uses standard gRPC status codes. The `grpc-message` text is written for people, and the
FACE app shows it verbatim for refusals. Clients may show it too, but should branch on the code.

| Code | When FACE returns it |
| --- | --- |
| `UNAUTHENTICATED` | No `authorization` metadata, or a token that is malformed, expired, revoked or not issued by this deployment. Sign in again. |
| `PERMISSION_DENIED` | The session is valid but not allowed: wrong role, service-account restriction, subscription tier, another tenant's resource, or an expired licence. |
| `INVALID_ARGUMENT` | A required field is missing or a value is malformed. |
| `FAILED_PRECONDITION` | The request is well formed but the instance cannot serve it yet. Typical causes: no data source is connected, the sovereign model plane is not configured, or a required integration is not set up. Fix the configuration and retry. |
| `NOT_FOUND` | The named record, trace, connection or schedule does not exist for this tenant. |
| `DEADLINE_EXCEEDED` | A runner accepted dispatched work but did not answer in time. The run may still be in progress on the runner, so this does not mean it failed. |
| `RESOURCE_EXHAUSTED` | The caller exceeded the per-user rate limit (on by default), or a budget or size limit. Back off and retry. |
| `UNIMPLEMENTED` | The RPC is defined in the protos but this server does not serve it. This reference lists the RPCs the server serves. |
| `UNAVAILABLE` | A dependency, such as a runner or the model plane, is temporarily unreachable. Safe to retry with backoff. |
| `INTERNAL` | The server failed. Nothing is claimed to have happened. |

Many RPCs also report an expected refusal in the response body (`success: false` plus
`message`) instead of an error. Each RPC's section says which style it uses.

When an `optional` field is absent, report it as not measured.

## Streaming

| Kind | RPCs | Transports |
| --- | --- | --- |
| Server streaming | `FetchService/RunFetchStream`, `TwinsService/StreamTwins`, `TwinsService/UploadAnalyze`, `TwinsService/StreamLiveTraffic` (managed runner), `HypothesisService/SimulateScenario`, `SurveillanceService/SubscribeTelemetry`, `RalphOrchestratorService/ExecuteLoop`, `LiveSensorService/StreamReadings`, `MapFeatureService/StreamMapFeatures` | Native gRPC and gRPC-web |
| Bidirectional streaming | `HypothesisService/InteractiveSimulate`, `RunnerEnrollmentService/Enroll`, `FetchService/Talk`, `SurveillanceService/RecognizeStream` (managed runner) | Native gRPC only |

Streams are authenticated once, when they open, with the same bearer token and the same rules as
unary calls. A long-lived stream therefore keeps running after its token expires. Re-open it with
a fresh token when you reconnect. Set a deadline (`grpc-timeout`) on unary calls and reconnect
server streams with backoff.

## Versioning

The protos form one module with one version, currently **`1.0.0`**. The build lints the module
with `buf` and runs a breaking-change check against the previous release. A change that breaks
the wire format or generated code is rejected unless it is explicitly listed as an exception,
with the reason recorded. Additive changes (new fields, RPCs and enum values) arrive without
notice. Clients should ignore unknown fields and treat unknown enum values as unspecified.

Where a field has been retired, its number and name are `reserved`, so they are never reused
with another meaning. Deprecated RPCs keep working for at least one release and are marked on
their pages.

## Getting the protos

The `.proto` files are provided with the platform. The module is `semantics/v1/*.proto` under a
`buf` module root. It imports:

- `google/protobuf/timestamp.proto` (well-known types), and
- `runink/ui/judgement/v1/judgement.proto`, the platform's shared judgement types, which ship with the FACE protos.

Generate clients with `buf generate` or `protoc` for your language. All messages use proto3.

## Worked example

This example signs in with `grpcurl`, then makes an authenticated call. `grpcurl` reads the
protos from disk rather than using reflection. Run it from the directory that holds the proto
module root (`semantics/`) and the shared `runink/` import tree.

**1. Sign in**

```bash
grpcurl \
  -import-path . \
  -proto semantics/v1/commons_defs.proto \
  -d '{"method": "AUTH_METHOD_CREDENTIALS",
       "username": "analyst@example.com",
       "password": "'"$PASSWORD"'"}' \
  face.example.internal:443 \
  semantics.v1.IdentityService/Login
```

A successful response:

```json
{
  "status": "STATUS_SUCCESS",
  "token": "eyJhbGciOi...",
  "message": "Authentication Successful"
}
```

If the account has two-factor enabled, the response is `STATUS_MFA_REQUIRED` with an
`mfaSession`. Send it back within 5 minutes:

```bash
grpcurl -import-path . -proto semantics/v1/commons_defs.proto \
  -d '{"method": "AUTH_METHOD_MFA_VERIFY",
       "mfaSession": "'"$MFA_SESSION"'", "mfaCode": "123456"}' \
  face.example.internal:443 semantics.v1.IdentityService/Login
```

**2. Authenticated call**

```bash
TOKEN=$(grpcurl -import-path . -proto semantics/v1/commons_defs.proto \
  -d '{"method": "AUTH_METHOD_CREDENTIALS", "username": "analyst@example.com",
       "password": "'"$PASSWORD"'"}' \
  face.example.internal:443 semantics.v1.IdentityService/Login | jq -r .token)

grpcurl \
  -import-path . \
  -proto semantics/v1/face.proto \
  -H "authorization: Bearer $TOKEN" \
  -d '{}' \
  face.example.internal:443 \
  semantics.v1.LandingService/GetDashboardStats
```

Without the header, the same call fails:

```text
ERROR:
  Code: Unauthenticated
  Message: authorization token is not provided
```

**3. Sign out**

```bash
grpcurl -import-path . -proto semantics/v1/commons_defs.proto \
  -H "authorization: Bearer $TOKEN" -d '{}' \
  face.example.internal:443 semantics.v1.IdentityService/Logout
```

This ends **every** session of the account, not only this one.

`grpcurl` prints and accepts JSON field names in lowerCamelCase (`mfaSession`), and it also
accepts the proto names (`mfa_session`). Keep passwords and tokens out of your shell history.
The example reads them from environment variables.

## Shared types

### Judgement

`runink.ui.judgement.v1.Judgement` is the platform's verdict on one claim, usually an action
an agent proposed. It appears in fetch results, action cards and the orchestrator stream.

| Field | Type | Description |
| --- | --- | --- |
| `verdict` | **`Verdict`** | The verdict. |
| `reason_code` | `string` | Stable reason code. |
| `sentence` | `string` | The sentence a person can act on. Render it as text, never as markup. |
| `basis` | **`Basis`** | The basis recorded for this verdict (informational). |
| `subject` | `string` | What was judged, as a person reads it: the action or card title. |
| `claim` | `string` | The claim judged about the subject. |
| `accepted` | `bool` | `false` means the verdict was a dissent and the action was removed from the answer. |
| `judged_at` | `google.protobuf.Timestamp` | When the judgement ran. Unset means not recorded. It never means "now". |
| `ref` | `string` | Where the action sat in the answer, for example `decisions[0]`. |
| `evidence_items` | `int32` | How many evidence items were weighed. |
| `round` | `int32` | 0 for the first answer. 1 and higher for answers the agent loop revised. |
| `verdict_text` | `string` | The verdict spelled out verbatim. Show it when `verdict` is `VERDICT_UNSPECIFIED`. |

### JudgementSet

Every verdict from one run, accepted **and** rejected, with the server's counts.

| Field | Type | Description |
| --- | --- | --- |
| `judgements` | `repeated` **`Judgement`** | The verdicts. This may be one page of a longer list. |
| `concurs` | `int32` | Concurring verdicts. |
| `dissents` | `int32` | Dissenting verdicts. |
| `unable` | `int32` | Unable-to-judge verdicts. |

Use the counts as sent. Do not recompute them from `judgements`.

### Verdict

| Value | Meaning |
| --- | --- |
| `VERDICT_UNSPECIFIED` | Not judged, or a verdict this enum does not know. Show `verdict_text`. |
| `VERDICT_CONCUR` | The evidence supports the claim. |
| `VERDICT_DISSENT` | The evidence contradicts the claim. `reason_code` names what. |
| `VERDICT_UNABLE_TO_JUDGE` | The evidence is absent, unreadable or does not bear on the claim. **Never agreement.** |
| `VERDICT_OUT_OF_SCOPE` | The platform has no standing over the subject. Counted in no total. FACE does not produce it. |

### Basis

| Value | Meaning |
| --- | --- |
| `BASIS_UNSPECIFIED` | The basis recorded for this verdict (informational). |
| `BASIS_DETERMINISTIC` | The basis recorded for this verdict (informational). |
| `BASIS_MODEL` | The basis recorded for this verdict (informational). |

## Internal services

`semantics.v1.ModelService` (`Generate`, `GenerateStream`, `SynthesizeSpeech`,
`SpeakFetchSummary`, and the deprecated `Embedding`, which answers `Unimplemented`) is FACE's
internal interface to its own sovereign model plane. It accepts calls only from the FACE process
itself (loopback plus a verified mesh mTLS identity) and refuses every other caller with
`UNAUTHENTICATED`, whatever token is presented. It is not part of the integration surface and is
not documented here. Model-backed features are reached through the domain services that use them.

The one exception is `ModelService/GetModelStatus`. The FACE app calls it with an ordinary
session to learn whether the inference plane answers. Any role may call it, and it carries no
user data.

`FetchService/GetDispatchKey` is also internal: only a runner serves it, and only to a verified mesh peer.

The same endpoint also serves the platform's shared components that FACE mounts: estate domains,
data sources, billing, profile and member administration. Those services are defined outside the
`semantics.v1` package and are not covered by this reference.

## Defined but not served by the current build

These services are defined in the protos, and most have a role entry, but the current build does not serve them as a usable feature. A call may answer `UNIMPLEMENTED` or `UNAVAILABLE`, and none of them promises data. Do not build on them.

| Service | State |
| --- | --- |
| `ActivityService` | `SubscribeAgentActivity`, `ListFeaturedMessages`. An in-process stand-in with no real feed. See [Lineage & activity](/face/developer-guide/api-lineage-activity). |
| `MaterialAnalyticsService` | `AnalyzeMaterialQuality`. Answers, but has no data source. See [CCTV, surveillance & documents](/face/developer-guide/api-vision). |
| `SensorTelemetryService` | `StreamSensorReadings`, `GetReaderStatus`. Answers, but has no data source. |
| `LoopService` | `ListLoopRuns`: a read-only report over the recorded loop runs of FACE's agent loops, for org admins. |
| `LearnedService` | `ListPersonas`, `ListNotes`, `CorrectNote`, `DeleteNote`, `SetConsent`, `GetConsentStatus`, `ExportOutcomes`: the learning memory behind a "What I have learned" page. It reads the tenant's knowledge tables. Its consent policy denies everything, so `GetConsentStatus` answers `UNAVAILABLE`. |
| `ActivationService` | `ActivateLicense` answers `UNIMPLEMENTED`, and `GenerateLicense` refuses on purpose: FACE verifies licences and never issues one. |

Services that read the app's message catalogue (`CallingService`, `TwinOntologyService`, `ActivationService`, `TwinGraphService`, `LearnedService`, `MeteringService`, `IdentityService`, `MarketDiligenceService` and `BimService`) answer `UNIMPLEMENTED` on a deployment that was started without its metadata seed directory (`FACE_METADATA_SEED_DIR`).

## Not yet documented here

These public RPCs are defined in the protos and served, but this reference does not yet document
their messages. Read their request and response messages in the `.proto` files.

| Service | RPCs |
| --- | --- |
| `AdminService` | `ArchiveRunDerivedMetadata` |
| `AnalysisService` | `EstimateCausalEffect` |
| `ConfigService` | `ConfirmConnectionProposal`, `ConnectSmtpMailbox`, `DisconnectMailbox`, `DismissConnectionProposal`, `GetMailbox`, `ImportContacts`, `ListConnectionProposals`, `ListContactImportSources`, `ListPublicSources`, `PreviewContactImport`, `SetConnectionActive`, `SetRunnerActive`, `StartMailboxConnect` |
| `DocumentIngestService` | `GetDocumentSource`, `IngestFromConnection`, `ListDocumentSources`, `ReadDocumentTable` |
| `FetchService` | `ApplyDataListener`, `ArchiveFetchRuns`, `GetOperationsBoard`, `ListDataListeners`, `QueueDeductionDispute`, `RestoreFetchRuns`, `Talk` |
| `FollowupsService` | `CancelFollowupRun`, `CompleteFollowupTask`, `DecideFollowupProposal`, `DeleteFollowup`, `DeleteFollowupChatEntry`, `DryRunFollowup`, `GetFollowupAddressee`, `ListFollowupChat`, `ListFollowupProposals`, `ListFollowupRuns`, `ListFollowups`, `ListFollowupSteps`, `ListFollowupTasks`, `ProposeFollowup`, `RunFollowupNow`, `SaveFollowup`, `SetFollowupArmed` |
| `HypothesisService` | `AddScenarioItem`, `AddScenarioTerm`, `CompareOptions`, `GetScenarioBuilder`, `GetTwinsHandoff`, `SaveCustomScenario`, `SetTwinsHandoffExclusion` |
| `KnowledgeService` | `DocumentCount`, `IngestConnection`, `Search` |
| `LandingService` | `GetSystemStatus` |
| `LiveSensorService` | `AcknowledgeFinding`, `GetIngestHealth`, `ListFindings`, `StreamReadings` |
| `MapFeatureService` | `ListMapLayers`, `StreamMapFeatures` |
| `MarketDiligenceService` | `AnalyzeCustomers`, `AnalyzeFreightMarket`, `CheckCounterparty`, `GetLatestMarketAnalyses`, `GetMarketDiligencePolicy`, `ListCounterpartyPublicReviews`, `QueueRecommendedAction`, `ScreenTradeCompliance`, `SetMarketDiligencePolicy` |
| `MetasearchService` | `GetExternalSearchPolicy`, `GetScenarioTrends`, `SetExternalSearchPolicy`, `SetTrendTopicIncluded` |
| `OCRService` | `ExportStructured`, `ExtractStructured`, `SaveStructuredCorrections` |
| `PostureService` | `GetDecisionInsight`, `GetOperationalCoverage` |
| `SchedulesService` | `DeletePersona`, `ListPersonas`, `SavePersona` |
| `TwinGraphService` | `GetTwinMapOps`, `GetTwinSiteDetails` |
| `TwinsService` | `AnalyseRoutesLive`, `ApproveStandingRule`, `GetValueLedger`, `ListAssetLocations`, `ListDecisionLog`, `ListLiveTraffic`, `ListRunProviders`, `ListRunRoutes`, `ListStandingRules`, `PlanFleetRoutes`, `ProposeStandingRule`, `RevokeStandingRule` |
