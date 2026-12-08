---
type: Admin Guide
title: "Notifications, Telemetry, Data Runners & Mobile Apps (Android/iOS)"
description: "Configure email and WhatsApp notifications, OpenTelemetry observability, self-hosted & cloud data runners, and Android/iOS mobile app distribution."
tags: [tidde, notifications, email, whatsapp, telemetry, runners, android, ios]
okf_version: "0.3"
updated: "2026-12-02"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-order: 10
related:
  - /tidde/admin-guide/runners-and-integrations
  - /tidde/admin-guide/implementation
---


# Notifications, Telemetry, Data Runners & Mobile Apps (Android/iOS)

Configure access notifications over Email and WhatsApp, collect structured telemetry, enrol self-hosted data runners, and build the TIDDE mobile apps for Android and iOS.

## Email Notifications

The `tidde @add_users` issue form (`.github/ISSUE_TEMPLATE/add_users.yml`, run by `.github/workflows/tidde-agent-users.yml`) e-mails every person it grants their sign-in details, alongside the WhatsApp message, not instead of it. `tidde @deploy_face`, `@deploy_pulse` and `@deploy_trial` e-mail the issue's author once their new instance is ready.

**Neither message carries a password.** FACE and PULSE sign-in is Google SSO plus an allowlist; the one password per instance is a break-glass admin identity fixed to the platform admin's own e-mail, and sending it to a grantee would let them sign in as the admin. The messages carry a sign-in link and, for a freshly provisioned instance, a plain note that it is Google-SSO-only.

The WhatsApp path only reaches people who put a number after their address on the form. E-mail needs no new field, because `add_users` already requires an address from everyone.

### The SMTP Secret

Credentials are read from `tidde-system/smtp`. Nothing else reads them, and the workflow refuses to claim success if they are absent.

```sh
kubectl -n tidde-system create secret generic smtp \
  --from-literal=host=smtp.example.com \
  --from-literal=port=587 \
  --from-literal=user=tidde@example.com \
  --from-literal=pass='<password>' \
  --from-literal=from=tidde@example.com
```

| Key | Required | Meaning |
| --- | --- | --- |
| `host` | yes | the SMTP server |
| `port` | no (default `587`) | `465` = implicit TLS; anything else = STARTTLS |
| `user` | yes | SMTP AUTH LOGIN username |
| `pass` | yes | SMTP AUTH LOGIN password |
| `from` | yes | the sending address (also the `From:` header) |

The workflow step is `actions/github-script`, so the SMTP client is written on Node's own `net` and `tls` modules, the same no-new-dependency choice the WhatsApp send makes by calling Twilio's REST API with a raw `fetch`.

### When a message is sent, and when it is not

Exactly the same gate as WhatsApp: a message goes out only for an app whose sign-in this run positively verified (the Secret or custom resource write landed and a live pod reads it back). A supplied address that was not e-mailed because e-mail is unconfigured, or because the send failed, **fails the run**. The grant itself still stands; only the notification failed. A failed send is reported by address, and nobody should re-run the issue to fix a notification problem, because that re-applies the grant, which was never broken.

## WhatsApp Notifications

When an access request carries a phone number, `tidde @add_users` sends that person their connection details over WhatsApp, but only after it has verified in a running pod that the sign-in they are about to be sent to accepts them.

### What the requester does

In the **User emails** field, an address may be followed by a WhatsApp number in E.164 form:

```
first.person@example.com +351912345678
second.person@example.com
```

`second.person` still gets access; they are simply not messaged, and the result comment says how many people are in that position. The number is used for the notification and nothing else: access is decided by the address alone. The number must be E.164, and it is attributed only when its line names exactly one person.

### The Twilio Secret

Credentials are read from `tidde-system/twilio`:

```sh
kubectl -n tidde-system create secret generic twilio \
  --from-literal=TWILIO_ACCOUNT_SID='<account SID>' \
  --from-literal=TWILIO_AUTH_TOKEN='<auth token>' \
  --from-literal=TWILIO_WHATSAPP_FROM='<sender, E.164>'
```

