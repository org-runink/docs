---
type: Concepts
title: "The activity card"
description: "What the activity card is: the small card that shows PULSE's work in progress, only while a check-up runs or the assistant is working on an answer, and how it opens, narrates and closes itself."
tags: [pulse, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/pulse/user-guide/concepts-agent-activity/"
---

# The activity card

The **activity card** is a small card in the corner of the app that shows PULSE's work in progress while it happens. It appears only in two cases: while a check-up (audit) is running, and while the assistant is working on an answer. At any other time nothing is drawn: there is no icon and no card standing there empty.

## When it appears

- **A check-up is running.** The card lists the stage in progress, every stage that failed or finished only in part (with its error), the last two stages that finished, and a summary such as "3 of 8 done". The full stage list stays on **Brand Analysis**. The card is still shown for a short time after the check-up ends.
- **The assistant is working.** The card shows the steps the assistant took, then the result: **Done**, or **Something went wrong.** While the assistant panel is open it narrates its own turn, so the card is not drawn over it; a running check-up still gets the card.

## How it behaves

- A card for finished work closes itself after about 15 seconds.
- You can minimise it or dismiss it for that run. On a small screen it is a single line.
- It never covers the page's own controls: it is limited to a fraction of the page height.

## For developers

The server also offers `ActivityService.SubscribeAgentActivity`, a stream of agent runs, for API clients (see **AI and platform**). The app's activity card does not read that stream: it is drawn from the check-up run and the assistant's own turn.
