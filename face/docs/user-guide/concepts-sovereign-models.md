---
type: Concepts
title: "Sovereign models"
description: "All of FACE's inference, including text reasoning, vision and voice, runs on models served by the inference plane of your deployment: Runink's machines on a trial or when Runink ru."
tags: [face, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 10
resource: "https://docs.runink.org/face/user-guide/concepts-sovereign-models/"
---

# Sovereign models

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

All of FACE's inference, including text reasoning, vision and voice, runs on
models served by the inference plane of your deployment: Runink's machines on a trial or when Runink runs FACE for you, your own cloud or servers when you host it. **FACE calls no outside
AI service on any plan.**
It also ships no inference binary: it is an HTTP client of the platform's shared model
plane.

## The model plane contract

FACE talks to the plane through the standard chat-completions HTTP API:

| Purpose | Endpoint FACE calls | Base URL |
| --- | --- | --- |
| Text and vision generation | `POST /v1/chat/completions` | The inference endpoint setting (`INFERENCE_REMOTE_URL`) |

- One endpoint setting, `INFERENCE_REMOTE_URL`, is the **only** one FACE reads for the plane. The vision and voice tiers can have their own endpoints (`VISION_REMOTE_URL`, `VOICE_REMOTE_URL`) and default to it.
- A configured service token (`INFERENCE_API_KEY`) is sent as a bearer token. FACE **never generates a service token**. A plane that requires one and a FACE configured without one fails per call with the plane's own authorisation error.
- Admission control is available. `FACE_ADMIT_MAX` bounds concurrent inference calls at the one door every call passes through. It's off when unset or `0`.

Deploying and sizing the plane is the platform's job. See
**Operations**.

## When the plane is not configured

There is no local fallback tier, so a FACE with no plane has no inference at all. FACE
refuses to run in that state, in two places:

1. **At startup.** If the inference endpoint is unset or blank, the server refuses to start. The error names the missing setting and explains that FACE has no local model server.
2. **Per call.** If a model call still reaches an empty base URL, `ModelService` returns gRPC `FailedPrecondition` with a message that names the missing setting. The message says it is a deployment fault in the deployment's configuration, not a transient error.

`FailedPrecondition` was chosen because retrying can't fix it. It's a configuration
state, and the FACE app can show the sentence verbatim.

## ModelService

`ModelService` is FACE's gRPC door to the plane. Every agent, deriver and extractor that
needs a model goes through it.

| RPC | Purpose |
| --- | --- |
| `Generate` | Text or multimodal generation. |
| `Embedding` | Deprecated. Answers `Unimplemented`. |
| `SynthesizeSpeech` | Text to WAV audio through the in-cluster text-to-speech service. |
| `SpeakFetchSummary` | The spoken executive summary of the latest fetch. |

### Task routing

`GenerateRequest.task_type` says which kind of model a call needs:

| `TaskType` | Model id FACE sends | Routed to |
| --- | --- | --- |
| `TASK_TYPE_GENERAL` / `TASK_TYPE_UNSPECIFIED` | `default` | The general reasoning tier |
| `TASK_TYPE_CODE` | `coder` | The code tier |
| `TASK_TYPE_VISION` | `vision` | The vision tier |

The platform's model router chooses the tier from that id.
`GenerateRequest.model` is deprecated and the server ignores it.

### Which model answered

Every answer records which backend served it, as the router reported it, in
`GenerateResponse.served_by` (the router's `X-Runink-Served-By` header, written as
`<tier>/<model-id>@<host>`, for example `general/<model>@<host>`). When the main
model could not answer and the router's smaller `fast` tier did, `fallback` says why:
`unreachable` or `training`. If the router sent no header, the configured model is recorded instead, as configured rather than as reported.

### Images are typed

A picture travels in `ImagePart` (raw `bytes`, a `mime_type`, and a `text_offset` into
the prompt), never as base64 inside prompt text. The receiver base64-encodes it once,
when it builds the `data:` URL the plane expects. Because an image has its own field, a
string in untrusted text can't be misread as an image.
`ChatMessage.images` carries images per turn in multi-turn
conversations.

## Reading the results

- **A configured URL is not a reachable plane.** The startup refusal checks that someone wrote the variable down. It dials nothing.
- **A reachable plane is not a loaded model.** The plane can answer on its port while weights are still loading.
- **Being sovereign doesn't make a model accurate.** This page describes where inference runs, not how good its answers are. The checks on model output are on **Structured output** and **Agents & oversight**.
