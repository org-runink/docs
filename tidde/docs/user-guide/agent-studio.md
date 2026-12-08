---
type: Concepts
title: "TIDDE Studio planner and forger"
description: "The TIDDE Studio planner plans an app or pipeline from an approved chat, and the forger builds what it plans as a draft pull request."
tags: [tidde, user, agent-model-cards]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "Agent Model Cards"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/concepts/agent-cards/forge/"
---

# TIDDE Studio planner and forger

**TIDDE Studio** (shown in the console as **Build › Canvas**) is the part of the TIDDE console, the platform console under the Runink apps, that builds web apps and pipelines from an approved chat: a planner plans, and the forger builds what it plans.

> **Note:** The forger is disarmed by default.

## What it does

Describe the application or data pipeline you want. TIDDE Studio proposes the work, you shape it as lanes on a canvas, nothing is filed until you approve, and then TIDDE drafts the code as a pull request.

- **Planner (TIDDE Studio chat):** proposes steps, each a new app (a web app or a pipeline) or a change to an existing one, with a brief for each. Before you see a step, the shared judging ladder judges it: a dissent is shown marked "judge dissents" with the reason and offered only as "use anyway", and an unjudged step is shown marked, never as agreement (`grpc/operators/tidde/internal/forge/planner/judge.go`). You edit the lanes and components on the canvas yourself.
- **Forger:** once armed, takes the oldest open `forge` brief in the organisation that TIDDE Studio filed after approval and whose body nobody has edited since, runs a coding session on it, and opens a draft pull request on the app's repository. Any other brief is left for a person, and the run says which. It runs four times a day, or on demand (`.github/workflows/tidde-forge-run.yml`).

## What it reads

- **Planner:** your message (up to 4,000 characters), the apps that already exist, and the app you selected.
- **Forger:** the filed brief and the project's repository.

## What it produces

- **Planner:** a reply and a list of proposed steps, shown on the canvas for approval. A plan lives in memory only: a restart forgets an unapproved one.
- **Forger:** a draft pull request with the pipeline or app code, and a comment on the brief's issue linking it, stating which check tier actually ran. The session compiles and vets what it wrote; it also runs tests only when a live sandbox probe passes on the runner that picked the job up, and otherwise stays at the build check. Every forged commit is then checked by TIDDE's central verification (`core/ci`, `.github/workflows/tidde-verify-sweep.yml`).

## Human oversight

A person approves or edits every proposed step, and a brief is filed only after approval, word for word. Filing to the Git host is allowed only for the studio owner the console is configured with; with none configured it is refused for everyone, while planning and drafting stay open to signed-in people (`grpc/operators/tidde/internal/console/forge_studio.go`). A person reviews and merges the forger's pull request. TIDDE Studio never merges or deploys.

## Model

- Planner: Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the general tier).
- Forger's coding step: Qwen3.8-27B, by Qwen, licensed Apache-2.0 (the coder tier).

## Where it runs and data handling

On your TIDDE deployment's own inference plane. Briefs and code go to that model plane and to no third-party AI service. TIDDE Studio is served inside the TIDDE console, on your TIDDE sign-in, and acts as the named signed-in person.

## Guardrails

- Nothing is filed or built until a person approves, and an approval is bound to the plan and the content hash you were shown.
- Every proposed step is validated against the same rules as a manual request; a step that fails is dropped, not repaired.
- The canvas offers only components from the evidence-backed catalogue, each with the maturity grade (live, built or planned) that the inventory measured. A capability that does not exist is shown as planned, never as available.
- The forger's session runs commands only from a closed allowlist, opens a draft pull request, and does not merge, deploy or touch the default branch. One brief per run.

## Scope

- The canvas works from the catalogue; anything else needs a person.
- It does not deploy or merge.

## Illustrative example

*Invented project.* "Add a pipeline that collects reefer temperatures from the yard's MQTT broker into a table, with lineage." TIDDE Studio proposes one new pipeline with a brief; the owner places it as a lane on an approved connection, with three catalogue components, and approves with one edit, "keep 90 days". The brief is filed, and the forger later opens a draft pull request with the pipeline for the owner to review.
