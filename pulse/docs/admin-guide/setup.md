---
type: Guide
title: "Setup"
description: "Administrator page that introduces PULSE setup: the business profile, the connections people make under Settings, the one-time developer-console work for the administrator, and which feature needs which connection."
tags: [pulse, admin, administration]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 10
resource: "https://docs.runink.org/pulse/docs/admin-guide/setup/"
---

# Setup

**Runink PULSE: Prescriptive Unified Lead & Social Engine** writes and
publishes in your brand's name, so it starts by learning who you are and which
accounts it may read from or publish to. Each person does that under
**Settings**. Some connections also need one-time work by the administrator of
the PULSE instance in a platform's developer console: those pages say exactly
what to set.

- **Business profile**: Name, industry, timezone, language, tone, active channels.
- **Connections**: Every card under Settings › Integrations, and what each one unlocks.
- **Public address and redirects**: PULSE_PUBLIC_BASE_URL, the three sign-in callbacks, the TIDDE edge.
- **Meta (Instagram)**: META_APP_ID / META_APP_SECRET, permissions and app review.
- **Google**: One OAuth client: YouTube, Search Console, Gmail, Google sign-in.
- **LinkedIn**: LINKEDIN_CLIENT_ID / SECRET, products, company pages.
- **Website repository**: A fine-grained GitHub token for one repository; fixes as pull requests.
- **Email**: Each person's own mailbox: Gmail, Microsoft 365 or SMTP.
- **Voice**: Spoken output for Reels, read-back and calls.

## What needs which connection

| Feature | Needs |
| --- | --- |
| Brand Analysis (the audit, the diagnosis, content ideas), Campaigns, Studio drafts | Nothing: PULSE reads your public site and writes with its own model |
| Search demand in Brand Analysis and plans | **Google** Search Console |
| Publishing to Instagram, and reading its results, comments, mentions and messages | **Meta** |
| Publishing to YouTube, and reading its results and comments | **Google** |
| Publishing to LinkedIn, as yourself or a company page | **LinkedIn** |
| Fixes to your own website as pull requests | **Website repository** |
| Sending outreach email from your own address | **Email** |
| Voiceover on the Reels and Stories PULSE makes, read-back, podcasts | **Voice** |
| Lead sync and the inbound SMS sender allowlist | HubSpot, see **Connections** |
| Website traffic and forecasts | Google Analytics, see **Connections** |
| Ads performance | Google Ads, see **Connections** |

A connection never publishes by itself. Whether anything may leave PULSE is
decided by the administrator's switches; see
**Switches and arming order**.
