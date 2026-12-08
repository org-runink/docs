---
type: Runbook
title: "Host Install Guide (Enrollment to Wizard)"
description: "Step-by-step installation of a Runink TIDDE sovereign host: enrollment, first boot, platform stack, inference, and setup wizard."
okf_version: "0.3"
updated: "2026-12-02"
tags: [tidde, install, enrollment, first-boot, wizard]
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-order: 6
---


# Host Install Guide (Enrollment to Wizard)

## Install Overview

This guide continues where the River install ends: it brings the Runink TIDDE platform up on the node that the River installer just wrote. TIDDE is the orchestrator (the `tidde` CLI, the operators, the devgateway edge and the shared inference plane); FACE and PULSE are the app instances it deploys.

> **Go, being ported to Rust:** the `tidde` commands in this guide (`wizard`, `deploy`, `marketplace admin-credentials`, `images preflight`) are the Go CLI today. The Rust CLI (`rust/crates/tidde-cli`) reproduces the command tree and help text and has ported only some handlers so far; a command whose handler is not ported answers `--help` and otherwise stops. Check `tidde <command> --help` on your build.

### What the River image already carries

The installed image carries the TIDDE core tree (the `tidde` CLI, `kustomize` and the `infrastructure/` overlay tree) under `/usr/local/share/runink/core`, plus the k0s binary (`river-payload/deploy`, `river-payload/firstboot.d/50-wizard-launcher`). No secret, no model and no app image is on the public install medium; secrets arrive at first-boot enrollment, and on the private stick the models, images and app sources are encrypted payloads that the wizard unlocks.

### The order of operations

1. Before running the installer, prepare the enrollment file.
2. The installer copies it to the node. On first boot River's enrollment reads it, runs this payload's `enroll.d` hooks with every variable in scope, and shreds it (`river-payload/enrollment.env.example`).
3. First boot sets the k0s role and, on a controller or single node, runs the payload's `deploy` entrypoint. On a node installed from the private stick the images are still encrypted, so `deploy` applies nothing and leaves the deploy to the wizard until it has loaded them (`river-payload/deploy`).
4. You run the wizard (or, on an enrollment-driven node, `tidde deploy all --mode onhost` has already run) and verify the control plane, the edge, inference and the app instances.

## Enrollment

### Prepare the enrollment file

The installer copies the file to `/etc/runink/enrollment.env` on the node. It is the way secrets reach a node: never bake them into an image, and never paste them into an issue comment. Write it on the live system, then give that path to the installer. The template is `river-payload/enrollment.env.example`; the keys a Runink server sets are:

| Key | Meaning |
| --- | --- |
| `TIDDE_ENVELOPE_KEK` | base64 of 32 random bytes (`openssl rand -base64 32`); installed as the envelope key by `enroll.d/10-platform-secrets.sh` |
| `DEVGW_OIDC_CLIENT_ID`, `DEVGW_OIDC_CLIENT_SECRET` | the edge's Google sign-in: one value, or a per-host map (`face.<domain>=<id>,…`; the secret map uses the same host keys) |
| `DEVGW_AUTH_ALLOWED_EMAILS` | the sign-in allowlist. An empty allowlist denies everyone (`grpc/cmd/devgateway/auth.go`); "any verified Google account" is the explicit `DEVGW_AUTH_ALLOW_ANY_VERIFIED=true` (`rust/crates/tidde-edge-auth/src/config.rs`) |
| `MODEL_STORE_URL` | an rsync endpoint for the GGUF weights (`rsync://models.example.org/gguf`); the node has no HTTP client |
| `K0S_ROLE` | `single` (default), `controller` or `worker` |
| `RUNNER_URL`, `RUNNER_TOKEN`, `RUNNER_LABELS` | optional GitHub Actions self-hosted runner registration; Runink's workflows target `RUNNER_LABELS='self-hosted,runink-dc,river'` |
| `RUNINK_APP_HOSTS` | the public app host names the edge serves (`face`, `pulse`, `tidde` and `app` under the product domain) |
| `RUNINK_SSH_AUTHORIZED_KEYS` | operator SSH keys |
| `RUNINK_K0S_API_SANS`, `RUNINK_DNS_UPSTREAMS`, `RUNINK_FW_WHITELIST` | optional site values: extra API certificate names, cluster DNS upstreams (IPv4 resolvers through the NAT64 prefix `64:ff9b::/96`), and a firewall allowlist |
| `RUNINK_HE_SERVER4`, `RUNINK_HE_CLIENT6`, `RUNINK_HE_GW6`, `RUNINK_HE_SERVE6` | an IPv6 6in4 tunnel; all four are required to enable it |
| `NET_MODE` | `dual` only for a LAN without IPv6 |

