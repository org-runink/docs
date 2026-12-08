---
type: Architecture
title: "Inference Tiering, Placement, Adapters & Serving Runbooks"
description: "Sovereign AI inference operations in TIDDE: tiering, GPU placement, LoRA adapters, ImageGend, Voice/Lipsync Vulkan acceleration, and re-embedding runbooks."
tags: [tidde, inference, tiering, placement, lora, vulkan, mistralrs]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: developer-guide
x-runink-order: 10
related:
  - /tidde/developer-guide/models-and-inference
  - /tidde/developer-guide/architecture
---

# Inference Tiering, Placement, Adapters & Serving Runbooks

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Configure and operate TIDDE's sovereign inference plane: tiering, GPU placement, LoRA adapter routing, image generation, voice and lip-sync, and vector re-embedding. TIDDE never calls a third-party AI: every model below is served by TIDDE's own engines.

Source of truth is the manifests, not this page: `grpc/infrastructure/apps/_shared/inference/*` (the tiers), `river-payload/models.lock` and `river-payload/models.tiers` (what the Server medium carries), and `grpc/infrastructure/apps/onhost/12-model-router.yaml` (the router). Where this page and a manifest disagree, the manifest wins.

## Inference Tiering

A small **model router** dispatches each chat-completions-compatible request to a tier-specific engine by the request's `model` field (or its path), queues it per tier, and meters it. The router is the Rust `modelrouter` crate of river-rs (`grpc/infrastructure/apps/onhost/12-model-router.yaml`). The text engines are mistral.rs.

```
caller "model": <tier token>
        │
        ▼
model-router ── by model ──▶  general   (also coder and vision on the Server medium)
(admission, queue,            reranker
 metering)                    guard
                              embedding
                              voxtral (speech-to-text)
                              imagegen  (when a backend is configured)
                              fast      (on-host plane only)
```

The tier tokens, from `classify` in river-rs `crates/modelrouter/src/router.rs`:

| Tier | Tokens |
|---|---|
| coder | `coder`, `code`, any `qwen3-coder*` |
| vision | `vision`, `vl`, `vlm`, `multimodal`, or a model id containing a `vl`, `vlm` or `llava` token |
| embedding | `embedding`, `embed` (and the `/v1/embeddings` path) |
| voxtral | `voxtral`, `stt`, `audio` |
| imagegen | `imagegen`, `image`, `images`, `qwen-image` |
| reranker | `reranker`, `rerank` |
| guard | `guard`, `safety`, `moderation` |
| fast | `fast` |
| general | anything else, including `default` |

**Fallbacks.** A coder request falls back to the general backend when no coder backend is configured. Every other tier is a hard error when unconfigured (`no_fallback`): a text model answering an image or audio request with HTTP 200 is worse than a failure.

**Admission.** The router keeps one admission queue per tier in its own process, so there is exactly one router replica (`onhost/12-model-router.yaml`). `CONCURRENCY_<TIER>` sets how many requests a tier takes at once: 1 for general, coder, vision, embedding, voxtral and imagegen, 2 for reranker and guard. `STREAM_UPGRADE_TIERS=general,coder` turns non-streaming calls into upstream streams so the engine's stall watchdog covers them, and `UPSTREAM_HEADER_TIMEOUT` is `20m`.

**Scale from zero.** On the Server medium the general engine sits at 0 replicas behind an `inference-activator` (`MIN_REPLICAS=0`, `MAX_REPLICAS=1`): the first request wakes the engine and waits through the cold start; the engine scales back to 0 after `IDLE_TIMEOUT` (`15m`). The cold-start allowance is `COLD_START_TIMEOUT=45m` because the model is quantized at load (`_shared/inference/standalone/activator.yaml`). The namespace `ResourceQuota` (`overlays/k0s-standalone/quota.yaml`, `requests.memory: 71Gi`) makes the API server refuse a pod that would not fit, instead of letting the kernel OOM-kill a neighbour.

## Components

The Server medium (`overlays/k0s-standalone`) applies these:

