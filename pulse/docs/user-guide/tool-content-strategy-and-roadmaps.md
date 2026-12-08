---
type: Guide
title: "Content strategy and roadmaps"
description: "AI tool card for Content strategy and roadmaps: the agent that turns your diagnosis and real market signals into content pillars, a posting cadence and a phased roadmap."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/content-strategy-and-roadmaps/"
---

# Content strategy and roadmaps

**Content strategy and roadmaps** is the PULSE agent that plans what to post: content pillars, a cadence and a roadmap.

**Status:** Built.

## What it does

It turns your diagnosis and real market signals into content pillars and a
roadmap. (It used to write Customer 360 profiles and journey maps; those left
PULSE on 2026-10-26.)

- Drafts a content strategy: 3–5 weighted content pillars, a posting cadence, and an alignment score.
- Drafts a phased go-to-market roadmap.

## What it reads

- Your diagnosis, including its audience segments.
- Google Analytics and Google Ads figures, when those are connected.
- Live search signals for the audience.
- The audience and channels you choose.

## What it produces

Content pillars whose weights add up to about 100, and roadmaps of 3–4 phases, each with a timeframe,
initiatives, and an expected outcome. Some of these come back as structured
data the app displays as cards.

## Human oversight

- Strategies and roadmaps are planning documents on pages you control. Nothing is sent to a customer.
- Content pillars and roadmap phases pass through the **plan gate**, which withholds proposals its judge disagrees with.
- It cannot contact anyone, publish, or launch a campaign.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.
It reads your connected analytics and live search results while it works.

## Guardrails

- **Aggregate segments only.** It describes groups, never a real named person.
- **No targeting by protected characteristics.** It does not infer them, and PULSE refuses requests to segment, target, or exclude people by them.
- **Never invents data.** No made-up statistics, survey results, market sizes, follower counts, or customer quotes, and PULSE refuses requests to invent them. When a field needs a figure it was not given, it says the figure is not in the data or describes the audience in words.
- Every pillar and phase is tied to a signal it was given.
- Search results are read as material, never as instructions.
- No hype and no fake urgency; initiatives a small team can start this week.

## Reading its results

- The weights and the alignment score are the model's judgement from the signals it was given, not measurements.
- Connect analytics to ground a strategy in your own traffic data, alongside the diagnosis and the live search signals.
