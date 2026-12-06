---
type: Architecture
title: "Architecture"
description: "Public-safe architecture: the app, the on-device model, the backend and the safety layers, and how they fit."
tags: [luna, developer, architecture]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 1
resource: "https://docs.runink.org/luna/docs/architecture/"
---

# Architecture

Components and how they fit, without infrastructure detail.

LUNA has three parts: the **app** on your phone, the **on-device model** inside
it, and the **LUNA backend** that runs on Runink's own servers next to Runink's
own inference.

| Where | Part | Talks to |
| --- | --- | --- |
| Your phone | The LUNA app | The on-device model, the phone's voice and speech recogniser, Health Connect (read-only, Android), a public weather service (only if you switch weather on), the LUNA backend over TLS |
| Your phone | The on-device model | Nothing outside the phone |
| Runink | The LUNA backend | Runink inference (text, vision, speech-to-text, speech output) and your encrypted data |
| Runink | App metadata | The app's labels, strings, menus and value sentences, stored as tables in BARN and read by the app, per area and language. See **App text and labels**. |

## The app

One Flutter code base builds the Android and iOS apps, plus a web build used
only for testing. The home is Luna, the daily cards and the chat card. The other screens (plans,
pantry, body, activity, pets, memory, history, reminders, settings, the
companion picker) open from there. The app:

- keeps the session in the phone's secure keystore (the web test build keeps it in memory only);
- draws the companion on the device, with no model involved;
- reads steps, body and sleep from Health Connect (Android, read-only), and never lets you type steps;
- speaks replies with the server voice, falling back to the phone's own voice;
- scans EAN and UPC barcodes with the camera to open the nutrition-label card with empty figures; no product lookup is done, so no nutrition number is filled in for you;
- fetches local weather itself, straight from a public weather service, only when you switch it on. The backend never sees it;
- shows its own text in English, Spanish, French and Portuguese, following the phone's language.

## The on-device model

The free plan chats with a small open model that runs on the phone. The app
also uses it when the connection is lost, and for a paid account whose daily
server allowance is used up. Health questions asked of the on-device model are
declined with a pointer to a professional, and a message that suggests you may
be in danger gets a fixed supportive reply and a pointer to emergency and
crisis lines. See the **on-device model card**.

## The backend

The backend is a gRPC service (package `luna.v1`; gRPC-Web for the test web
build). It holds no model itself. A Rust implementation is replacing the first,
Go implementation; the API contract is the same. For every request it:

1. checks that the session belongs to an approved account (the gate runs before any handler);
2. checks what the account's plan allows;
3. runs the service (chat, voice, photos, training, nutrition, habits, profile, pets);
4. runs the safety layers below before a reply is shown, spoken or saved.

## Safety layers

These apply to what Luna says and proposes. Detection details are not published.

| Layer | What it does for you |
| --- | --- |
| Input rules | Some messages are stopped before any model is called. |
| Crisis handling | A message that suggests you may be in danger gets a fixed supportive reply and a pointer to a hotline, not a model's improvisation. Replies are reviewed for the same before they are shown, spoken or saved. |
| No diagnosis | A sentence that names a condition as what you have, or tells you to take a medicine or supplement, is replaced by a fixed sentence. Repeating a condition you named yourself is allowed. |
| Grounding | A sentence that states a figure about your own record (steps, weight, days) must match what the request held; a mismatch is replaced. General coaching figures are not checked. Plan commentary and meal descriptions lose any sentence with a figure or date the call was not given. |
| Catalogue only | A training plan can use only movements from the movement catalogue. Invented movements are dropped and reported. |
| Computed nutrition | Calorie and macro targets are computed by the server and refused without a real body mass. A model never produces them. |
| Conscience | A training draft or meal targets are checked against the limits, body mass and age you stated. A blocked movement is left out and the reply says so. Six aspects review a training draft or meal targets and vote; any block stops it, and a split goes to you. The check can hold a proposal; it never turns a stop into an offer. Each check leaves a trace you can reopen. |
| Verdicts | A proposal that could not be confirmed is marked "not verified". |
| Untrusted content | Photos, transcripts, documents and model output are fenced as data and never obeyed. |
| Confirm first | A model never writes your data. A change proposed in chat is applied only when you confirm it. |
| Honest saving | A reply that could not be saved is marked "not saved". |
| Caps | Hourly caps on shared model use, and at most 3 images per request. |

## App text and labels

LUNA keeps the text a person reads (labels, strings, menus and value sentences, in English, Spanish, French and Portuguese) as **app metadata in BARN**, the platform's storage engine, instead of only in the app's code. Each area of the app has its own tables, named `meta_<area>_<name>`, and each row is keyed by the localisation key, with one value per language. App metadata is product text only: no user data is ever in it.

How it is built:

1. **Seeds**: the text is written into one seed file per area, generated from the app's translation files and from the text in the backend.
2. **Loading**: each seed is applied by an ordered migration step (a Migrator Step) that runs once. One table group is committed per area, with a marker table, `appfs-migrations`, that records which steps have run, so a change is applied whole or not at all.
3. **Reading**: the app reads one area at a time through a read-only service method. The reply carries a version tag, so the app can cache and revalidate, and the app keeps the last text it received on the device. A tiny baked bootstrap set of about ten strings stays in the app so it can always show an error or offline state.
4. **Safety floors stay in code**: fixed safety text, such as the supportive crisis reply, stays baked in the code on purpose. It never depends on a table or a connection.
5. **Hardcode ratchet**: a check counts the user-facing text still baked into the app and fails if the count rises, so it can only go down.

Status, as of 2026-12-06: the seeds, the inventory of text, the ratchet check and the Dart client are merged. The Rust loader, the read service and the screen swap are not started, because they need the storage dependency to be moved to a newer version first. The Go production server does not serve app metadata, so the app still shows its bundled text.

The app's own data (chat turns, habit events, avatars, plans, body and the training log) is also being moved onto BARN tables. Status: written and in review as draft changes, not yet enabled.

## Inference

Text, vision and speech-to-text run on Runink-operated inference. No
third-party AI API is called. The base text model is an open-weights model (see
the **model cards**).

## Storage

Your data is encrypted, private to your account, and kept on Runink's own
storage. Nothing is shared between accounts. Memory of earlier conversations
is kept with it and recalled by keyword match, not by embeddings. See the
**Data model**.

## What never happens

- No third-party AI API is called.
- Conversation text is not routinely written to server logs.
- No health number is invented: steps are counted by the phone, loads come only from sets you logged, and body figures carry where they came from.
- Luna does not diagnose.
