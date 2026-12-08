---
type: Architecture
title: "Knowledge Graph & App Entitlements Architecture"
description: "Architecture of the TIDDE knowledge graph (ontology, ingest, access policy, retrieval, Context Cores), the app entitlements file TIDDE writes for FACE, PULSE and LUNA, and Google Play purchase verification."
tags: [tidde, knowledge-graph, entitlements, architecture]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Architecture & Design"
x-runink-order: 95
---
# Knowledge Graph & App Entitlements Architecture

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

<!-- SPDX-FileCopyrightText: 2026 Runink -->

This page has two parts: the knowledge graph TIDDE builds from what it already stores, and the entitlements file through which TIDDE tells each app what an account may do.

Both live in the TIDDE console. The console's backend is the Go console, which is what runs today. The Rust console lists the knowledge graph (`S15 kgraph-core`, `S16 kgraph-views`) and entitlements and Play (`S07 billing-entitlements-play`) as slices still to port (`rust/crates/tidde-console/src/slices.rs`).

---

## Part 1. The knowledge graph

The graph is a Go library, `store/kgraph`, shared by the apps, plus TIDDE's use of it in the console. The library holds the ontology machinery, the validator, provenance triples in named graphs, partitions, append-only storage, an incremental read cache, hybrid and vector-free retrieval, GraphRAG, access policy, explain traces, Context Cores and erase. Its API surface is documented in `store/kgraph/doc.go`. It is stdlib Go plus the store's own `comet` index (BM25 and a flat vector index).

### Where the pieces live

| Piece | Where |
|---|---|
| Library | `store/kgraph` |
| TIDDE's ontology (19 classes, 28 relations, the property keys per class) | `grpc/operators/tidde/internal/console/kgraph_ontology.go` |
| Ingestors (one scope each) | `kgraph_ingest.go` |
| Routes, access policy, embeddings, Context Core keys | `kgraph.go` (`/api/kgraph/*`) |
| Schedule | `kgraph_schedule.go` |
| MCP tools | `kgraph_mcp.go`, served at `POST /api/forge-mcp` (see [TIDDE Studio API reference](/tidde/developer-guide/studio-api)) |
| Ask and Ask TIDDE | `kgraph_ask.go`: the grounded Ask's `knowledge_graph` tool (`ask_tools.go`) and Ask TIDDE's `knowledge_graph` lookup (`chat_loop.go`) |
| Page | `flutter/lib/features/dataex/knowledge/kgraph_view.dart` (Intelligence › Knowledge › Graph) |

The graph is one Barn table named `kgraph` in the console's own sealed storage root, with one partition, `platform`. Per-instance documents and per-app facts are named graphs inside that partition (`kgraph.go`). Because the table is sealed under the console's key, the console needs `TIDDE_ENVELOPE_KEK`.

### What goes in

The graph is built only from records the console already stores. Each ingestor is one scope of the graph, deterministic (ids and times come from the records, never the clock) and idempotent (an unchanged store re-ingests to zero writes) (`kgraph_ingest.go`).

| Scope | Reads |
|---|---|
| `estate` | stored dataset and column descriptions, and the committed estate map |
| `lineage` | the observed data lineage: the apps' lineage reports and relationships recorded by the estate service |
| `governance` | the data-governance agent's findings and the judges' verdicts on submitted findings |
| `agents` | the agent roster and definitions, agent runs in TIDDE's and the apps' repositories, approved plans and harness actions |
| `knowledge` | titles of documents indexed on the Knowledge page and the datasets they name |
| `swarm-runs` | the run reports FACE, PULSE and LUNA send TIDDE: one per run, or counts per agent per hour |
| `personas` | TIDDE's personas, the apps' personas when declared, the regulations each answers for, and each person's chosen persona |

The glossary (`Term`), metrics (`Metric`) and steward claims are written by their own routes into the `semantic` graph (below).

**No row values.** The estate comes through a reviewed copy of the estate service's stored descriptions that has no field for a cell, and the ontology refuses every property key it does not declare. Free text is never stored: a document contributes its title and the entities it names, not its words. Property values are identifiers, declared types, counts and verdicts.

**Every claim carries provenance**: source system, record id, observed time and publisher (`kgProv` in `kgraph_ingest.go`).

### The ontology