Site values use the documentation ranges in the template (`192.0.2.0/24`, `2001:db8::/32`); the operator supplies the real ones and they never go in git. `K0S_JOIN_TOKEN` (joining an existing cluster) and the rest of River's own variables are River's, documented in its install guide, not verified in this repository.

### GitHub App and runner registration

TIDDE's agents and `tidde auth login` use the org's GitHub App. Follow the [GitHub Marketplace configuration guide](/tidde/admin-guide/github-marketplace-configuration) for installation, one-time App creation, console credentials and verification. For a node you need:

- the App installed on the repositories the node's workflows use;
- a runner registration token for `RUNNER_TOKEN`, created in the org's Actions runner settings. It is short-lived, so create it just before the install;
- for interactive `tidde` commands on the node, the App's Client ID as `TIDDE_GH_CLIENT_ID` (not a secret) with Device Flow enabled in the App's settings, then `tidde auth login`.

The App's private key is set in the GitHub UI by a human, never in a file, PR or chat.

## First Boot

### Watch first-boot enrollment

On first boot River's enrollment provisions the secrets as 0600 files, writes the k0s role, imports baked images, and (controller or single node) runs the payload's `deploy` entrypoint from the core tree, which runs `tidde deploy all --mode onhost` with the standalone inference overlay (`river-payload/deploy`). The enrollment file is then shredded.

The `deploy` entrypoint also installs the payload's k0s manifest stacks (`river-payload/k0s-manifests/`) for k0s to apply, including the CI bootstrap grant and the operators' CRDs and ClusterRoles. On a node installed from the private stick, the hook `50-wizard-launcher` links `tidde` into `/usr/local/bin` and adds a login banner telling the admin to run `sudo tidde wizard`.

The River side of first boot (the `DEPLOY-INCOMPLETE` marker, model sync into `/var/lib/tidde/models/shared`, image import) is River's; it is not verified in this repository.

### Check that k0s is ready

```sh
sudo k0s kubectl get --raw='/readyz'
sudo k0s kubectl get nodes -o wide
```

## Platform Services

### Deploy or re-deploy the platform

First boot already ran it; re-run it after fixing enrollment. From the core tree, as root:

```sh
cd /usr/local/share/runink/core
sudo KUBECONFIG=/var/lib/k0s/pki/admin.conf ./bin/core deploy platform --mode onhost
```

`--mode onhost` targets the node's own k0s through `/var/lib/k0s/pki/admin.conf`. `--mode local` means multipass VMs and does nothing useful on a node (`river-payload/deploy`). The `deploy` subcommands are `all`, `platform`, `face`, `pulse` and `down`. Check the result:

```sh
sudo k0s kubectl -n tidde-system get deploy tidde-operator
sudo ./bin/core status --mode onhost
```

### Check the devgateway edge

The devgateway is a hostNetwork DaemonSet in `tidde-system` that terminates TLS on the node's ports with a leaf from TIDDE's own CA and routes each app host to its frontend (`grpc/infrastructure/apps/_shared/edge/devgateway.yaml`). An empty sign-in allowlist denies everyone, deliberately without crashing the edge; server-side sessions need the envelope key.

```sh
sudo k0s kubectl -n tidde-system get ds,pods
sudo k0s kubectl -n tidde-system logs ds/devgateway --tail=50
```

## Inference & Applications

### Check the model store and inference

The inference plane runs as k0s pods in the `inference` namespace and reads GGUF weights from `/var/lib/tidde/models/shared`. The installer saved the node's hardware plan to `/etc/runink/install-plan.json`; the model tiers and what each costs in memory come from `river-payload/models.tiers`. Check the weights and the pods:

```sh
cd /var/lib/tidde/models/shared && sha256sum -c /usr/local/share/runink/models.manifest
sudo k0s kubectl -n inference get deploy,pods
```

