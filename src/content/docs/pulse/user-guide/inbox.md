---
type: Guide
title: "Inbox"
description: "Leads › Inbox is one read-only place that shows what Runink PULSE: Prescriptive Unified Lead & Social Engine has read and what it did about it. It covers every channel PULSE reads."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/inbox/"
---

# Inbox

**Leads › Inbox** is one place that shows what Runink PULSE: Prescriptive
Unified Lead & Social Engine has read and what it did about it. It covers every
channel PULSE reads for you: your **website form**, your mailbox (when you
switched inbox reading on), replies to your outreach emails and Instagram
direct messages.

The list of what PULSE handled is read-only. You cannot send, approve or edit
from it. (The **Classified inbound** block above it is the one part with
decisions; see below.) Anyone who can read your leads can open it, and it shows
your own account only.

## What a row shows

Each row is one message PULSE handled, written as facts. **The message itself is
never shown here**: no subject, no text, no address, no company name. Those stay
on their own screens (the lead, the partner pitch), which the row links to.

| Fact | What it tells you |
| --- | --- |
| Channel | Website form, Mailbox, Replies to outreach or Instagram DMs. |
| Received | When the message reached you. For a record made before PULSE kept that time, the time PULSE read it, and the row says so. |
| Class | What kind of sender it is: Website enquiry, Reply to your email, Direct message, Vendor pitch from someone who could buy, or Not classified. |
| What PULSE did | Replied, Held for a person, Skipped, Spam ignored, Recorded, Not handled yet or Failed, with a reason when there is one. |
| Decided by | PULSE, under your rules; a person; nobody yet; or Not recorded. |
| First response | How long it took from "received" to the first email or message actually sent, or why it is not measured. |
| Links | **Open the lead**, **Open the partner pitch** or **Open the reply queue**, and **What was checked** when a check was made before a send. |

## Filters and counts

Filter by **channel**, by **what PULSE did** and by **when it was received**
(last 7, 30 or 90 days, or any time). The count above the list follows the
filters. The list shows rows in pages; **Show more** loads the next ones. If
your account holds more records than one read looks at, the newest are listed
and the screen says the oldest are left out.

## First-response time

At the top, each channel that has a first-response clock shows the **median** and
the **90th percentile** of the time from "received" to "first sent", over the
window your administrator set, once enough messages were answered. With too few,
or when the window is not set up on the server, it says **Not measured** and says
why. It never shows zero. This is the same measure as the **Response time** card
in Leads › Inbound.

Under it, the number of messages still without a first response. If you set a
number of hours in Settings › Account › First response to website enquiries, only
those that have waited longer than that count.

Replies to your outreach have no first-response clock, so they are listed but not
timed.

## What is counted but not listed

When inbox reading judges that a message is not a vendor pitch, or comes from a
customer or a lead, PULSE leaves it to the other parts of the app and keeps no
record of it. The Inbox shows those only as counts, under **Read and counted, not
listed**.

## Why a line says nothing is read

The top of the screen says, from what PULSE recorded:

- when **inbox reading is off** (it is off until you switch on **Read my inbox for vendor pitches** in Settings › Account), and that nothing in your mailbox is read until then;
- when inbox reading works with Gmail only and your mailbox is another provider;
- when **first response to website enquiries** or **answering vendor pitches** is off.

## Classified inbound

At the top of the Inbox, **Classified inbound** sorts each incoming message
(email, website form or Instagram message) into a category: **Lead**,
**Customer**, **Vendor pitch**, **Partner or agency proposal**, **Spam** or
**Other**. Each one shows its confidence (high, medium or low), why it was
sorted that way, where it was routed (a new lead, an existing lead, the vendor
pitches log, the partner log, flagged as a customer, quarantine, or a person to
review), and whether the rules alone or a second reading decided. A reply is
drafted for you: decline politely, ask for details, or offer a call. It needs
your signature and booking link in settings.

You can **Approve** a draft, **Change category**, or choose **Never answer this
vendor again**. Approving records your approval only: nothing is sent from
here, and the sending step checks consent and the do-not-contact lists again.

**Status:** built in the app, but these screens read from services that some
servers do not provide yet. On a server that does not serve them,
the block says **Not available on this server yet, or the server cannot be
reached right now**, and offers no action.

## Related

- **Answer vendor pitches**
- **First response to enquiries**
- **Leads**
- **Measured, never made up**
