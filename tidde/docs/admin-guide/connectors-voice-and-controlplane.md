---
type: Reference
title: "Connectors, Console Voice & Control Plane Deployment"
description: "Technical reference for TIDDE external connectors, console voice interaction architecture, and control plane deployment."
tags: [tidde, connectors, voice, controlplane]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 95
---
# Connectors, Console Voice & Control Plane Deployment

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

## Connector sync: the shared publication contract

Every application (TIDDE, FACE, PULSE) and any new tool publishes its data-platform connectors (Databricks, Snowflake, sensor gateways and others) the same way, and TIDDE lists and probes all of them. The contract lives in the shared **store** library, `connections/connectorsync`, so nothing is reimplemented per app and **no app depends on TIDDE** to publish.

### Why it exists next to the connection registry

`store/connections` is each app's own registry, held in that app's own sealed root. TIDDE's console reads TIDDE's registry; it cannot, and must not, read another app's. The connectorsync ConfigMap is the one channel through which an app's connections become visible to TIDDE, and it carries only a projection: type, name, the non-secret endpoint, and a **reference** to the Kubernetes Secret that holds the token.

### The contract

An app writes a **ConfigMap** so TIDDE can discover its connectors:

| | |
|---|---|
| name | `<app>-connectors` |
| label | `core.runink.org/connectors=<app>` |
| data key | `connectors.json`, a JSON array of connectors |

A connector carries `type`, `name`, `host`, `keySecret`, `keySecretKey` (optional) and `enabled`, **never the API key**; the key stays in a Kubernetes Secret the connector references. The label, name suffix and data key are a wire contract with already-deployed publishers; the store pins them with a test (`connections/connectorsync/connectorsync.go`, `rust/connections/src/connectorsync.rs` in the store repository).

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: face-connectors
  labels:
    core.runink.org/connectors: face
data:
  connectors.json: |
    [{"type":"databricks","name":"warehouse","host":"https://<workspace-host>",
      "keySecret":"face-databricks","keySecretKey":"token","enabled":true}]
