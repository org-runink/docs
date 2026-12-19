---
type: Guide
title: "LUNA"
description: "What Runink LUNA is, who it is for, and an honest status line for each area."
tags: [luna, user, overview]
okf_version: "0.3"
updated: "2026-12-08"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/luna/user-guide/index/"
---

# LUNA

Documentation for a personal companion app that keeps habits, training and meals in one place.

Terms used on this page:

- **Aspect**: one of Luna's six areas of expertise (counsel, trainer, nutritionist, keeper, muse, naturalist). There is one Luna with one memory; the aspect only says which expertise answers.
- **Free tier**: the plan every approved account starts on. Chat runs on the phone's own small model, features that need Runink's server model are not included, and the account turns read-only 14 days after LUNA first sees it.
- **Luna Plus**: the paid plan. It is not on sale yet. It adds Runink's server model and Luna's growth (levels, forms and skills).
- **Persona skill**: an optional ability of one aspect (for example Day Shape for the keeper) that unlocks as Luna grows.

This is the documentation for **Runink LUNA (Lifestyle Understanding & Navigation Assistant)**,
a personal companion app for habits, training and meals. LUNA is in development and not yet
available in Google Play or the App Store; access is for approved accounts only. These pages
describe what is built today and say plainly what is not.

Start where you are:

- **Using LUNA:** the [User guide](/luna/user-guide/index) covers every feature, and [LUNA concepts](/luna/user-guide/concepts-index) explains how one Luna, its six aspects and the plans fit together.
- **Running LUNA for approved people:** the [Admin guide](/luna/admin-guide/admin) covers accounts, plan state, removing access and deletion.
- **Building on LUNA:** the [Developer guide](/luna/developer-guide/developers-index) covers the API, the services and the data model, and [LUNA architecture](/luna/developer-guide/architecture) shows how the parts connect.

Plans are described on the product page at [runink.org](https://runink.org/), not in this documentation.

> **Warning:** **Status: not yet available.** LUNA is in development. Android and iOS are the
> target platforms; nothing has been released to Google Play or the App Store. A web build
> exists for testing only. Access is for approved accounts only; there is no open sign-up.

Keeping up a training plan, a meal plan and a step goal takes daily bookkeeping: working out
targets, remembering what you did, and noticing when a streak is about to break. LUNA carries
that bookkeeping for you, so the only thing left to do each day is check in.

LUNA is a personal companion app. Meet Luna: one named companion on a single screen, who keeps
your habit streaks, coaches your training and meals, talks with you by text or voice, looks at
photos you share, keeps a record of your pets, and grows as your streaks hold. No third-party
AI API is ever called.

LUNA does not diagnose and does not give medical advice. A message that signals a crisis gets a
fixed, supportive reply that points to a crisis line, not a model's improvisation.

## Who it is for

One person, on their own phone. Every approved account has its own private journal, memory,
plans and streaks with Luna; nothing is shared between accounts. There are no teams, workspaces
or shared views.

## What is built and what is not

| Area | State today |
| --- | --- |
| Chat, the six aspects, memory | Built |
| What Luna remembers (see, change and forget what Luna keeps) | Built |
| Voice conversation | Built; spoken replies use the phone's own voice. Not yet heard on a released device. |
| Photos: meals, labels, form, documents, animals and plants, tape measure, scale and ring screens | Built; uses the server model (paid plan) |
| Habits, streaks, levels, traits, skills | Built |
| Training plans, set logging | Built |
| Meal targets, pantry, barcode scanner | Built; the barcode scanner reads the code but looks nothing up yet |
| Steps, body, sleep and heart rate from Health Connect | Built (Android) |
| Pets, gentle reminders, weather, home-screen widget | Built |
| App languages: English, Spanish, French, Portuguese, Italian | Built; the Spanish, French, Portuguese and Italian text is machine-translated and not yet reviewed by native speakers |
| Places for food orders and reservations (the butler) | Built; Luna lists places and you open them yourself. Booking by phone call works only where the operator has switched calls on. |
| Eleven illustrated cartoon companions | Built; each is animated from one picture. The pictures for the later growth stages do not exist yet, so a companion keeps its base picture at every level. |
| Crisis reviewer | Built; a first layer, not a safety guarantee |
| On-device model (free tier) | Built; a small model that runs on the phone |
| Paid plan (Luna Plus) | Built into the Android app but not on sale yet: the purchase entry appears only where purchases are switched on. See [Free tier and Luna Plus](/luna/user-guide/guide-free-tier). |
| Erase my data (self-service) | Built; the entry appears only when the server can erase |
| Google Play, App Store | **Not yet available** |

## Find your way

- [LUNA concepts](/luna/user-guide/concepts-index): One Luna, six aspects, companions, the free tier and the paid plan.
- [LUNA architecture](/luna/developer-guide/architecture): The app, the on-device model, the backend, the safety layers and private storage.
- [User guide](/luna/user-guide/index): Every feature: chat, voice, photos, habits, levels, training, meals, pets, reminders and more.
- [Admin guide](/luna/admin-guide/admin): Approved accounts, plan state, removing access and deletion.
- [Developer guide](/luna/developer-guide/developers-index): The API concepts, the services and the data model.
- [Model cards](/luna/user-guide/concepts-models-index): What each part of Luna's AI reads, produces and refuses, including the on-device model.
- [Legal and store pages](/luna/user-guide/legal-privacy-policy): the pages an app store listing points to.

## Legal and store

- [Luna Privacy Policy](/luna/user-guide/legal-privacy-policy): what Luna collects, where it goes, how long it is kept.
- [Luna Terms of Service (draft)](/luna/user-guide/legal-terms): the terms for using Luna. A draft, not yet reviewed by counsel.
- [Delete your account and data](/luna/user-guide/legal-delete-account): the web address for deletion requests.
- [Health Connect: what Luna reads and why](/luna/user-guide/legal-health-connect): the nine permissions and what each is for.
- [Luna support and contact](/luna/user-guide/legal-support): how to reach Runink about Luna.
