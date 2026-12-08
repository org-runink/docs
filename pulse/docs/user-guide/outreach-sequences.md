---
type: Guide
title: "Outreach sequences"
description: "How an outreach sequence works: it takes one lead from a first touch to a booked meeting with a cold email, timed follow-ups, call tasks and a LinkedIn task, each send approved by you."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/outreach-sequences/"
---

# Outreach sequences

An **outreach sequence** takes one lead from the first touch to a booked
meeting: a cold email, timed follow-ups, call tasks and a LinkedIn touch as a
task. Start one from the lead's card on **Leads**.

**Status:** built. Sending needs your own connected mailbox and your
administrator's email switches, which are off by default.

## What PULSE does, and what you approve

- **Nothing is sent without your approval.** Every email is a draft until you approve it: step by step, or the rest of the sequence after the first approval, as you choose.
- Emails go from **your own mailbox** (see **Email from your own mailbox**).
- Every email carries your name or company, a postal address and a one-click unsubscribe link, added by PULSE. An email missing one is refused.
- Sends keep your mailbox's daily limit and the lead's working hours (no weekends, no nights).
- Only business addresses found legitimately (the business's own site or form, your CRM, a published notice) are sequenced.

## When a sequence stops

A sequence stops by itself on a **reply**, a **bounce**, an **unsubscribe** or
a **booked meeting**. An unsubscribe goes on your suppression list and stops
every sequence to that address. You can pause a sequence at any time.

## Call steps

A call step is a task for you, with talking points drafted from the lead and
your check-up. With AI calls switched on for your account, it can instead
become an AI call that you approve plan by plan. See
**Cold and follow-up calls from Leads**.

## Meetings

A lead moves to **Replied** when they answer, and to **Meeting proposed** when
a time was put to them. Only you set **Meeting booked**, with **Confirm the
meeting** or by moving the lead yourself.

## Re-engage a quiet lead

A lead you wrote to that never replied can get **one short follow-up**, without
you hunting for it. It is **off** until you switch on **Allow follow-up drafts
for quiet leads** in the **Re-engage a quiet lead** sheet. In the current app
that sheet sits on the full automations list, which no screen opens (an
automation opens only from the **Automate** button on a card, and the button
for this sheet is not shown there), so the switch cannot be reached from the
app today. Everything below describes what the server does once it is on.

- Switching it on installs an automation of the same name, **not armed**. You arm it like any automation, and you can run it as a dry run first.
- Each morning it looks at the leads in stage Contacted that never replied. For each lead whose last email from PULSE is at least your quiet period old (14 days unless you change it, 3 to 90), it writes **one draft** in the lead's sequence. The draft is a short fixed message in your language with the lead's first name. It never uses what the lead wrote.
- **Nothing is sent until you approve the draft.** After your tap the email goes out like every sequence email: inside your working hours and daily cap, with your name, postal address and one-click unsubscribe link, and only if the address is not on your suppression list.
- A lead is **never** re-engaged twice more: at most 2 follow-ups per lead, ever, counted from its sequences, and at most 10 drafts a day. A lead that replied, unsubscribed, is not a business address or already has a sequence running is left alone, and the run says why.
- A reply, a bounce or an unsubscribe stops the draft, like any sequence.
