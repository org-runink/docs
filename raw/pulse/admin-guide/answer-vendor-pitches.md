---
type: Guide
title: "Answer vendor pitches (administrator)"
description: "Administrator page: the switches, limits and gates behind Answer vendor pitches, which lets an account's PULSE reply to an unsolicited vendor pitch with the account's own counter-offer."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/admin-guide/answer-vendor-pitches/"
---

# Answer vendor pitches (administrator)

**Answer vendor pitches** lets an account's PULSE answer an unsolicited vendor
pitch with that account's own counter-offer (see the **user
guide**). It is the first thing PULSE
sends to a stranger on its own, so it is **off for every account** and has no
switch of its own on the server: it is armed by the arming switches you already
know, plus the account's own switch.

## What decides whether anything is sent

Every answer passes, in this order, and stops at the first refusal:

1. the account's switch (Settings › Account, off by default) and its terms (client offer, partnership offer, upfront-payment rule, signature) plus the Outreach sender name and postal address and an https `PULSE_PUBLIC_BASE_URL` for the unsubscribe link. Missing any of these, nothing happens and Settings names what is missing;
2. the fixed classification of the message, the one-answer-per-sender rule, the suppression list and the ten-a-day cap;
3. the loop gate (**Answer vendor pitches** in the loop controls: a paused loop sends nothing; an administrator pauses it with `PUT /loops/v1/controls` and `{"target":"answer-vendor-pitches","paused":true}`, or every loop with `"target":"global"`) and the screening of the answer;
4. **My rules** and the conscience gate, as the partnerships agent (contact hours 09:00 to 18:00 and at most ten a day, plus the account's own rules);
5. the global kill switch `PULSE_APPLY_ENABLED` and the channel's own switch: `PULSE_PUBLISH_EMAIL` for an answer sent from the account's mailbox (website form), and `PULSE_PUBLISH_INSTAGRAM` with `PULSE_PUBLISH_INSTAGRAM_DMS` for a direct message, which also needs Autopilot on for Instagram and Meta's 24-hour window.

An answer a gate refuses is not lost: it waits in the account's partner
pipeline for a person.

## Arming order

1. Arm nothing; let accounts fill in their terms and read the card's channel lines.
2. Set `PULSE_PUBLIC_BASE_URL` to the https address (needed for the unsubscribe link) and the Outreach sender name and postal address.
3. Arm `PULSE_APPLY_ENABLED` and `PULSE_PUBLISH_EMAIL` as in the **switches page**, then turn the account's switch on.
4. Watch **What PULSE did and why** and the loop run list before arming Instagram direct messages.

## Honest limits

- E-mail that arrives only in the mailbox is read only for an account that switched on **Read my inbox for vendor pitches** (default off, separate from the vendor-pitch switch), on a connected Gmail mailbox. Microsoft 365 and SMTP mailboxes cannot be listed yet: the card says "Gmail only for now". There is no unified inbox view and no measured response time for mail read this way yet.
- Reading the inbox needs the `gmail.readonly` scope, a restricted Google scope. Google verification is needed for users outside the project; that process, and whether to start it, are decisions still open. Until they are made, leave the switch for accounts you control. Nothing reads a mailbox unless the account switched it on.
- The reader lists at most 50 messages a page, four pages a tick, and 400 messages an account a day. After an expired position it re-lists from the last message seen minus one hour and skips what it already handled.
- LinkedIn, SMS and website chat have no answer path and are said so on the card.
- Nothing is ever sent to a sender who asked to stop; the one-click link in every answer puts the sender on the same suppression list as outreach.

Questions: contact@runink.org.

## Insights, the digest and retention

Three settings control what the account sees and how long senders' details stay:

| Setting | Default | Effect |
| --- | --- | --- |
| `PULSE_VENDOR_INSIGHTS_WINDOW_DAYS` | unset | Days the insights look back. |
| `PULSE_VENDOR_INSIGHTS_MIN_PITCHES` | unset | The fewest pitches before anything is said. |
| `PULSE_VENDOR_PITCH_RETENTION_DAYS` | `90` | Days before a pitch record's address, company, quoted sentence and draft are erased. |

With the first two unset, the card **What vendors pitching us tell us** shows
nothing and names them. Fewer pitches than the minimum also shows nothing. Each
week with something measured, a digest record appears in the app for a person to
mark reviewed; nothing is sent. The insights are codes and counts only: the
pitches' text is not kept and no amount a sender wrote is stored.

A lead is made from a pitch only when a person accepts the proposal, from a
business address, never for a sender on the suppression list. Starting an outreach
sequence from it is still a person's approval.

Senders are third parties: PULSE processes their business contact details to
answer them and to summarise what pitches say. The records are sealed, belong to
one account, are removed with it, are part of its data export, and are never
logged with their text.
