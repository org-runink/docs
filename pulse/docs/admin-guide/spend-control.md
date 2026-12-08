---
type: Guide
title: "Spend control"
description: "Administrator page on spend control: caps per channel, pacing, spend imported from a CSV, the stop switch and pause or scale proposals. Nothing is spent without a cap and an autonomy level that allows it."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/spend-control/"
---

# Spend control

The **Ad budget and spend** card, on the **Results** page of Brand Analysis,
holds an account's advertising caps, its pacing, a stop switch and the pause or
scale proposals PULSE makes. Its rule is stated on the card: **nothing is spent
without a cap for the account and the channel and an autonomy level that allows
it. A proposal spends nothing until a person approves it.**

> **Status: built in the app; it needs a server that serves package `pulse.crm.v1`.** The card
> and the service behind it (`pulse.crm.v1.SpendService`) are in the source. The
> Go server does not serve that package, so on it the card shows **This is not
> available on this server yet.** Also, applying an approved proposal to an ads
> platform needs an ads connection, and none is connected: until one is, that
> call answers "unavailable" and the app says **Ad platform: not connected**.
> The existing **Google Ads** card under **Connections** (a read connection)
> is not changed by this.

## Caps

- A **cap** is a limit per **day**, **month** or **flight** (campaign dates) for
  one channel, or an account-wide ceiling when the channel is empty. It has a
  currency and a limit above zero.
- **No cap, no spend**, at any level. The card says **No cap is set, so nothing
  can be spent. A cap is what allows spending.** A cap in another currency, an
  expired flight, or an account ceiling alone does not count as a cap for a
  channel.
- **Only an administrator can set or remove a cap.** Setting a cap is what
  allows spending, so it is an administrator's act.
- Spend reported by an ads platform is recorded per channel and day. A channel
  with no measured spend or conversions reads **not measured**, never zero. A
  conversion with no deal value is counted and never valued at zero.

## Pacing

For each channel with a monthly cap, the card shows how much is spent against
the limit and whether that is **on track**, **under** or **over** the expected
pace. A daily budget is allowed only if what was measured before today plus the
budget for each remaining day stays within every applicable cap. A cap that has
been reached is listed as such.

## Spend autonomy

The card's **Spend autonomy** has three levels. Nothing configured means
**Suggest**.

| Level | What happens |
| --- | --- |
| **Suggest** | PULSE only proposes. |
| **Approve** | Each change waits for a named person's approval, bound to that request. |
| **Auto** | Approved changes are applied within the caps. The cap, the pacing projection and the stop switch still apply. |

This is separate from the spending cap and the levels in **Settings ›
Autonomy** (see **Autonomy levels and the kill switch**), where spending always
waits for a person.

## The stop switch

**Stop all spending** (any writer: editors and administrators) engages the
account's stop switch. It refuses every budget increase at every level, an
approved one included, and pauses what runs, until an administrator uses
**Release the stop**. A pause is always allowed because it only lowers spend. A
switch set for the whole server belongs to the operator and cannot be released
from the card.

## Proposals

PULSE judges each channel from its measured return (how many conversions came
per unit of spend, with an interval, not a single number) and may propose to
**pause** a channel or **scale** its daily budget. A proposal is **waiting for a
decision**, then **approved**, **rejected**, **applied** or **failed**. It is held
while the stop switch is on or while spend autonomy is Suggest. A channel whose
return could not be measured is never moved.

## Importing spend and the Spend page

Spend reaches PULSE in two ways: an ads platform's report recorded per channel and day, or a **CSV file** an editor imports on the **Spend** page (see **Spend: import ad spend and review proposed moves**).

- **No ad platform is connected.** Until one is, the Spend page says **Ad platform: not connected**: spend comes only from imported files, and an approved move is recorded but never pushed.
- **The file is checked strictly.** Columns are `date`, `channel`, `campaign`, `spend`, `currency`, optionally `clicks`, `impressions`, `leads`, `revenue`; at most 2 MiB and 20,000 rows. A row that fails a check is rejected with its row number and reason, never dropped silently and never repaired. One currency per account. Rows of the same channel, campaign and day replace earlier ones.
- **Imported spend counts toward caps and pacing**, together with spend recorded from another source on the same day.
- **Campaign moves are proposals only.** They honour the caps and the stop switch (with the switch engaged no increase is proposed), and applying one to an ads platform is refused even when a connection exists.
- **Roles.** An editor imports and proposes. An administrator approves or rejects a proposal and releases the stop switch.
