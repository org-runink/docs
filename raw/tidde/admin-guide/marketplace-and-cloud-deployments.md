---
type: Admin Guide
title: "Cloud Marketplace, GCP Images, Databricks, Snowflake & Mesh CA"
description: "Deploy Runink TIDDE via GCP Marketplace golden/VM images, Databricks, and Snowflake Native App, with Mesh CA certificate authority and payment rails."
tags: [tidde, marketplace, gcp, databricks, snowflake, mesh-ca, payments]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-order: 9
related:
  - /tidde/admin-guide/implementation
  - /tidde/admin-guide/install-guide
---


# Cloud Marketplace, GCP Images, Databricks, Snowflake & Mesh CA

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Deploy TIDDE as a Google Cloud VM image, as a Snowflake Native App, or connect Databricks to a TIDDE you already run, and understand the mesh CA that secures workload-to-workload traffic.

For repository access, engineering agents and GitHub App installation, use the separate [GitHub Marketplace configuration guide](/tidde/admin-guide/github-marketplace-configuration). Installing the GitHub App is not a cloud deployment or a hosted TIDDE service.

## Marketplace Overview

**Status: not yet available.** The Marketplace TIDDE image has not been published, so nothing in the Google Cloud section can be installed from a marketplace today (`docs/marketplace/STATUS-2026-11-22.md`). The packages themselves are in the TIDDE repository under `deploy/marketplace/`.

One TIDDE, three different artifacts, because each marketplace lists a different kind of thing:

| Marketplace | Artifact | What it is | Where |
| --- | --- | --- | --- |
| Google Cloud | VM product: a licensed Compute Engine image plus a deployment package | A River image with TIDDE baked in, one node, all model tiers | `deploy/marketplace/gcp/` |
| Snowflake | Native App with Snowpark Container Services | TIDDE's inference tiers as SQL functions, running in the customer's Snowflake account | `deploy/marketplace/snowflake/` |
| Databricks | Notebooks and serving-endpoint configurations | Connect Databricks to a TIDDE the customer already runs; no TIDDE code is shipped | `deploy/marketplace/databricks/` |

Snowflake and Databricks list data and apps, not VM images, so the full platform (River, k0s, operators, edge) is only offered as the Google Cloud VM image.

TIDDE is proprietary software under the Runink Proprietary License (`LICENSE`); customers receive it as compiled binaries and container images under a separate written agreement. Third-party notices are in `THIRD_PARTY_NOTICES`, and per-file licences are declared in `REUSE.toml`.

## Google Cloud VM image

### What a deployment gets

The launch contract, `deploy/marketplace/gcp/node-contract.json`, is the single source of truth for how a node is launched. The Terraform package (`main.tf`) reads it, and so does Runink's own test deployment, so the VM Google launches for a customer and the VM Runink tests are configured alike. Terraform here is only the package format Google requires; Runink's automation never runs it, and a CI guard (`tidde-terraform-guard.yml`) fails on Terraform anywhere else.

| Variant | Installs | Minimum memory | Recommended machine type |
| --- | --- | --- | --- |
| `tidde` | TIDDE (with TIDDE Studio) | 160 GB | `n2-highmem-32` |
| `face` | TIDDE and FACE | 176 GB | `n2-highmem-32` |
| `golden` | TIDDE, FACE and PULSE | 176 GB | `n2-highmem-32` |

Every variant installs unattended at first boot from baked answers (`river-payload/golden/`), with the installation admin asked at deploy. The machine types the package allows, and their memory in GB, are listed under `machine_memory_gb` in the contract (`c3-highmem-22`, `c3-standard-44`, `c3-highmem-44`, `n2-highmem-32`, `n2d-highmem-32`, `n4-highmem-32`).

**Disks.** A boot disk of at least 64 GB (the image carries no model payload) and a data disk of at least 256 GB, which holds the models downloaded at first boot (133 GB per `models.lock`), container images and application state. N4 and C4D machines support only Hyperdisk; the package picks the disk type accordingly (`variables.tf`, `disk_type`).

**Models.** The image downloads its model set at first boot: open base weights from their public upstream, every file checked against `models.lock` by sha256 before it is served; Runink-owned artifacts come through signed URLs from TIDDE's entitlement service.

**Network.** Dual-stack. The edge serves 80 and 443; SSH (22) and the k0s API (6443) are closed unless you set `admin_ipv4_source_ranges` or `admin_ipv6_source_ranges`. Project-wide SSH keys are blocked and the serial port is disabled (`fixed_metadata`).

### Inputs you provide