Before switching any Dockerfile to the sovereign base-image mirror, confirm the node-local registry serves every pinned base with `tidde images preflight` ("Report which declared base images are ABSENT from the registry"; run it where there is IPv4).

### Deploy the app instances

On a node installed from the private stick, the **TIDDE Wizard** installs the apps (see "Setup Wizard"). After first boot, a login banner tells the admin to run it:

```sh
sudo tidde wizard
```

It lets you choose among FACE, PULSE and LUNA; TIDDE, TIDDE Studio included, is always installed. For each app you choose, it decrypts only that app's payloads, clones the source from the app's git bundle, loads its images into k0s and deploys it. No network is needed. Run it again later to add apps; apps already installed are skipped.

On an online, enrollment-driven node, `tidde deploy all --mode onhost` deploys the platform plus FACE and PULSE. To (re)deploy one app from the core tree:

```sh
sudo KUBECONFIG=/var/lib/k0s/pki/admin.conf ./bin/core deploy face --mode onhost
sudo KUBECONFIG=/var/lib/k0s/pki/admin.conf ./bin/core deploy pulse --mode onhost
```

Durable client tenants are `ClientInstance` resources, provisioned through GitOps or by `tidde instance request` ("Open a GitHub issue requesting a new instance").

### Verify the node

- `sudo k0s kubectl get clientinstances -A` lists the instances the operator reconciles.
- Each app host answers through the edge after sign-in with an allowlisted account.
- If a runner was enrolled, it appears online under the org's Actions runners with the `runink-dc` label.

## Setup Wizard

The TIDDE Wizard installs Runink's applications on a River node after the OS install and first boot. It deploys TIDDE first, because every other application needs it. Then it deploys FACE, PULSE and LUNA, whichever you pick, and finally creates each application's admin login where none exists (`tidde wizard --help`).

The private stick is the OS plus encrypted payloads: the models, each application's container images, and one `git bundle` per application repository. The wizard decrypts only what you select. When the payloads are on the node, the wizard never uses the network (`river-payload/PAYLOADS.md`).

### Start the wizard

**On the server's own screen.** A server installed with River's graphical installer runs a graphical first boot on its local display. The TIDDE setup page appears as a step in that window. The page walks through:

