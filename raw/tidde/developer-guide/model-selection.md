---
type: Guide
title: "Model selection"
description: "Which model serves which tier (general, coder, vision, guard, reranker, embedding, speech, image generation), where the pins live, how each file is checksummed, and how adapters fit in."
tags: [tidde, developer, inference, models]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-group: "Architecture & Models"
x-runink-order: 20
resource: "https://docs.runink.org/tidde/docs/developer-guide/model-selection/"
---

# Model selection

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

TIDDE's inference plane serves a small, fixed set of models. This page says which model backs each tier, where the pins are, and how a file is verified. The serving side (router, engines, placement) is in **Inference and serving** and **Architecture: models and inference**; the sources are `docs/inference/model-selection.md`, `docs/inference/placement.md` and `river-payload/models.lock`.

> The tables in `docs/inference/model-selection.md` below its first section are the earlier September release set, kept there as history. The lock file is the source of truth for what ships.

## The tiers

One dense model, **Qwen/Qwen3.8-27B**, serves the general, coder and vision tiers from a single process. Everything else is a small specialist.

| Tier | Model | Notes |
| --- | --- | --- |
| **general**, **coder**, **vision** | Qwen/Qwen3.8-27B (Apache-2.0, dense, multimodal) | one process serves all three; the lock holds the official repository as published, 32 files |
| **guard** | Qwen/Qwen3Guard-Gen-0.6B | safety classification; `--isq q8_0` at load |
| **reranker** | Qwen/Qwen3-Reranker-0.6B | the score is the probability of "yes" against "no" from `logprobs`; `--isq q8_0` at load |
| **embedding** | Qwen/Qwen3-Embedding-0.6B | plain safetensors |
| **stt** | mistralai/Voxtral-Mini-4B-Realtime-2602 | speech to text |
| **tts** | Chatterbox (multilingual and turbo) and Kokoro-82M, ONNX | served by `ttsd`, on CPU |
| **imagegen** | Z-Image-Turbo (Q8_0 GGUF) with a Qwen3-4B-Instruct text encoder, the FLUX autoencoder and an image safety classifier | served by `imagegend` on stable-diffusion.cpp, one job at a time |
| **claimcheck** | cross-encoder/nli-roberta-base (ONNX, int8) | a flag on a claim, never a verification |

All chat, vision, guard, reranker, embedding and speech tiers run on mistral.rs. The pins are `river-payload/models.lock` (100 rows at this revision); the planner's memory costs are `river-payload/models.tiers`.

## How the same model is served in two places

| | GPU inference host | Runink Server medium |
| --- | --- | --- |
| Engine | mistral.rs with CUDA | mistral.rs CPU image |
| Weights | the 27B as a pre-quantised q4k file with its multi-token-prediction head merged in | the bf16 safetensors from the lock, quantised in place (`--isq q4k`) at load |
| Decode | served with `--mtp --mtp-n-predict 3`; measured 20.7 to 32.4 tokens per second on a single stream, against 13.0 without it | not measured on a Server medium yet; multi-token prediction needs paged attention and cannot run on CPU |
| Concurrency | `--max-seqs 4` | `--max-seqs 2`, scale from zero behind the activator |
| Image generation | CUDA | Vulkan, in a privileged pod with the GPU device |
| Dynamic LoRA | off on the 27B (mistral.rs refuses MTP with LoRA) | possible when the opt-in component is on |

The embedding tier stays on mistral.rs 0.9.2 on CPU, because 0.9.4 and later panic on embeddings upstream (`docs/inference/placement.md`). Both sides use the no-think chat template: mistral.rs sends `enable_thinking=true` when a request omits it, and the apps never send `false`.

## The lock file

`river-payload/models.lock` is one file per line, eight columns:

```
role  repo  revision  file  size  sha256  license  dest
```

- `sha256` is the Hugging Face LFS object id (equal to the sha256 of the bytes); small non-LFS files are fetched at the pinned revision and hashed. Sizes come from the tree API. Nothing is typed by hand.
- `dest` is the path under the node's model store, which is mounted read-only into every inference pod.
- The medium carries exactly these files, as published. Nothing is converted at install and nothing is written back to the model store.
- A `#PENDING-GATED` row (a gated repository whose sha256 is still to be read) or a `#PENDING-UQFF` row is refused by the check and by the image build; there are none today.

The `tidde models` command works on the lock (`grpc/internal/cli/models.go`):

| Command | What it does |
| --- | --- |
| `tidde models check` | parses the lock and fails on a malformed or pending row; prints the row count, total size and roles |
| `tidde models pin-gated` | fills a gated repository's pending rows from an authenticated Hugging Face read |
| `tidde models convert` | one-shot: converts official safetensors to a mistral.rs UQFF, run once on a large machine; the documented fallback, not part of install |

The pure logic (the lock formats, the per-tier checksum lists and the fetch plan) is the Rust crate `rust/crates/models`; the download loop, `convert` and `pin-gated` are separate (`rust/crates/models/src/lib.rs`).

## Per-tier checksums

`rust/crates/models/src/adapters.rs` and `grpc/internal/models/` produce a `sha256sum -c` list per tier, so a node can verify exactly the files its tiers need. The console's model cards are held to the lock's list by a test.

## Adapters

Trained LoRA adapters are served per request: the router selects zero or one adapter with the request's `adapter` field, and an unknown alias is an error, never silently the base model. `river-payload/adapters.lock` holds the adapters Runink owns; it has **no rows today**, and an adapter enters it only after it passes the release gate. A candidate under evaluation is selectable only with an explicit adapter field and the candidate-evaluation header, never by an agent's mapping and never in production (`grpc/operators/tidde/internal/selfimprove/promote/promote.go`).

Each adapter run carries five files: `adapter/adapter_config.json`, `adapter/adapter_model.safetensors`, `run_manifest.json`, `SHA256SUMS` and `SHA256SUMS.sig`. Resident adapter memory has a budget of 4 GiB per general or coder tier. The analysis in `docs/inference/adapters.md` was read at an earlier engine version and has not been re-read at the current one. How a promotion is decided is in **Self-improvement memory**.

## Not served

Qwen3.6-35B-A3B, Qwen3-Coder-30B-A3B, Qwen3-VL-8B and Qwen-Image-2512 were earlier tiers and are not in the lock. The lock's header lists the models that are deliberately not served.