| Key | Required | Meaning |
| --- | --- | --- |
| `TWILIO_ACCOUNT_SID` | yes | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | yes | Twilio auth token |
| `TWILIO_WHATSAPP_FROM` | yes | the sending WhatsApp number, E.164 |
| `TWILIO_WHATSAPP_CONTENT_SID` | for cold contacts | an approved WhatsApp template |

### Freeform or template

WhatsApp does not let a business send a freeform message to someone outside a 24-hour window opened by that person. Without `TWILIO_WHATSAPP_CONTENT_SID` the message is freeform and works only inside that window (in practice the Twilio sandbox). With it, the message is an approved template and reaches a cold contact. A rejected freeform send shows Twilio error 63016 in the issue comment. The template takes three positional variables: `{{1}}` the sign-in address, `{{2}}` the apps granted, `{{3}}` the URLs, space-separated.

### Named instances need the current CRD

`spec.users[].phone` is part of the `ClientInstance` CRD. A cluster on an older schema accepts the patch, prunes the phone and reports success. The workflow reads the custom resource back after patching and says so if the field did not persist. CRDs are applied by k0s from the `runink-operator-cluster` manifest stack (`river-payload/k0s-manifests/`), not by CI. Shared-app grants never touch the custom resource.

### When a message is sent

Only for an app whose sign-in this run verified. For named instances the operator projects asynchronously, so the run watches the Deployment until the addresses appear in `AUTH_ALLOWED_EMAILS`, for up to three minutes; a timeout is reported as not confirmed and nobody is messaged. Twilio's HTTP 201 means accepted, not delivered, so the run polls the message to a terminal state:

| Comment line | Meaning |
| --- | --- |
| **Messaged n/m** | Twilio confirmed delivery to the handset |
| **Accepted but NOT confirmed delivered** | still queued when the run ended: treat as unsent |
| **WhatsApp failed** | rejected, with the Twilio code and its meaning |

A supplied number that was not messaged fails the run, and the comment says that access itself succeeded. Not a failure: nobody supplied a number.

### Egress

`api.twilio.com` is IPv4-only. Runner pods have IPv6-only addresses and reach it through the cluster's NAT64 prefix (`64:ff9b::/96`). This is outbound only; nothing in this feature needs inbound.

## Telemetry & Observability

TIDDE is instrumented with OpenTelemetry and exports OTLP to the platform's own in-fleet collector, never to an external service. Metrics land in the in-fleet Prometheus; traces stay in the cluster (`grpc/operators/tidde/internal/telemetry/telemetry.go`).

| Piece | Where | Turns on when |
| --- | --- | --- |
| OTel SDK (metrics and traces) | `grpc/operators/tidde/internal/telemetry` | `OTEL_EXPORTER_OTLP_ENDPOINT` is set |
| Collector | `grpc/infrastructure/apps/_shared/otel/collector.yaml` | applied to the cluster |
| Connector metering | `grpc/operators/tidde/internal/console/connectors.go` | connectors configured |
| Scrape, alerts, dashboard | `grpc/infrastructure/apps/_shared/otel/monitoring/` | applied to the cluster |

`telemetry.Init` installs a global `MeterProvider` and `TracerProvider` when `OTEL_EXPORTER_OTLP_ENDPOINT` is set; otherwise it is a no-op, so the binary runs unchanged off-cluster. It is idempotent and process-global.

### Enable

1. Deploy the collector (`kubectl apply -f grpc/infrastructure/apps/_shared/otel/collector.yaml`). It receives OTLP on `:4317` (gRPC) and `:4318` (HTTP) and re-exports metrics for Prometheus on `:8889`.
2. Point TIDDE at it, on the tidde-operator Deployment:

   ```
   OTEL_EXPORTER_OTLP_ENDPOINT = http://otel-collector.tidde-system.svc:4317
   OTEL_EXPORTER_OTLP_INSECURE = true
   ```

### Data-platform connectors (Databricks / Snowflake)

TIDDE meters the live status of the organisation's data-platform connectors and exports it as `connector.up` (1 or 0). The API key lives in a Kubernetes Secret referenced by the connector configuration; it is never stored in the config.

