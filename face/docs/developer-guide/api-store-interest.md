---
type: API Reference
title: "Store interest"
description: "StoreInterestService counts what customers wear per store zone and hour, aggregate only, and turns it into store-layout suggestions and market-signal cards a person approves."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 28
resource: "https://docs.runink.org/face/docs/developer-guide/api/store-interest/"
---

# Store interest

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

`StoreInterestService` reports customer interest from a store camera, **aggregate only**: which
accessories customers wear (glasses, sunglasses, earrings, hat, necklace, ring, watch, bracelet,
bag), counted per store zone and hour, to suggest how to organise the store. Nobody is
identified: there is no face recognition, no re-identification, no tracking across visits, no
emotion or sensitive-trait inference and no per-person profile. Faces are blurred before any
frame leaves the runner's recognition step, and no image of a person is stored, logged, cached or
sent to a model.

FACE keeps only `InterestBucket` rows (one camera, one zone, one hour) for **90 days**
(`retention_days`), and a bucket under the `k_threshold` of visitors (5) is neither shown nor
used: it is counted in `hidden_buckets` and never returned. Interest mode is off unless an admin
enabled the camera, and each live session starts with it off.

## Summary

| RPC | Auth | Purpose |
| --- | --- | --- |
| `ListInterestCameras` | Any signed-in role | The cameras an admin enabled, and whether the DPIA checklist is complete. |
| `SetInterestCamera` | Org admin | Enable or disable interest on a camera and draw its zones. Enabling with an incomplete checklist is allowed and answered with a `warning`. |
| `GetInterestDpia` | Any signed-in role | The DPIA checklist. |
| `SetInterestDpia` | Org admin | Record the checklist. |
| `GetStoreInterest` | Any signed-in role | The zone-hour aggregates (visitor counts of 5 or more only) and the suggestions they support. |
| `ProposeStoreLayout` | Writer, admin or service account | Write the suggestions as cards a named person approves in the Twins action queue. |
| `GetMarketSignals` | Writer, admin or service account | Trend and customer-behaviour cards for the store from public sources and the store's own aggregates. |

`GetStoreInterest` and `GetMarketSignals` are the two methods an admin can limit a service-account
key to; see [Scoped keys](/face/developer-guide/api-identity#scoped-keys) under `GenerateServiceAccountKey`.

## Cameras and the DPIA checklist

`InterestCamera`: `sensor_id` (as `DetectLiveFrameRequest.sensor_id` names it), `enabled`,
`location_id` (the store, `ops.warehouses.warehouse_id`, for the vitrine proposal), `zones`,
`updated_at`, `updated_by`.

`InterestZone`: `zone_id` (1 to 40 characters of `A-Za-z0-9_-`; `frame` is reserved for a camera
with no zones), `name`, `polygon` (3 to 32 points, each `x`, `y` normalised 0 to 1) and
`site_plan_zone_id` (the shared site plan's zone, when bound). A person counts in the zone that
holds the bottom centre of their box.

`InterestDpia` is a checklist of items with keys `purpose`, `lawful_basis`, `minimisation`,
`retention`, `signage` and `contact`. Each `InterestDpiaItem` has `key`, `done` and a `note` (the
answer or evidence; the contact's name and address for `contact`). `complete` is true when every
item is done and the contact is named.

## GetStoreInterest

| Request field | Type | Description |
| --- | --- | --- |
| `sensor_id` | `string` | One camera. |
| `location_id` | `string` | Every enabled camera of one store. With both empty: every enabled camera. |
| `days` | `int32` | The window in days back from now. Default 7, at most 90. |

| Response field | Type | Description |
| --- | --- | --- |
| `buckets` | `repeated InterestBucket` | Buckets of `k_threshold` or more visitors only: `sensor_id`, `zone_id`, `hour` (RFC 3339, UTC), `visitors`, `dwell_seconds`, `accessories`. |
| `hidden_buckets` | `int32` | Buckets under the threshold in the window: counted, never shown. |
| `k_threshold`, `retention_days`, `window_days` | `int32` | The rules in force. |
| `cameras` | `repeated InterestCamera` | The cameras read. |
| `suggestions` | `repeated StoreLayoutSuggestion` | Layout suggestions with `zone_id`, `kind`, `share` (seen over visitors, from buckets of 5 or more), `visitors`, `seen`, `skus`, `stock_locations`, `summary` and `action_id` once a card was written. |
| `notes` | `repeated string` | What did not run, and why. |
| `kinds` | `repeated string` | The accessory vocabulary, in display order. |

`ProposeStoreLayout` takes the same `sensor_id`, `location_id` and `days` and returns the
`suggestions` (now with their `action_id`) and `notes`. Nothing is carried out: a named person
approves or rejects each card.

## GetMarketSignals

What the public says about the store and its market, as cards a person can act on. It reads only
through the shared crawler (robots.txt obeyed) and open data. Every fetched text is screened and
fenced before a model sees it, and a page the crawler may not read is reported as such, never
guessed. Nothing identifies a customer: reviews are themes, not people.

| Request field | Type | Description |
| --- | --- | --- |
| `exclude_camera_interest` | `bool` | Skip the camera aggregates. By default they are included when interest is enabled. |

| Response field | Type | Description |
| --- | --- | --- |
| `cards` | `repeated MarketSignalCard` | `card_id`, `kind` (`trend`, `customer_behaviour`, `review_theme`, `competitor` or `season`), `title`, `summary`, `suggestion`, `evidence` (an excerpt of at most about 280 characters with its `source_url` and `source_label`), `confidence` (`low`, `medium` or `high`) and `confidence_reason`. A card with no evidence is never returned. |
| `sources` | `repeated SignalSourceReport` | How each source went: `READ`, `NOT_READABLE` (robots.txt, the site or the crawler refused), `NOT_CONFIGURED` or `FAILED`, with a `note`. |
| `store_name` | `string` | The store profile the signals are about. |
| `profile_missing` | `bool` | True when no store profile is set (Settings > Integrations). `cards` is empty then. |
| `model_note` | `string` | Set when the model step could not run. The sources are still listed. |