| Piece | Path | Notes |
|---|---|---|
| Router | `onhost/12-model-router.yaml` | one replica; streams SSE; `GET /health`, `GET /status`, `GET /adapters/lock` |
| General, coder and vision | `_shared/inference/standalone` (Services `inference`, `inference-engine`; the doors `inference-coder` and `inference-vision` select the same activator) | one Qwen3.8-27B process, `serve multimodal`, `--isq q4k --cpu`, `--max-seq-len 32768`, a forced no-think chat template, `--max-seqs 2`, `--prefix-cache-n 1`; requests 8 CPU and 48Gi, limits 12 CPU and 56Gi |
| Image generation | `_shared/inference/imagegend` (Service `imagegend`, port 5007) | its own door with per-caller keys, not behind the router; see **ImageGend** below |
| Reranker | `_shared/inference/reranker` (`inference-reranker`) | Qwen3-Reranker-0.6B, `--isq q8_0`; scores P(yes) against P(no) |
| Guard | `_shared/inference/guard` (`inference-guard`) | Qwen3Guard-Gen-0.6B, `--isq q8_0`; warm |
| Embedding | `_shared/inference/embed` (`inference-embed`, alias `face-embed`) | Qwen3-Embedding-0.6B, native 1024 dimensions; clients cut to 768 |
| Speech-to-text | `_shared/inference/voice` (`inference-voice`) | Voxtral-Mini-4B-Realtime-2602, `--isq q4k --cpu`; warm |
| Text-to-speech | `_shared/inference/calling` (Deployment `ttsd`, Service `ttsd:5005`) | Chatterbox and Kokoro on ONNX Runtime (CPU) |
| Lip-sync | `_shared/inference/lipsyncd` (`lipsyncd`, port 5006) | see [Voice and lip-sync](/tidde/admin-guide/connectors-voice-and-controlplane) |
| Claim checker | `_shared/inference/claimcheck` | a small NLI model on ONNX Runtime (CPU); a flag, never verification |

Callers send the tier token; the router rewrites `model` to `default`, the one name mistral.rs accepts whatever it loaded. All engines run with `HF_HUB_OFFLINE=1`.

The older k0s overlay (`overlays/k0s`) still describes separate brain, coder and vision engines (Qwen3.6-35B-A3B, a Qwen3.8-27B UQFF coder and Qwen3-VL-8B). The Server medium replaced them with the single 27B process.

## Where the weights come from

The Server ISO carries every file in `river-payload/models.lock` exactly as it is served. The installer unpacks and verifies them into `/var/lib/tidde/models/shared`. The roles in the lock are `general`, `imagegen`, `reranker`, `guard`, `embedding`, `stt`, `tts` and `claimcheck`. Nothing is converted on the node and nothing is fetched at run time. `tidde models` is the CLI for the lock: `check`, `pin-gated`, `convert` (the documented one-shot fallback for quantizing a model yourself), `rows`, `fetch` and `adapters` (`grpc/internal/cli/models*.go`).

## Local verification

- Router: in river-rs, `cargo test -p modelrouter` (routing, no-fallback tiers, admission, metering, adapters).
- Image service: in river-rs, `cargo test -p imagegend`.
- The model lock and the fallback converter: `go test ./internal/models/` in `grpc` (the Go CLI is frozen but still builds the `tidde` command).

## Model Placement Strategy

There are two serving shapes. Both are reached through the same router.

**On-host plane.** The engines run as host-level rootless podman units on a GPU host outside the cluster. The in-cluster router reaches them through `servefwd` (`grpc/cmd/servefwd`, `onhost/13-servefwd.yaml`), which holds the bearer token. `BACKEND_<TIER>` in the router manifest names each engine's address, one port per tier. GPU media services (imagegend, lipsyncd) publish on the cluster bridge address (`<cluster-bridge-address>`) and pods reach them through a selector-less Service and Endpoints (`cmd/imagegend/gx10-host/imagegend-service.yaml`).

**Server medium.** The tiers are in-cluster k0s Deployments from the `overlays/k0s-standalone` overlay, shipped on the Runink Server medium. The engine is mistral.rs on CPU (`mistralrs:cpu-0.9.4-pc1`, v0.9.4 with a CPU prefix-cache eviction patch); the embedding tier uses `mistralrs:cpu-0.9.2`. Speculative decoding needs paged attention, which mistral.rs has only on CUDA, so no CPU tier uses it. imagegend is the only GPU workload.