| Input | Meaning |
| --- | --- |
| `project_id` | the project to deploy into |
| `data_key_secret_id` (required) | a Secret Manager secret holding at least 32 random bytes that wrap the node's per-instance data key; without it first boot stops before the stack starts |
| `models_passphrase_secret_id` (required) | the secret holding the model payload passphrase |
| `enrollment_secret_ids` | secrets holding enrollment fragments (`TIDDE_ENVELOPE_KEK` and the others in `river-payload/enrollment.env.example`) |
| `licence_secret_id` (optional) | the secret holding your signed TIDDE licence. Without one, TIDDE boots and each TIDDE page says why it is closed and how to install a licence |
| admin e-mail | the installation admin, asked at deploy |

At first boot the hook `river-payload/firstboot.d/55-marketplace-licence` verifies the licence's signature against the issuer public key baked into the image and writes it into `tidde-system/tidde-console-secrets` before the wizard deploys TIDDE. The generated admin credentials are delivered to Secret Manager only.

### Disk protection and boot

The cloud image is a Shielded VM with Secure Boot **off**, the vTPM **on** and integrity monitoring **on** (`node-contract.json`, `shielded_vm`). Say "measured boot and integrity monitoring" for it, never "Secure Boot": integrity monitoring detects a changed boot chain but does not prevent it from booting.

The data pool uses ZFS native encryption with a raw 32-byte key, sealed to the vTPM at PCR 0, 2 and 4, and unsealed unattended at boot. First boot escrows a recovery key to the secret named by `runink-recovery-secret` (the node may add a version, never read one); the customer's admin reads it on a rescue VM if the vTPM cannot unseal. Per the contract, this path is not yet run on a Compute Engine VM, and without the sealing helper the hook fails closed (`RUNINK-DISK failed`).

### Health signal

The first-boot health signal is on serial port 1. `RUNINK-HEALTH ready` and `RUNINK-DISK sealed` mean the node is up, and each variant adds `RUNINK-GOLDEN installed`, `RUNINK-ADMIN delivered` and `RUNINK-MODELS ready`. Failure markers include `RUNINK-HEALTH failed`, `RUNINK-MODELS failed`, `RUNINK-GOLDEN failed`, `RUNINK-ADMIN failed`, `RUNINK-DISK failed` and `RUNINK-DISK unseal-failed`.

### How an image is released

The image is built outside this repository and imported by `tidde-marketplace-image.yml`, which fails closed at each step: the release manifest `IMAGE-SHA256SUMS` and its detached OpenPGP signature are read at a pinned 40-hex commit; the signature must be by the pinned release key; the uploaded object's sha256, streamed from a pinned generation, must match the signed manifest; only then is a private image created. CI only verifies and never signs. `tidde-marketplace-deploy-test.yml` boots a test VM from an image with the same launch contract, waits for the health signal, runs smoke checks, and always deletes the VM and its disks. Both run on manual dispatch only.

## Databricks Integration

Databricks lists notebooks, datasets, AI models, apps and MCP servers, not VM images or containers, so TIDDE cannot run inside Databricks. The Databricks artifact connects a Databricks workspace to a TIDDE the customer already runs. The models run on the customer's TIDDE; Databricks forwards the request, and Databricks does see prompts in transit because it is the customer's own account.

### What is in `deploy/marketplace/databricks/`

| File | Content |
| --- | --- |
| `serving-endpoints/runink-core-chat.json` | an external-model endpoint, `provider: custom`, `task: llm/v1/chat`, bearer-token auth from a Databricks secret |
| `serving-endpoints/runink-core-embed.json` | the same for `llm/v1/embeddings` |
| `create-endpoints.sh` | fills in `TIDDE_API_HOST` and runs `databricks serving-endpoints create`; `--dry-run` prints the JSON |
| `notebooks/01-runink-core-from-databricks.sql` | a health check, summaries of a table, embeddings |
| `notebooks/02-operations-analytics.sql` | extract, aggregate and recommend over an operations exception log |
| `notebooks/03-marketing-analytics.sql` | content drafts per product and channel, lead prioritisation, review themes; drafts only, nothing is posted or sent |

The notebooks are Databricks SQL source notebooks with an inline sample dataset and use only `ai_query`, SQL built-ins and the two endpoint names. FACE and PULSE themselves are separate products and are not part of this artifact.

### Connect Databricks to TIDDE: the machine bearer-token path

The edge (devgateway) accepts a scoped machine bearer token on dedicated hosts, off by default (`grpc/cmd/devgateway/machinetoken.go`; `DEVGW_MACHINE_HOSTS` is also read by `rust/crates/tidde-edge-auth/src/config.rs`):

