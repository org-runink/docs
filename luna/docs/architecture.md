---
type: Architecture
title: "LUNA architecture"
description: "How Runink LUNA is built: an Android app with its own on-device model, a Rust server on Runink's own infrastructure, Runink's own inference, encrypted BARN storage, and a safety layer on every reply."
tags: [luna, developer, architecture]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 8
resource: "https://docs.runink.org/luna/developer-guide/architecture/"
---

# LUNA architecture

Runink LUNA runs on Runink's own stack from end to end. The Android app carries a small model of its own, the server is
a single Rust service on Runink's infrastructure, every model runs on Runink's own inference, and every record is
encrypted in Runink's BARN storage. No third-party AI API is in the path, and every reply passes the safety layer
before it reaches you. This page shows how the parts fit.

| Where | Part | Talks to |
| --- | --- | --- |
| Your phone | The LUNA app (Android, from Google Play) | The on-device model, the phone's own voice and speech recogniser as a fallback, Health Connect (read-only), MET Norway's weather service, map tiles, and the LUNA server over TLS |
| Your phone | The on-device model | Nothing outside the phone |
| Meta smart glasses | LUNA's glasses pages | The LUNA server, through the pages at luna.runink.org/glasses/ |
| Runink | The LUNA server | Runink inference (text, vision, speech) and encrypted BARN storage |
| Runink | App text | Labels, menus and fixed sentences in five languages, stored as tables in BARN and read by the app |

## The app

One Flutter code base builds the Android app, published on
[Google Play](https://play.google.com/store/apps/details?id=org.runink.luna) as `org.runink.luna`. The home is Luna,
the daily cards and the chat card; plans, pantry, body, activity, pets, memory, history, reminders and settings open
from there. The app:

- signs in with Google, and keeps the session in the phone's secure keystore;
- keeps no app state on the phone: settings are a record in the account, read at sign-in;
- draws the companion on the device, with no model involved;
- reads steps, body and sleep from Health Connect, read-only, with your permission;
- speaks Luna's replies in Runink's own server voice, with the phone's own voice for any sentence the server cannot voice in time, and sends your voice to Runink's speech recognition on Luna Plus;
- scans EAN and UPC barcodes to open the nutrition-label card, ready for the figures from the pack;
- shows its text in English, Spanish, French, Portuguese or Italian.

## The on-device model

The app ships with Qwen3-0.6B, a small open model that runs entirely on the phone. It carries chat during the free
trial, when the connection drops, and on Luna Plus after the day's deeper conversations are used. Health questions
wait for the server model, and a message that suggests danger gets a fixed supportive reply with a pointer to
emergency and crisis lines, even offline. See the [On-device model card](/luna/user-guide/concepts-models-on-device).

## The server

The LUNA server is one Rust binary that speaks gRPC (package `luna.v1`) over TLS. It holds no model itself. For
every request it:

1. checks the session (deny by default: no valid session, no handler);
2. checks what the account's plan allows (free trial, read-only, or Luna Plus);
3. runs the service: chat, voice, photos, training, nutrition, habits, profile, pets, app text;
4. runs the safety layer before a reply is shown, spoken or saved.

The same server serves the Meta smart glasses pages: plain web pages that show today's plan, log sets with a rest
countdown, list streaks and let the wearer ask Luna. The glasses are paired from the phone under Settings > Meta
glasses with a 6-character code, and every glasses page goes through the same checks as the app.

## The safety layer

These apply to everything Luna says and proposes. Detection details are not published.

| Layer | What it does for you |
| --- | --- |
| Message screening | A message that tries to change Luna's instructions is stopped before any model acts on it. |
| Crisis layer | Fixed rules review every reply. On the server, a crisis model also reads what you type and reviews complete replies. A reply that could harm someone in crisis is replaced by a fixed supportive message with a pointer to emergency and crisis lines. |
| No diagnosis | In English replies, a sentence that names a condition as what you have, or tells you to take a medicine or supplement, is replaced by a fixed sentence. |
| Grounding | A sentence that states a figure about your own record must match what Luna holds. Plan commentary and meal descriptions lose any figure or date the request did not contain. |
| Catalogue only | Training plans use only movements from the catalogue of 868. Invented movements are dropped and reported. |
| Computed nutrition | Calorie and macro targets are computed by the server from a real body mass. |
| Conscience | Training drafts and meal targets are checked against your stated limits, body mass and age, and reviewed by Luna's aspects. A blocked item is left out and the reply says so. See [How Luna checks a proposal](/luna/user-guide/concepts-conscience). |
| Verdicts | Each model proposal you might act on is judged before you see it; one that could not be confirmed is marked "not verified". |
| Untrusted content | Photos, transcripts and documents are treated as data, never as instructions. |
| Confirm first | A model never writes your data. A change proposed in chat is applied only when you confirm it. |
| Honest saving | A reply that could not be saved is marked "not saved". |
| Fair use | Hourly limits per account on shared model use, so one account never slows the others. |

## Inference

Text, vision, speech recognition and Luna's server voice run on Runink's own inference: open-weights models served on
Runink's servers. No third-party AI API is called. On Luna Plus, a longer streak gives chat more
context, longer answers and, at 30 days, the faster lane. See the [Model cards](/luna/user-guide/concepts-models-index).

## Storage

All application state lives in **BARN**, Runink's storage engine. Each account's records are encrypted at rest and
private to that account; nothing is shared between accounts. Memory of earlier conversations is recalled by keyword
match. Conversations are kept for 90 days and then condensed into a short summary of what the person said. App text
lives in its own BARN group and holds no personal data. See the [LUNA data model](/luna/developer-guide/developers-data-model).

## App text and labels

The words a person reads (labels, menus and fixed sentences, in five languages) are app metadata in BARN, one table
group per area of the app, each row keyed by its localisation key with one value per language. The server loads the
text from seeds at start-up, and the app reads one area at a time through the read-only `MetaService`, with a
version tag so it can cache and revalidate. Fixed safety text, such as the supportive crisis reply, stays in the code on
purpose, so it never depends on a table or a connection.

## What never happens

- No third-party AI API is called.
- Conversation text is not routinely written to server logs.
- No health number is invented: steps come from Health Connect or are marked as typed, loads come only from sets you logged, and body figures carry where they came from.
- Luna does not diagnose.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).