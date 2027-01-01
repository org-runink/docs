---
type: Concepts
title: "Sovereign inference"
description: "Concept page: every AI feature in PULSE runs on the Runink platform's own inference server, and PULSE sends no prompt, customer data or generated text to a third-party model service."
tags: [pulse, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 5
resource: "https://docs.runink.org/pulse/user-guide/concepts-sovereign-inference/"
---

# Sovereign inference

Every AI feature in PULSE runs on the Runink platform's own inference server.
PULSE sends no prompt, no customer data, and no generated text to any
third-party model API.

## One server for everything

All AI services share one inference server, so they share one set of agent
prompts and parameters. When `INFERENCE_REMOTE_URL` is set, PULSE uses the
shared inference plane at that address. Speech is provided by the platform's
own speech services, and PULSE embeds no speech engine.

If the inference server or its model is missing, PULSE still starts, and AI
features fail with `inference server is not running` instead of blocking the
whole app.

## Which model

`INFERENCE_MODEL` names the model PULSE asks the server for. Set it to the general
model your inference server loads. Unset, PULSE requests the platform's default.

Every agent uses that one model. An agent's own configuration sets its
instructions, not its weights. See **Model cards**.

In a cluster the name is only a label: the model actually served is chosen by
the platform's inference deployment.

> **Note:** Against a remote plane that takes the name at face value, `INFERENCE_MODEL` must match
> what that server loaded. PULSE does not check.

## Is the model ready

- `GET /health` returns `model_ready`.
- `ModelService/GetModelStatus` returns `ready`. The app polls it on startup.

A server that has started but is still loading counts as not ready.

## Long generations

A long generation can take minutes, so PULSE allows a generous time for each.
If a generation cannot finish in the time allowed, PULSE says so instead of
returning a partial answer. When the server is busy, a request may be declined
with `ResourceExhausted`: `the inference plane is at capacity and declined this
request; nothing was generated — retry in a few minutes`.

## Output screening

Everything PULSE can publish is screened before it reaches you, and nothing
is published without a person's approval. Operators can widen screening in
**Configuration**; a screened answer
arrives at once rather than token by token.
