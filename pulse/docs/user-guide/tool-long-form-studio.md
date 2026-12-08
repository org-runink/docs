---
type: Guide
title: "Long-form studio"
description: "AI tool card for the Long-form studio: the agent that writes whitepapers, blog pieces and audiobook chapters. It drafts only; publishing to a blog, podcast or audiobook feed is off until an administrator arms it."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/long-form-studio/"
---

# Long-form studio

The **Long-form studio** is the PULSE agent that writes long pieces: whitepapers, blog articles and audiobook chapters.

**Status:** Built. It drafts only; publishing to a blog, podcast or audiobook feed is off until an administrator arms it.

## What it does

It is PULSE's long-form copywriter: it writes the pieces a specialist reads, or
listens to, to the end.

- Writes whitepapers in **Studio**: an executive summary, sections that each make one argument, and a conclusion with next steps.
- Writes the blog piece the social engine drafts each day for an active campaign. It waits for review; nothing is published.
- Writes the weekly audiobook chapter for each active campaign whose channel is armed, as prose meant to be read aloud.

Shorter Studio pieces (podcast and short-video scripts, outlines, reports) are
written by the **channel content creator**.

## What it reads

- The brief: topic, industry, length, and any instructions you give.
- For a whitepaper, the **product facts** shipped with the deployment.
- For the daily blog draft: the campaign's name, objective, and audience, and that day's web research.

It is deliberately **not** given your marketing diagnosis. A whitepaper is a
document about a product, and grounding it on a marketing diagnosis turns it
into a channel plan for someone else's business.

## What it produces

Long text, shown once it has passed the brand and output checks:
markdown with headings and short paragraphs for written pieces, and plain
flowing prose with no lists or tables for audio. Audio itself is produced by
the platform's text-to-speech, not by this agent.

The length it can write in one pass depends on the deployment's time budget.
See **Sovereign inference**.

## Human oversight

- You edit and approve every piece. Saved pieces wait in **Drafts to approve** on Campaigns like any other content.
- Blog posts, podcast episodes, and the audiobook publish only when an administrator has armed that channel. See **Publishing controls**.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.

## Guardrails

- **Value first, no hard sell.** It teaches the topic; your product appears at most once, as an honest example, never as the headline.
- **Facts only from the brief and the product facts.** Every capability claim has to trace to a passage it was given. It never invents statistics, studies, quotes, customer names, or case results. If a point needs a number it was not given, it makes the point without one.
- **No verified source, said out loud.** When there are no product facts on the topic, the agent writes from the topic and industry alone, rather than inventing capabilities, integrations, certifications, customers, or partnerships.
- No hype words, no clichés, no fake urgency.
- Will not handle payments or credentials.
- Its output is screened before it reaches you.

## Getting good results

- It writes from the brief and the product facts, so a detailed brief gives a richer piece.
- Very long documents follow the deployment's time budget; see **Sovereign inference**.
- It writes text; audio comes from the platform's text-to-speech.