```

### Writing (any app)

- **App backends without a Kubernetes client** use the standard-library in-cluster publisher, `connectorsync/incluster` (`Publish`). It applies the ConfigMap over the Kubernetes REST API with the pod's ServiceAccount (Server-Side Apply, field manager `connectorsync`). The ServiceAccount needs a narrow Role, `configmaps: get, create, update, patch` in the pod's namespace. The publisher is Go; the Rust crate carries the wire contract only and does not port the in-cluster apply.
- **Tools that already have a Kubernetes client** build the same ConfigMap themselves from the name, label and data key above.

### Reading (TIDDE)

The console lists every ConfigMap carrying the label across the cluster, decodes them and merges them, deduplicated by type and name and tagged with the publishing app (`rust/crates/tidde-console/src/s02_connections_store/connectors.rs`, `aggregate_connectors`). A connector's token is read from the Secret it names, looked up in the publishing app's namespace first, then the console's own, then every app's.

- `GET /api/connectors/status` **never dials**. It lists the published connectors and returns the cached result of the last probe; a connector never probed is **not measured**, which is not the same as down.
- `POST /api/connectors/status/refresh` probes every enabled connector once. It is a privileged write: it needs a connection admin (`TIDDE_CONNECTION_ADMINS`) and is audited.
- Probes that speak HTTP (Databricks, Snowflake, the REST systems of record, a sensor gateway or RFID reader given as an http(s) URL) run in the Rust console. The probes that need a raw TCP or TLS socket (MQTT, LLRP, Modbus-TCP, the Postgres and MySQL handshakes) are withheld there and reported as not measured with a stated reason, never as up.
- The Go console also exports `connector.up{connector,type}` through OpenTelemetry (`grpc/operators/tidde/internal/console/connectors.go`); not verified in the Rust console.

TIDDE publishes **its own** connectors too (`POST /api/providers`), so it is a first-class publisher.

### Adding a new app or tool

1. Build your connector list from wherever the tool configures connectors.
2. Publish the ConfigMap on startup and whenever the list changes.

TIDDE picks the app up on the next read; no TIDDE change is needed.

---

## Console voice and reCAPTCHA: enablement runbook

The TIDDE console's Ask TIDDE chat can **speak** its replies and **understand spoken input**, and sign-in can be protected by reCAPTCHA. All voice is **sovereign**: the platform's own `ttsd` (Chatterbox and Kokoro speech) and the Voxtral tier of the model router (transcription), with no external AI (`rust/crates/tidde-console/src/s26_ask_voice/voice.rs`). Everything degrades safely: a voice service with no URL configured answers 503 and the console hides its control; an unconfigured captcha is skipped.

### Moving parts

| Piece | Where | Turns on when |
|---|---|---|
| Speak (TTS) | console `/api/tts` to the `ttsd` Service in the `inference` namespace | `TTSD_URL` is set |
| Listen (STT) | console `/api/stt` to the model router's `voxtral` tier | `VOICE_REMOTE_URL` is set (alias `VOXTRAL_REMOTE_URL`) |
| reCAPTCHA | console sign-in (`/auth/*`) | the site key and one whole key pair are set |

Both engines are the ones FACE and PULSE use, reached over HTTP so the tidde-operator image stays thin: it embeds no model. Transcription goes through the model router (`INFERENCE_REMOTE_URL`, tier token `voxtral`) so it is queued and metered like chat; only with no router is the speech URL dialled directly. The tidde-operator Deployment sets `TTSD_URL`, `TTSD_CALLER_KEY_FILE`, `VOICE_REMOTE_URL` and `CONSOLE_TTS_VOICE` (`grpc/infrastructure/apps/tidde/kustomize/operator/deployment.yaml`). The console sends ttsd its caller key as `Authorization: Bearer <key>`, read from the file on every call; the operator mints the key.

### Enable

1. **Deploy the voice tiers.** `ttsd` and the speech-to-text tier live under `grpc/infrastructure/apps/_shared/inference/{calling,voice}/` and are applied from the shared inference overlay, a separate `kubectl apply -k` from the on-host apps. Confirm with `kubectl -n inference get deploy`. The speech-to-text tier serves Voxtral-Mini-4B-Realtime from the node's model store (`/var/lib/tidde/models/shared/voxtral-mini-4b-realtime-2602/`); it needs the safetensors files there, and no GGUF form loads in mistral.rs (`voice/deployment.yaml`). Where the platform runs the Voxtral tier on a separate inference host instead, the model router reaches it through its `voxtral` backend setting.
2. **Check the pod label.** The `inference` namespace is default-deny, and the voice policies admit by pod **label**, not namespace. The console can reach the tiers only because its pod carries `core.runink.org/app` (the operator Deployment sets it to `core`). Without it every call is refused and reads as "connection refused".
3. **reCAPTCHA (optional).** Add keys to the `tidde-console-secrets` Secret. Two modes: the classic pair `RECAPTCHA_SITE_KEY` + `RECAPTCHA_SECRET_KEY`, or Enterprise, `RECAPTCHA_SITE_KEY` + `RECAPTCHA_API_KEY` + `RECAPTCHA_PROJECT_ID`. The classic pair wins when both are present. `RECAPTCHA_MIN_SCORE` is a value from 0 to 1 (default `0.5`; anything else falls back to the default). Until a whole set is present the challenge is skipped, sign-in still works, and the console and install wizard say bot defence is off (`s00b_auth_tenancy/recaptcha.rs`).

### Verify (live browser)

- Sign in: the invisible reCAPTCHA runs; a low score is refused with "Captcha verification failed. Please try again."
- Open **Ask TIDDE**: the speaker and microphone controls appear when their URL is configured.
- Speaker on, send a message: the reply is spoken (Chatterbox through ttsd; synthesis runs on CPU, so allow seconds per sentence).
- Microphone, say "list instances": the transcript lands in the input (Voxtral).

Failures are shown in the UI rather than swallowed: a blocked autoplay, an unreachable tier and an empty recording each say so.

### Config reference (environment of the tidde-operator)

```text
TTSD_URL              ttsd's speech endpoint, ending /v1/audio/speech
TTSD_CALLER_KEY_FILE  file holding the console's ttsd caller key (read on every call)
VOICE_REMOTE_URL      the model router's address; turns the microphone on
INFERENCE_REMOTE_URL  the model router, used for transcription (tier token "voxtral")
INFERENCE_API_KEY     optional bearer for the inference plane
CONSOLE_TTS_VOICE     a ttsd catalog voice id; empty = the language default (GET /v1/voices lists them)
RECAPTCHA_SITE_KEY / RECAPTCHA_SECRET_KEY / RECAPTCHA_API_KEY / RECAPTCHA_PROJECT_ID   (tidde-console-secrets)
RECAPTCHA_MIN_SCORE   0.5
```

In-cluster URLs take the form `http://<service>.<namespace>.svc.cluster.local:<port>`; the shipped manifest sets them.

### Troubleshooting

- **Microphone or speaker missing.** `/api/me` reports `voiceStt` and `voiceTts` as `false`, meaning the URL is unset. These flags test configuration, not reachability: a set URL pointing at a missing tier shows the control and fails at request time.
- **502 on `/api/tts` or `/api/stt`.** The tier is unreachable. Check the Deployments exist (step 1) and the pod label (step 2); a NetworkPolicy refusal looks exactly like a dead server.
- **503 on `/api/stt` naming the model router.** A clip must go through the router and the router client is not wired in this console, so the call is withheld rather than sent without its billing claim and usage record.
- **A confident but wrong transcript.** Usually a sample-rate mismatch. The console accepts either a RIFF WAV (passed through) or raw 16 kHz mono signed 16-bit little-endian PCM (a WAV header is added). Audio in another rate is decoded at the wrong speed and the model answers with plausible nonsense at HTTP 200. A clip is limited to about 12 minutes.
- **`ttsd` returns 200 but nothing plays.** The console rejects any answer that is not a RIFF/WAVE stream instead of caching it, so this surfaces as a 502 naming the payload.

---

## TIDDE control-plane console: cluster deployment and controls

The console, with its API and gRPC services, is served by the **tidde-operator** Deployment in `tidde-system` (`grpc/infrastructure/apps/tidde/kustomize/operator/`); there is no separate control-plane binary. The console image is built by `tidde-images-build.yml` and the platform is applied with `tidde deploy` (`platform`, `face`, `pulse` or `all`; `--mode onhost` for the node's single-node k0s, `--mode local` for a development cluster).

> **Alignment is not certification.** The manifests below implement controls; none of the compliance frameworks is satisfied by manifests alone. Do not represent a deployment as certified or compliant. See [Compliance Gate, Image Supply Chain, Secure Boot & Privacy](/tidde/admin-guide/compliance-and-supply-chain) Privacy](/tidde/admin-guide/compliance-and-supply-chain).

### What is deployed

| Resource | Purpose |
|---|---|
| `Deployment tidde-operator` | one replica, `Recreate` strategy because it mounts a ReadWriteOnce volume for the connection store; non-root, `allowPrivilegeEscalation: false`, all capabilities dropped, seccomp `RuntimeDefault`; liveness on `/healthz` and readiness on `/readyz` of the manager on port 8081, the readiness including the console |
| `Service tidde-console` | ClusterIP only; port 9090 (HTTP) and 9091 (gRPC, h2c). The Android app and the web edge reach the console through the edge gateway |
| `NetworkPolicy` | `default-deny-ingress` and `allow-same-namespace` for the namespace, plus `allow-ingress-to-console`, which admits external clients arriving through the edge to the console pod: the console is both the public edge's backend and the orchestrator in one pod |
| `ResourceQuota`, `LimitRange`, `PodDisruptionBudget` | resource governance for `tidde-system` (`governance/`) |
| `ClientInstance` CRD, admission policy | the tenant-instance resource the operator reconciles, and the policy that limits what an app instance may change in it |
| Evidence registry | the optional `tidde-evidence-harnesses` ConfigMap and dispatch Secret (see [Compliance Gate, Image Supply Chain, Secure Boot & Privacy](/tidde/admin-guide/compliance-and-supply-chain) Privacy](/tidde/admin-guide/compliance-and-supply-chain)) |

Settings the console needs but the manifest cannot hold (the GitHub App key, sign-in keys and the optional write lists) are keys of Secrets referenced `optional: true`, so the pod starts before they are provisioned.

### Controls implemented

| Control | Mechanism |
|---|---|
| Authentication | a signed session from Google sign-in (or the optional password administrator); with no sign-in method configured the console refuses every privileged write. See [Access and roles](/tidde/admin-guide/access-and-roles) |
| Authorization | each privileged write names a write list; every attempt is audited, whether allowed, failed or refused |
| Tenancy | every REST pattern and gRPC method is classified platform, instance, self or public; a subscriber reaches only the short list their class allows, and a lapsed subscription is read-only (`TestEveryConsoleRouteHasATenancyClass`) |
| Audit | a hash-chained audit trail (`rust/crates/tidde-audit`) |
| Hardened runtime | non-root, no privilege escalation, capabilities dropped, seccomp `RuntimeDefault` |
| Network segmentation | ClusterIP service and the namespace NetworkPolicies above |
| Resource governance | requests and limits, quota, limit range, disruption budget |
| Human oversight of AI | agents' actions default to human-in-the-loop and agents never merge; see the AI governance section of the compliance page |

### What certification additionally requires

Manifests do not provide the organisational part of any framework: documented policies and a defined system boundary, control evidence over an audit period, access reviews, incident response, vendor management, and an independent auditor's report (SOC 2); an information security management system with a risk assessment, treatment plan and statement of applicability (ISO/IEC 27001); an AI management system with AI risk and impact assessments (ISO/IEC 42001). ISO 31000 is risk-management guidance, not a certifiable standard.

### Residual gaps

1. **Egress is open.** NetworkPolicies restrict ingress only.
2. **Single replica.** The console is one pod; a restart is a short outage.
3. **Self-declared framework mappings are not evidence.** Certification needs audited evidence, not annotations.
4. **Bias and fairness of the models are not assessed**, and the guard model's accuracy is not measured.