- **Dedicated machine hosts.** `DEVGW_MACHINE_HOSTS` names the hosts on which a bearer token is the only accepted credential. A token is never honoured on a browser host, and a machine host never falls back to the sign-in redirect.
- **Scoped tokens.** Each token names hosts and paths; only canonical paths match. The chat token reaches `/v1/chat/completions` and nothing else.
- **Rotation without a restart.** Tokens live in the Secret `edge-machine-tokens` (key `tokens.json`), mounted as a volume and re-read within seconds of a change. Each token has a required expiry. Deleting the Secret revokes every token.
- **Hashes only.** The Secret holds the SHA-256 of each token; tokens are minted by `devgateway machine-token mint -id … -host … -path … -days N` and printed once.
- **Bounded and audited.** `max_inflight` per token caps concurrency (over it the edge answers 429 with `Retry-After`); one audit line per machine request records the token id (never the token), host, method, path, status and reason for refusals. These are edge log lines, not the console's hash-chained audit log.

Customer steps:

```sh
# On the TIDDE node: add the route and the host in the edge config, with DNS and a certificate for the host:
#   DEVGW_ROUTES += ;api.example.com|http://model-router.inference.svc.cluster.local:8080
#   DEVGW_MACHINE_HOSTS = api.example.com
devgateway machine-token mint -id databricks-chat  -host api.example.com -path /v1/chat/completions -days 90
devgateway machine-token mint -id databricks-embed -host api.example.com -path /v1/embeddings -days 90
# Put both printed entries in {"tokens": [...]} and create the Secret:
kubectl -n tidde-system create secret generic edge-machine-tokens --from-file=tokens.json
# In Databricks:
databricks secrets create-scope runink_core
databricks secrets put-secret runink_core chat_token
databricks secrets put-secret runink_core embed_token
TIDDE_API_HOST=api.example.com deploy/marketplace/databricks/create-endpoints.sh
```

If the inference NetworkPolicies are enforced, admit the edge (hostNetwork) to `model-router`.

**Limits.** The edge must be reachable from Databricks over HTTPS, and a restricted workspace must allow the TIDDE host; the bearer token is the control. A CPU node decodes a few tokens per second per sequence, one at a time, so start large jobs with a small `LIMIT`. Only chat and embeddings are reachable through external models.

## Snowflake Native App

TIDDE's inference plane runs inside the customer's Snowflake account as one container service on a compute pool the app creates, reached through SQL functions over the customer's own tables and stages (`deploy/marketplace/snowflake/readme.md`). Prompts, documents, images and audio stay in the account: the app requests only `CREATE COMPUTE POOL`, has no external access integration, no public endpoint, and makes no outbound network call (`manifest.yml`). `grpc/internal/marketplacecheck` fails a change that adds a privilege, a reference, a public endpoint or an external access integration.

### What runs

| SQL function | Model | Use |
| --- | --- | --- |
| `app_public.complete(…)` (3 overloads) | Qwen3-14B, Q4_K_M | summaries, extraction |
| `app_public.embed(text)` | Qwen3-Embedding-0.6B, 1024 dimensions | vectors for search |
| `app_public.describe_image(path, prompt)` | Qwen3-VL-2B-Instruct | describe or read an image |
| `app_public.transcribe(path)` | Voxtral-Mini-4B-Realtime-2602 | speech to text from WAV files |
| `app_public.speak(text)` | piper | text to speech, base64 WAV |

Other procedures are `service_status`, `suspend_app`, `resume_app`, `listing_status` and the billable batch procedure `process_jobs` (`setup.sql`). The weights are baked into the container images, so the app loads nothing from outside the package. The models run on CPUs: a few tokens per second per request.

FACE and PULSE are not in the app, and neither are the operators, the edge or the object store; worked preview specs for FACE and PULSE are in `deploy/marketplace/snowflake/preview/`.

### Set up (consumer)

1. Install the app and grant **CREATE COMPUTE POOL** when asked. The app creates one compute pool (`CPU_X64_L`, one node, auto-suspends after one idle hour) and the service `core.inference`. The first start loads about 20 GB of weights; allow several minutes.
2. Check that every container is `READY`: `CALL <app>.app_public.service_status();`
3. Grant the application role: `GRANT APPLICATION ROLE <app>.app_user TO ROLE analyst;`

### Sizing

One service, six containers on one node (`services/inference.yaml`): general, stt, vision, embed, tts and router. Memory limits are 44Gi for general, 20Gi for stt, 18Gi for vision, 6Gi for embed, 1Gi for tts and 512Mi for the router.

### Files

| File | Content |
| --- | --- |
| `manifest.yml` | six private images, `uses_gpu: false`, `grant_callback`, `version_initializer`, privilege `CREATE COMPUTE POOL` only |
| `marketplace.yml` | the required compute pools; no connections |
| `setup.sql` | application roles `app_admin` and `app_user`, the versioned schema, the service and the functions, in readable SQL and JavaScript |
| `services/inference.yaml` | the service specification |
| `images/build-weight-images.sh`, `push-images.sh` | build the weight images (every file checked against its pinned sha256) and push the images |
| `readme.md` | the consumer readme |

