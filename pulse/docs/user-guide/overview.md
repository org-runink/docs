---
type: Guide
title: "What PULSE is and where to start"
description: "Overview of PULSE, an app that does a small business's weekly marketing work with its own models and your approval on everything that goes out: what it does, who each guide is for, and what is available today."
tags: [pulse, user, overview]
okf_version: "0.3"
updated: "2026-12-11"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "Overview"
x-runink-order: 1
resource: "https://docs.runink.org/pulse/"
---

# What PULSE is and where to start

PULSE is an app that does the weekly marketing work of a small business: it checks how the business looks online, plans campaigns, writes and makes the posts, and publishes them only after you approve. This page says what PULSE is, who each guide is for, and what is available today.

**Our own models · no third-party AI**

**Your marketing agency in an app**

PULSE checks how your business looks online, plans campaigns, writes and makes the posts, and publishes them only once you approve.

**Get started**

- **Brand Analysis**: One check-up of your site and your market: your score, the fixes to make, who could buy from you, who you compete with and what people search for.
- **Campaigns**: Every campaign on one board of action cards, from planned to sent, with each post's steps traced on its campaign's page.
- **Studio**: Posts, carousels, Instagram Reels and Stories, YouTube Shorts and documents in your brand colours, checked before you see them, ready to download or publish.
- **Calendar, Spend and Weekly recap**: What goes out when, the ad spend you import with the moves PULSE proposes, and one summary of the week, each with its source and a clear Not measured where nothing was read. Not available on every server: see Availability below.
- **Leads and public tenders**: People who could buy from you and public tenders that ask for websites, apps and content, on one board.
- **Measured, never made up**: Every figure comes from a source PULSE read. What it could not read says “not measured”, never 0.
- **Connect your accounts**: Instagram, YouTube, LinkedIn, Search Console, Google Analytics and Ads, and your website's repository, from Settings.
- **Run and configure**: Setup for each connector, the publishing switches and their arming order, and the full API.

---

## Overview

**Runink PULSE: Prescriptive Unified Lead & Social Engine.** Your marketing
agency in an app. A small business loses its week to working out what to post,
where and for whom, then writing it, posting it, answering comments, chasing
leads, and checking whether any of it worked. PULSE does that work, and you
approve what goes out.

You give it your website. A **check-up** reads your site and the web and shows,
on **Brand Analysis**, how your business looks online: your site score, whether
AI answers and Google name you, your competitors, partners and leads. From
that, PULSE makes a **90-day plan** and campaigns, writes the posts for your
approval, finds leads and public tenders, runs outreach sequences from your own
mailbox, and shows what came of it.

PULSE shows only figures it actually measured. A number it could not obtain
reads **Not measured**, never 0 and never an estimate. Every AI step runs on
the platform's own models; PULSE calls no outside AI service.

## Who uses it

| Who | What they do | Guide |
| --- | --- | --- |
| Owners and marketers | Run check-ups, approve posts and emails, work leads | [User guide](/pulse/user-guide/quickstart) |
| Your PULSE administrator | Manages access and roles, connections and the switches that let PULSE publish, send or call | [Admin guide](/pulse/admin-guide/users-and-access) |
| Developers | Call the API, connect a website form or chat, build on PULSE | [Developer guide](/pulse/developer-guide/developer-guide) |

## Availability

> **Warning:** **What is built and what is not yet available.**
>
>
>
>
> - PULSE is one app, available on Android today, in English, Spanish, French
> and Portuguese. The same app also runs in the browser as the **web console**
> (see **The web console**).
> - PULSE is **not on Google Play yet**. Runink installs it for approved
> organisations.
> - Sign-in is **Google** for accounts Runink approved; the sign-in screen can
> also offer a username and password form for the deployment's seeded
> account unless the server is set to Google only. There is no open sign-up.
> Roles (viewer, editor, admin) come from your organisation's subscription on
> Runink's TIDDE platform; admins are added by Runink.
> - Everything that goes outward (publishing, email, calls, messages, the
> website chat) is **off by default** and stays off until an administrator
> arms it and a person approves each action.
> - Some screens (Pipeline, Contacts, classified inbound, the timeline, email
> deliverability, messages and templates, journeys, consent and Autonomy) are
> built in the app but need server services that some servers do not provide
> yet. There they say **Not available on this server yet**.
> - **Calendar, Spend, Weekly recap, Experiments, Presence, Geo readiness and
> Viral Hunter** are also not available on every server. This package is served
> by a separate server that is not yet in service.
> - **Google Business Profile and reviews** need Google to have granted API
> access to your PULSE's Google project.
>
>
>
>

PULSE's logo is its persona: the puppy running over a heartbeat line, shown in
the corner of these pages and on the app's sign-in screen. Runink is the
company that makes PULSE, so the app and these pages say **PULSE by Runink**.

- [Concepts](/pulse/user-guide/concepts): Measured and not measured, the plan gate, approval and publishing, personas.
- [Architecture](/pulse/developer-guide/architecture): The parts of PULSE and how they fit.
- [User guide](/pulse/user-guide/quickstart): Every feature, one page each, with its status.
- [Admin guide](/pulse/admin-guide/users-and-access): Access and roles, settings, connections, switches.
- [Developer guide](/pulse/developer-guide/developer-guide): The API, extension points, and building PULSE.
- [API reference](/pulse/developer-guide/api-reference): Every gRPC service and method, generated from the protos.
- [Troubleshooting](/pulse/admin-guide/troubleshooting): Real messages and what to do about each one.

## Quick reference

| I want to... | Go to... |
| --- | --- |
| Sign in and run my first check-up | [Getting started](/pulse/user-guide/quickstart) |
| Read my check-up results | [Brand Analysis](/pulse/docs/user-guide/brand-analysis/) |
| Follow my plan week by week | [The 90-day plan](/pulse/docs/user-guide/ninety-day-plan/) |
| Find, contact and follow up leads | [Leads](/pulse/docs/user-guide/leads/), [Outreach sequences](/pulse/docs/user-guide/outreach-sequences/) |
| Approve and schedule posts | [Campaigns](/pulse/docs/user-guide/campaigns/) |
| Make content, download it, publish it | [Studio](/pulse/docs/user-guide/studio/) |
| Make a presenter video | [Digital twins](/pulse/docs/user-guide/digital-twins/) |
| See results and make a PDF report | [Results and reports](/pulse/docs/user-guide/results-and-reports/) |
| Connect Instagram, YouTube, LinkedIn, Google or my website | [Connect your accounts](/pulse/docs/user-guide/integrations/) |
| Decide what PULSE may publish, send or call | [Switches and arming order](/pulse/docs/admin-guide/switches-and-arming-order/) |
| Call the API | [Calling the API](/pulse/developer-guide/developer-guide-calling-the-api) |
| Understand an error message | [Troubleshooting](/pulse/admin-guide/troubleshooting) |
