---
type: Quickstart
title: "Getting Started"
description: "Sign in, choose Luna's companion, and learn the one screen."
tags: [luna, user, overview]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 2
resource: "https://docs.runink.org/luna/docs/guide/getting-started/"
---

# Getting Started

Your first minutes with Luna: sign in, pick a companion and find your way around the one screen.

LUNA is Runink's personal companion app for habits, training and meals, and **Luna** is the one named companion you talk to. LUNA is in development and not yet in any app store; access is for approved accounts only.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Not verified**: the label on a proposal that Luna's check could not confirm.
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

> **Note:** LUNA is not yet available in any store. This page describes the app as it is
> built today, for approved test accounts.

## Before you start

- **Your Google account must be approved.** LUNA has no sign-up form. Runink approves accounts (see the [Admin guide](/luna/admin-guide/admin-guide)).
- **Google Sign-In is the only way in.**

## 1. Sign in

The first screen shows Luna and one button, **Sign in with Google**. Pick the approved account.
The server checks Google's token, checks that the address is verified and approved, and opens a
session that lasts 12 hours. When a session ends, any screen that is rejected sends you back to
sign-in.

If sign-in fails, the message tells you why:

| Message | What it means |
| --- | --- |
| `this account is not on this Luna instance's allowlist` | The Google account is valid, but it isn't approved. Ask Runink to add it. |
| `google email not verified` | Google reports the address as unverified. |
| `invalid google token` | The token from Google failed verification. Try signing in again. |
| `cannot reach Google to verify this sign-in — …` | The server couldn't reach Google. The problem is on the server side, not with your account. |
| `Google sign-in was cancelled or returned no account.` | You closed the Google dialog, or Google returned no account. |

## 2. Choose Luna's companion

On first sign-in the app opens the **Choose Luna** carousel. Swipe through the eleven cartoon
companions (Aussie, Husky, Fox, Cat, Owl, Ferret, Bear, Monkey, Crow, Hummingbird,
Mockingbird), type a name in **Name Luna**, and tap **Bind *companion*** to choose it.

- The name can't be empty ("Luna needs a name.").
- **or upload a custom video loop** uses a video you pick as Luna's idle loop instead of a drawn companion.

Every companion is the same Luna, with the same memory and the same coaching. You can change
it later (see [The companion](/luna/user-guide/the-companion)).

## 3. The one screen

LUNA has no tabs. The whole app is Luna on the meadow backdrop, with the daily cards above.
There is no chat button: **double-tap Luna** to talk.

- **Luna**, animated, reacting to listening, thinking and speaking, and to touch.
- **The daily cards**: Training, Meals and Steps, where you check in (see [Habits and streaks](/luna/user-guide/habits-and-streaks)). The Meals card opens the meal-plan screen.
- **The level ring** ("Lv" and a number): Luna's level and progress toward the next one (see [Levels, traits and skills](/luna/user-guide/levels-traits-and-skills)).
- **The chat card**, opened by double-tapping Luna. Close it with the **X**, by tapping outside it, or by swiping the header down. It has the composer ("Say anything…"), a **mic** (tap to dictate, press and hold to talk with Luna), a **camera** button ("Take a photo"), an **attach** button ("Show Luna something"), a **speaker** toggle, the six aspects (Auto by default), and your stats, collapsed until you tap them. On the paid plan, a small line tells you when one deeper conversation is left today or when they are used up.

The small **⋯** menu at the top left (hidden while the chat card is open) leads to everything else:

| Menu item | What it opens |
| --- | --- |
| Profile & connections | Your profile, body measurements, data connections (steps, body, sleep and heart rate, weather, web check of products), gentle reminders, pets, how Luna sounds, the guide to the aspects, [What Luna remembers](/luna/user-guide/what-luna-remembers), [Erase my data](/luna/user-guide/erase-my-data) (when offered), Luna Plus (Android, when offered) and the open-source licences |
| Training plan | The plan console: Overview, Training and Meals views of the week, and the pantry |
| Session history | Past conversations |
| Track an activity | A GPS-tracked walk, run or ride |
| Wear a different form | The companion switcher: who Luna is |
| Sign out | Ends the session on the server |

If Luna cannot be fetched, the screen shows the reason and a **Try again** button. A quiet
strip appears at the top while Luna's host cannot be reached.

## 4. First things to try

1. **Ask for a training plan.** Type something like *"make me a 4 day workout plan"*. Review the draft deck and save it. The Training card then follows that plan.
2. **Ask for meal targets.** Ask for a meal plan in chat (English, Spanish, French or Portuguese) or tap the Meals card. Targets come from the training week, so make the training plan first, and they need a real body mass: from your profile, from a scale read through Health Connect, or one you tell Luna. Nothing is saved until you confirm or save.
3. **Check in.** Tap **Session done** on the Training card after a workout and tick off meals as you eat them. On Android, connect steps through Health Connect on the profile page.
4. **Just talk.** Luna picks the aspect that fits, and the colour of the glow tells you which one is answering.

For the first days, a small daily tip introduces one aspect at a time; you can dismiss it. On
the free tier some features need the paid plan; see [Free tier and Luna Plus](/luna/user-guide/free-tier-and-luna-plus).
