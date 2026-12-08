---
type: Guide
title: "LUNA"
description: "This is the documentation for **Runink LUNA (Lifestyle Understanding & Navigation Assistant)**, a personal companion
app for habits, training and meals. LUNA is in development and not yet available in Google Play or the App Store;
access is for approved accounts only. These pages describe what is built today and say plainly what is not.

Start where you are:

- **Using LUNA:** the **User guide** covers every feature, and **Concepts** explains how one Luna, its six aspects and the plans fit together.
- **Running LUNA for approved people:** the **Admin guide** covers accounts, plan state, removing access and deletion requests.
- **Building on LUNA:** the **Developer guide** covers the API, the services and the data model, and **Architecture** shows how the parts connect.

The **overview** has the full status of each area. Prices and plans are on the product page at
[runink.org](https://runink.org/), not in this documentation.

---

## LUNA Documentation

Overview: what LUNA is, who it is for, and an honest status line.

> **Warning:** **Status: not yet available.** LUNA is in development. Android and iOS are the
> target platforms; nothing has been released to Google Play or the App Store,
> and the iOS app has never been compiled. The web build exists for testing
> only. Access is for approved accounts only; there is no open sign-up.

Keeping up a training plan, a meal plan and a step goal takes daily
bookkeeping: working out targets, remembering what you did, and noticing when
a streak is about to break. **Runink LUNA (Lifestyle Understanding & Navigation
Assistant)** carries that bookkeeping for you, so the only thing left to do
each day is check in.

LUNA is a personal companion app. Meet Luna: one named companion on a single
screen, who keeps your habit streaks, coaches your training and meals, talks
with you by text or voice, looks at photos you share, keeps a record of your
pets, and grows as your streaks hold. No third-party AI API is ever called.

## Who it is for

One person, on their own phone. Every approved account has its own private
journal, memory, plans and streaks with Luna; nothing is shared between
accounts. There are no teams, workspaces or shared views.

## What is built and what is not

| Area | State on the main branch today |
| --- | --- |
| Chat, the six aspects, memory | Built |
| Voice conversation | Built; spoken replies use the phone's own voice. Not yet heard on a released device. |
| Photos: meals, labels, form, documents, animals and plants | Built; uses the server model (paid plan) |
| Habits, streaks, levels, traits, skills | Built |
| Training plans, set logging | Built |
| Meal targets, pantry, barcode scanner | Built; the barcode scanner looks nothing up yet |
| Steps, body and sleep from Health Connect | Built (Android) |
| Pets, reminders, weather, app languages | Built |
| Eleven illustrated cartoon companions | Built; ten are animated from one template picture each, the growth-stage pictures are still to come |
| Crisis reviewer | Built; a first layer, not a safety guarantee |
| On-device model (free tier) | Built; Qwen3-0.6B comes with the Android app |
| Paid plan | **Coming.** It cannot be bought yet. |
| Google Play, App Store | **Not yet available** |

## Find your way

- [Concepts](/luna/user-guide/concepts): One Luna, six aspects, forms and companions, the free tier and the paid plan.
- [Architecture](/luna/developer-guide/architecture): The app, the on-device model, the backend, the safety layers and private storage.
- [User guide](/luna/user-guide/guide): Every feature: chat, voice, photos, habits, levels, training, meals, pets, reminders and more.
- [Admin guide](/luna/admin-guide/troubleshooting): Approved accounts, plan state, removing access and deletion requests.
- [Developer guide](/luna/developer-guide/developer-guide): The API concepts, the services and the data model.
- [Model cards](/luna/user-guide/model-cards): What each part of Luna's AI reads, produces and refuses, including the on-device model.

Prices and plans are on the product page at
[runink.org](https://runink.org/), not in this documentation.
