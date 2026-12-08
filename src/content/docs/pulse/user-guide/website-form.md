---
type: Guide
title: "Website form"
description: "Your website's contact form can send each enquiry straight to Leads. Every enquiry becomes a lead in the New column. When HubSpot is connected, the contact is also added to HubSpot."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/website-form/"
---

# Website form

Your website's contact form can send each enquiry straight to **Leads**. Every
enquiry becomes a lead in the **New** column, so the bell shows it as a lead
waiting. When HubSpot is connected, the contact is also added to HubSpot.

## Turn it on

1. Open **Settings → Integrations** and find the **Website form** card.
2. Under **Sites allowed to post**, add the address of each site the form lives on, such as `https://example.com`. Use `https://`. `http://` is accepted only for `localhost`, so you can test a page on your own computer. A browser on any other site is refused.
3. Select **Create link**. The card shows the link and an HTML snippet once. Copy them now: PULSE cannot show the link again. If you lose it, select **New link** and update your site. The old link stops working at once.

## The snippet

```html
<form method="post" action="https://pulse.example.com/inbound/leads/YOUR-SECRET">
  <input name="name" placeholder="Your name" required>
  <input name="email" type="email" placeholder="Email" required>
  <input name="company" placeholder="Company">
  <input name="phone" placeholder="Phone">
  <textarea name="message" placeholder="How can we help?"></textarea>
  <input type="hidden" name="source_page" value="https://example.com/contact">
  <input type="hidden" name="_redirect" value="https://example.com/thanks">
  <!-- Leave this empty. People never see it; bots fill it in. -->
  <input name="_hp" style="display:none" tabindex="-1" autocomplete="off">
  <button type="submit">Send</button>
</form>
```

The card fills in your real link. Copy the snippet from the card rather than
writing it by hand: it also carries what **Attribution** needs, and
belongs on every page of your site, not only on the contact page.

| Field | Used for |
| --- | --- |
| `name`, or `first_name` and `last_name` | The lead's name |
| `email` | The lead's email. An email or a `phone` is required. |
| `company`, `phone` | Copied onto the lead |
| `message` | Kept in the lead's notes, with the date |
| `source_page` (or `about`) | The lead's source becomes `website form: <page>`. For a web address, only the host and path are kept. |
| `landing_url`, `referrer` | Filled by the card's snippet. See **Attribution**. |
| `_redirect` | Where the visitor goes after sending. Only an address on one of your listed sites is followed; otherwise PULSE shows a short thank-you page. |
| `_hp` or `_gotcha` | Honeypot. A post that fills either is answered normally and stored nowhere. |

A script can post JSON instead (`Content-Type: application/json`, the same field
names). It gets `{"ok":true}` back, or `{"ok":false,"error":"…"}`.

## What PULSE does with an enquiry

- **A new email** creates a lead: stage **New**, source `website form: <page>`.
- **An email you already have** (in any letter case) adds the enquiry to that lead's notes instead of creating a second lead. Its stage is not changed.
- **HubSpot connected**: the contact is created in HubSpot, or updated if it is already there. A HubSpot failure is logged; the lead is still saved in PULSE.

## Limits

| Limit | Value |
| --- | --- |
| Size of one enquiry | 16 KiB (HTTP 413 above it) |
| Many enquiries in a short time | Answered with HTTP 429 |
| Sites per link | 10 |

A wrong or turned-off link answers HTTP 404. The link carries no session and
no cookie: the secret in the address is the only credential, which is why it is
shown once and can be replaced at any time. **Turn off** on the card deletes it.
