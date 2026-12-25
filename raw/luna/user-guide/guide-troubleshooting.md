---
type: Troubleshooting
title: "Troubleshooting"
description: "Every message LUNA can show you, in plain words, with the one thing to do next so you are back to your plan in seconds."
tags: [luna, user, troubleshooting]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Companion Guide"
x-runink-order: 26
resource: "https://docs.runink.org/luna/user-guide/guide-troubleshooting/"
---

# Troubleshooting

LUNA tells you what happened in plain words instead of an error code, and when nothing was changed,
it says so. Find the message below, grouped by what you were doing, and the one thing to do next.
Messages from the server appear in your language where a translation exists.

## Signing in

| Message | What to do |
| --- | --- |
| `Google sign-in was cancelled or returned no account.` | The Google account picker was closed. Tap **Sign in with Google** again. |
| `google email not verified` | Google reports the address as unverified. Verify it with Google, or pick another account. |
| `invalid google token` | The token from Google did not check out. Sign in again. |
| `the token names no Google account` | Sign in again with your Google account. |
| `Google gave no sign-in token. This build's Google client is not set up for it.` | Update LUNA from Google Play. |
| `cannot reach Google to verify this sign-in — …` | A connection problem on the server side, not your account. Try again in a few minutes. |
| `sign-in is paused: this server cannot read its block list …` | A server-side problem, not your account. Try again in a few minutes. |
| `cannot open this account right now …` / `accounts cannot be opened on this server right now …` | A server-side problem, not your account. Try again shortly. |
| `this account may not sign in to this Luna instance` | This account was closed for LUNA. Write to contact@runink.org. |
| `Your session expired — sign in again.` / `Your session has expired — sign in again.` | Your 12-hour session ended. Sign in again. |
| `cannot read this account's plan right now` | The server could not check your plan, so it waited instead of guessing. Try again shortly. |

## The age question

| Message | What it means |
| --- | --- |
| `Luna is not available` | You answered that you are under 16. LUNA is for people aged 16 or older. If you answered by mistake, write to contact@runink.org. |

## Free trial and Luna Plus

| Message | What it means |
| --- | --- |
| `Saved. The free plan keeps one training plan, so this one replaced your previous plan.` | Your new plan is the one you follow now. The same happens for a meal plan. |
| `On the free plan you keep one training plan: change the one you follow, or move to Plus to keep more.` | Edit or redraft your plan, or start [Luna Plus](/luna/user-guide/guide-free-tier) to keep several. The meal-plan message works the same way. |
| `Free accounts chat with the model on this device only, …` | That feature runs on Runink's server model, part of [Luna Plus](/luna/user-guide/guide-free-tier). |
| `The free plan chats with the model on this phone, and it cannot answer right now.` | The model on your phone could not answer this time. A reason follows when known. Try again, or restart the app. |
| `On the free plan I answer from this phone, and I don't answer health questions from it. Please ask a professional.` | For health questions on the free trial, talk to a professional. |
| `the free period ended on <day> (14 days after the account was created), so I am read-only now: …` | Your 14 free days are over. Everything you logged is still here to read; start Luna Plus to carry on. |
| `Levels, forms and steps on better hardware are not part of the free plan.` | Luna's growth comes with Luna Plus. |
| `Buying Plus is not available right now.` | Purchases are not open for this account or phone at the moment. Try again later. |
| `Google Play has not finished the payment yet. Plus turns on when it does.` | Wait a moment for Google Play to finish. |
| `That did not go through. Nothing was changed on your account.` | Try again, or use **Restore a purchase**. |

## Chat

| Message | What it means |
| --- | --- |
| `Luna could not answer just now. Try again in a moment.` | The turn did not complete. Ask again. |
| `the model plane is busy right now — …` | Every slot on Runink's shared model server is in use. Try again in a moment. |
| `the model did not answer in time. …` | The model is running, but this request took too long. Ask again, perhaps more briefly. |
| `Luna's own inference server could not be reached. …` | The model server is down for a moment. Try again later; logging and your plans still work. |
| `We've talked a lot this hour and the thinking plane is shared — give me about N minutes and ask again. …` | A short pause to keep the shared server fast for everyone. Logging habits and your plans still work instantly. |
| `That was a lot at once — give it a few seconds.` | Wait a few seconds and try again. |
| `For the rest of today I answer from this phone, and I don't answer health questions from it. …` | Today's deeper conversations on Luna Plus are used. Luna keeps answering on your phone, and the budget renews on your next local day. |
| `I'm offline, and I don't answer health questions without a connection. …` | Ask again when you are back online. |
| A reply marked `not saved — Luna won't remember this` | The reply reached you but could not be written to your journal, so Luna will not recall it later. |
| A fixed supportive message pointing to emergency and crisis lines | Luna read your message as a sign you may be in danger. If you are, call your local emergency number now. |

## Photos, documents and voice

| Message | What it means |
| --- | --- |
| `vision is rate-limited on the shared plane — try again in ~N min` | The shared photo capacity for this hour is in use. Try again in the time shown. |
| `N photos is more than I can look at in one go — send up to 3 at a time` | Send at most 3 images at a time. |
| `voice is rate-limited on the shared plane — try again in ~N min` | The shared voice capacity for this hour is in use. Typing still works. |
| `… so I am using the phone's own recognizer for this one.` | Runink's speech service could not take that turn, so your phone's recogniser did. Say it again if needed. |
| `I could not open the microphone for the conversation.` | Allow the microphone for LUNA in your phone's settings. |
| `Luna could not read one plain number on the tape in that photo, so nothing was proposed. …` | Retake it closer, in good light, with a single number in view. |
| `Luna could not find a printed measurement it accepts on that screen, so nothing was proposed. …` | Retake it with the whole screen in focus. Scores such as sleep or readiness are left out on purpose. |

## Coaching

| Message | What it means |
| --- | --- |
| `design a training plan first — meal targets are derived from the training week, so the two agree.` | Make your training plan, then ask for meal targets. |
| `I need your body mass in kg first — …` | Add your weight to your profile, or say it in the request. |
| `level N costs C points — you have B. Keep the streaks alive.` | Keep checking in; the level is waiting when the points are there. |
| `a daily steps goal needs to be between 1,000 and 100,000` | Pick a goal in that range. |
| `That set was not saved — …` | Log the set again. |

## Your data

| Message | What it means |
| --- | --- |
| `I could not reach the server. Nothing was changed.` | A network problem while erasing or editing what Luna remembers. Try again. |
| `Still stored: N items.` / `I could not check what is left.` | The erase finished; a few records stay by design, or the check could not run. See [Erase my data](/luna/user-guide/guide-erase-data). |
| `The journal is unreachable: …` | Session history could not load. Try again in a moment. |

For step-sync messages, see [Habits and streaks](/luna/user-guide/guide-habits-and-streaks).

Still stuck? Write to contact@runink.org.

Get LUNA on [Google Play](https://play.google.com/store/apps/details?id=org.runink.luna).
