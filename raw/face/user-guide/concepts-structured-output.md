---
type: Concepts
title: "Structured output"
description: "Model answers reach FACE in a fixed, structured form and are turned into typed results before anything is shown. An answer that cannot be turned into a typed result is not shown as."
tags: [face, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 10
resource: "https://docs.runink.org/face/user-guide/concepts-structured-output/"
---

# Structured output

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Model answers reach FACE in a fixed, structured form and are turned into typed results
before anything is shown. An answer that cannot be turned into a typed result is not
shown as a result.

## What you see

- **A result or a stated failure.** If a model gives no usable answer, FACE reports that as an error or a stated absence. It never reports "nothing found" in its place.
- **An empty result is a valid answer.** A correctly empty list, such as a frame with no inspectable object, is reported as empty.
- **Answers are checked before they are shown.** Content is checked by the guardrails and the review of proposed actions described on **Agents & oversight**.

## The Ask answer's layout

Alongside the spoken answer and the action cards, FACE chooses which blocks the
**Ask answer** shows for the question, in order: for
example a table, a map or the answer itself. The blocks are filled from the run's own
records. A block the run cannot fill is left out, and a source that was read and holds
nothing says why. The answer comes first.

## Reading the results

- **A successful parse proves shape, not truth.** It says nothing about whether the answer is right.
- **Boundaries on content are set elsewhere:** see [Evidence documents](/face/user-guide/concepts-evidence-documents) and **Agents & oversight**.
