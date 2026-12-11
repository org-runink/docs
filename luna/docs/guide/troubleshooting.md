---
type: Troubleshooting
title: "Troubleshooting"
description: "Messages a person may see in the app, and what they mean."
tags: [luna, user, troubleshooting]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 26
resource: "https://docs.runink.org/luna/user-guide/guide-troubleshooting/"
---

# Troubleshooting

A lookup for the messages Luna and the app can show, grouped by what you were doing.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.

LUNA says what went wrong in plain words rather than showing a raw error. The
app shows a refusal's sentence as the server wrote it, in the person's language
where a translation exists.

## Signing in

| Message | What to do |
| --- | --- |
| `this account is not on this luna instance's allowlist` | The account isn't approved. Ask Runink to add it. |
| `google email not verified` / `invalid google token` | Sign in again with Google. |
| `cannot reach Google to verify this sign-in — …` | A server-side problem, not your account. Try again later. |
| `Google sign-in was cancelled or returned no account.` | The Google account picker was closed. Try again. |
| `Google gave no sign-in token. This build's Google client is not set up for it.` | A build problem, not your account. Update the app or tell Runink. |
| `session email is not on this luna instance's allowlist` | Your approval was removed. Ask Runink. |
| You are returned to the sign-in screen | Your 12-hour session ended, or your access was removed. Sign in again. |
| `cannot read this account's plan right now` | The server could not check your plan, so it refused instead of guessing. Try again shortly. |

## Chat

| Message | Meaning |
| --- | --- |
| A short message that the connection is lost | The request never got an answer. Where the on-device model is installed, it answers instead while you are offline. |
| `Luna could not answer just now. Try again in a moment.` | The app could not complete the turn and has no more specific reason. |
| `the model plane is busy right now — …` | Every slot on the shared inference service is in use. Try again in a moment. |
| `the model did not answer in time. …` | The request took longer than Luna waits. Try again. |
| `Luna's own inference server could not be reached. …` | The model service is down or not reachable. It is not a queue. Try again later. |
| `We've talked a lot this hour and the thinking plane is shared — give me about N minutes and ask again. …` | The shared service is protecting itself from overload. This is not a usage allowance: logging habits and your plans still work instantly. |
| `The free plan chats with the model on this phone, and it cannot answer right now.` | The on-device model is not installed or cannot run on this device. A reason follows when known. |
| `Free accounts chat with the model on this device only, …` | A server feature was asked for on the free tier. See [Free tier and Luna Plus](/luna/user-guide/guide-free-tier). |
| `On the free plan I answer from this phone, and I don't answer health questions from it. Please ask a professional.` | Health questions are not answered by the on-device model. |
| `I'm offline, and I don't answer health questions without a connection. …` | Ask again when you are back online. |
| `For the rest of today I answer from this phone, and I don't answer health questions from it. …` | A paid account's daily server allowance is used. Luna keeps answering on the phone, and the allowance renews the next local day. |
| `the free period ended on <day> (14 days after the account was created), so I am read-only now: …` | The free account is read-only: 14 days have passed since LUNA first saw the account (the message says "created"). Everything you logged is still readable. |
| A reply marked **"not saved"** | The reply was delivered but couldn't be written to your journal, so it won't be remembered. |
| A fixed supportive message with a pointer to emergency and crisis lines | Luna read your message as possibly meaning you are in danger. It is a fixed reply, not a model's. If you are in danger, call your local emergency number. |

## Photos, documents and voice

| Message | Meaning |
| --- | --- |
| `my eyes aren't wired to a vision model yet — …` | Photo features are not available on this service right now. |
| `vision is rate-limited on the shared plane — try again in ~N min` | The shared photo budget for this hour is used. |
| `N photos is more than I can look at in one go — send up to 3 at a time` | Send at most 3 images at a time. |
| `voice is rate-limited on the shared plane — try again in ~N min` | The shared voice budget for this hour is used. Text chat still works. |
| Luna says it is using the phone's own recognizer | The server recognizer was unavailable, or the recorder could not open, for that turn. Say it again. |
| `I could not open the microphone for the conversation.` | Check the microphone permission. |
| `Luna could not read one plain number on the tape in that photo, so nothing was proposed. …` | Retake it closer, in good light, with a single number in view. |
| `Luna could not find a printed measurement it accepts on that screen, so nothing was proposed. …` | Retake it with the whole screen in focus. Scores such as sleep or readiness are not measurements and are left out. |

## Coaching

| Message | Meaning |
| --- | --- |
| `design a training plan first — meal targets are derived from the training week, so the two agree.` | Make a training plan before meal targets. |
| `I need your body mass in kg first — …` | Add your body mass in your profile or in the request. |
| `level N costs C points — you have B. Keep the streaks alive.` | Not enough points for that level yet. |
| `Levels, forms and steps on better hardware are not part of the free plan.` | Evolution is part of the paid plan. |
| `a daily steps goal needs to be between 1,000 and 100,000` | Pick a goal in that range. |
| `that set was not saved` | The set could not be written. Log it again. |

## Booking calls, buying and erasing

| Message | Meaning |
| --- | --- |
| `I could not place the call. Nothing was booked.` | The call was refused or failed before booking. Calls are part of the paid plan. |
| `Buying Plus is not available right now.` | Buying is not set up for this account or build. |
| `Google Play has not finished the payment yet. Plus turns on when it does.` | Wait for Google Play to finish. |
| `That did not go through. Nothing was changed on your account.` | The purchase was not recorded. Try again, or use **Restore a purchase**. |
| `I could not reach the server. Nothing was changed.` | A network problem during erase or when editing what Luna remembers. Try again. |
| `Still stored: N items.` / `I could not check what is left.` | The erase finished but some records remain by design, or the check could not run. Ask Runink if you need more. |

For step-sync messages, see [Habits and streaks](/luna/user-guide/guide-habits-and-streaks).