1. **This server**: install mode, hardware plan and memory; the role (*Platform server*, the default, or *CI runner*).
2. **Choose**: the applications (what fits this server's memory is pre-selected; TIDDE is always selected), the installation admin's e-mail, the admin logins, and LUNA's owner when LUNA is selected. For the runner role, the runner registration.
3. **Review**: a summary, and the private stick's passphrase when the payloads are encrypted.
4. **Install**: each application's progress. If a step fails, the page names the step and the application and shows the error. *Fix and retry* runs the wizard again, and anything already installed is skipped.
5. **Ready**: each application's URL and the admin credentials, shown **once**. Over SSH, `sudo tidde marketplace admin-credentials show` reads the production admin logins from the applications' Secrets.

The first-boot hook `river-payload/firstboot.d/65-wizard-gui` runs `tidde wizard --serve --firstboot`. The page listens on loopback only and is opened with a one-time link: a 256-bit token, traded on the first request for a single session cookie, after which the link never works again; the server also checks the Host header (`grpc/internal/wizard/wizardgui/gate.go`). The token is registered with River's first-boot view (`$RIVER_PAGE_DIR/setup.json`), never on a command line or in a log.

**Later, or on a server without a display.** Log in as the admin and run the same page on demand:

```sh
sudo tidde wizard --serve                      # prints a one-time link to http://127.0.0.1:8719/
ssh -L 8719:127.0.0.1:8719 runink@node         # from your laptop, then open the link there
```

A non-loopback `--listen` is refused. When stdout is not a terminal, the link goes to the root-only file `/run/runink-wizard/gui-url` instead (`grpc/internal/cli/wizard_serve.go`).

**In a terminal, or scripted.** The console wizard and the answers file drive the same engine with the same options. The admin logs in first: nothing runs as root before somebody has logged in, except River's first-boot hooks. Log in as the admin account (`runink`, a member of `wheel`) on the console or over SSH, then:

```sh
sudo tidde wizard
sudo tidde wizard status
sudo tidde wizard skip
```

The wizard runs through `sudo` when the account that ran sudo is in `wheel`, as root over SSH, with an answers file at install time, or when serving the first-boot page. A sudoer outside `wheel` is refused (`grpc/internal/cli/wizard.go`). `tidde wizard skip` removes the login hint without installing anything. At a console prompt, `?` shows the guide section for the current step, `ask <question>` asks the install guide (through a loopback-only guide model, `--guide-model-url`), and `q` leaves.

### Detect the node

The wizard reads `/etc/runink/install-plan.json` (River's install plan: RAM budget, model tiers, disk layout), the payload `INDEX`, the signed locks under the core tree's `payloads/`, and its own state from an earlier run. The k0s API must answer before the wizard continues. Payloads on the node select OFFLINE mode (`--offline` requires them). With no payloads the wizard uses ONLINE mode (see below).

### Role: server or runner

- **server** is the full TIDDE platform plus the applications you pick, then their admin logins. It is the default.
- **runner** gives you only Runink's self-hosted GitHub Actions runner pool, with no TIDDE platform, application, admin login, inference plane or model.

On a console, type `server` or `runner`. In an answers file, set `role:`. On the command line, `--role`.

**A node keeps its role.** The wizard records the role in `/etc/runink/wizard-state.json`. A later run that asks for the other role is refused, because the wizard removes nothing. To switch anyway use `--force-role-change` (`force_role_change: true`); for a clean node of the other role, reinstall River.

### Register a runner node

A runner node registers with the GitHub organization through the platform's GitHub App; no personal access token is involved. Each pod runs `runner-entrypoint` in a loop (`rust/crates/runner-entrypoint`, `rust/crates/ghapp-token`): it mints a short-lived App installation token, exchanges it for an org runner-registration token, registers with `--ephemeral`, runs one job, deregisters and starts again.

**Owner steps (once per node):**

1. **Get the App credentials.** The App must be installed on the organization with the `organization_self_hosted_runners: write` permission. Under **Private keys**, generate a key and download the PEM. The App ID defaults to the platform App's (`--runner-app-id`).
2. **Put the key on the node as a 0600 file owned by root**, copied over SSH and never onto the install stick. The wizard refuses a key file that others can read and a key written inline in an answers file.
3. **Install River from the private stick.** A runner node uses no model, so skip the models passphrase. The medium passphrase is still needed later for the `runner` image payload.
4. **Run the wizard with the runner role:**

   ```sh
   sudo tidde wizard --role runner --runner-key-file /root/github-app.pem
   ```

   It checks the locks, asks for the medium passphrase, decrypts only the `runner` image group, applies the `runner-node` overlay of `github-runners`, writes the key to the Secret `github-runners/github-runner-secrets` and nowhere else, sets the org, labels, group and App ID in `github-runner-config`, scales the pool and restarts the pods.
5. **Check it:** `sudo tidde wizard status` shows the role and every runner pod. When the Secret's key can mint a token, it also shows GitHub's view of each registration. Without a token it shows the pod status only, and a Running pod is not proof that the runner is online. To rotate the key, run the wizard again with a new `--runner-key-file`.

Other flags: `--runner-org`, `--runner-labels`, `--runner-replicas` (default 2).

**Labels, and the pitfall.** The default labels are the server pool's own. GitHub gives a job to any online runner whose labels are a superset of its `runs-on`, so with the default labels a runner node becomes eligible for jobs that only work inside the server's cluster (in-cluster image builds, the apply-onhost workflow, inference calls). The wizard warns when the labels include `cluster-egress`, `runink-dc` or `ci-inference-caller`, or are only generic ones. Unless the node is meant to take those jobs, give it a label of its own:

```sh
sudo tidde wizard --role runner --runner-key-file /root/github-app.pem \
  --runner-labels self-hosted,k8s,river,runner-node --runner-replicas 2
```

A stick built before the `runner` image group existed cannot install a runner node offline; the wizard stops and says so.

### Select the applications

TIDDE is always selected, and TIDDE Studio comes with it. LUNA also adds FACE, because the node's object store currently ships in FACE's overlay. For each application the wizard shows the memory its pods need, the model tiers it calls, and `[plan disabled <tier>]` when the install plan turned off a tier it needs (the app still installs, with that capability degraded). It compares the selection with the plan's `unplanned_mib`; if the selection does not fit, the console asks before going on. A scripted run stops unless it says `accept_ram_warning: true` (`--accept-ram-warning`).

### Unlock the payloads

Before asking for anything, the wizard checks the locks: each payload's `LOCK` must match its `MANIFEST` and the `INDEX`, and every archive and bundle named in the signed `images.lock` and `apps.lock` must appear in that `LOCK` with the same size and sha256. It then asks for the medium passphrase, keeps it in a 0600 file under `/run/runink-wizard` (tmpfs) and deletes it on exit. For a scripted run, put the passphrase in a 0600 file and name it with `passphrase_file` (`--passphrase-file`); an inline passphrase is refused. When every selected image is already imported and every repository is at its locked commit, a re-run does not ask for the passphrase.

### Install each application

The `shared` group comes first (the store, security, mesh, inference, ml and web repositories, plus the shared images). Then, for each selected application:

1. **Source.** The wizard unpacks the application's git bundles, checks each against `apps.lock`, and writes the locked commit under `/var/lib/runink/src/<repo>`. River nodes have no `git`, so the wizard reads the bundle itself and verifies every object. A copy of each bundle is kept in `/var/lib/runink/src/.bundles/`. A checkout at another commit is moved to `<repo>.prev`, never deleted.
2. **Images.** The group's image archive is checked against `images.lock`, renamed into the k0s images directory in one atomic step and imported by k0s. The wizard waits until containerd shows every locked reference with its locked config digest. Leave the archives in place: deleting one unpins its images.
3. **Deploy.** The wizard deploys through `tidde deploy … --mode onhost` with `TIDDE_IMAGE_PULL_POLICY=IfNotPresent`, because the node registry is empty on an air-gapped node, and applies the app's onhost manifest (`grpc/infrastructure/apps/onhost/40-face.yaml`, `50-luna.yaml`). Where an app's manifest needs a Secret that only CI creates, the wizard creates it if it is missing and never overwrites one: `luna-secrets` and a per-namespace `tidde-envelope-kek`. Back up the new KEK; losing it loses the data it seals.
4. **Health.** The wizard waits for each app's workloads to exist and roll out. The inference plane is checked only briefly and never blocks: it can take much longer to load its models. The wait per app is `--health-timeout` (default 15m).

#### Inference: on this node or on an inference server

Before it deploys TIDDE, the wizard decides where the language-model tiers are served, prints the choice and the reason, and records both in `/etc/runink/wizard-state.json` (`tidde wizard status` shows it).

- **standalone**: every tier is served on this node, with the `k0s-standalone` inference plane (one Qwen3.8-27B process serves general, coder and vision, plus the voice, guard, reranker, embedding and image-generation services; `river-payload/models.tiers`). The model router from `onhost/standalone/model-router` dials only services on this node, and no `servefwd` runs.
- **routed**: the general, coder, vision, speech-to-text, guard and reranker tiers go to a separate inference host through `servefwd`, with the shared `12-model-router.yaml` and `13-servefwd.yaml`. This needs the inference serve Secret in the `inference` namespace (its name is in `grpc/internal/wizard/inference.go`) with the keys `token` and `upstream`. The wizard refuses `routed` without it, before anything is deployed.

The answer is `--inference` (or `inference:` in an answers file): `standalone`, `routed` or `auto` (the default). `auto` keeps what an earlier run recorded; on a first run it picks `routed` when that Secret is complete and `standalone` when there is no such Secret. If the Secret exists but is incomplete, the wizard stops and asks for an explicit answer. Changing the recorded topology of an installed TIDDE needs `--redeploy`. The Marketplace image bakes `inference: standalone`.

#### GitHub runners (part of TIDDE)

A server also runs its own GitHub Actions runner pool in `github-runners`: `river-runner` (labels `self-hosted,k8s,cluster-egress,river`) and `river-runner-ci-inference-caller` (`self-hosted,ci-inference-caller,river`). The runners register with the platform GitHub App, which needs `organization_self_hosted_runners: write`. Its private key is yours to supply: nothing generates it and it is never part of the image. Give it by path, as a 0600 PEM file: `ci_runners.private_key_file` in the answers file, or the path field under "GitHub Actions runners" in the graphical wizard. `ci_runners.app_id` and `ci_runners.org` override the defaults. No installation id is needed.

Without a key, both pools are installed at 0 replicas, the summary lists "GitHub runners" as OFF, and the install carries on. With a key, `river-runner` starts at 2 runners (`ci_runners.replicas` changes it) and the ci-inference-caller pool stays at 0. Adding a key later: run `tidde wizard` again with the path, or create `github-runners/github-runner-secrets` (key `TIDDE_GH_APP_PRIVATE_KEY`) and re-run `tidde deploy platform --mode onhost`. A pool that is already running is never resized by a deploy.

#### Installation admin

Each installation has its own admin, and nothing in the images or manifests names one. Once TIDDE is healthy, before any other application starts, the wizard asks for the Google account that administers this installation (`--installation-admin`, or `installation_admin:`). A later run reuses the recorded one. It becomes:

- the **platform admin**: admin on every tenant instance (`TIDDE_PLATFORM_ADMIN` in `tidde-system/tidde-console-secrets`, and FACE's copy in `face-system/tidde-platform-admin`);
- the **first TIDDE session admin** (`CONSOLE_SESSION_ADMINS`, a first-boot seed that the console copies into its own store; add more admins from the console afterwards);
- the e-mail of FACE's break-glass password login, used only on a ControlPlane that opts in (`spec.breakGlassAdmin: true`; off by default).

A value that is already set is never replaced. A scripted run that names nobody writes nothing and says so; nobody is then platform admin, and access comes only from each instance's own users.

#### Sign-in, payments and GitHub (integrations)

Right after the installation admin, and before FACE starts, the wizard writes the settings a real user journey needs: Google sign-in, Stripe (secret key, webhook signing secret, price IDs, test or live mode), the installation's GitHub App, the public host names, reCAPTCHA, the runner channel and the first admins. The graphical wizard asks for them on its **Sign-in & payments** page, with a **Check** button per integration. A check calls the real service only when you press it; on a server with no route to the internet the check says so and calls nothing.

Everything is optional. What you leave empty stays off, and the ready page says what a new user can and cannot do. Secrets are read by path (0600 files) or pasted into the page, written only into the Secrets the operators read, and never logged, shown again or kept in the state file. Access lists are only seeded: a list someone already set is never replaced. What to create in Google Cloud, Stripe and GitHub first is in `river-payload/docs/GO-LIVE.md`.

After each application the wizard writes its state, so an interruption leaves an accurate record. To re-apply an application the state says is installed:

```sh
sudo tidde wizard --redeploy
```

### Read the admin logins

After the installs, the wizard creates each application's production admin login where none exists (on by default; `--admin=false` skips it). Each application gets its own generated password, never printed by the wizard. Print them, as root, with:

```sh
sudo tidde marketplace admin-credentials show
```

Every tenant is a clean tenant: the wizard loads no seed data. Connect a real source to see anything.

- **TIDDE console:** user `admin` (`--admin-user`) in `tidde-system/tidde-console-secrets`. A password an operator already set is left alone.
- **FACE:** no password login by default: the admin signs in with an allowlisted Google account. Only a ControlPlane with `spec.breakGlassAdmin: true` gets the break-glass admin, minted by the operator; the wizard records where it is and changes neither.
- **PULSE:** `PULSE_ADMIN_USERNAME`, `_EMAIL` and `_PASSWORD` on the `PulseControlPlane`, the password in `pulse-system/runink-admin`.
- **TIDDE Studio** runs inside TIDDE and uses the console login.
- **LUNA** has no local accounts: sign-in is Google, for one owner (`--luna-owner-email`, or `admin.luna_owner_email`).

**URLs:** `https://<app>.<domain>/`, with `--domain` defaulting to `runink.org`. The names must resolve to the node (LAN DNS or `/etc/hosts`). If the edge's Google sign-in is enabled, it applies before any app login.

### Summary and re-runs

The wizard records what it did in `/etc/runink/wizard-state.json` (root-only, 0600): each application's repository, commit, source, image groups, deploy time and health, plus where each admin login lives (never its value), the node's role, and for a runner node the org, labels, group, App ID and replica count. It never holds a password, the passphrase or the GitHub App key. Run the wizard again to add applications; installed, healthy ones are skipped. Once a run completes, the wizard removes the login banner and hint.

### Scripted installs (answers file)

```sh
ssh runink@node sudo tidde wizard --answers /root/answers.yaml
```

The install-time hook `firstboot.d/60-setup-answers` runs `tidde wizard --answers FILE` with `RUNINK_WIZARD_CONTEXT=firstboot` and no terminal, when the installer was given an answers file (`runink-autoinstall --setup-answers`) or, on the Marketplace image, the answers baked into it. The wizard refuses that context without an answers file, and refuses it on a terminal. In that context its output goes to a log file and it prints no password.

```yaml
role: server                   # server (default) | runner
apps: [face, pulse]            # core (with TIDDE Studio) is implied; luna adds face
mode: auto                     # auto | offline | online
passphrase_file: /root/stick.pass   # 0600; never inline
accept_ram_warning: false      # stop when the selection does not fit the plan
redeploy: false
health_timeout: 15m
inference: auto                # auto | standalone | routed (needs the inference serve Secret)
installation_admin: you@example.com   # THIS installation's admin; unset names nobody
licence_file: /root/tidde.licence      # 0600; the signed TIDDE licence, verified against the baked issuer key and written to
                                       # tidde-system/tidde-console-secrets before TIDDE starts
admin:                         # production admin logins (the CLI's --admin, on by default)
  enabled: true
  user: admin
  domain: runink.org
  luna_owner_email: ""         # the Google account LUNA admits
integrations:                  # optional; every secret is a 0600 FILE, never inline
  hosts: {core: core.example.com, face: face.example.com}
  admins: [ops@example.com]
  sign_in:
    google_client_id: 123456789012-abc123def.apps.googleusercontent.com
    google_client_secret_file: /root/google-client-secret
    allowed_emails: [colleague@example.com]   # OPERATORS only (or allowed_domain: example.com)
  stripe:
    mode: test                 # test | live
    publishable_key: pk_test_…
    secret_key_file: /root/stripe-secret-key
    webhook_secret_file: /root/stripe-webhook-secret
    price_lite_monthly: price_…
    price_lite_annual: price_…
    price_dedicated_annual: price_…
  github_app:
    app_id: "1234567"
    private_key_file: /root/github-app.pem
    org: example-org
    repo: example-org/core     # default <org>/core
  recaptcha:                   # bot defence on the console sign-in; unset = OFF
    site_key: 6L…
    secret_key_file: /root/recaptcha-secret-key
  runner_channel: {listen: ":8443", addr: "core.example.com:8443"}
# ci_runners: {app_id, private_key_file, org, replicas}   # the server's own runner pool (see above)
# licence_public_key_file: ...                            # default: the issuer key baked into the image
```

An inline secret under `integrations` is refused, like an inline passphrase. Unknown keys are errors, so a typo cannot silently change an unattended install.

**Who may sign in is for operators.** People on `allowed_emails` / `allowed_domain` or on any admin list operate the installation and see every console page. A customer is not listed: the signed Stripe webhook that activates their subscription admits them and creates their own `ClientInstance` with them as its admin; they see only that instance (`grpc/operators/tidde/internal/console/tenancy.go`).

A runner node's answers file names no `apps` and has no `admin` section:

```yaml
role: runner
mode: offline
passphrase_file: /root/stick.pass        # 0600; the medium passphrase, for the runner image
runner:
  app_id: "1234567"                      # the platform GitHub App's ID (not secret)
  private_key_file: /root/github-app.pem # 0600 PEM; never inline
  org: example-org
  labels: self-hosted,k8s,river,runner-node
  group: Default
  replicas: 2
# force_role_change: true                # only to switch a node that already has a role
```

`role: runner` together with `apps` is an error. So is a `runner:` section without `role: runner`, and an inline key. With `--dry-run` the wizard runs the whole flow against an in-memory fake node and touches nothing:

```sh
tidde wizard --dry-run --answers answers.yaml
```

### Online mode

Online mode is a fallback only, used when the node carries no payloads (or with `--online`). Sources come from GitHub using your own device-flow sign-in, the same as `tidde auth login`. They are not hash-verified the way a bundle is. The wizard loads no images: they must already be in the node registry, where CI pushes them.