Classes: `Source`, `Dataset`, `View` (a `Dataset`), `Column`, `Domain`, `App`, `Agent` and `Person` (both `Principal`), `Run`, `Rule`, `Finding`, `Decision`, `Model`, `Principal`, `Document`, `Persona`, `Term`, `Metric`, `StewardClaim`.

Relations: `hasDataset`, `hasColumn`, `references`, `derivedFrom`, `readsFrom`, `writesTo`, `placedIn`, `accessedBy`, `owns`, `decided`, `about`, `violates`, `runOf`, `ranOn`, `servedBy`, `partOf`, `mentions`, `servesPersona`, `actedFor`, `needsDecisionOf`, `appliesTo`, `hasPersona`, `describes`, `broaderThan`, `synonymOf`, `definedOver`, `usesTerm`, `answers`. Each has a declared domain and range. `GET /api/kgraph/ontology` returns the classes, relations and the ontology fingerprint that is stamped into every Context Core.

Validation is by `Ontology.ValidateEdge` with the subclass closure (`store/kgraph/ontology.go`, `validate.go`). A merged node with conflicting classes makes its edges violations, and violations are not traversed.

### Who can read what

Every route needs a console session and is a platform route: a subscriber is refused before any of this code runs. Reads are filtered per named graph for the caller, and the filter fails closed (`kgraph.go`, `kgPolicyFor`):

| Graph | Open to |
|---|---|
| `estate`, `discovery`, `lineage`, `governance`, `agents`, `semantic` | any admitted platform identity |
| `people`, `access` | explicit intelligence admins only: `TIDDE_INTELLIGENCE_ADMINS` must be set and name the caller. Unset or empty denies |
| `app:<app>` | explicit intelligence admins, or a live grant on an instance of that app |
| `knowledge:<instance>` | explicit intelligence admins, or a live grant on that instance |
| `core:<graph>` | as `<graph>` |

A filtered edge is a count in the explain trace and nothing else. `GET /api/kgraph/status` says per graph why it is open or closed for the viewer, for example "open to you (`TIDDE_INTELLIGENCE_ADMINS` names you)".

**Writes** (ingest, Context Core export and import, glossary and metric approval) need a signed-in identity on a console with sign-in configured. When `TIDDE_INTELLIGENCE_ADMINS` is non-empty, the identity must be on it; when it is unset, any operator the console admits may write (`adminRefusal` in `auth.go`). Reads of restricted graphs and writes therefore differ when the variable is unset. Every write is audited, including refusals (`knowledge-graph` resource).

### Retrieval