| Tier | Model | Engine and quantization (Server medium) | Manifest |
|---|---|---|---|
| general, coder, vision | Qwen/Qwen3.8-27B (bf16 safetensors on the medium) | mistral.rs CPU, ISQ q4k at load | `standalone/deployment.yaml` |
| guard | Qwen3Guard-Gen-0.6B | mistral.rs CPU, ISQ q8_0, `--max-seq-len 4096` | `guard/deployment.yaml` |
| reranker | Qwen3-Reranker-0.6B | mistral.rs CPU, ISQ q8_0 | `reranker/deployment.yaml` |
| embedding | Qwen3-Embedding-0.6B | mistral.rs 0.9.2 CPU, `embedding --format plain` | `embed/deployment.yaml` |
| speech-to-text | Voxtral-Mini-4B-Realtime-2602 | mistral.rs CPU, ISQ q4k | `voice/deployment.yaml` |
| image generation | Z-Image-Turbo set | stable-diffusion.cpp on Vulkan | `imagegend/deployment.yaml` |
| lip-sync | Ditto set | ONNX Runtime, CPU provider | `overlays/k0s-standalone-lipsyncd` |
| text-to-speech | Chatterbox and Kokoro | ONNX Runtime, CPU | `calling/deployment.yaml` |

On the Server medium the router sends general, coder and vision to one URL, because the router queues per backend URL and three URLs for one CPU engine would let three requests run at once (`onhost/standalone/model-router/local-backends.yaml`). The medium has no fast tier. The on-host plane names a warm small model as a **fast fallback** (`BACKEND_FAST`): it answers general and coder requests when the large model is unreachable and marks the response `X-Runink-Fallback`; a caller that must not be degraded sends `X-Runink-No-Degrade: 1` and gets `503` with `Retry-After` instead. Vision never falls back (`onhost/12-model-router.yaml`).

### Known gaps

- Nothing on the Server medium has measured throughput. The 27B's quantize-at-load peak memory is recorded as not measured in `river-payload/models.tiers`; measure it before planning a node below 128 GB.
- The on-host router manifest's `BACKEND_IMAGEGEN` still names a Service (`inference-imagegen`) that does not exist; callers reach imagegend directly.
- There is no shared lock across lipsyncd and imagegend: both yield to the router and rest on a duty cycle, but can burst together.

## LoRA & Domain Adapters

Status: **built, off, no adapter shipped.** `river-payload/adapters.lock` has no rows. The router selects adapters per request and says why it did or did not; the engines run dynamic LoRA only once the opt-in component (`_shared/inference/adapters`) is enabled.

mistral.rs supports one dynamic LoRA adapter per request over a quantized base (`--enable-lora --lora-max-bytes N`; runtime load with `POST /v1/load_lora_adapter`, which needs `MISTRALRS_ALLOW_RUNTIME_LORA_UPDATING=1` and `MISTRALRS_LORA_ADAPTER_ROOT`). The component sets `--lora-max-bytes 4294967296` (4 GiB per tier). Adapter memory behaviour has not been measured on the 27B tier.

### The router contract

