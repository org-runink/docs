---
type: Architecture
title: "Architecture"
description: "Public-safe architecture: components and how they fit. Operator detail lives in the repository's docs/ folder, not here."
tags: [luna, developer, architecture]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: luna
x-runink-guide: developer-guide
x-runink-group: "Architecture"
x-runink-order: 1
resource: "https://docs.runink.org/luna/docs/architecture/"
---

# Architecture

Public-safe architecture: components and how they fit. Operator detail lives in the
repository's docs/ folder, not here.

LUNA has three parts: the **app** on your phone, the **on-device model** inside
it, and the **LUNA backend** that runs on Runink's own servers next to Runink's
own inference.

| Where | Part | Talks to |
| --- | --- | --- |
| Your phone | The LUNA app | The on-device model, the phone's voice and recogniser, Health Connect (read-only), the LUNA backend over TLS |
| Your phone | The on-device model | Nothing outside the phone |
| Runink | The LUNA backend | Runink inference (text, vision, speech-to-text) and your encrypted data |

## The app

One Flutter code base builds the Android and iOS apps (the targets) and a web
build used only for testing. The app is a single screen: Luna, the daily cards
and the chat card. It holds the session in the phone's secure keystore,
draws the forms and companions on the device, reads steps, body and sleep
from Health Connect (Android, read-only), speaks replies with the phone's own
voice, and fetches local weather itself when you switch it on.

## The on-device model

On the free tier, chat replies come from a small open model running on the
phone. The app also uses it when the connection is lost. Health questions wait
for a connection ("ask me when you are online"), and if a message suggests you
may be in danger the app shows its fixed supportive message. The model (Qwen3-0.6B) comes with the Android app and is installed together with it. See the **on-device model card**.

## The backend

The backend is a Go service that speaks gRPC (and gRPC-Web for the test
build). It holds no model itself. For every request it checks that the session
belongs to an approved account and what the account's plan allows, runs the service (chat, voice, photos, training,
nutrition, habits, profile, pets; see the
**Developer guide**), and has the crisis
reviewer check replies before they are shown, spoken or saved.

## Inference

Text, vision and speech-to-text run on Runink-operated inference. No
third-party AI API is called. The base text model is an open-weights model
(see the **model cards**). Every proposal
you might act on (a plan revision, foods for a meal, a reading of a photo) is
marked "not verified" when it could not be confirmed.

## Storage

Your data is encrypted and private to your account, on Runink's own storage,
and nothing is shared between accounts. Memory of earlier conversations is
kept with it.

## What never happens

- No third-party AI API is called.
- Conversation text is not routinely written to server logs.
- No health number is invented: steps are counted by the phone, and loads come only from sets you logged.
