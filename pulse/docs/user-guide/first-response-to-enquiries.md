---
type: Guide
title: "First response to enquiries (user guide)"
description: "User page on First response: when someone writes through your website form, PULSE can draft a short acknowledgement for your tap and measures how long you take to answer. Off until you switch it on."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/first-response-to-enquiries/"
---

# First response to enquiries (user guide)

When someone writes to you through your **website form**,
the first answer matters. **First response** in Runink PULSE: Prescriptive Unified
Lead & Social Engine writes a short acknowledgement for each **new** enquiry: it
says the message was received, what you do, and when a person will follow up, in
your own words. It also **measures** how long you take to answer.

**It is off until you switch it on**, in Settings › Account › **First response to
website enquiries**, for your account only. By default it only **prepares a draft**
and waits for you: nothing is sent until you tap **Send**.

## What it answers, and what it never does

PULSE answers only a **new** lead that arrived through the website form with a
**business** email address. It never answers:

- a personal address (a free mailbox);
- an address on your suppression list, or your own address or domain;
- a customer, or someone at a company that is already your customer;
- someone you already contacted, or who is in an outreach sequence;
- an enquiry that arrived **before** you switched it on: arming it never answers a backlog;
- someone a second time. **One acknowledgement per lead, ever.**

## What the message says

The acknowledgement is a fixed template, not a model's writing. It uses the
person's first name only when it is a plain name, your business name, up to three
of your own offering names, and **your own follow-up wording**. It never repeats
what the person wrote, and nothing the person wrote can change the reply or where
it goes. It never contains a price, a delivery date or a promise: a figure appears
only if you typed one yourself.

You set the follow-up sentence in the card, in one line (for example, "We answer
within one working day."). If you leave it empty, the message says only that a
person on your team will read it and get back to you.

The message is in the person's language when it is English, French, Spanish or
Portuguese, otherwise English. It says it was written by an AI assistant and sent
on behalf of your team, and carries your sender name, postal address and a
one-click unsubscribe link, like your other emails.

Until your Outreach **sender name** and **postal address** are filled in, and your
administrator has set an https public address for the unsubscribe link, PULSE does
**nothing**, and the card lists exactly what is missing.

## Draft first, automatic only if you ask

| Setting | Default | What it does |
| --- | --- | --- |
| First response | Off | Prepares a draft for each new enquiry. |
| Send acknowledgements automatically | Off | Sends only the clearest cases without your tap. |

A drafted acknowledgement appears under **Leads › Inbound** with **Send**, **Edit**
and **Reject**. **Send** runs the same checks as an automatic send, with you as
the sender.

Automatic sending covers only a form with a business address that is not
suppressed and not a customer, and whose text holds nothing that looks like an
instruction. It sends only inside your working hours and under your daily cap;
otherwise it waits and sends later. Everything else stays a draft for you. It
applies only to enquiries that arrive **after** you switched automatic sending on.

## The checks every message passes

An acknowledgement goes out only if your administrator has armed email sending,
and **My rules** and the conscience check allow it (your never-contact list,
working hours, caps and any rule that asks for approval). If a rule holds it, it
stays a draft with the reason, and **What PULSE did and why** shows what was
checked. Each automatic send is recorded there.

## Response time

Under **Leads › Inbound**, the **Response time** card shows:

- the **median** and the **90th percentile** time from "received" to your first email to that lead (the acknowledgement or your own first email, whichever came first), over a window, once there are enough answered leads. With too few, or when the window is not set up on the server, it says **Not measured**, never zero;
- how many leads have **no first response yet**. If you set a number of hours in the card, only leads that have waited longer than that count; otherwise all of them.

Only two timestamps are kept for this, when the enquiry arrived and when the first
email went out. The enquiry's text is not kept for it.

## Related

- **Website form** and **Leads**
- **Automations on enquiries and replies**
- Administrator: **First response to enquiries**