- **Databricks**: `GET /api/2.0/clusters/list` with the token, reported as clusters running.
- **Snowflake**: a statement run through `/api/v2/statements` with a programmatic access token, reporting the active warehouse.

`GET /api/connectors/status` returns the statuses and whether OTel export is on; see Integrations › Connections.

### Instruments exported

| Metric | Meaning |
| --- | --- |
| `core.instances` | client instances provisioned |
| `core.compute_units` | total allocated Compute Units |
| `core.workloads_healthy`, `core.workloads_total` | platform workload availability |
| `core.finops_est_cost_cents` | estimated monthly compute cost (cents) |
| `connector.up{connector,type}` | data-platform connector reachability |
| `devex.runs_total` | agent runs in the DevEx window |
| `devex.success_rate` | overall agent success rate |
| `devex.deliverable_freq_7d_centi` | successful deployer-agent deliverables per day over 7 days, times 100 |
| `devex.agent_success_rate{agent}` | per-agent success rate (%) |
| `devex.mean_recovery_mins` | mean time from a failure to the next success |
| `devex.unrecovered` | failures with no later success |

In Prometheus the dots become underscores (`core_workloads_total`).

### What consumes them

`grpc/infrastructure/apps/_shared/otel/monitoring/`: `gmp-podmonitoring.yaml` (Google Managed Prometheus scrape of the collector's `:8889`), `gmp-rules.yaml` (alerts `CoreTelemetryAbsent`, `CoreWorkloadsDegraded`, `ConnectorDown`, `CoreFinOpsBudgetBurn`), `dashboard-tidde-platform.yaml` (a Grafana dashboard ConfigMap), and the Prometheus-Operator equivalents `servicemonitor.yaml` and `alerts-prometheusrule.yaml` for clusters without Google Managed Prometheus.

### DevEx metrics and run history

TIDDE keeps a run-outcome time series of its agents and computes reliability, throughput, success rate, deployment frequency and closed-loop recovery over it, served at `GET /api/devex`. The console's agent-run history is held by the console itself (`grpc/operators/tidde/internal/console/runstore.go`): the newest 10 runs of each agent per repository, 30-day retention, topped up from GitHub at most once per 5-minute interval per repository, so the Overview's frequent polling costs no GitHub REST calls. `GET /api/agent-runs` and `GET /api/devex` report `refresh` and `rateLimit`; a refresh that is failing, uncredentialed or held back by the quota reserve degrades `source` to `partial` and names the cause.

### Not yet there

- The collector's trace pipeline exports to `debug` (the pod log) only; there is no trace backend.
- The controller emits no custom reconcile success, latency or convergence instruments.
- Snowflake metering is liveness plus the active warehouse, not credits or query counts.
- True lead time needs commit-to-deploy correlation that run records do not carry.
- The self-heal circuit-breaker state is readable at `GET /api/mesh/selfheal` but is not exported as an OTel metric.

## Self-Hosted Data Runner

A **data-access runner** is a small process on a customer host (on-premises, at the edge, on a network TIDDE's cluster cannot see) that TIDDE sends source work to. It is not a CI runner. This page covers enrolment; the console page is **Settings › Integrations › Runners** (see Integrations › Runners).

**TIDDE dials the runner.** An admin enters the runner's address (an IPv4 address, a bracketed IPv6 address or an FQDN, plus a port) and the console connects to it from the tidde-operator pod. The runner never connects to TIDDE, so the runner host needs no route to TIDDE and TIDDE needs no inbound port. The link is mutual TLS on TIDDE's runner CA, and each side is identified by its certificate, not by an address.

> **A connected runner receives no work yet.** Every estate action routed to it is refused with `runner_offline` and the detail "connected; dispatch arrives in rollout step 6" (`grpc/operators/tidde/internal/console/runners.go`). Run on the Runink managed runner (`console`) meanwhile.

### Before you start

- **Reachability from TIDDE.** The tidde-operator pod must be able to open a TCP connection to the address. The pod network is IPv6 single-stack, so use an IPv6 address, an FQDN with an AAAA record, or an IPv4 address only where NAT64 or a host route exists. Open the port (default 7443) on the runner host's firewall for TIDDE's egress addresses only.
- **The runner CA exists.** The tidde-operator mints `tidde-system/tidde-runner-ca` on its first reconcile. If Enrol is disabled and names `TIDDE_RUNNER_CA_DIR`, the CA is not mounted yet. Back the Secret up off the node: losing it means every runner re-enrols.
- **You are a runner admin.** You must be on `TIDDE_RUNNER_ADMINS`, an optional key of `tidde-console-secrets`. When it is unset, every signed-in identity is a runner admin for registering a runner by hand.

### 1. Create the runner and its one-time ticket

Choose **Enrol a runner** and enter a name (a DNS label), the address (`[2001:db8::63]:7443`, `runner-1.example.com:7443`) and optionally a zone and labels. The API call is `POST /api/runners {name, address, zone, labels}`. The console shows the ticket **once**; it works once and enrols only this runner. TIDDE stores only the token's SHA-256. The console shows the command to run:

```sh
TIDDE_RUNNER_TICKET='crt1.…' tidde-runner serve --listen :7443
```

The ticket goes in the environment, never on the command line. `tidde-runner` refuses a ticket passed as an argument. A runner that TIDDE deploys gets its ticket as a 0600 file named by `TIDDE_RUNNER_TICKET_FILE` instead (`grpc/operators/tidde/cmd/tidde-runner/main.go`).

### 2. Start the runner on its host

Build `tidde-runner` from `grpc/operators/tidde/cmd/tidde-runner`, or use its image (`Dockerfile` beside it; runs as uid 65532, final stage `FROM scratch`). Run it as a dedicated user. The state directory (default `/var/lib/tidde-runner`, from `--state-dir` or `TIDDE_RUNNER_STATE_DIR`) holds `identity.pem` (certificate and private key, 0600, generated on this host and never leaving it), `ca.pem` and `runner.json`, `key.pending.pem` while an enrolment or renewal is in flight, and `revoked`, written if TIDDE revokes the runner, after which it refuses to start. Under a supervisor, pass the ticket on the first start only.

### 3. TIDDE enrols it

TIDDE dials the address as soon as the runner is created, then retries with backoff and on every reconcile tick; **Connect** (`POST /api/runners/{id}/connect`) tries right away. The runner accepts TIDDE's client certificate only if it chains to the CA the ticket pins; both sides prove possession of the ticket token, bound to the TLS connection; the runner sends a CSR for a key it just generated; TIDDE issues a short-lived runner certificate that names only `spiffe://core.runink/runner/<id>`; the runner is **ACTIVE**. TIDDE then polls the runner's Health every 15 seconds. The runner shows `lastSeen`, `version`, `certNotAfter`, `inFlight` and `limit` (4). If the ticket expires before the runner is reachable, or the console restarts in the meantime, choose **New token** and restart the runner with the new ticket.

### Operating it

- **Renewal is automatic**, well before the certificate expires.
- **Moving the runner.** Change its address with **Edit** or `PATCH /api/runners/{id}`. The certificate stays valid, because identity is not the address. Changing a pending runner's zone or labels revokes its ticket.
- **Choosing the runner per action.** Absent means the connection's binding; `console` means Runink managed; a name means that runner, with no fallback. The audit trail records which runner was used.
- **Revoking.** **Revoke** or `POST /api/runners/{id}/revoke`. TIDDE tells the runner, drops the connection and never dials it again; the runner exits and refuses to start on that state. To replace it, enrol a new runner with a new state directory.

### Letting TIDDE deploy it instead

On **Add runner**, "Where does it run?" offers the targets the console can deploy to: an on-premises Linux host over SSH (a rootless Podman container or a systemd user service, never root) or a Compute Engine VM in your project. TIDDE hands the runner its ticket inside the target, so you never see it. Deploying is admin-only: `TIDDE_RUNNER_ADMINS` must name you, and while it is unset nobody deploys. Every deploy is reviewed first (the page shows the plan and runs exactly that plan), credentials are referenced by id under `TIDDE_DEPLOY_SECRETS_DIR/<id>/<field>` (files 0400 or 0600; service-account JSON keys are refused), and **Decommission** revokes the runner first, then removes what the deploy created. On-premises artifacts are `TIDDE_RUNNER_IMAGE_ARCHIVE` (a single-image archive, with `_SHA256` and `_REF`) or `TIDDE_RUNNER_BINARY` (with `_SHA256`); on GCP the VM pulls the digest-pinned image from your registry (`TIDDE_RUNNER_GCP_IMAGE`).

### Snowflake and Databricks: the runner connects to TIDDE

A runner in Snowpark Container Services or on a Databricks job cluster cannot be dialled, so for those two targets only, the direction is reversed. TIDDE listens on `TIDDE_RUNNER_CHANNEL_LISTEN` and tells deployed runners to reach it at `TIDDE_RUNNER_CHANNEL_ADDR`; both must be set, or the two targets are listed unavailable. The runner has no address: it runs with `TIDDE_RUNNER_CHANNEL` set, dials TIDDE, checks TIDDE's certificate against the CA its ticket pins, enrols with the same ticket proof bound to that connection, and keeps one channel open, redialling with backoff. Revoking drops the channel and refuses every redial.

### What it does not do

A runner never dials TIDDE on the on-premises and GCP paths. It holds no source configuration and no stored credentials, schedules nothing, and its Health never touches a source.

## Android Client Guide

The TIDDE console (`flutter/`, package `core_console`) builds as a native Android app: applicationId `org.runink.tidde`, label "TIDDE" (`flutter/android/app/build.gradle.kts`). The applicationId is permanent once an app is published to Google Play.

One app serves every TIDDE deployment. No address is compiled in: the first screen asks for the address of your TIDDE (https only), checks that it answers like a TIDDE console, and remembers it (`flutter/lib/core/instance/instance_address.dart`). The workflow produces no direct-download APK: the debug APK and the release bundle are private artifacts, and distribution is through Google Play.

### What works

| Area | State |
| --- | --- |
| Instance address | Validated (https only, no credentials or paths in the address) and kept in the platform secure store |
| Password sign-in | The console sets one HttpOnly session cookie; the app keeps it in the secure store (Android Keystore through `flutter_secure_storage`), sends it only to the chosen instance and drops it on sign-out (`lib/core/instance/session_cookie.dart`) |
| Google account sign-in | Implemented (`lib/core/auth/`); it needs an Android OAuth client in the same Google Cloud project as the console's web client, and is not verified on a device in this repository |
| Pages served over gRPC (Ask TIDDE, TIDDE Studio, shared pages) | The app dials native gRPC (HTTP/2, TLS) to the instance (`lib/core/grpc/native_channel.dart`). The console serves the same services natively on `--console-grpc-bind-address` (`:9091`), and the edge routes `application/grpc` for the console host to that port (`devgateway.yaml`). The web console still uses gRPC-web |
| Voice input | `RECORD_AUDIO` is asked when the person taps the mic; `MODIFY_AUDIO_SETTINGS` and the Bluetooth permissions are removed in the manifest |
| Sign-up | None: access is by approval, and the sign-in screen offers no way to create an account |
| Paid checkout | Hidden in every Android build the workflow makes. Both pass `--dart-define=PLAY_STORE_BUILD=true`, so the Billing page shows the plan and seats but no prices, plan picker or checkout (`lib/features/billing/billing_view.dart`). A build made by hand without the define would sell: do not ship one |
| reCAPTCHA | Web only. An instance that requires it refuses the app's password sign-in and says so |

For Google sign-in the app asks the phone's account chooser for an ID token with `serverClientId` set to the console's web client id, which it reads from `/api/me` (`googleClientId`) at run time. The token's audience is the web client id, which `POST /auth/google` already accepts. The Android OAuth client is of type Android, package `org.runink.tidde`, plus the SHA-1 of each signing certificate in use (debug, upload and Play app signing keys). Without it the sign-in screen says Google sign-in is not set up for the app.

### Building

Always through `.github/workflows/build-android.yml` on a self-hosted runner:

- On a pull request that touches `flutter/android/**`, `pubspec.*` or the workflow, and on every manual run: `flutter build apk --debug --dart-define=PLAY_STORE_BUILD=true`, kept as the private artifact `tidde-android-debug` for 3 days. A debug APK holds unobfuscated Dart and is never published.
- Manual run with the input `release: true`: `flutter build appbundle --release --obfuscate --split-debug-info=… --dart-define=PLAY_STORE_BUILD=true`. The bundle is **unsigned**, kept as `tidde-android-release-bundle-unsigned-<sha>` for 7 days; the symbols are a separate private artifact, `tidde-android-release-symbols-<sha>`, for 90 days. They de-obfuscate crash stacks with `flutter symbolize` and must never ship with the bundle.

`flutter/android/app/build.gradle.kts` refuses a release build without `--obfuscate` and `--split-debug-info`. `grpc/internal/lint/android_play_test.go` holds the release rules: applicationId, compile and target SDK of at least 36, R8 and resource shrinking, never debuggable, no debug-key fallback, `INTERNET` as the only permission besides `RECORD_AUDIO`, no cleartext, backups off, and `PLAY_STORE_BUILD=true` on every `flutter build` in the workflow. On a developer machine the same commands work from `flutter/` after `flutter pub get`, with the Android SDK and a JDK 17.

The runner image bakes Flutter (3.44.2, `grpc/infrastructure/apps/github-runners/Dockerfile`) but no JDK and no Android SDK, so the workflow installs Temurin 17 and the Android packages (`platform-tools`, `platforms;android-36`, `build-tools;36.0.0`) per run, with `JAVA_TOOL_OPTIONS=-Djava.net.preferIPv6Addresses=true` because the runners have no IPv4.

### Signing

No signing key is on a runner or in GitHub: the workflow's bundle is unsigned. Sign it offline with your upload key and upload it in the Play Console (`jarsigner -keystore upload.jks app-release.aab upload`; `jarsigner -verify` checks it). With Play App Signing, Google holds the app signing key and signs what users install. Alternatively, on your own machine, `android/key.properties` (template `android/key.properties.example`, git-ignored) makes `flutter build appbundle` sign with the upload key directly; without it a release is unsigned and there is no fallback to the debug key. A build signed with the upload key cannot be installed over a Play-installed copy.

### Versions

`flutter/pubspec.yaml` carries `version: 1.0.0+1`. The part before `+` is the `versionName`; the number after it is the `versionCode`, which Google Play requires to be higher than every earlier upload. Bump it for every upload in a normal PR.

## iOS Client Guide

The iOS build goes onto an iPad over a cable, built on a Mac with a free Apple ID (a Personal Team); there is no App Store or TestFlight build. It is the same Flutter project as Android (`flutter/`, package `core_console`). **Nothing here has been built on a Mac in this repository**: the iOS project was generated with `flutter create --platforms=ios` and checked by tests on Linux.

| | |
| --- | --- |
| Bundle id | `org.runink.tide` (three Runner build configurations; `grpc/internal/lint/ios_project_test.go` pins it) |
| Display name | TIDDE |
| Deployment target | iOS 15.0 (project and Podfile, kept to one number by the lint test) |
| Address | none compiled in: the first screen asks for the TIDDE address (https only), as on Android |
| App Transport Security | default (TLS only) |
| Purchases | none in the iOS app |

**Permission.** One: the microphone, with this text in `flutter/ios/Runner/Info.plist`: "TIDDE records your voice only while a microphone button is on (Ask TIDDE, voice commands) and sends it to your own TIDDE deployment's speech-to-text. Nothing is recorded otherwise." Camera, photo library, location and speech recognition are not declared.

**No purchases.** The Billing page shows the plan and seats and says the organisation's administrator changes them. `consoleSellsHere` (`flutter/lib/features/billing/billing_view.dart`) is false for any iOS build and for any build with `PLAY_STORE_BUILD`.

### Google sign-in on iOS

As on Android, the app asks Google for an ID token with `serverClientId` equal to the console's web client id, read from `/api/me`, so no server change is needed. iOS additionally needs an **iOS OAuth client** in the same Google Cloud project: Credentials, Create credentials, OAuth client ID, application type iOS, with the bundle id you sign with. Then replace the two `REPLACE_WITH_IOS_CLIENT_ID` markers in `flutter/ios/Runner/Info.plist`: `GIDClientID` (`<number>-<hash>.apps.googleusercontent.com`) and the URL scheme in `CFBundleURLSchemes` (`com.googleusercontent.apps.<number>-<hash>`). A client id is public. If the consent screen is in Testing, add your account as a test user; the account must also be on the console's sign-in list. The build tool refuses a release while the marker is there.

### Build on the Mac

1. Install Xcode, open it once to accept the licence, then `xcode-select --install`, `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`, `sudo xcodebuild -runFirstLaunch`.
2. Install Flutter 3.44.2, the version the runner image bakes: `git clone https://github.com/flutter/flutter.git -b 3.44.2 ~/flutter`.
3. Install CocoaPods (`brew install cocoapods`) and check that `flutter doctor -v` is green for Xcode and CocoaPods.
4. The app needs the `ui` repository checked out beside the TIDDE repository (the pubspec path dependencies are `../../ui/...`):

   ```sh
   cd tidde/flutter
   flutter pub get
   flutter build ios --config-only
   open ios/Runner.xcworkspace        # the workspace, never the project
   ```

5. In Xcode, Settings, Accounts: add your Apple ID. On the Runner target, Signing & Capabilities: tick **Automatically manage signing** and choose *your name (Personal Team)*. If Xcode cannot register the bundle identifier, change it in that field to a unique one; the iOS Google client must then carry the same identifier. Do not commit the changed identifier.
6. On the iPad: connect the cable, **Trust This Computer**, and turn on Developer Mode (iOS 16 and later: Settings, Privacy & Security).

Then, from `flutter/`:

```sh
dart run tool/build_ios.dart <ipad-device-id>
```

which refuses while `Info.plist` holds the Google placeholder (or a mismatched pair), and otherwise runs `flutter build ios --release --obfuscate --split-debug-info=build/ios-symbols --dart-define=APPLE_STORE_BUILD=true` and then `flutter install --release -d <device-id>` (`flutter/tool/build_ios.dart`). `IOS_ALLOW_NO_GOOGLE=1` builds with the placeholder: password sign-in only. Keep `build/ios-symbols` to read a crash trace. A debug build started from the cable cannot be reopened from the home screen later, so install a release build. On first launch, trust your Apple ID under Settings, General, VPN & Device Management.

### Limits of a free account

The app stops opening after 7 days (build again; its data stays); at most 3 apps from free accounts on one device; no push, no iCloud, no TestFlight.

### Sign-in trace

The sign-in event (`grpc/operators/tidde/internal/signinlog`) names the client from a closed set: `web`, `android`, `ios`, `cli`, `unknown`. The console's own rows are all `web`, because the console cannot tell its web page, the Android app and the iOS app apart.

### Unverified

Not verified in code: that the generated project builds with Xcode and that `pod install` succeeds as written; that the plugins' native SDKs accept iOS 15.0; that the microphone prompt appears with the text above; and the Google sign-in token audience on a device.

## Google Play Store Distribution

Nothing is submitted to Google Play from this repository. The Android project (`flutter/android/`) and the workflow above produce a private, unsigned release bundle; the listing, signing and review are done in the Play Console.

What the bundle must satisfy (held by `grpc/internal/lint/android_play_test.go`): package `org.runink.tidde`, target API level at least 36, 64-bit, obfuscated with symbols kept apart, `INTERNET` and `RECORD_AUDIO` as the only permissions. After adding a plugin, read the merged manifest and confirm that is still true.

The Play listing material is under `docs/play-store/` in the repository: `listing.md`, `data-safety.md`, `content-rating.md`, `app-access.md`, `assets.md`, `subscriptions.md`, `testing-tracks.md` and `organisation-account.md`. For the Data safety form, what the app does is: it sends the person's sign-in and every request to the TIDDE instance they entered, and keeps the instance address and a session id on the device (not backed up); it talks to no other service. Play reviewers cannot sign in without an instance, an address and a password sign-in for them, so provide those in the Play Console's app access section.

The privacy policy is at https://docs.runink.org/tidde/privacy/; privacy requests go to contact@runink.org.
