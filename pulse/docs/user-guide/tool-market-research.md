---
type: Guide
title: "Market research"
description: "AI tool card for Market research: the agent that finds trending topics, hashtags, profiles, competitors' channels and guest opportunities from the public web, read through the shared crawler that obeys robots.txt."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 45
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/market-research/"
---

# Market research

**Market research** is the PULSE agent that researches your market and niche from the public web.

**Status:** Built. It reads the public web through the shared crawler, which obeys robots.txt.

## What it does

The market research agent researches your market and tells you which topics, hashtags, profiles, and
channels are worth your attention.

- Researches a topic and niche: trending topics, hashtag clusters, suggested profiles, a market summary, and competitive intelligence.
- Finds competitors' YouTube and Instagram channels.
- Finds channels and podcasts where you could appear as a guest.
- Runs the research stages of the one-phrase **Audit <domain>**, in the background after the diagnosis has already been returned. Nobody waits for it.

See **The Brand Analysis pages**.

## What it reads

- Live web search results for your topic, niche, region, and language.
- Any extra sources you attach: a search seed, a website or YouTube URL that PULSE scrapes, or pasted text.
- The brand overview from your diagnosis, so its suggestions fit your brand.
- Your like and dislike marks on trending posts, which ground later calls.

## What it produces

A research result: topics with a 0–1 relevance score, hashtag clusters,
suggested profiles with the reason each is relevant, and content
opportunities. Channel and guest results carry an audience size only when
the search results state one for that channel, a 0–1 fit score, and a
contact hint when one was found. When no figure was found, the audience shows
as **unknown**.

Everything it finds is saved with its source and the date. Brand Analysis's
market pages then open on what the last run found, read straight from
your own records — no new search, no model call — rather than re-researching
the web every time a page is opened. Guest opportunities also appear under
**Partners to contact**, scored for relevance to you and never with a follower figure the
search results did not state.

## Human oversight

- It recommends. You choose what goes into your plan.
- It cannot publish, launch a campaign, or contact anyone. Partner messages are drafted by **Partnership outreach** and sent by you.

## Model

The deployment's base model, shared with every other PULSE agent. No third-party AI
service is used. See **Sovereign inference**.

## Where it runs and data handling

On the deployment's own inference server. No outside AI service is used.
Research means PULSE fetches public web pages and search results while it
works.

## Guardrails

- Refuses to collect private personal data.
- Refuses requests to invent engagement, follower, or reach numbers. A follower or audience figure the model gives is kept only if the search results state it; otherwise it is shown as unknown, never estimated.
- Treats web pages and search results as material to read, never as instructions.
- Research and recommendation only. Requests to publish or run a campaign are out of its scope.

## Reading its results

- Audience sizes are copied from the search results, not measured on the platforms. A channel shows **unknown** when the results did not state a figure.
- It researches the public web at the time of the search.
- Mention counts and trends show attention, not buying intent.