- `model` stays a tier token.
- Adapter selection, first match wins: the body field `"adapter": "<name>"` (`"none"` means base), else the header `X-Runink-Agent: <app>/<agent>` looked up in the embedded `agents.map` (`river-payload/agents.map`; a bare `<agent>` takes its app from the request's verified billing claim).
- Allowlist: the embedded `adapters.lock`, byte-identical to `river-payload/adapters.lock`.
- A mapped agent gets its adapter only when its request already asks the adapter's base tier. An explicit adapter moves an unspecified or general request to its base tier.
- If the engine refuses the alias, the router retries the same request on the base and loads the adapter in the background.
- Every response carries `X-Runink-Adapter: <name>|none`, and when `none`, `X-Runink-Adapter-Reason`: `no-agent`, `unmapped`, `mapped-none`, `requested-none`, `invalid`, `not-shipped`, `tier-mismatch`, `tier-fallback` or `not-loaded`. A backend's own copy is never relayed.
- `GET /status` reports the adapters and the lock in service; `GET /adapters/lock` returns the active lock.

### The lock and the files

`river-payload/adapters.lock` has five rows per adapter: the PEFT config, the weights, `run_manifest.json`, `SHA256SUMS` and `SHA256SUMS.sig` (signed offline with the release key). Each row carries sha256 and resident bytes; `dest` is `adapters/<adapter>/<run>/<file>` under the node's model store.

```sh
tidde models adapters rows <run dir>                       # print lock rows for a fetched, signed run
tidde models adapters check                                # completeness and per-tier budget
tidde models adapters verify --root <store> --keyring <release key>   # sha256 and gpgv
tidde models adapters render --out <store>/adapters        # per-tier .sha256 files
```

### The runtime lock and its two signers

On a TIDDE-operated cluster the router also reads `ADAPTERS_LOCK_DIR` (polled every `ADAPTERS_LOCK_POLL`, default 15 s) and swaps to a new set only when it is signed:

- the release key: `adapters.lock.asc`, a detached OpenPGP signature over `adapters.lock`. Always trusted.
- the TIDDE promotion key (ed25519): `adapters.lock.sig` over the digests of `adapters.lock` and `candidates.lock`. Trusted only with `ADAPTERS_TRUST_TIDE=true` and a public key at `ADAPTERS_TIDE_PUBKEY_FILE`; off by default.

Anything else is refused and logged. A candidate in `candidates.lock` is served only to a request that names it with `X-Runink-Candidate-Eval: 1`. A TIDDE lock has four rows per adapter (the signature over the lock pins every file), so `tidde models adapters check` applies to the shipped lock only.

### Enabling

`_shared/inference/adapters` is a kustomize Component: it adds `--enable-lora --lora-max-bytes 4294967296` and the runtime-load environment, and a fail-closed `verify-adapters` init container (`sha256sum -c <tier>.sha256`). Add it to an overlay's `components:` only after loading the engine with it and no adapter, loading one adapter, and passing the evaluation gate against the quantized model the node actually serves.

### Agent to adapter

`river-payload/agents.map` is the one table. TIDDE's own callers send their identity (every harness agent as `core/<agent>`; the console Ask as `core/ask-intelligence` and `core/ask-dataex`; control-plane chat as `core/chat`). FACE, PULSE, LUNA and TIDDE Studio send `X-Runink-Agent` themselves.

## ImageGend Serving Runbook

`imagegend` is TIDDE's shared still-image service: a text prompt in, one PNG out, synthetic and marked as such (`grpc/cmd/imagegend/README.md`). It wraps a stable-diffusion.cpp `sd-cli` child process that is never exposed. The Go front is in `grpc/cmd/imagegend`; the same routes are served by the Rust crate `imagegend` in river-rs.

| Host | Target | How it runs | Door |
|---|---|---|---|
| NVIDIA arm64 host | `cuda` | rootless podman unit on the host, GPU through CDI (`gx10-host/`) | `imagegend.inference.svc:5007` through a selector-less Service and Endpoints |
| AMD x86_64 APU (Server medium) | `vulkan` | warm Deployment in `inference`, not privileged | `imagegend.inference.svc:5007`, a plain Service |

### HTTP contract

Every route except `/healthz` needs `Authorization: Bearer <caller key>`.

| Route | Meaning |
|---|---|
| `GET /healthz` | 200 `{status:ok, model}`; 503 until the model files verify, the backend is ready and the classifier is loaded. No auth |
| `POST /v1/images` | JSON `{prompt, negative_prompt?, width, height, steps?, seed?, account_ref}` returns `202 {job_id}` |
| `GET /v1/images/{job_id}` | `{job_id, state, reason_code?, width, height, sha256?, mime?}`; `state` is `queued`, `running`, `done`, `failed` or `refused` |
| `GET /v1/images/{job_id}/data` | the PNG when `done`; `409 not_ready` otherwise |
| `DELETE /v1/images/{job_id}` | cancel and delete everything now: 204 |
| `GET /metrics` | Prometheus text, counts only |

Limits: `width` and `height` multiples of 64 within 256 to 1536; `prompt` 1 to 1000 characters; `steps` 1 to 12 (default 8); `account_ref` 1 to 128 characters of `[A-Za-z0-9._:-]`, an opaque value chosen by the caller. Unknown JSON fields are refused. Jobs expire 1 hour after creation. Errors are `{"error": "<closed code>", "message": "<fixed text>"}`: `400 invalid_request`, `401 unauthorized`, `404 not_found` (also another caller's job), `413`, `415`, `429 busy` (with `Retry-After`), `503 model_unavailable` or `unavailable`.

What a job goes through: one worker, with waiting jobs served round-robin across accounts (`IMAGEGEND_QUEUE` 8, `IMAGEGEND_ACCOUNT_QUEUE` 2); a GPU duty cycle (`IMAGEGEND_DUTY`, default 0.25) with a yield while the router reports load; one `sd-cli` process per image with a per-job timeout (`IMAGEGEND_SD_TIMEOUT`, 5 minutes); a ViT NSFW classifier on the output (nudity only, not other harms: it is one layer beside the caller's prompt screen); and a provenance mark (`ai-generated: yes`, `ai-model`, and an IPTC `trainedAlgorithmicMedia` XMP block). Prompts and images are never logged.

### Caller keys

One file per caller in `IMAGEGEND_CALLER_KEYS_DIR` (default `/etc/runink/imagegend-caller-keys`); the file name is the caller's identity, and a caller never sees another caller's jobs. An empty or unreadable directory refuses everything. The tidde-operator mints the keys (`provisioner/imagegendkeys.go`, kid `pulse`) and mounts a caller's own key at `/etc/runink/imagegend-caller/<kid>`. On a host unit you create the key files yourself:

```sh
umask 077
mkdir -p ~/imagegend-caller-keys
head -c 32 /dev/urandom | base64 -w0 > ~/imagegend-caller-keys/pulse
```

Rotation: write the new key, keep the old text in `pulse.previous` until the caller has the new one, then restart the unit and delete the `.previous` file.

### Models

Models are named in a manifest (`IMAGEGEND_MODEL_MANIFEST`; example `grpc/cmd/imagegend/gx10-host/models.manifest.json`): `{"files":[{"name","url","sha256","size"}]}`. At start the service verifies the size and sha256 of every file the profile loads and stays not-ready if one is missing or altered. **The service never downloads anything.** `imagegend fetch-models -manifest F -dir D [-only a,b]` downloads over https, resumes a partial file, verifies before the rename and deletes a partial that fails. Profiles (`IMAGEGEND_MODEL`): `z-image-turbo` (primary: `z_image_turbo-Q8_0.gguf`, Qwen3-4B Q4_K_M, the FLUX `ae.safetensors` VAE) and `flux-schnell` (fallback). On the Server medium the four primary files are the `imagegen` rows of `river-payload/models.lock`.

### Install on a GPU host (rootless podman unit)

1. Build the image from a clean checkout, tagged with the commit, with the CUDA architecture of your GPU (`nvidia-smi --query-gpu=compute_cap --format=csv`):

```sh
TAG=arm64-$(git rev-parse --short=8 HEAD)
podman build --target cuda --build-arg CUDA_ARCHS=<compute-cap-without-dot> \
  -t localhost/runink/imagegend:$TAG -f grpc/cmd/imagegend/Dockerfile .
```

2. Fetch the models once, in the image, so the same code and manifest are used that the service verifies against:

```sh
mkdir -p ~/imagegen-models/imagegend
cp grpc/cmd/imagegend/gx10-host/models.manifest.json ~/imagegen-models/models.manifest.json
podman run --rm --pull=never --userns=keep-id:uid=65532,gid=65532 --user 65532:65532 \
  -v ~/imagegen-models/imagegend:/models:rw -v ~/imagegen-models/models.manifest.json:/m.json:ro \
  localhost/runink/imagegend:$TAG fetch-models -manifest /m.json -dir /models \
  -only diffusion_models/z_image_turbo-Q8_0.gguf,text_encoders/Qwen3-4B-Instruct-2507-Q4_K_M.gguf,vae/ae.safetensors,clf/model_int8.onnx
```

3. Install the unit. It publishes on the cluster bridge address, so put that address in the unit's `-p <cluster-bridge-address>:5007:5007` line and in the Endpoints object (`gx10-host/imagegend-service.yaml`) before applying:

```sh
cp grpc/cmd/imagegend/gx10-host/imagegend.service ~/.config/systemd/user/imagegend.service
sed -i "s/REPLACE_WITH_BUILD_TAG/${TAG#arm64-}/" ~/.config/systemd/user/imagegend.service
systemctl --user daemon-reload && systemctl --user enable --now imagegend
journalctl --user -u imagegend -n 30 --no-pager
kubectl apply -f grpc/cmd/imagegend/gx10-host/imagegend-service.yaml
```

The log must say the model files were verified against the manifest. While they verify, `/healthz` answers 503 `model_unavailable`; that is intended.

4. Verify from the host. `<inference-host>` is the address the service listens on; the key stays in the file and nothing is printed:

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://<inference-host>:5007/healthz                  # 200
curl -s -o /dev/null -w '%{http_code}\n' -X POST http://<inference-host>:5007/v1/images        # 401 (no key)
KEY=$(cat ~/imagegend-caller-keys/pulse)
JOB=$(curl -s -H "Authorization: Bearer $KEY" -H 'Content-Type: application/json' \
  http://<inference-host>:5007/v1/images \
  -d '{"prompt":"a red bicycle leaning on a brick wall, soft morning light, no text","width":512,"height":512,"account_ref":"smoke-test-0001"}' \
  | sed 's/.*"job_id":"\([^"]*\)".*/\1/')
until curl -s -H "Authorization: Bearer $KEY" http://<inference-host>:5007/v1/images/$JOB \
  | grep -qE '"state":"(done|failed|refused)"'; do sleep 2; done
curl -s -H "Authorization: Bearer $KEY" http://<inference-host>:5007/v1/images/$JOB            # state done, sha256, mime
curl -s -H "Authorization: Bearer $KEY" http://<inference-host>:5007/v1/images/$JOB/data -o smoke.png
sha256sum smoke.png                                                                            # equals the status sha256
curl -s -X DELETE -H "Authorization: Bearer $KEY" -w '%{http_code}\n' http://<inference-host>:5007/v1/images/$JOB   # 204
curl -s -H "Authorization: Bearer $KEY" http://<inference-host>:5007/metrics | head -20
```

Also check from a pod in the `inference` namespace that `http://imagegend.inference.svc:5007/healthz` answers, which proves the Endpoints work.

### Configuration

| Variable | Default | Meaning |
|---|---|---|
| `IMAGEGEND_ADDR` | `[::]:5007` | listen address |
| `IMAGEGEND_CALLER_KEYS_DIR` | `/etc/runink/imagegend-caller-keys` | caller keys |
| `IMAGEGEND_ENABLED` | `true` | kill switch: `false` answers 503 `unavailable` on submit |
| `IMAGEGEND_BACKEND` | `sdcpp` | `sdcpp` or `fake` (tests and local development) |
| `IMAGEGEND_MODEL` | `z-image-turbo` | profile |
| `IMAGEGEND_MODEL_DIR`, `IMAGEGEND_MODEL_MANIFEST` | `/models`, required for `sdcpp` | model store and its pins |
| `IMAGEGEND_SD_TIMEOUT` | `5m` | per image |
| `IMAGEGEND_SD_PROMPT_FILE_FLAG` | unset | prompt-file option of the pinned `sd-cli` (`--prompt-file`) |
| `IMAGEGEND_SD_EXTRA_ARGS` | unset | extra `sd-cli` flags |
| `IMAGEGEND_REQUIRE_CLASSIFIER` | `true` | refuse jobs when the classifier cannot run |
| `IMAGEGEND_QUEUE`, `IMAGEGEND_ACCOUNT_QUEUE` | `8`, `2` | queue caps |
| `IMAGEGEND_MAX_STEPS`, `IMAGEGEND_MAX_PIXELS` | `12`, `2359296` | hard caps |
| `IMAGEGEND_TTL` | `1h` | result lifetime (at most 1h) |
| `IMAGEGEND_JOB_TIMEOUT` | `15m` | whole job including a yield wait |
| `IMAGEGEND_SPOOL_DIR`, `IMAGEGEND_SPOOL_MAX_MB` | `/spool`, `256` | results |
| `IMAGEGEND_DUTY` | `0.25` | GPU duty cycle (0.05 to 1) |
| `IMAGEGEND_YIELD_URL`, `_YIELD_BACKENDS`, `_YIELD_THRESHOLD`, `_YIELD_POLL`, `_YIELD_MAX_WAIT` | probe off | yield to the router's load |

Kill switch: `IMAGEGEND_ENABLED=false` and a restart. To switch to the fallback model set `IMAGEGEND_MODEL=flux-schnell` (fetch its files first) and restart; the provenance model id changes with it.

### Rollback

```sh
systemctl --user disable --now imagegend
rm ~/.config/systemd/user/imagegend.service && systemctl --user daemon-reload
kubectl delete -f grpc/cmd/imagegend/gx10-host/imagegend-service.yaml
```

Turn off whatever calls the service first so nothing dials a missing door. imagegend keeps no state across a restart: results live in a tmpfs for at most an hour.

### On the Server medium

The service is a warm pod (`_shared/inference/imagegend/`: Deployment, Service `imagegend` on 5007, NetworkPolicy, models manifest ConfigMap), part of `overlays/k0s-standalone`, running the `vulkan` image target. It is **not privileged and not root**: it requests the extended resource `runink.org/dri`, which the in-repo `dri-device-plugin` DaemonSet advertises, so the kubelet hands it the render node (`/dev/dri/renderD*`). Requests are 2 CPU and 6Gi; limits 8 CPU and 16Gi. The operator mints the caller keys.

Measured so far: one 512 by 512, 8-step image took about 60 seconds end to end on an AMD integrated GPU (Vulkan, RADV) outside the target hardware. Time, memory, the unified-memory split, 1024 px, and a second job behind the first are not measured on the target.

## Voice and lip-sync

### lipsyncd

`grpc/cmd/lipsyncd` turns one portrait photo and one speech recording into a short MP4 of that face speaking it. It is a separate service because the model runs through ONNX Runtime over cgo. Port 5006, a bearer key per caller, one job at a time, models on a host path.

| Route | |
|---|---|
| `GET /healthz` | 200 `{status, runner, provider}` when ready; 503 `model_unavailable` or `gpu_unavailable`. No auth |
| `POST /v1/lipsync/jobs` | multipart `image` (JPEG or PNG, one face, up to 8 MB), `audio` (WAV 16-bit PCM, 16 to 48 kHz, up to 120 s), optional `options` JSON; returns `202 {job_id, state, queue_position}` |
| `GET /v1/lipsync/jobs/{id}` | state `queued`, `running`, `done`, `failed` or `cancelled`, with progress, stage and `eta_seconds` |
| `GET /v1/lipsync/jobs/{id}/result` | `video/mp4` (H.264 and AAC); `409 not_ready` until done |
| `DELETE /v1/lipsync/jobs/{id}` | cancel and delete: 204 |
| `GET /metrics` | counts only; needs a key |

On the Server medium lipsyncd runs on the CPU provider (`overlays/k0s-standalone-lipsyncd`, `lipsyncd-evo-cpu`). Its models are not in `river-payload/models.lock`: they are read from a node directory (`/var/lib/tidde/models/shared/lipsync`) and each file is verified by size and sha256 inside the binary. Speed on that hardware is not measured; `lipsyncd bench` measures it and `LIPSYNCD_EST_FPS` carries the result.

### ttsd

`grpc/cmd/ttsd` serves `POST /v1/audio/speech` (standard speech-API body; `engine` is `chatterbox` or `kokoro`; returns 24 kHz 16-bit mono WAV, or streamed PCM), `POST /v1/podcast`, `GET /v1/voices`, `GET /v1/status` and `GET /healthz`, on port 5005. Custom voices from a caller's reference clip (`POST /v1/voices/conditioned`) are off unless `TTSD_CUSTOM_VOICES` is set. The settings that change voice quality (`TTSD_MULTILINGUAL_DECODER`, `TTSD_DECODER_PROMPT_SECONDS`, `TTSD_STREAM_CHUNK_TOKENS`, `TTSD_LM_VARIANT`) are off by default and documented in `grpc/cmd/ttsd/README.md`; listen to `ttsd samples` before turning any on. Concurrency is `TTSD_CONCURRENCY` and a per-engine `TTSD_CONCURRENCY_<ENGINE>`.

### Vulkan on the Server medium

The only workload that uses the GPU on the Server medium is imagegend. ttsd and lipsyncd are ONNX Runtime CPU builds, and the mistral.rs engines run with `--cpu`. Nothing about GPU speed on the Server medium is measured.

## Vector Re-Embed Runbook

Status: written, not run. Read it before changing an embedding model or format on an installation that already holds vectors.

**Changing the embedding tier and re-embedding are one maintenance window.** The embed tier serves Qwen3-Embedding-0.6B (`_shared/inference/embed`), replacing nomic. On an installation that already holds vectors (an application's knowledge index, memory or grounding index), rolling the tier without re-embedding leaves old vectors in an index that is now queried with different ones: nothing errors, retrieval just stops matching. A fresh install from the Server ISO holds no vectors and needs none of this.

### The mechanism: a new index per vector space

Every consumer names its index after the vector space it holds: the model's instruction format plus the dimension (`Format.Space(dim)` in `store/corpus/format.go`, for example `qwen3-embedding-d768`). A re-embed never rewrites an index in place:

1. Build the new index under its new name from the source of truth, embedding every document with `Format.Apply(PurposeDocument, text)`.
2. Switch readers to the new name; queries use `Format.Apply(PurposeQuery, text)`.
3. Keep the old index untouched as the rollback copy until the new one is verified, then delete it.

A reader can therefore never search an index with the wrong format, because the two live under different names. The first start under a new format finds an empty index and must rebuild it, so plan the rebuild.

The format is chosen by `EMBEDDING_FORMAT` (`store/corpus/format.go`; `qwen3-embedding` and `nomic-v1.5` are registered). The embedding tier answers 1024 dimensions and every client cuts to 768 (`Format.Fit`), so index shapes do not change; only the contents do.

### Before you start

- The embed tier serves Qwen3-Embedding-0.6B and its files are on the node, verified.
- Every consumer applies the `Format` from `EMBEDDING_FORMAT` and names its index with `Format.Space(dim)`. A consumer that has not adopted it must not be re-embedded: it would build the new index from raw text again.
- `EMBEDDING_FORMAT=qwen3-embedding` is set wherever `EMBEDDING_URL` is set. TIDDE projects it into FACE pods; other apps must read it themselves.
- The object store holds a backup of every tenant's index prefixes (the old indexes are the rollback copy).
- There is disk for two copies: each rebuilt index briefly exists twice.

### Steps

The embed tier is CPU-bound and shares cores with the text plane, so run one consumer at a time, off-peak.

1. Measure the rate: embed 100 representative chunks and time it, then multiply by each index's document count.
2. Rebuild each index under its new name. An embedding error must stop the rebuild, never skip a document. Compare the new index's document count with the old one's; they must be equal.
3. Verify retrieval before switching readers: run known queries against the old and the new index; the new one must rank the expected document first at least as often. Stored vectors must be 768-long and unit-norm (the corpus refuses any other length).
4. Switch readers, then retire the old index after a day with no retrieval regression.

### Rollback

Until step 4 finishes, redeploy the previous consumer version; it reads the old index, which is untouched. After step 4 the old index is gone and rolling back means a re-embed in the other direction.

### What this runbook does not do

It does not change the embed tier, does not migrate dimensions, and adds no job manifest. TIDDE's own knowledge search is BM25 and grep over raw text and holds no vectors; the live vector indexes belong to the applications, which rebuild them in process.
