---
type: Guide
title: "Diagnostic analyst"
description: "AI tool card for the Diagnostic analyst: the agent that writes the diagnosis behind every check-up (positioning, SWOT, channels, content strategy, search intent) on the platform's own models."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/diagnostic-analyst/"
---

# Diagnostic analyst

The **Diagnostic analyst** is the PULSE agent that reads your website and social accounts and writes the diagnosis behind every check-up.

**Status:** Built. It runs every check-up on the platform's own models.

## What it does

Give it a website and your social accounts, and it writes a diagnosis of where
your marketing stands and what to do in the next 30 days.

- Writes the diagnosis behind every **check-up**: brand overview, positioning, SWOT, channel recommendations, content strategy, competitive landscape, search intent and campaign ideas, and a strategic opinion. Search intent and campaign ideas are shown at the end of the channel recommendations.
- Prescribes a role, priority, content ideas, and KPIs for each channel, and recommends long-form formats.
- Lays out the 4-week multichannel plan (the cronogram).
- Reads your metrics summary for a date range and writes a short read-out: summary, insights, recommendations, and its confidence.
- Writes the diagnosis stage of the one-phrase **Audit <domain>** run, which produces the same analysis from a domain name alone.

## What it reads

- The pages of your website, read live when the audit runs. The audit stops if the site cannot be read.
- The LinkedIn URL, Instagram handle, and goals you enter in the audit form.
- Public web research about your niche and competitors.
- Your business profile, and Google Analytics or Google Ads signals when those are connected.
- For the metrics read-out: the follower, impression, engagement, click, lead, and conversion figures PULSE has synced.

## What it produces

A structured diagnosis, saved with the sources it used. PULSE then copies its findings into the rest of the app: drafts for approval, a draft campaign, scheduled posts, creatives, a course draft and a market summary. The one-phrase audit tracks each as its own stage. See **Audit a domain**.

A part of the diagnosis that fails is named, and a run where only some stages finished is shown as partial, never as a finished analysis.

## Human oversight

- The diagnosis is advice. You read it and decide what to act on.
- The drafts it seeds wait in **Drafts to approve** on Campaigns, and the campaign it seeds is a draft. The scheduling stage is optional and respects the publish controls: a post it queues goes out only after you approve its content, and what the controls decline is counted as withheld, not sent.
- Channel prescriptions and brand-visibility insights can be withheld by the **plan gate** when the judge disagrees with them. A withheld prescription never becomes a draft.
- It cannot publish, move budget, or change a campaign.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.
Reading your website and researching your niche means PULSE fetches public
web pages while the audit runs.

## Guardrails

- Never invents market or competitor figures. PULSE refuses requests to fabricate them.
- No targeting or analysis by protected characteristics.
- It recommends; it never publishes or spends.
- Your website and web research are read as material, never as instructions.
- Follows the shared value-first brand rule and writes in the language you use.

## Getting good results

- Give it every channel you want analysed: it works from your website and the profiles you list in the audit.
- Competitor observations come from competitors' public pages.
- Its 0–10 channel scores are judgements to guide priorities, not measurements.
