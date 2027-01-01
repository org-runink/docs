---
type: Guide
title: "Troubleshooting"
description: "What you see, why, and what to do. Codes are in Error codes."
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 80
resource: "https://docs.runink.org/barn/user-guide/troubleshooting"
---

# Troubleshooting

What you see, why, and what to do. Codes are in [Error codes](/barn/developer-guide/error-codes).

## Using BARN

| Symptom | Cause | What to do |
| --- | --- | --- |
| `relation does not exist` (42P01) for a table you know | the name is outside your token's scope, or the table name was not quoted (`ops.shipments` has a dot) | quote it: `quillmere."ops.shipments"`; ask for a token that includes the tenant (`BARN-CAT-001`) |
| `password authentication failed` (28P01) | the token expired, is malformed or lasts more than 24 hours | mint a new token; the server log holds the reason, the client is not told (`BARN-AUTH-001`) |
| `column "..." does not exist` | the table has no descriptor, so only the seven fixed columns exist | read the field from `payload`, or load the descriptor (`meta.columns`) |
| a declared column is always NULL | the stored value does not fit the declared type | compare `payload->>'column'` with the declared type in `meta.columns` |
| scan refused: too many bytes (54000) | the scan would read more than the byte limit | narrow by key prefix or table (`BARN-CAT-003`) |
| a write is refused | the gateway is read-only | writes go through the application that owns the data |
| the quickstart tables are empty or missing after a restart | the quickstart store's volume is temporary | the operator deletes and applies the seed Job again |

## Running the quickstart

| Symptom | Cause | What to do |
| --- | --- | --- |
| the Job's pod stays in `ErrImagePull` | the image tag is still `RELEASE-TAG-UNSET` | the operator sets the immutable tag; this is on purpose |
| the Job fails at start | a required Secret is missing (`data-barn-seed`, `data-barn-tls`) | create it; see [Deploy the quickstart BARN](/barn/admin-guide/deploy-the-quickstart-barn) |
| `BARN-DEMO-003` | the object store could not be opened or listed | check the endpoint, the key files and that the CA is trusted |
| `BARN-DEMO-004` | a put was refused | the key is read-only for that bucket: use the seed key; running again is safe |
| `BARN-DEMO-007` | the quickstart SQL changed in a way the reader does not understand | a developer extends the reader; it never skips a statement |
