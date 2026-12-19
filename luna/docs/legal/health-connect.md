---
type: Security
title: "Health Connect: what Luna reads and why"
description: "The nine Health Connect permissions Luna asks for, what each is used for, and how to withdraw them."
tags: [luna, legal, health-connect, store]
okf_version: "0.3"
updated: "2026-12-19"
x-runink-product: luna
x-runink-guide: user-guide
x-runink-group: "Legal and store"
x-runink-order: 93
resource: "https://docs.runink.org/luna/user-guide/legal-health-connect/"
---

# Health Connect: what Luna reads and why

The Android health data Luna asks to read, one group at a time, and what it does with it.

Terms used on this page:

- **Health Connect**: Android's own store of health and fitness data on your phone. A step counter, a smart scale or a ring such as a RingConn writes into it; Luna reads from it and never talks to those devices directly.
- **Permission group**: a set of readings you allow or refuse together in Health Connect's own dialog.

## What Luna reads

| Group | Readings | Used for | When it is read |
| --- | --- | --- | --- |
| Steps | Step count | Your streak and step goal, for today and yesterday | When you tap, and when you open Luna once allowed |
| Body measurements | Weight, body fat, lean body mass, body water, basal metabolic rate, last 30 days | Setting your nutrition targets from a real body mass instead of an estimate | Only when you tap **Sync now** in your profile |
| Sleep and heart rate | Last night's sleep and its stages, resting heart rate, heart rate while you slept | Your coaching | When you tap **Sync now**, and when you open Luna once allowed |

That is nine permissions in all. Luna cannot read blood glucose, blood pressure, menstrual data or anything else Health Connect holds.

## What Luna does with it

- **Read only.** Luna never writes anything into Health Connect.
- **Nothing in the background.** It reads nothing while the app is closed and asks for no older data than Health Connect gives by default.
- **Stored in your account.** What is read is sent to Runink's own servers and stored for you: steps in your habit journal, the rest in your profile. For sleep and heart rate, Luna keeps the night's summary (totals, bedtime and wake time, average and lowest heart rate while asleep, resting heart rate), not the individual heart-rate readings.
- **Not sold, not shared, not in the chat model's prompts.** Nutrition targets are worked out by ordinary code, not by a model.
- **No advertising use.** There are no ads and no advertising identifier in Luna.

## Withdrawing

Withdraw any group in Health Connect's own settings; the reading stops at once and the rest of Luna keeps working (your streak simply stops counting steps). What was already stored stays until you delete it: see [Delete your account and data](/luna/user-guide/legal-delete-account).

On Android 13 and older, Health Connect is a separate app you install yourself. If it is missing, Luna tells you so.

## What is not proven yet

Sleep and heart rate have been fixed in the code and merged, but they have not yet been tried on a real ring's data. The full policy is [Luna Privacy Policy](/luna/user-guide/legal-privacy-policy).
