---
type: Guide
title: "Business profile"
description: "Administrator page for Settings › Account: the profile, appearance, business profile and content defaults PULSE reads before it writes in your brand's name."
tags: [pulse, admin, channel-system-setup]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Channel & System Setup"
x-runink-order: 20
resource: "https://docs.runink.org/pulse/docs/admin-guide/setup/business-profile/"
---

# Business profile

**Settings › Account** (`/settings?tab=account`) holds your profile, the
appearance, and your business profile and content defaults. The page reads them with `ConfigService.GetConfig`
and saves them with `UpdateConfig`. Nothing is saved until you choose **Save
changes**.

Settings has seven tabs: **Account**, **Integrations** (see
**Connections**), **Autonomy** (see **Autonomy, kill switch and weekly owner
report**), **Clients** (for agencies), **Subscription** (your plan and seats),
**Chat history** and **Website chat**.

## Business profile

| Field | Used for |
| --- | --- |
| Business name | How PULSE names your business |
| Industry | Context for analysis and generation |
| Timezone | Scheduling and dates |

## Content defaults

| Field | Choices |
| --- | --- |
| Interface language | System default, English, Spanish, French, Portuguese. This changes the app's own labels. |
| Default content language | English, Spanish, French, Portuguese (Brazil) |
| Default tone | Professional, Casual, Friendly, Authoritative |

> **Note:** Each generation request sets its own language and tone. When a request leaves
> the tone empty, content generation uses `professional`.

## Active channels

Settings › Integrations is one grid of cards. Under **Publish to**, each
channel PULSE can publish to (LinkedIn, Instagram, YouTube, Website, Podcast,
Audiobook) has its account, an **Active** switch (saved with **Save
changes**), and one status line: "Ready to publish", or "Can't publish" with
the first reason. Tap the line for every reason and the channel's recent
dispatches. Switch names and user ids in those reasons are shown to admins
only. **Measure & CRM** holds the read-only accounts (Google Analytics, Google
Ads, HubSpot) in the same cards, without the switch.

**Active is a real gate.** An active channel is planned in the campaign
roadmap and starts the content strategy's channel picks. It gets PULSE's
daily drafts (the
LinkedIn draft, the Instagram caption, the blog article, the podcast episode,
the audiobook chapter, the YouTube Short) and may publish. A channel you turn
off gets no drafts, and anything already queued for it is recorded
`withheld: channel not active` instead of being sent. A new account starts
with every channel PULSE can publish to active. Channels saved before Active
became a gate (when the chips only meant focus) gained, once, every channel
that could publish then (LinkedIn, YouTube, website, podcast, audiobook), so
nothing that was publishing stopped. What may publish is also an
administrator setting, armed channel by channel. See
**Publishing controls** and
**which channels can publish**.

## Stored preferences

`AppConfig` also has a free-form `preferences` map of string keys and values.
The Settings page keeps whatever is stored there when it saves, but has no
fields for it. API clients can set it.
