---
type: Security
title: "Privacy and data"
description: "Where Luna's data lives, who can read it, third-party contacts, deletion."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 24
resource: "https://docs.runink.org/luna/user-guide/guide-privacy/"
---

# Privacy and data

Where LUNA keeps your data, who can read it and what leaves your phone.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Inner context**: three lists you write yourself (baseline, stressors, strategies) that change what Luna suggests.

This page describes what LUNA stores, where, and who can read it. The published privacy policy
is at [runink.org/luna-privacy](https://runink.org/luna-privacy/).

## What is stored

Everything Luna keeps about you is **encrypted and private to your account**, on Runink's own
storage:

- Chat turns (text and voice transcripts), habit events, avatars, training and meal plans, body records and logged sets.
- Long-term memory of earlier conversations, and the facts listed on [What Luna remembers](/luna/user-guide/guide-knowledge).
- Pets, wearable days (sleep and heart rate you connected) and your profile and tone settings.
- Your sessions, which last 12 hours.
- Avatar video loops (custom avatars only).

A number read from a photo of a tape measure or a scale or ring screen is saved only after
you confirm it, and that image is never stored.

## Who can read it

- **Only you, through your session.** Every request is checked against the session **and** the approved-account list. A request that has no account is refused, and nothing is ever shared between accounts.
- **Only the aspects that need it.** Before the model runs, the server decides which of your data goes into the prompt. Your health journal, body records and plans are included only for the trainer and nutritionist. The keeper gets your streak counts only (days in a row, and whether today is logged yet), never the values behind them. Your "inner context" is included only for counsel, trainer and nutritionist.
- **No third-party AI provider.** Server chat, vision and speech-to-text go to Runink's own services. Free-tier chat runs on your phone. Spoken replies use the phone's own voice (see the table below).
- **Conversation text is not logged.** Server logs do not contain your messages.

## Third parties the apps contact

The *model* side is fully sovereign. The *client* still reaches a few outside services:

| Contact | What it receives | When |
| --- | --- | --- |
| Google Sign-In | Your identity at sign-in | Always |
| Google Play | The purchase, if you buy Luna Plus; your email is not put in Google's purchase records, only a one-way code of it | Only if you buy |
| The device speech recogniser (usually Google's on Android) | Your voice | Only on the fallback path |
| The device text-to-speech engine | The text of Luna's replies | Every spoken reply |
| OpenStreetMap | Your IP address and the map area you view | While tracking an activity |
| GitHub (raw content) | Your IP address and which exercise image | When exercise images load |
| Open-Meteo | Coordinates coarsened to about 1 km | Only if you connect local weather |
| A web search run by LUNA's server | The product name, brand and barcode on a nutrition-label card, never the photo | Only if you turn on **Check products on the web** (off by default) |

Health Connect is not on this list. It is on-device, and Luna only reads from it.

The reminders and the home-screen widget stay on the phone. The widget shows two numbers
(your longest streak and your level) and no text, meals or health readings.

## Honesty markers you will see

- **"not saved — Luna won't remember this"**: a reply that streamed but couldn't be written to the journal. The conversation carries on, but that turn won't be recalled later.
- **"not verified"**: a model proposal that could not be confirmed.
- **A dash or "not reported"**: a value Luna doesn't have. It is never shown as zero.

## Seeing, forgetting and erasing

- [What Luna remembers](/luna/user-guide/guide-knowledge) (profile page) lists the facts Luna keeps and lets you change or forget them, one by one or all at once. It does not touch your plans, meals or chat history.
- [Erase my data](/luna/user-guide/guide-erase-data) (profile page, when the server offers it) asks Runink's storage to erase what LUNA keeps for your account.
- Records are otherwise kept until they are erased; there is no automatic retention window. Changing or removing a record, such as a pantry item or your inner context, may leave earlier versions in place until the data is erased.
- Removing an account's approval revokes all of its sessions immediately; its data stays in place until it is erased.
