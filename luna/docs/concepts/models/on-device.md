---
type: Concepts
title: "On-device model card"
description: "Model card for the on-device model (free tier and offline chat). User behaviour only."
tags: [luna, user, model-cards]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Model Cards"
x-runink-order: 48
resource: "https://docs.runink.org/luna/user-guide/concepts-models-on-device/"
---

# On-device model card

The on-device model is the small model that runs on your phone and answers when the server model is not used; this card says what it does and cannot do.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).

> **Note:** **Status: built, not yet available in a store.** The model comes with the Android
> app: it is installed together with it, about 392 MB. If it is missing (a test build made
> without it), the app says the on-device model is not available rather than answering.

## What it does

The on-device model gives Luna's chat replies on your phone:

- On the **free tier**, it is how Luna chats. Replies are shorter than on the server model.
- When the **connection is lost**, the app uses it so the conversation can go on.
- On the paid plan, when the **day's deeper server conversations are used up**, it keeps Luna answering for the rest of the day. Luna never stops answering and never scolds; the app shows a calm note near the message box only when one conversation is left or none.

Replies from the phone are labelled as such in the chat.

## What it reads

Your message, the last couple of turns of the conversation (shortened), and your tone setting. If the phone has not reached the server, it uses the last tone it saw. The model runs entirely on the phone, and no server model is
asked to answer it. It does not read your journal, plans or memory.

## What it produces

A short chat reply, as text or read aloud by the phone's own voice. It uses Luna's default voice: the on-device model has no aspect of its own.

## What it will not do

- **No health answers.** Health questions wait for a connection. Luna says so ("On the free plan I answer from this phone, and I don't answer health questions from it. Please ask a professional."; offline: "Ask me again when you are back online."). The phone treats a wide range of health words this way on purpose: a false alarm costs one "ask me again", a wrong answer could cost more.
- **Care first.** If a message suggests you may be in danger, the app shows its fixed supportive message, which points to emergency services and a crisis line, instead of a model answer. This runs before the model and does not need it. A reply that would help someone harm themselves, push an eating disorder or state a lethal dose is replaced by the same message.
- **No actions.** It only writes a reply. It does not save plans, change your data or act outside the phone.
- **No photos, documents, speech-to-text or plans.** Those need the server model (Luna Plus, the paid plan, not on sale yet).

## Model

A small open model (Apache-2.0 licensed), compressed to run on a phone. It is far smaller than the server model.

## Where it runs

On your phone (Android). It is not
available in the web test build.

## Scope

- It is a smaller model than the server model: expect shorter and simpler answers, and less memory of the conversation.
- Like every part of Luna, it is not a medical, mental-health or emergency service. See [Safety model card](/luna/user-guide/concepts-models-safety).