## Mesh CA (Mutual TLS Certificate Authority)

### What the mesh CA is

One self-signed P-256 root (CN `Runink CORE CA`, 10-year life) signs the short-lived leaf certificates that FACE, PULSE, the edge and the ambassadors use for mutual TLS between workloads (`grpc/internal/cli/platform.go`). Leaves live one hour by default (`MESH_LEAF_TTL` in `meshissuer.yaml`). Verification is chain-only, so whoever holds the root key can mint any mesh identity.

It is not the FACE runner CA (which signs customer data-runner leaves, one per control plane) and not `edge-tls` (the public certificate for browsers).

### What is true today

- **The apps still hold the root key.** FACE will not start without `MESH_CA_CERT` and `MESH_CA_KEY`; the operators project them from the Secret `tidde-mesh-ca`, and the devgateway mounts the same Secret. A compromised app pod could therefore impersonate any service. Do not describe the mesh as identity-verified or zero-trust.
- **A central issuer is built and not in use.** `meshissuer` signs one leaf per request from a projected ServiceAccount token, with the identity taken from the token. Its Deployment ships with `replicas: 0` and needs its own Secret, `tidde-system/mesh-issuer-ca`, which is not in git (`grpc/infrastructure/apps/tidde/kustomize/operator/meshissuer.yaml`).
- **No root rotation with an overlap window yet.** The deploy refuses to rotate and fails on an expired root.
- **The root key is a PEM in a Kubernetes Secret.** Do not claim HSM or KMS custody.

### Do this once, in this order

1. **Pick the single minting place.** `tidde deploy platform` mints the root only when no usable root is on disk; `tidde mesh ca` ("Mint the shared mesh CA (optionally distribute to a namespace)") does the same. Both write to `TIDDE_MESH_CA_DIR`, the only persistence of the root outside the cluster; set it to an encrypted path first. The node wizard uses `/var/lib/runink/mesh-ca`.
2. **Mint and distribute in one run.** `tidde deploy all` distributes the same files to `tidde-system`, the FACE namespace and `pulse-system`; each gets the Secret `tidde-mesh-ca` with the keys `MESH_CA_CERT` and `MESH_CA_KEY`. LUNA does not use the mesh.
3. **Persist the root so it is never minted twice.** Keep `TIDDE_MESH_CA_DIR` on the deploying machine and back it up, or use CI that stores the root as a Secret and restores it before every deploy.
4. **Escrow the key offline** before the first customer traffic: two encrypted copies in separate custody. Never write the key to a repository, ConfigMap, image layer, log line or chat.

### Verify

```sh
tidde mesh ca --verify
```

It is read-only. It lists one SHA-256 fingerprint per namespace and exits non-zero when roots differ or a namespace cannot be read; "no mesh CA found" is a warning, not a pass. Run it after every deploy and before every restart wave, and make it a gate in your pipeline: the shipped deploy workflow does not run it as a gate. By hand, compare `openssl x509 -noout -fingerprint -sha256` of `MESH_CA_CERT` in each namespace, and check `-dates`. Compare fingerprints, never subjects: every root has the same subject. After any redistribution, restart every consumer, because a pod reads the CA once at start.

### Never do

- Never run bare `tidde mesh ca` on a laptop or a fresh runner against a live cluster: with no usable root there it mints a new, different root.
- Never ship a root, a key or a minted Secret inside an image, a marketplace artifact, a Terraform package or a Native App stage. Each installation mints its own at first deploy.
- Never reuse one root across customers, environments or the FACE runner CA.
- Never replace a root in one namespace only, and never delete the old key before every leaf is reissued and verified.

### What changes per offering

| Offering | Where the root is minted |
| --- | --- |
| Google Cloud VM | On the VM at first boot, by the wizard, onto the encrypted data volume. Never in the image |
| Snowflake Native App | No mesh CA: FACE and the operators are not in the app |
| Databricks | None. The edge's machine bearer token is separate and is not the mesh CA |
| On-premises and air-gapped | On the node, by the wizard. `tidde mesh ca` mints locally with no network call |

### Rotation

The 10-year root should not need scheduled rotation. Until the overlap machinery is wired, rotating means: announce a window, mint the new root, replace the Secret in all three namespaces, delete every consumer pod, run `tidde mesh ca --verify`, and expect a partition during the window.

## Licensing and contact

TIDDE is proprietary (`LICENSE`); models served by TIDDE are third-party open-weight models under their own licences, listed in `THIRD_PARTY_NOTICES`. Security reports go to security@runink.org; general and privacy requests to contact@runink.org.
