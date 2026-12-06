---
type: Guide
title: "Admin guide"
description: "What an approved-account admin does in LUNA, and what Runink does on request."
tags: [luna, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: luna
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/luna/docs/admin/"
---

# Admin guide

What an approved-account admin does in LUNA. Operator runbooks are for Runink
staff and are not published.

LUNA is a personal app: one person, one account, one phone. There are no
workspaces, teams, roles, shared data or settings console, so **an admin has
very little to do in LUNA**, and most of it is done by Runink on request. This
page says what there is.

## Who can sign in

- **Approved accounts only.** There is no open sign-up and no self-invite. Runink approves each Google account; nobody else can sign in.
- **Google Sign-In is the only way in.** There are no passwords.
- **Sessions last 12 hours.** After that, or after signing out, the person signs in again.
- **Admins are named by Runink.** An admin cannot add other admins or approve accounts from inside the app.

## What an admin gets

An admin named by Runink is **never limited by the free tier**: no 14-day
read-only limit, and access to the server features. An admin must also be an
approved account; being named an admin does not let anyone sign in. Removing
an admin restores the free tier on the next request.

## Plans and trials

Every approved account starts on the free tier: chat with the on-device model,
no levels or evolution, and read-only 14 days after the account is created.
Read-only means everything already logged can still be read, and nothing new
is recorded. One paid tier is planned. The app shows a purchase entry only
when buying is available. Plan and trial state are not set in the app. For
details, see **Free tier and paid plan**.

## What Runink does on request

| Request | What happens |
| --- | --- |
| Approve an account | The Google account can sign in. |
| Remove an account's approval | Its sessions end on their next request. The account's data stays in place until a deletion request. |
| Name or remove an admin | The account stops or starts being exempt from the free tier. |
| Erase an account's data | See below. |

## Data requests

A person can erase their own data from the app: the **Erase my data** entry
appears when the server can perform it. It shows what would be erased, asks
for a typed phrase, signs the person out, and then asks Runink's storage to
erase the companion, plans, meals, journal, pets and settings. It may not
remove everything; some bookkeeping records stay by design, and the app says
how many items are left. A person can also ask Runink, as the
[privacy policy](https://runink.org/luna-privacy/) describes. See
**Privacy and data**.

A person can also see everything Luna remembers about them, edit a fact, forget
one, or forget everything, from the memory screen.

## Settings a person controls

Everything else is set by each person on their own phone: data connections
(steps, body, sleep, weather), gentle reminders, companion tone, the form or
companion, and the speaker toggle. The app language follows the phone (English,
Spanish, French or Portuguese).
