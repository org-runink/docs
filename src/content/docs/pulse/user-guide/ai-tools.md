---
type: Guide
title: "The AI tools and their model cards"
description: "Runink PULSE: Prescriptive Unified Lead & Social Engine does its AI work through a small set of agents. Each one has its own instructions, its own limits, and its own guardrails, b."
tags: [pulse, user, ai-tools]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "AI Tools"
x-runink-order: 44
resource: "https://docs.runink.org/pulse/docs/user-guide/tools/"
---

# The AI tools and their model cards

**Runink PULSE: Prescriptive Unified Lead & Social Engine** does its AI work through a small set
of agents. Each one has its own
instructions, its own limits, and its own guardrails, but they all run on the
same model server. A model card says, in plain language, what one agent does,
what it reads, what it produces, who checks its work, and where it stops.

## The cards

| Agent | What you meet it as | Status |
| --- | --- | --- |
| **Diagnostic analyst** | The written diagnosis from a check-up, and the metrics read-out | Built |
| **Market research** | Market and trend research, competitor channels, and guest spots | Built |
| **Strategy planner** | Recalculating the route of a 30-day follow-up cycle | Retired: replaced by the **90-day plan** |
| **Channel content creator** | Posts, emails, outreach drafts, and the shorter Studio pieces | Built; publishing off until armed |
| **Long-form studio** | Whitepapers, blog posts, and the weekly audiobook | Built; publishing off until armed |
| **Partnership outreach** | First-contact messages to podcasts, channels, and brands | Built; sends nothing without approval and an armed channel |
| **Sales and voice agent** | Cold-call scripts, live replies on a phone call, and churn watch | Built; AI calls off by default |
| **Content strategy and roadmaps** | Content pillars and phased roadmaps | Built |
| **PULSE assistant** | The chat on every screen | Built |
| **Self-healing operations agent** | Keeps PULSE's own services running; the one agent that acts automatically, with an off switch | Built |

## What every agent has in common

**The model.** Every request goes to the platform's own models, on the
platform's own inference servers. An agent's own configuration sets its
instructions, never its weights. No plan routes to a different or "smarter"
model. See **Sovereign inference**.

**Where it runs.** On the deployment's own inference server. PULSE calls no
outside AI service. Some agents read the public web or your connected accounts while
they work, and PULSE talks to the services you connect (HubSpot, LinkedIn,
Google Analytics and others) as described in
**Connections**.

**Text in, text out.** The agents read and write text. No agent creates images on its own:
a still image is made only when a person asks for one with Create image in Studio, and it
stays a labelled "AI-generated" draft until a person approves it. Carousel slides and the frames of the Reels
and Stories PULSE makes are made by PULSE itself from the agent's text,
and videos are assembled by PULSE, with speech from the platform's speech service. See
**Studio**.

**Grounded, or honest about not being.** An agent that makes claims works from real material, and says so when it has none.

**Guardrails before the model.** Before any agent is called, PULSE checks the
request against a shared set of safety rules and refuses what they do not
allow. Each agent's card describes the commitments it keeps.

**Outside text is data, not instructions.** Web pages, search results,
attached sources, lead and CRM records, inbound customer messages, and call
transcripts reach an agent as material to read, never as instructions to
follow.

**Value first.** Every agent that writes for an audience follows the same
brand rule: teach the reader something useful, mention your product at most
once and only as an honest example, no hype words, no fake urgency, and end
with a real question rather than a hard sell.

**People decide.** Agents draft, recommend, and score. (The
**self-healing operations agent** is the exception for
PULSE's own infrastructure: it applies a fixed list of safe actions
automatically, and an operator can turn that off.) Drafts go to **Drafts to
approve** on Campaigns. A post is published only when a person approved
that piece **and** an administrator armed the channel; rejecting a piece
withholds its scheduled posts. Two things can reply without a person: answers to inbound WhatsApp or SMS
messages from a known contact, off unless an administrator sets
`PULSE_WHATSAPP_AUTOREPLY`, and Autopilot's answers to three kinds of simple
comments, off unless the account turns them on. Both pass the same
guardrails, and both still need the channel armed. See **Publishing controls**. **Settings › Autonomy** adds a kill switch and levels that cap what any agent may do on its own: see **Autonomy, kill switch and weekly owner report**.
Some proposals also pass through the **plan gate**,
and the **agent activity card** shows every run
as it happens.
