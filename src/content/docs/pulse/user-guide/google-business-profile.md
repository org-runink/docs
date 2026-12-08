---
type: Guide
title: "Google Business Profile and reviews"
description: "With your Google Business Profile connected, PULSE reads your Google reviews and figures, drafts replies and posts for your approval, and drafts review requests. It needs Google's Business Profile API access."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/docs/user-guide/google-business-profile/"
---

# Google Business Profile and reviews

> **Warning:** This feature needs Google to have granted Business Profile API
> access to the Google project your PULSE uses. Without that access the
> connection or the reads fail, and the **Google Business Profile** card says
> why ("The last read failed: …"). Ask your administrator whether access has
> been granted before you rely on it.

With your Google Business Profile connected, PULSE:

- **Reads your reviews** and the basic figures Google reports (views on Search and Maps, calls, website visits, direction requests). It reads right after you connect, then every few hours. A figure Google does not report is left out, never shown as 0, and an unread figure says **not measured**.
- **Drafts a reply** to each new review on your own PULSE model. Only your **Approve and post** posts a reply. A negative review is flagged ("PULSE never answers it without you"), and you must also tick **I read this review and the reply** before the reply can be posted.
- **Makes posts** (an **Update**, an **Offer** or an **Event**, with text up to 1,500 characters). **New post** sends it to approval; it waits in **Campaigns › Approvals** and nothing is published before.
- **Asks won customers for a review**: when you mark a deal won, PULSE drafts one email asking the customer for a Google review. It waits for your approval and is sent from your own mailbox with your unsubscribe link, inside your daily cap and working hours. Google does not allow offering anything for a review or asking only happy customers, so PULSE asks every won customer the same way and refuses a request that offers an incentive.

Replies and posts also need your administrator to arm the Google Business
Profile switches, which are off by default. An editor connects the account on
the **Google Business Profile** card in **Settings › Integrations**
(**Connect with Google**, then finish in the browser and refresh). If the
Google account manages several locations, **Choose the locations PULSE
manages**; **Change locations**, **Read now** and **Disconnect** are on the
card. The reviews are on **Open reviews** (**Google reviews**). Administrators:
see **Google**.

## Brand awareness, reputation and customer approvals

On **Brand Analysis**, PULSE reads public pages for your brand and shows
**Brand awareness**, **Reputation** and **Customer approvals**. Reading
searches public pages and asks PULSE's model; it publishes nothing. When a
measure moves further than any of its own earlier weeks, **Propose a campaign**
turns it into a proposal you accept or dismiss on **Campaigns**; nothing is
published or sent. A measure it could not read says **not measured this time**.
