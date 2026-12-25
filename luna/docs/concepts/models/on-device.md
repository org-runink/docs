---
type: Concepts
title: "On-device model card"
description: "The on-device model keeps Luna answering on your phone, during the free trial, offline, and after the day's deeper conversations are used."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 48
resource: "https://docs.runink.org/luna/user-guide/concepts-models-on-device/"
---

# On-device model card

The on-device model means Luna is always there. It is a small model that comes with the Runink LUNA app from Google Play and runs
entirely on your phone, so a conversation does not need a connection. It is how Luna chats during the free trial, and
it keeps Luna answering when you are offline or when your deeper conversations on Luna Plus are used for the day. This card says
what it does, what it reads and where it stops.

Terms used on this page:

- **Free trial**: the first 14 days, with one training plan and one meal plan you can follow and change.
- **Luna Plus**: the subscription through Google Play that adds Runink's server model, photos, server speech and Luna's growth.

## What it does

The on-device model gives Luna's chat replies on your phone:

- During the **free trial**, it is how Luna chats.
- When the **connection drops**, the conversation goes on from the phone.
- On **Luna Plus**, when the day's deeper server conversations are used, it keeps Luna answering for the rest of the day. Luna never stops answering and never scolds; a calm note near the message box appears only when one conversation is left or none.

Replies from the phone are labelled as such in the chat.

## What it reads

Your message, the last couple of turns of the conversation (shortened), and your tone setting. Everything stays on the
phone: no server model is asked to answer.

## What it produces

A short chat reply, as text or read aloud. On Android, Runink's own server voice speaks it; when the server cannot (for
example offline), the phone's own voice says it.

## Care first

- **Health questions wait for Runink's server model.** Luna says so ("On the free plan I answer from this phone, and I don't answer health questions from it. Please ask a professional."; offline: "Ask me again when you are back online."). The phone treats a wide range of health words this way on purpose: a false alarm costs one "ask me again", a wrong answer could cost more.
- **Danger gets a fixed, caring reply.** If a message suggests you may be in danger, the app shows its fixed supportive message, which points to emergency services and a crisis line. This runs before the model and works with no connection. A reply that would help someone harm themselves, push an eating disorder or state a lethal dose is replaced by the same message.
- **It only writes a reply.** It saves no plans and changes none of your data.
- Photos, documents, server speech recognition and plan changes by conversation run on Runink's server model with Luna Plus.

## Model

Qwen3-0.6B, an open model under the Apache-2.0 licence, in a compressed form of about 640 MB. It is installed together
with the Android app from Google Play. Its licence is listed in the app under Open-source licences.

## Where it runs

On your Android phone.

Like every part of Luna, it is a coaching companion, not a medical, mental-health or emergency service. See the
[Safety model card](/luna/user-guide/concepts-models-safety).

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).