- **Search** is exact match plus BM25, fused with cosine similarity over node embeddings by reciprocal rank when vectors exist. TIDDE embeds node text through the model router's embedding tier when `INFERENCE_REMOTE_URL` is set. Otherwise the answer says vectors were not used and why (`kgraph.go`, `kgEmbedder`).
- A `VectorFree` store mode (the library's option; FACE uses it) stores no embedding at all (`store/kgraph/graphstore.go`). TIDDE runs `Hybrid`.
- **GraphRAG** takes seeds (given, exact, BM25, vector), traverses with bounds, and returns a context pack of facts, each with its edge id and provenance, plus an explain trace. Bounds are `MaxHops` at most 4 and `MaxEdges` at most 400, with optional `Relations`, `Graphs`, `HopsByRelation`, `HopsByGraph` and `HopsByClass` (`store/kgraph/doc.go`).
- **Explain traces** are stored per partition, returned with every retrieval, and readable by the caller or an intelligence admin.
- **Persona filter**: `persona=<key>` (TIDDE's) or `<app>/<key>` limits retrieval to what is within reach of that persona. `asPersona` seeds retrieval with the asker's persona without narrowing the graph (`kgServeContext`).
- **Cost** per the library's doc: an ingest writes only rows that changed; a read answers from the cache after one table-head read; one retrieval costs a head read, exact compares, BM25 over the query words' postings, cosine over a flat index when vectors exist, and one trace row. A search with the router configured makes one embedding call for the query.

### Routes

All are under `/api/kgraph/` and need a session (`kgraph.go`, `handleAPIKGraph`).

| Route | Purpose |
|---|---|
| `GET status` | per-ingestor facts, last runs, graphs with access reasons, vector mode, schedule |
| `POST ingest` | run every ingestor (write) |
| `GET search?q=&k=` | hybrid search |
| `GET entity?id=&hops=` | one entity, its neighbourhood and provenance |
| `GET overview?graph=&class=&k=&hops=&edges=&relations=&graphs=` | the default view: top entities by degree and their neighbourhood |
| `GET overview?view=domains` | the domain view |
| `GET domain?id=` | one domain opened: confidence band, objects placed in it and the reasoning |
| `GET context?q=&hops=&edges=&relations=&graphs=&persona=` | GraphRAG: context pack and saved trace. `shape=facts` returns the compact form Ask reads |
| `GET trace?id=` | one of the caller's traces |
| `POST cores/export` | `{name, graphs}` returns a signed, sealed Context Core (write) |
| `POST cores/import` | `{core}` (base64, at most 16 MiB) applies it as one scope (write) |
| `GET ontology` | classes, relations, fingerprint |
| `GET glossary[?domain=]`, `POST glossary` | business terms; actions `draft`, `link`, `relate`, `approve`, `retire`, `draftFromEstate` (`kgraph_glossary.go`) |
| `GET metrics[?domain=]`, `POST metrics` | metrics defined once over a source column; actions `define`, `approve`, `retire` (`kgraph_metrics.go`) |
| `GET prepare` | what is stale, contradicted, ambiguous or unowned, and who to ask, from recorded facts only (`kgraph_prepare.go`) |
| `GET prepare/steward`, `POST prepare/steward` | steward invite requests, stored masked; the console has no mail path, so nothing is sent (`kgraph_prepare_steward.go`) |
| `POST steward-claims`, `GET steward-claims?finding=` | FACE's interview agent pushes finished steward answers with the app ingest token; an administrator reads them. The graph stores the facts only, never the answer text (`kgraph_steward_claims.go`) |

Glossary terms and metrics are stored claims, never a model's say-so. A term's status is draft, approved or retired, and its origin says who made it. A metric is defined once: the id is the normalised name, and a second definition with the same name is refused with 409. Approval is by an intelligence admin (`kgGlossaryAuthorise`, `kgMetricApprover`).

PREPARE findings and their fixed severities (`kgraph_prepare.go`): `stale_document` (warn, newest claim older than 90 days), `stale_placement` (warn, older than 30 days), `contradicted_knowledge` (fail), `ambiguous_domain` (fail), `ambiguous_term` (warn), `unowned_domain` (warn).

### Context Cores

A Context Core is a versioned bundle of triples, provenance, vectors and a source summary, signed with ed25519 and sealed with the installation's envelope (`store/kgraph/core.go`). The signing key is derived from the console's key. Export and import are intelligence-admin writes and audited as `kgraph.core.export` and `kgraph.core.import`. An import lands as one `core-<id>` scope in `core:<graph>` graphs. Other installations' signing keys can be trusted through `TIDDE_KGRAPH_TRUSTED_CORE_KEYS` (base64, comma-separated).

### The ingest runs on its own

Every 15 minutes, and 30 seconds after any commit to a store the ingestors read, with a backoff on failure from 1 minute doubling to 1 hour (`kgraph_schedule.go`). A nudge never shortens a backoff. Each run is incremental and audited as `kgraph.ingest` by `system:kgraph-ingest`. The console has no leader election for this loop: every replica runs it, and `Apply` writes nothing new on the second. "Run now" on the page is the same run, for an administrator.

### The drawn graph

The page draws a neighbourhood natively (`kgraph_canvas.dart`: a force-directed layout with a fixed seed so a graph always lays out the same way). It draws only the facts the console sent, so a filtered edge is never drawn; the count is shown on the canvas. Double-click a vertex to add its neighbours, up to 400 relationships. The page also hosts the glossary, metrics, domain and PREPARE panels (`kgraph_domain_panel.dart`, `glossary_panel.dart`, `metrics_panel.dart`, `prepare_panel.dart`).

### Erasure

`ErasePartition` and the account-deletion hook (a person's traces) retract rows: Barn writes tombstones. The tombstoned history stays in the append-only table until a store-side erase service exists. That service is not built (`store/kgraph` names the prefix per partition it will remove), so erasure is logical, not physical.

### Invariants and the tests that hold them

| Invariant | Tests |
|---|---|
| Domain, range, subclass | `TestOntologyRefusesDomainRangeAndSubclassBreaks` |
| Forbidden classes and relations | `TestRestrictForbidsClassesAndRelations` |
| No row values | `TestNoRowValuesCanBeStored` (library), `TestKGraphStoresNoRowValue` (console) |
| Idempotent, incremental | `TestApplyIsIdempotentAndIncremental` |
| Partitions never crossed | `TestTraversalNeverCrossesPartitions` |
| Traversal bounds | `TestTraversalStaysInsideItsBounds` |
| Policy filtering | `TestPolicyFilteredEdgeLeavesOnlyACount`, `TestKGraphPolicyKeepsTheForbiddenEdgeFromANonAdmin` |
| Violations not traversed | `TestConflictingClassesAreViolations` |
| Vector-free writes no embedding | `TestVectorFreeWritesNoEmbeddingAndStillAnswers` |
| Erase leaves nothing live | `TestErasePartitionLeavesNothingBehind` |
| Context Cores | `TestContextCoreRoundTripAndRefusals`, `TestContextCoreSignatureIsChecked` |
| Ask cites stored edges | `TestKGraphAskCitationsResolveToStoredEdges` |
| MCP gates | `TestKGraphMCPTools` |
| Admin-only writes | `TestKGraphIngestIsAnIntelligenceAdminWrite` |
| A committed edge reaches the graph with no click | `TestKGraphStoredEdgeReachesTheGraphWithoutAClick` |

### Not built yet

- Model extraction of entities and relations from document text: the ontology guides validation, not extraction, and every ingestor is a deterministic mapping.
- A model reranker over the fused candidates: fusion is reciprocal rank.
- RDF or Turtle serialisation of provenance: provenance is stored as fields.
- Trace retention: traces are append-only and not vacuumed.
- Physical erasure (above).
- Per-instance partitions for subscribers: TIDDE uses the single `platform` partition.

---

## Part 2. App entitlements: how TIDDE tells each app what an account may do (contract v1)

Source: `docs/design/app-entitlements.md` (contract), fixture `docs/design/testdata/app-entitlements.v1.json`, writer `grpc/operators/tidde/internal/console/entitlements_projector.go`. TIDDE writes; FACE, PULSE and LUNA read. The readers live in the apps' repositories and are not verified here: what follows about readers is the contract.

### Why

Sign-in admission reaches the apps through each app's `allowed-emails` key. That key does not say what an admitted account may do. The entitlements file carries that, with one shape for every app, so an app serves its subscribers and trial accounts from its one shared instance.

### The object

| | |
|---|---|
| Secret | `<app>-entitlements` in the app's namespace: `face-entitlements` (namespace from `FACE_NAMESPACE`, default `face-system`), `pulse-system/pulse-entitlements`, `luna-system/luna-entitlements` |
| Key | `entitlements.json` |
| Created by | the app's own manifest, once, empty, so TIDDE never needs `create` on Secrets |
| Written by | the TIDDE console only, with a Role in each app namespace limited to `get` and `patch` on that one Secret name (`tidde-entitlements-writer`) |
| Read by | the app's backend, from a volume mount (not an environment variable, so a change arrives without a restart) |

Kubernetes RBAC is the trust boundary, as for `allowed-emails`.

### Format (v1)

```json
{
  "version": 1,
  "app": "pulse",
  "generation": 42,
  "generatedAt": "2026-11-19T12:00:00Z",
  "accounts": [
    {
      "email": "buyer@example.com",
      "state": "active",
      "role": "writer",
      "trialStart": "2026-11-01T09:00:00Z",
      "trialEnds": "2026-11-15T09:00:00Z",
      "purchaser": "buyer@example.com",
      "channel": "stripe"
    }
  ]
}
```

- `version` is always `1`. A reader that finds another version treats the whole file as absent. `app` must equal the reader's own app name.
- `generation` only increases; a reader ignores a file whose generation is lower than one it has applied.
- `email` is trimmed and lower-cased; plus-addressing is not folded. Each email appears once per app.
- `state` is `trial`, `active`, `past_due`, `suspended` or `canceled`, and `expired` since the Play addendum. A reader treats an unknown value as `suspended`.
- `role` is `writer` or `reader`; nobody is given admin through this file. The projector writes `writer` (`entitlementsRoleWriter`).
- `trialStart` comes from TIDDE's stored start, and `trialEnds` is always `trialStart` plus 14 days (`TrialPeriodDays` in the billing library), computed by TIDDE so all apps agree. Neither is written without a stored start.
- `purchaser` equals `email` for the purchaser and names the purchaser for a seat holder.
- `channel` is informational: `stripe`, `gcp-marketplace`, `snowflake-marketplace`, `databricks-marketplace`, `license`, `grant` (a person TIDDE admitted by hand), or `play`. The projector writes none for an unknown rail.
- Unknown fields are ignored. The file stays under 900 KiB; TIDDE refuses to write a larger one and says so.

### What a reader does with it (contract)

| state | access |
|---|---|
| `active`, `past_due` | full access at `role` |
| `trial` | full access at `role` until `trialEnds`, then read-only |
| `suspended`, `canceled`, `expired` | read-only |
| account absent | the app's own default for an admitted account |
| file absent or unreadable | as if every account were absent, never "everyone paid" |

The file never admits anyone: an account in the file but not on `allowed-emails` cannot sign in.

### What goes into the file

The projector reads only TIDDE's own records (`entitlements_projector.go`):

| Source | Projected as |
|---|---|
| subscriptions | the purchaser, role `writer`, state from the plan and status, for the app the product pays for (empty product means FACE) |
| seats | each seat on a projected purchaser's subscription, with the purchaser's state and trial |
| marketplace ledger | an entitlement key naming an app (`luna` or `luna.<anything>`): active, trialing (trial), refunded (canceled), past_due, on_hold (suspended), expired. Pending and failed project nothing |
| grants | subscriber admissions no other record explains, written by hand: channel `grant`, state `trial` |

A purchaser's own row wins over a seat, a seat over a ledger line, a ledger line over a grant.

### When and how it is written

After every subscription write, seat assigned or freed, and marketplace ledger line; once at console start; and every 2 minutes while an app's last attempt failed. Each write is one conditional merge patch that raises `generation` by one, is read back and compared byte for byte, and is audited as `entitlements.write` with the app, the account count and the generation, never an email. A document whose accounts match what the Secret already holds is not rewritten.

A missing Secret, a document over 900 KiB, an unparseable current document and a read-back mismatch are each refused for that app and shown on the console's attention list; none is silent.

`TIDDE_SUBSCRIBER_PLACEMENT` chooses where a purchaser lives: `shared` (the default), `per-purchaser`, or `projected`. Under `projected` nothing is written to any ClientInstance: the entitlements file is the placement, and its failure fails the Stripe webhook so Stripe redelivers (`subscriber_shared.go`).

### Per app (contract)

| App | `writer` | `reader` | Notes |
|---|---|---|---|
| FACE | `writer` | `reader` | every account works in the one shared FACE instance |
| PULSE | `editor` | `viewer` | applied at sign-in and on every change of the file; an operator's seed role still wins |
| LUNA | ignored | ignored | `active` or `past_due` is paid; `trial` is free; other states are read-only |

---

## Part 3. Google Play purchases verified by TIDDE (entitlements v2 addendum)

Source: `docs/design/entitlements-purchases.md`; code `console/play_purchases.go` (the door), `internal/marketplace/play.go` (logic), `play_client.go` (Google). The entitlements file stays `version: 1`; the addendum adds the channel `play` and the state `expired`, both of which a v1 reader handles safely.

### How it works

LUNA's app runs the Play purchase flow and gives the purchase token to LUNA's backend. The backend forwards `{account, product, token, channel:"play"}` to the console over mesh mTLS. Only TIDDE asks Google whether the token is real (`purchases.subscriptionsv2.get`), with a credential that never leaves TIDDE. TIDDE records what Google said in the marketplace ledger, acknowledges the purchase, and the projector writes LUNA's entitlements file.

There is no Real-time Developer Notification path: Play delivers those only to Cloud Pub/Sub, which TIDDE does not use. After the first submission, one hourly reconcile keeps state current, so a cancel, grace period, hold, expiry or refund reaches the file within about one reconcile period.

### The endpoint

| | |
|---|---|
| Route | `POST /api/marketplace/play/purchases` |
| Listener | the console's mesh mTLS listener, `TIDDE_PURCHASES_LISTEN` (for example `[::]:9443`). The route is not on the console's own port |
| TLS | client certificate required and verified against the mesh CA; the listener refuses to start with weaker client authentication |
| Body | `docs/schemas/play-purchase-request.schema.json`; unknown fields are refused. Body limit 16 KiB |
| Answer | `docs/schemas/play-purchase-response.schema.json` |

**Identity.** The handler reads the verified certificate's workload identity (`spiffe://runink/ns/<namespace>/sa/<service-account>`). It must be exactly `<app namespace>/<app name>` for one app: `luna-system/luna` for LUNA. Anything else is `403 wrong_identity`. The product must be in `MARKETPLACE_PLAY_PRODUCTS` and its offering's entitlement key must name the caller's app, otherwise `403 wrong_app`. A refused caller causes no call to Google and no write. Every attempt is audited as `marketplace.play.submit` with the caller, product and outcome, never the account or the token.

**Request**

```json
{"account": "moon@example.com", "product": "luna_plus_monthly", "token": "<Play purchase token>", "channel": "play"}
```

`account` is trimmed and lower-cased. `channel` must be `"play"`.

**Response (200)**

```json
{"status": "active", "ledgerState": "active", "recorded": true, "duplicate": false,
 "acknowledged": true, "expiryTime": "2026-12-23T09:00:00Z", "orderId": "GPA.1234-5678-9012-34567"}
```

`status` is the entitlement from this purchase in the file's words, or `pending` when Google has not charged yet. `duplicate: true` means nothing changed since the last observation of this token. `testPurchase: true` marks a licence tester's purchase. The backend may tell the app the purchase went through when `status` is `active` or `past_due`; it must not grant anything itself.

**Errors**: body `{"error": "<code>", "message": "<sentence>"}`; the message never contains the token.

| HTTP | `error` | Meaning | Retry |
|---|---|---|---|
| 400 | `bad_request` | malformed body, unknown field, `channel` not `play`, an account that is not an e-mail | no |
| 403 | `wrong_identity` | no verified mesh certificate, or not an app backend identity | no |
| 403 | `wrong_app` | the product belongs to another app | no |
| 403 | `account_mismatch` | Google says the purchase was made for another account | no |
| 405 | `method_not_allowed` | not a POST | no |
| 409 | `token_other_account` | the token was already submitted for another account | no |
| 422 | `unknown_product` | not in `MARKETPLACE_PLAY_PRODUCTS` | no |
| 422 | `product_mismatch` | Google says the token is for another product | no |
| 422 | `account_binding_missing` | the purchase carries no obfuscated account id | no |
| 422 | `token_unknown` | Google did not know the token | no |
| 502 | `google_unavailable` | Google could not be asked; nothing was recorded | yes, with backoff |
| 503 | `not_configured` | Play verification is off or a piece is missing; the message names it | later |
| 503 | `unavailable` | TIDDE's own store could not be read | yes |

Test vectors: `docs/schemas/vectors/play-purchase-requests.json`.

### What LUNA must do

The app sets the purchase's obfuscated account id to the binding: the lower-case hex SHA-256 of the account e-mail after trimming and lower-casing (64 characters; with the `in_app_purchase` plugin, `applicationUserName`). On a purchased or restored purchase it sends the token and product to LUNA's backend, calls `completePurchase` only after the backend reports TIDDE's 200, and never unlocks anything from the purchase result. The backend runs as the `luna` ServiceAccount in `luna-system`, presents its mesh workload certificate, uses the signed-in session's account (never a value from the app's request body), retries only `502` and `503` with backoff, and reads entitlements only from the mounted file. These steps are the contract; the LUNA repository is not read here.

### State mapping

TIDDE maps Google's `subscriptionState` (`internal/marketplace/play.go`; vectors `docs/schemas/vectors/play-state-mapping.json`, test `TestPlayStateMappingMatchesTheVectors`):

| Google state | Ledger state | File `state` | LUNA reads | Acknowledged |
|---|---|---|---|---|
| `SUBSCRIPTION_STATE_ACTIVE` | `active` | `active` | paid | yes |
| `SUBSCRIPTION_STATE_CANCELED`, expiry in the future | `active` | `active` | paid until expiry (auto-renew off) | yes |
| `SUBSCRIPTION_STATE_CANCELED`, expiry passed | `expired` | `expired` | read-only | no |
| `SUBSCRIPTION_STATE_IN_GRACE_PERIOD` | `past_due` | `past_due` | paid | yes |
| `SUBSCRIPTION_STATE_ON_HOLD`, `…_PAUSED` | `on_hold` | `suspended` | read-only | no |
| `SUBSCRIPTION_STATE_EXPIRED` | `expired` | `expired` | read-only | no |
| `SUBSCRIPTION_STATE_PENDING`, `…_PENDING_PURCHASE_CANCELED` | nothing written | absent (`status: pending`) | the app's default | no |
| revoked or refunded | `refunded` | `canceled` | read-only | n/a |
| any other value | nothing written; the call fails | unchanged | | no |

### Idempotency and binding

- One record per token in the sealed console table `play-purchases`, keyed by the SHA-256 of the token. The record holds the token itself because reconcile asks Google about it again; no API returns it.
- Each observation has a fingerprint over ledger state, Google state, latest order id and expiry. A ledger line is written only when it differs from the last. The event id is `play:<token hash>:<fingerprint>:<line count>`, so the same token twice writes one line, a renewal is a new line, and a crash between ledger write and record update recomputes the same event id, which the ledger refuses as already recorded.
- Google's obfuscated account id must equal the binding of the submitted account. Missing is `422 account_binding_missing`; another value is `403 account_mismatch`. The first account that submits a token owns it (`409 token_other_account` for another).
- A `linkedPurchaseToken` (upgrade, downgrade, re-subscribe) marks the old token superseded: its later states are not written.

### Acknowledgement

TIDDE acknowledges, after the ledger line is written, only for a state that entitles (`active`, `past_due`), and only when Google does not already report the purchase acknowledged. If the call fails, the line stands, `acknowledged` is `false`, and reconcile retries it.

### Reconcile and refunds

Every `MARKETPLACE_PLAY_RECONCILE_EVERY` (default `1h`, minimum 10 minutes; a shorter or unparseable value uses the default), first 2 minutes after start, whenever Play verification is on:

1. The Voided Purchases API (`purchases.voidedpurchases.list`, last 30 days) revokes every refunded or charged-back token TIDDE knows. It runs first because Google shows a revoked subscription as `EXPIRED`, and reading first would write a wrong `expired` line.
2. Every token that can still change is re-read and applied, and an acknowledgement still owed is retried. Revoked and superseded tokens are final. An expired token is final one day after its expiry.

One failed token does not stop the pass. Each pass is audited as `marketplace.play.reconcile` with counts only. A revocation writes ledger state `refunded` (the file shows `canceled`) with event id `play:<token hash>:revoked`, and is sticky: no later observation of that token is written.

| Change at Google | Reaches the ledger and the file |
|---|---|
| the backend's submission | at once |
| renewal, cancel, grace, hold, pause, recovery, expiry | within one reconcile period |
| refund, chargeback, revocation | within one reconcile period |
| an acknowledgement that failed at submission | retried every period |

### Configuration (TIDDE)

Play verification is off by default.

| Variable | Default | Purpose |
|---|---|---|
| `MARKETPLACE_PLAY_BILLING` | off | turns Play verification on (door and reconcile) |
| `TIDDE_PURCHASES_LISTEN` | unset | the mesh mTLS listener; unset means the door does not listen (reconcile still runs) |
| `MARKETPLACE_PLAY_PACKAGE` | unset | the Android package name |
| `MARKETPLACE_PLAY_PRODUCTS` | unset | `productId=offeringId` pairs, comma-separated; a malformed or repeated pair refuses the whole map |
| `MARKETPLACE_PLAY_CREDENTIALS` | unset | `workload-identity` or `metadata`. There is no key-file option |
| `MARKETPLACE_PLAY_WIF_AUDIENCE` | unset | the Workload Identity provider audience (`workload-identity`) |
| `MARKETPLACE_PLAY_SERVICE_ACCOUNT` | unset | the Play service account TIDDE impersonates (`workload-identity`) |
| `MARKETPLACE_PLAY_SUBJECT_TOKEN_FILE` | `/var/run/secrets/runink.org/play/token` | the console's projected ServiceAccount token |
| `MARKETPLACE_PLAY_RECONCILE_EVERY` | `1h` | the reconcile period |
| `MARKETPLACE_PLAY_API_BASE` | Google's host | override, for tests |

The credential is keyless. With `workload-identity`, the projected ServiceAccount token is exchanged for a federated token that impersonates the Play service account, scope `androidpublisher` only. With `metadata`, the host's own service account token comes from the metadata server. No JSON key exists in git, the image or a Secret, and `PlayToken()` has no branch that could read one (`TestPlayProductMapAndCredentials`).

### Not in the tree

The deployment manifests under `grpc/infrastructure/` carry none of `MARKETPLACE_PLAY_*` or `TIDDE_PURCHASES_LISTEN`: no purchases Service, network policy or projected token volumes for the door. LUNA's backend and app changes are in LUNA's repository. The old session-redeem Play path was removed: `POST /api/marketplace/redeem` with `rail: google_play` answers 400 (`internal/marketplace/handler.go`).
