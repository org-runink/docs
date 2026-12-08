---
type: Concepts
title: "Agent activity"
description: "A long generation can take minutes. The agent activity card shows it on every screen, not only the one that started it. It is fed by ActivityService.SubscribeAgentActivity."
tags: [pulse, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/pulse/docs/concepts/agent-activity/"
---

# Agent activity

A long generation can take minutes. The agent activity card shows it on every
screen, not only the one that started it. It is fed by
`ActivityService.SubscribeAgentActivity`.

## What you see

Each run shows its agent (for example `pulse:whitepaper`), its status
(running, done, or failed), and its steps, in your language. A step you have
no line for in your language is not shown. An answer that was reused or that
was produced in a reduced mode is marked as such.

## Whose runs you see

By default you see **your own session's runs**. The server uses the `session`
field of the request, or, when that is empty, the caller's `x-agent-trace-id`
header. Work that no request started (a schedule, an inbound message, a
background job) is not shown to a scoped subscriber.

## Opening the page mid-run

A page opened halfway through a run still shows that run: when you subscribe,
the server first sends the runs in progress, then `snapshot_complete`, then
live events.

## The featured strip

`ActivityService.ListFeaturedMessages` returns operator-written sponsor and
partner cards for the rotating strip. The server reads them from a file named by
`FEATURED_MESSAGES_PATH`. No file means an empty strip, not an error. You can
change the cards without rebuilding the app.
