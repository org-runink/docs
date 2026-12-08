---
type: Concepts
title: "Ask TIDDE"
description: "Ask TIDDE answers plain-language questions in the console from its own tools and cites a figure for every claim, and also runs the provisioning chat."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/ask-core/"
---

# Ask TIDDE

**Ask TIDDE** is the question service of the TIDDE console (TIDDE is the platform console under the Runink apps): you type a question and it answers only with figures it can point to. It also runs the provisioning chat.

## What it does

You ask a question in plain words. TIDDE looks it up with its own tools and answers only with figures it can point to.

- **Intelligence questions:** the systems inventory (sources, their descriptions, the estate map and reconciliation), data-governance findings, lineage and the knowledge graph.
- **Agent and model questions:** model cards, the agent roster and its configuration, guardrails, the harness findings queue, judgements, tasks and inference status.
- **CVE questions:** the current NIST score for one CVE id, looked up from the National Vulnerability Database. This is a data lookup, not an AI service.
- **Provisioning chat:** from a sentence, it looks up instances or proposes one action, creating an instance for an app and tenant.

The tool list is in `grpc/operators/tidde/internal/console/ask_tools.go`.

## What it reads

Only what TIDDE already holds, through read tools, one per step. Each question is scoped to Intelligence or to agents and models, and the tools available depend on that scope. The chat may look things up up to three times per message before it answers or proposes an action (`chat.go`).

## What it produces

- A streamed answer in which every figure appears verbatim in a tool result, cited to the record that holds that value.
- A clear "could not look" with the reason, when a source cannot be read, rather than "nothing found".
- For the chat: lookups run at once. The one state-changing action, `create_client_instance`, is only proposed: the exact action and its arguments come back with a one-time code.

## Human oversight

A person decides what to do with an answer. A chat action changes nothing until the person sends `confirm <code>`. The code is single-use, expires after five minutes, is bound to the person who received it, and the permission to create instances is checked again when it runs (`chat_confirm.go`). The model is not asked again at confirmation, so what runs is exactly what was shown.

Ask acts for the signed-in person, and refuses on a console with no sign-in.

## Model

Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. Questions and tool results go to that model plane and to no third-party AI service. A person's question runs at interactive priority, ahead of background agent work, under that person's identity. One audit record is kept per question: a hash of the question, its scope, the tools used and the outcome, never the question or the answer text (`ask.go`).

## Guardrails

- The question is screened on the way in, and the answer and each model-written step on the way out, by the OpenBias rules. A block ends the call and the answer is never shown.
- Figures are checked: a number that is not in a tool result is removed from the answer.
- Tool results enter the prompt as fenced untrusted data.
- It never produces confidence scores, quality ratings or personal-data judgements of its own.
- Its tools only read; a chat action changes nothing until a person confirms it.

## Scope

- It reports the figures the systems hold, as they hold them: it quotes them rather than summing or converting them.
- Delivery questions (runs, builds, pipelines) are outside its tool set.
- When inference is not configured, it says so and calls no model.

## Illustrative example

*Invented records.* "Why is project P-114 flagged?" Ask TIDDE looks up the project's findings, then traces one. Answer: "P-114 has 3 open findings. F-2231 (unit price above threshold) traces to purchase order PO-77812, line 4, unit price 812.00." Every figure in the answer came from a tool result.
