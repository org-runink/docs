---
type: API Reference
title: "Factory model and application metadata"
description: "BimService generates a proposed factory information model (IFC4) from a tenant's own twin data; FaceMetadataService serves the app's text, menus and labels to a device before sign-in."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 29
resource: "https://docs.runink.org/face/docs/developer-guide/api/factory-model-and-metadata/"
---

# Factory model and application metadata

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Two small services that the other API pages do not cover: `BimService`, which proposes a factory information model from the tenant's own data, and `FaceMetadataService`, which hands a device the app's text.

## BimService

`BimService` creates a proposed factory information model (BIM) from the tenant's own twin graph, instead of only accepting a drawing someone drew. It writes an IFC4 file that an operator can download.

**What it may state.** Only what a source of the tenant states. Every element carries its source, when the source observed it, the basis (`stated`, `inferred` or `measured`) and a confidence only where the source states one. An absent confidence means unknown, never a default. No geometry, height or size is invented: an item with no stated position is listed in the tree and has no placement. The layout is schematic and is always labelled `layout_label` (the value is `layout not measured`). It is never drawn as floor geometry.

**Suggestions are not elements.** A hierarchy read out of a free-text path such as `WH-ALPHA/COLD-A1` is only a suggestion. It is not part of the tree or of the IFC file.

**Proposals only.** Generating stores a proposal. It changes no plan and no twin entity, and approving a proposal is not part of this service yet.

**Availability.** For now, only native gRPC clients can reach `BimService`. If the tenant's tables cannot be opened, the service stays mounted and every call answers `UNAVAILABLE`. It never answers from an in-memory stand-in. On a deployment started without its metadata seed directory it answers `UNIMPLEMENTED` (see **Defined but not served by the current build** in the [API reference](/face/developer-guide/api-reference)).

| Service | RPC | Least role | Purpose |
| --- | --- | --- | --- |
| BimService | **GenerateBimProposal** | Writer | Build a proposal from the twin graph and store it. The same facts give the same proposal, so a repeat returns the stored one with `created` false. |
| BimService | **GetBimProposal** | Any signed-in role | One stored proposal and its difference against the proposal stored before it. |
| BimService | **ListBimProposals** | Any signed-in role | The stored proposals, newest first, without their elements. |
| BimService | **ExportIfc** | Any signed-in role | The IFC4 file of one stored proposal, byte for byte as generated. |

### Requests

| RPC | Request fields |
| --- | --- |
| `GenerateBimProposal` | `site_id` (`string`): restrict the model to one twin Site and what is inside it; empty means every site. |
| `GetBimProposal` | `proposal_id` (`string`). |
| `ListBimProposals` | No fields. |
| `ExportIfc` | `proposal_id` (`string`). |

### Responses

| RPC | Response fields |
| --- | --- |
| `GenerateBimProposal` | `proposal` (`BimProposal`), `created` (`bool`): false when the same facts had already produced this proposal. |
| `GetBimProposal` | `proposal` (`BimProposal`), `diff` (`BimDiff`). |
| `ListBimProposals` | `proposals` (`repeated BimProposalSummary`). |
| `ExportIfc` | `file_name`, `ifc` (`bytes`), `ifc_sha256`, `layout_label`. |

### BimProposal

| Field | Type | Description |
| --- | --- | --- |
| `summary` | `BimProposalSummary` | The proposal without its elements. |
| `elements` | `repeated BimElement` | The generated tree. |
| `suggestions` | `repeated BimSuggestion` | Hierarchies read from free-text paths. Not part of the tree. |
| `not_measured` | `repeated BimNotMeasured` | `what` this proposal could not say, and `reason`. |

### BimProposalSummary

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Derived from the bytes of the proposal. |
| `generated_at` | `Timestamp` | When it was generated. |
| `ifc_sha256` | `string` | SHA-256 of the IFC bytes, lower-case hex. |
| `element_count`, `suggestion_count`, `unplaced_count` | `int32` | Elements, suggestions, and elements with no stated position. |
| `layout_label` | `string` | Always `layout not measured`. |
| `generated_by` | `string` | The person who generated it. |

