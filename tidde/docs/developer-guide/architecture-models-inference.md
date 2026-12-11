---
type: Architecture
title: "Models & inference"
description: "Everything on the model plane is sovereign: the platform serves its own models, and there is no hosted-model path. The model cards name the open base models in use."
tags: [tidde, developer, architecture-models]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Architecture & Models"
x-runink-order: 1
resource: "https://docs.runink.org/tidde/developer-guide/architecture-models-inference/"
---

# Models & inference

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Everything on the model plane is **sovereign**: the platform serves its own models, and there is no
hosted-model path. mistral.rs is the only engine for language, vision and speech-to-text models
. The model cards name the open base models in use.

The servers and what they serve are under Fleet › Clusters; each agent's resolved model (agent
setting, router tier, backend, adapter, model card, server) is on `GET /api/agent-models`.

## Tiers

Every request names a tier in its `model` field. The router accepts these tier names and aliases:

| Tier | `model` values | Served by |
| --- | --- | --- |
| general | anything not matched below | `Qwen3.8-27B` |
| coder | `coder`, `code`, `qwen3-coder…` | the same `Qwen3.8-27B` process as general |
| vision | `vision`, `vl`, `vlm`, `multimodal` | the same `Qwen3.8-27B` process |
| embedding | `embedding`, `embed` | `Qwen3-Embedding-0.6B` |
| reranker | `reranker`, `rerank` | `Qwen3-Reranker-0.6B` |
| guard | `guard`, `safety`, `moderation` | `Qwen3Guard-Gen-0.6B` |
| stt | `voxtral`, `stt`, `audio` | `Voxtral-Mini-4B-Realtime-2602` |
| imagegen | `imagegen`, `image`, `images` | Z-Image-Turbo (GGUF) through stable-diffusion.cpp |
| fast | `fast` | an optional small chat tier, answered only where a backend is configured |

Sources: tier names `river-rs` model router `classify`; models `river-payload/models.lock` and
`river-payload/models.tiers`; engines `docs/inference/placement.md`. Text-to-speech (Chatterbox and
Kokoro, ONNX) and the claim checker (an NLI cross-encoder) are separate services, not router tiers.

Each tier is served by an inference server outside the cluster or on the cluster itself, per
deployment. When a server cannot be reached, its tiers answer **503** with `Retry-After`. Embedding,
stt, vision, imagegen, reranker, guard and fast never fall back to another tier.

## Model cards

`GET /api/models` (session-gated) returns one row per serving tier: the reviewed model card
(provenance, licence, intended use, known limits, evaluation evidence) joined with its live state and
a health verdict. A tier is `healthy` only if it is deployed, ready, not just OOM-killed, **and**
running what its card names; a tier that serves from the wrong weights is `mismatch`. The other
verdicts are `unknown`, `not-deployed`, `down`, `degraded` and `scaled-to-zero`
(`grpc/operators/tidde/internal/console/models.go`).

Usage is reported only as far as it exists. Token use comes from the app agents' own health reports
(latest per app and agent, cumulative since that agent's process started), and anything nobody
exports appears as `unmeasured[]`.

`GET /api/inference` returns the plane as deployed: engine, model, quantization, context window,
requests and limits, live memory and CPU, restarts and last termination, plus the persisted
benchmark. Live usage is **absent, not zero**, when no metrics source is available.
`GET /api/inference/hosts` lists host, tiers and model, live.

## Calling the plane

Callers use one chat-completions-compatible front door. What a caller can rely on:

- **Work waits rather than fails.** Each backend has one admission queue with a bounded depth and a bounded wait. When it cannot be served in time, the router answers **503** with `Retry-After`. The defaults are one request at a time, a queue of 32, a 15 minute wait and a 30 second `Retry-After`; the deployment manifest sets them per tier (`grpc/infrastructure/apps/onhost/12-model-router.yaml`).
- **A caller that leaves takes its work with it.** A disconnect while queued or while running is counted separately (`client_disconnected`, `queued` and `inflight_aborted`) and the slot goes to someone still waiting.
- **A caller can say how long it will wait.** Send `X-Timeout-Ms` or `X-Request-Deadline`; work is never queued past that deadline, and a request that cannot be served inside it is refused up front with a 503 naming the deadline.
- **People are served ahead of background work.** A request sent with `X-Runink-Priority: interactive` by a verified platform caller goes ahead of agents and schedulers. The interactive lane is open only when the router has its identity key (`TIDDE_ROUTER_IDENTITY_KEY`); without it every request is background.
- `GET /status` reports, per backend, the queue, the wait it can promise and the disconnect counts. `GET /health` reports liveness.

The router's configuration lives in the deployment manifest. Its readiness, with the engine health of
the general, guard and reranker tiers, is on `GET /api/model-readiness`; its queues and the tiers'
measured decode rate are on `GET /api/dataex/tasks`.
