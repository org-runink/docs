---
type: Security
title: "Privacy and data"
description: "Your LUNA journal and memory are encrypted on Runink's own servers, private to your account, and read by Runink's own models: here is exactly what is kept and who sees it."
tags: [luna, user, companion-guide]
okf_version: "0.3"
updated: "2026-12-26"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 24
resource: "https://docs.runink.org/luna/user-guide/guide-privacy/"
---

# Privacy and data

Your journal, your plans and what Luna remembers are stored encrypted on Runink's own servers,
private to your account. Chat and photo reading run on Runink's own models, never a third-party AI
service. Nothing is shared between accounts, server logs never contain your messages, and you can
see, export or erase your data from the app. The published privacy policy is at
[runink.org/luna-privacy](https://runink.org/luna-privacy/).

## What is stored

Everything Luna keeps about you is encrypted and private to your account:

- Your chat turns (text and voice transcripts), habit events, training and meal plans, logged sets and body records.
- What Luna remembers about you (see [What Luna remembers](/luna/user-guide/guide-knowledge)) and the long-term memory of your conversations.
- Pets, the sleep and heart rate you connect, your profile, your tone and app settings, and your answer to the age question.
- Your companion and, if you chose one, your own video loop.

A number read from a photo of a tape measure, a scale or a ring screen is saved only after you
confirm it, and that photo is not stored.

## How long chat is kept

Luna keeps your raw conversations for 90 days. After that, each day of older chat is condensed into
a digest of your own words, which joins Luna's long-term memory; Luna's replies from that day are
not kept. This keeps Luna's memory of you sharp while the raw log stays short. Clearing your
history in **Session history** removes the condensed days too, and [Erase my data](/luna/user-guide/guide-erase-data)
removes everything.

## Who can read it

- **Only you, through your own session.** Every request is checked against your session, and nothing is ever shared between accounts.
- **Only the aspect that needs it.** Before the model runs, the server decides which of your data goes into the prompt. Your health journal, body records and plans go only to the trainer and the nutritionist. The keeper sees your streak counts, never the values behind them. Your inner context (the baseline, stressors and strategies you write yourself) goes only to counsel, the trainer and the nutritionist.
- **Runink's own models.** Server chat, photo reading, server speech recognition and Luna's server voice run on Runink's own services. Free-trial chat runs on your phone.
- **No message text in the logs.** Server logs carry counts and fixed words, not what you wrote.

## Outside services the app contacts

The models are Runink's own. The app reaches a few outside services, each for one job:

| Service | What it receives | When |
| --- | --- | --- |
| Google Sign-In | Your identity | When you sign in |
| Google Play | The purchase | Only if you buy Luna Plus |
| Your phone's speech recogniser (usually Google's) | Your voice | Only when Runink's speech service cannot take that turn |
| Your phone's text-to-speech engine | The text of a sentence Luna speaks | Only when a sentence cannot come from Runink's server voice (offline, busy, or after the free trial) |
| OpenStreetMap | Your IP address and the map area you view | While you track an activity |
| GitHub (raw content) | Your IP address and which exercise image | When exercise images load |
| Twilio (a phone carrier) | The number Luna dials, and the call's audio both ways: Luna says your first name, the party size, the day and the time | Only when you confirm a call Luna places for you on Luna Plus (below) |
| MET Norway | Your location, coarsened to about 1 km | For the local weather behind Luna |
| A web search run by LUNA's server | The product name, brand and barcode on a nutrition-label card, never the photo | Only if you turn on **Check products on the web** in Settings |

Health Connect is not on this list: it lives on your phone, and Luna only reads from it. Gentle
reminders and the home-screen widget stay on the phone too. The widget shows two numbers, your
longest streak and your level, and no text, meals or health readings.

## Calls Luna places for you

On Luna Plus, Luna can phone a restaurant or venue to book for you
([The butler](/luna/user-guide/guide-butler)). Nothing is dialled until you fill in the call card and tap **Call now**.

- **The number** comes from the venue's own web page, found by Luna's search, or is a number you typed in chat.
- **What the venue hears**: your first name, the party size, the day and the time. Nothing else from your account is said.
- **Who carries it**: Twilio, a phone carrier, connects the call and carries its audio. Luna's side of the call is spoken
  by Runink's own voice service.
- **Limits**: an operator switch can stop every call at once, and daily caps, a do-not-call list and a minimum gap per
  venue apply.
- **What is kept**: the call's outcome and status in your account, like a chat turn. The call is not recorded.

## Markers that keep Luna honest

- **"not saved — Luna won't remember this"**: a reply that reached you but could not be written to your journal. The conversation carries on; that turn will not be recalled later.
- **"not verified"**: a proposal that Luna's check could not confirm.
- **A dash or "not reported"**: a value Luna does not have. It is never shown as zero.

## See, export and erase

All three sit in **Settings → Your data**:

- [What Luna remembers](/luna/user-guide/guide-knowledge): see, change and forget what Luna keeps, one fact at a time or all at once.
- **Export my data for a review**: one file with a copy of your own data, to show a doctor, a coach or a lawyer. You pick what goes in.
- [Erase my data](/luna/user-guide/guide-erase-data): erase what LUNA keeps for your account. You can also start it at [runink.org/account-deletion](https://runink.org/account-deletion/).

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).