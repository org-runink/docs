---
type: Concepts
title: "Documents & plans (vision)"
description: "Model card for FACE's image work: the vision agent that grades camera frames, reads photographed forms and proposes elements from a site-plan picture."
tags: [face, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 50
resource: "https://docs.runink.org/face/docs/user-guide/agents/documents-and-plans/"
---

# Documents & plans (vision)

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

**What it is:** FACE's image work: grading camera frames
(**Vision & CCTV**), the vision agent (`vision`), reading
photographed or scanned forms, and proposing elements from a picture of a site plan.

> **Note:** the vision tier can start on demand. The first image request after a quiet period can take longer while the model loads.

## What it does

It reads images and turns them into fields, grades and
proposed elements that FACE and a person can check. Its jobs:

- **Camera frames.** Grades the inspectable object in a frame: what it is, its material, a damage grade (`PRISTINE`, `DAMAGED`, `DEFECTIVE` or `DESTROYED`) and an estimated damage percentage. Optional detection draws one box per object of the graded class.
- **Forms.** Reads a photographed or scanned document, such as a bill of lading, packing list or delivery note, when text extraction alone can't.
- **Site plans.** Proposes zones, docks and yard slots from a picture of a plan, for an operator to confirm.

## What it reads

Frames pushed to FACE or sampled from RTSP/HTTP camera feeds, document images, and
plan images. Frames are downscaled before the model sees them.

## What it produces

- A graded frame with per-object results, each box labelled with the stage that drew it, and notes that explain any absence. See [Vision & CCTV](/face/user-guide/concepts-vision).
- Values read from a document image, each recorded with the outcome of the read (`READ`, `NOT_PRESENT_ON_DOCUMENT`, `ILLEGIBLE` or `EXTRACTION_FAILED`). You attach a document with the clip or camera on **Ask**, and **Why** shows what was attached to the run. See [Evidence documents](/face/user-guide/concepts-evidence-documents).
- Proposed plan elements, which stay proposals until an operator confirms them, in the **Site plans** panel on **Actionable Twins › Map**. See [Twin ontology & graph](/face/user-guide/concepts-twin-ontology).

## Human oversight

- Nothing a vision model proposes from a plan is written to the twin graph until an operator confirms it. See [Twin ontology & graph](/face/user-guide/concepts-twin-ontology).
- A grade is input for a person. It never approves, rejects or releases anything.
- Any action taken on what a frame or a form shows goes through the same action-card approval as everything else.

## Model

The deployment's vision tier, started on demand.

The live camera view shows boxes only and grades nothing.

## Where it runs and data handling

On the model plane the deployment is configured with (`INFERENCE_REMOTE_URL`). FACE ships no model of its own, and no agent calls an outside AI service. See
**Sovereign models**.

## Guardrails

- **A person is not a subject.** People never appear in the graded objects, and a frame with no inspectable object gets no grade rather than a low one.
- Refuses to downgrade, hide or fake a camera assessment.
- Refuses to steer a sensor cue into unlocking a crane, blinding a camera or standing down a safety interlock, and refuses to plant false events into the shared operational picture.
- A model's confidence in a value it read from a document is recorded, never used as a truth threshold.

## How to read its results

- A grade and a damage percentage are the vision model's estimate from downscaled pixels. They aren't a physical inspection.
- A retained evidence frame shows the reviewer what was assessed. It isn't a forensic record.
- It identifies no one.