### BimElement

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | A deterministic IFC GlobalId of 22 characters: a hash of tenant, class and stable key, so the same element has the same id in every proposal. |
| `entity_class` | `string` | A twin ontology class: `Site`, `Facility`, `Zone`, `Dock`, `Asset`, `Device` or `Sensor`. |
| `key` | `string` | The stable per-tenant key the id was derived from (the twin entity id). |
| `name` | `string` | The element's name. |
| `parent_id` | `string` | The containing element. Empty for the root Site. |
| `provenance` | `BimProvenance` | Where it came from. Nothing in it is defaulted. |
| `latitude`, `longitude` | `optional double` | Only for a Site, and only when its source states both. |
| `position` | `BimPosition` | `x_m` and `y_m` in metres in the model's own frame. Present only when the source states both numbers. |
| `relation` | `string` | The twin relation that put it where it is: `isPartOf`, `locatedIn` or `measures`. |

`BimProvenance` has `source` (the source's own label), `observed_at` (absent when the source states no time), `basis` (`BIM_BASIS_STATED`, `BIM_BASIS_INFERRED` or `BIM_BASIS_MEASURED`) and `confidence` (`optional double`, only where the source states one).

`BimSuggestion` has `subject_id`, `path` and `segments`. `BimDiff` has `compared_to` (empty when there is nothing to compare with) and the lists `added`, `removed`, `moved` and `changed_basis`.

## FaceMetadataService

`FaceMetadataService` serves the app's own text: every user-facing string, menu, label, value sentence, catalogue entry and enum label. They are rows of FACE's own metadata tables, so the app never needs a new release to change a word.

It is read-only. There is no write RPC. The rows are written by seed migration steps and an admin path.

**No session is needed.** The content is public product text, and the login screen needs it before anyone is signed in. `GetMetadata` is answered before authentication, in the same class as `IdentityService/Login`. It carries no tenant data and no secret.

| Service | RPC | Caller | Purpose |
| --- | --- | --- | --- |
| FaceMetadataService | **GetMetadata** | Anyone, no token | The set for one locale, in one consistent cut. |

### GetMetadataRequest

| Field | Type | Description |
| --- | --- | --- |
| `locale` | `string` | The device locale tag (`es`, `pt-BR`, `fr_CA`). A well-formed tag of a language FACE does not ship is answered in English. A malformed tag is `INVALID_ARGUMENT`. |
| `have_set_version` | `uint64` | The set version the device cache holds; 0 when it holds none. |
| `areas` | `repeated string` | The areas wanted: `l10n`, `nav`, `screen`, `template`, `catalogue`, `enum`. Empty means all six. An unknown area is `INVALID_ARGUMENT`. |

### GetMetadataResponse

| Field | Type | Description |
| --- | --- | --- |
| `set_version` | `uint64` | The server's set version in this cut. Never 0 in a successful answer. |
| `not_modified` | `bool` | True when `have_set_version` equals `set_version`. `entries` is then empty. |
| `locale` | `string` | The shipped locale the `l10n` entries are in (`en`, `es`, `fr` or `pt`). |
| `entries` | `repeated MetadataEntry` | Every row of the requested areas, sorted by area then key. |

Otherwise the answer is the whole set of the requested areas, never a delta, and the device replaces its cache atomically.

### MetadataEntry

| Field | Type | Description |
| --- | --- | --- |
| `area` | `string` | `l10n`, `nav`, `screen`, `template`, `catalogue` or `enum`. |
| `key` | `string` | The row key without the locale prefix (for `l10n`, the message key). |
| `locale` | `string` | The locale that answered, for `l10n` entries (an English fallback says `en`). Empty for areas that are not keyed by locale. |
| `rev` | `uint64` | The row's own revision. |
| `set` | `uint64` | The set version at which the row last changed. |
| `value_json` | `string` | The area's value as a JSON object. For `l10n`: `{"text": <ICU message>, "meta": {...}}`. It is JSON, not proto, so a new field in a value never needs a new proto. |

### Errors

| Code | When |
| --- | --- |
| `INVALID_ARGUMENT` | A malformed locale tag, or an unknown area (the message names it). |
| `UNAVAILABLE` | The set is not seeded yet, or the store cannot be read. The device keeps its cache, or its bootstrap set, and retries. |
| `INTERNAL` | A stored row is not valid metadata. |
