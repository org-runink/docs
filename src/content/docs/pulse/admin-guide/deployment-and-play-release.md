---
type: Runbook
title: "House Deployment & Google Play Release Guide"
description: "Deployment runbook for running PULSE on Runink house infrastructure and publishing Android releases to Google Play."
tags: [pulse, deployment, android, google-play]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: pulse
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 90
---
# House Deployment & Google Play Release Guide

## House deploy and rollout (staff)

This is Runink's own deploy procedure, not customer documentation. It was
moved here from the public admin guide on 2026-11-23 and rewritten on
2026-12-06 from `.github/workflows/cd-gx10.yml` and `deploy/gx10/`.

## Who deploys PULSE

**The `org-runink/pulse` repository deploys itself.** `.github/workflows/cd-gx10.yml`
builds the backend image and applies the manifests in `deploy/gx10/` to the
`pulse-system` namespace. Cluster bring-up and the cluster itself belong to
Runink TIDDE. The pod runs with `PULSE_ENV=production`. The manifests carry
namespaced objects only (a service account, the Deployment and the Service); no
Secret value is stored in the repository. `deploy/gx10/SECRETS.md` names every
Secret and key the deploy reads, never a value.

The names on the cluster:

| Object | Name |
|---|---|
| Deployment and Service | `pulse-backend`, so `kubectl -n pulse-system rollout status deploy/pulse-backend` |
| Pod label | `app.kubernetes.io/name=pulse-backend` |
| Container | `pulse-backend` |
| Replicas | 1 (the store has one writer) |
| Image | `pulse-backend`, built by `cd-gx10.yml` |

## How a change reaches production

`cd-gx10.yml` runs on every push to `main` and on manual dispatch. It builds
`grpc/Dockerfile` for arm64 on the house runner and pushes the image tagged
with the commit and `:latest`. It then renders `deploy/gx10` with the image
pinned by the digest it just pushed and applies it to `pulse-system` only,
waits for the rollout, names the running pod and compares that pod's image
digest with the one pushed. A mismatch fails the run. Before it applies
anything it checks that every required Secret key exists (presence only, never
the value) and fails naming the missing Secret and key.

## What this repository ships

The backend image, built from `grpc/Dockerfile` with the **repository root**
as the build context. The build is self-contained: it fetches the sibling
libraries `grpc/go.mod` points at, at pinned commits, and compiles a static,
cgo-free server. The server in the image is still the Go one; the Rust server
in `rust/` is not yet the one deployed (`rust/README.md`: the server crate is a
skeleton). There is no Flutter or web stage; PULSE ships as an Android
app. Every base image is pinned by digest and comes through the
`BASE_REGISTRY` build argument (`grpc/Dockerfile`; the default is the upstream registry, and the platform can point it at a local mirror).

The runtime image is `debian:bookworm-slim` with **ffmpeg** (Reels, Stories and
other videos; Runink's own LGPL-only build with OpenH264, libvpx, libopus and
LAME, built in the Dockerfile `ffmpeg-build` stage, never Debian's package) and
**chromium** (everything that reads live web pages: the audit, lead prospecting,
market signals). The entrypoint is `pulse-server serve`; nothing runs beside it
and nothing durable is kept in the pod.

---

## Google Play release (staff runbook)

Moved here from the public docs site on 2026-11-23: it is the house release
procedure, not customer documentation. PULSE is not on Google Play yet; the
store release is parked. When it ships, it is planned to go through Google Play,
published by the Runink
organization developer account (one account for every Runink app). This page
lists every step from source to the internal testing track. Each step says
whether the code does it (**code**, with where) or the owner does it
(**owner**). Sources, read 2026-11-02 (the deadline has passed):

- [Publish your app](https://developer.android.com/studio/publish) and
  [Sign your app](https://developer.android.com/studio/publish/app-signing)
- [Target API level requirements](https://developer.android.com/google/play/requirements/target-sdk):
  from 2026-08-31, new apps and app updates must target **Android 16 (API 36)**
  or higher. The extension Google offered ran to 2026-11-01 and has passed.
- [Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Graphic assets](https://support.google.com/googleplay/android-developer/answer/9866151)

## 1. The release build: code

| Step | Status | Where |
|---|---|---|
| Application id `org.runink.pulse` (it can never change after the first upload) | code | `flutter/android/app/build.gradle.kts` |
| `targetSdk` and `compileSdk` 36 | code | `playTargetSdk` in `app/build.gradle.kts`, checked by `grpc/cmd/android_release_test.go` |
| `minSdk` = Flutter's floor (API 24); the plugins need 23 | code | `app/build.gradle.kts` |
| `versionCode` = first-parent commit count of the branch, `versionName` = pubspec version + commit | code | `app/build.gradle.kts`; `-PpulseVersionCode=<n>` outside a git checkout |
| R8 minify and resource shrinking, not debuggable, native symbol table for Play | code | `release { … }`, `app/proguard-rules.pro` |
| A release build without `--obfuscate --split-debug-info` is refused | code | `app/build.gradle.kts` |
| Permissions: internet, microphone (voice commands, assistant call, your own voice recording for a digital twin), audio routing; nothing else (photos and videos come from the system file picker or camera app) | code | `app/src/main/AndroidManifest.xml`, checked by the test above |
| No cleartext traffic; no backup of app data | code | `res/xml/network_security_config.xml`, `res/xml/data_extraction_rules.xml` |
| Package visibility for https links, `mailto:` and the camera app | code | `<queries>` in the manifest |
| Hi-res icon 512×512 and feature graphic 1024×500 | code | `store/play/`, drawn by `grpc/tools/brandassets` (`-check` covers them) |
| Phone screenshots (at least 2; 4 at 1080 px for promotion) | **not done** | need the app running against a deployment with real data |

Build the bundle:

```bash
cd flutter
flutter build appbundle --release --obfuscate \
  --split-debug-info=$HOME/.cache/pulse-android-symbols/$(git rev-parse --short HEAD) \
  --dart-define=PULSE_BACKEND_URL=https://<the public PULSE host>
```

Without `PULSE_BACKEND_URL` the app talks to `http://localhost:50051` and
cannot reach PULSE from a phone; the build warns. Keep the symbols directory:
`flutter symbolize` needs it to read a crash trace. The **Build Android App
Bundle** workflow (manual) does the same and keeps the unsigned bundle and the
symbols as private workflow artifacts; it publishes nothing.

## 2. Signing: owner, no secret in any repository

Play App Signing: Google holds the **app signing key**; the owner holds an
**upload key** outside every repository and CI system.

1. **owner**, once: create the upload key (Play needs validity past
   2033-10-22):

   ```bash
   mkdir -p ~/.config/runink/android && chmod 700 ~/.config/runink/android
   keytool -genkeypair -v -keystore ~/.config/runink/android/pulse-upload.jks \
     -storetype PKCS12 -alias pulse-upload -keyalg RSA -keysize 4096 \
     -validity 10000 -dname "CN=PULSE upload, O=Runink"
   ```

   Keep the keystore and its password in the owner's password manager. If it
   is lost, Play Console can reset the upload key; the app signing key is not
   affected.
2. **owner**, each release, either way:
   - sign the unsigned bundle: `jarsigner -keystore ~/.config/runink/android/pulse-upload.jks app-release.aab pulse-upload`; or
   - build signed: copy `flutter/android/key.properties.example` to
     `~/.config/runink/android/pulse-key.properties` (chmod 600), fill it in, and
     add `-PpulseKeyProperties=$HOME/.config/runink/android/pulse-key.properties`
     (or set `PULSE_ANDROID_KEY_PROPERTIES`) to the build.

   With no key given the build says `UNSIGNED` and produces an unsigned bundle,
   which Play will not accept until it is signed.

## 3. Play Console: owner

| Step | Status |
|---|---|
| Runink organization developer account (D-U-N-S number, verified identity, fee) | owner |
| Create the app: name **PULSE**, default language, App, Free, declarations | owner |
| App signing: accept Play App Signing (Google-generated app signing key); the first signed upload registers the upload key | owner |
| Google sign-in: create an Android OAuth client for `org.runink.pulse` with the **app signing** key's SHA-1 (Test and release › App integrity) | owner |
| Privacy policy URL: `https://docs.runink.org/pulse/privacy/` (this site, `website/content/privacy/`). Use `runink.org/pulse-privacy/` until `docs.runink.org/pulse/privacy/` answers 200 | owner enters it |
| App access: sign-in is required, so give reviewers a working account and how to sign in | owner |
| Ads: no ads | owner (code has no ad SDK) |
| Content rating questionnaire: a business tool; no violence, sexuality, gambling or user-to-user public sharing; it does publish to the user's own social accounts | owner |
| Target audience: 18 and over; not designed for children | owner |
| Data safety: transcribe `store/data-safety.md` (in the repository), answered from the code; its OWNER/COUNSEL items are settled first (section 6 below) | owner |
| Government, financial, health apps: none apply | owner |
| Account deletion: in-app path **code** (Account › Privacy and your account, `IdentityService.DeleteAccount`); web URL `https://runink.org/account-deletion/` (names PULSE, live) | code + owner enters the URL |
| Store listing: short and full description from `store/listing.md` (it now describes digital twins, presenter videos and AI calls), icon and feature graphic from `store/play/`, screenshots | owner (screenshots not done) |
| **Internal testing first**: create the internal track, add testers by email, upload the signed bundle, roll out | owner |
| Closed testing, then production, when the Console allows it | owner |

## 4. Open decisions: owner

- **Payments.** The Android app never sells. It is built with
  `--dart-define=PLAY_STORE_BUILD=true` (`.github/workflows/build-android.yml`,
  checked by `grpc/cmd/android_release_test.go`), and in that build the shared
  Subscription page shows the plan and seats only: no list prices, plan
  picker, checkout or billing-portal link, and a note that the
  organisation's administrator chooses the plan. Seats are bought on the web.
  Any change to how the Android app sells is an owner decision.
- **The public backend host.** Build the app with `PULSE_BACKEND_URL` set to
  the public https address of the deployment (see **Public address and
  redirects**). The Android app speaks native gRPC, so the edge in front of
  PULSE must pass `application/grpc` through over HTTP/2; confirm that before a
  release, because without it every call from the app fails.
- **`contact@runink.org`** must be a monitored mailbox: the web deletion route
  names it.

## 5. Account deletion: what the code does

`IdentityService.DeleteAccount` (`grpc/cmd/delete_account.go`) checks the typed
email, refuses the break-glass admin and the only admin, ends every session of
the account, then stops what is still running for it and erases what lives
outside the tables (`db.RegisterAccountBefore`, `grpc/cmd/account_delete_steps.go`:
lip-sync and presenter jobs in flight, with their lipsyncd jobs deleted; the
custom voices at the voice service; the grants at the providers, revoked where
the provider has a revocation call), then deletes the account's rows from every
table that holds them (each table registers its deleter,
`db.RegisterAccountData`) and the files in the media vault and the audit
attachments (`grpc/cmd/account_media_delete.go`, every blob delete through the
one `blobEraser` seam in `grpc/cmd/blob_eraser.go`), and the account itself last
(`grpc/internal/db/delete_account.go`). The rows leave the
live tables at once. Earlier versions of them, sealed under PULSE's key, stay in
the object store's table history until the hourly compaction and the
24-hour vacuum remove them (`grpc/internal/db/maintain.go`). What stays on
purpose: the do-not-call numbers and loop-control audit entries the person made (the person is replaced by `deleted-account`), the opt-out
list, the deployment's shared contacts and carrier settings, and TIDDE's own
billing and swarm-report records, which PULSE does not hold. There is
no database replica and no SQLite file.

## 6. Data safety: what the form says and what is still open

Source: `store/data-safety.md`, answered from the code on 2026-11-23. In short:

- **Collected, not shared:** name and email (sign-in); photos and videos
  (logos, pictures, and a person's own photo or short video for a digital
  twin, with the presenter videos made from them); voice or sound recordings
  (voice commands, transcribed on Runink's own service and not kept, and a
  person's own voice sample for a twin, kept sealed until consent is withdrawn);
  messages (the assistant's chat, email from the person's own mailbox, and
  the owner's text or WhatsApp question, both off by default); the app's own
  content (drafts, campaigns, leads, call outcomes).
- **Not collected:** location, device contacts, calendar, health, financial
  information, device or advertising identifiers, crash or diagnostic data.
- **Third parties:** no third-party AI service and no analytics or advertising
  SDK. Twilio carries AI calls and the owner's text messages as Runink's
  carrier; Google, Microsoft and the social networks receive only what the
  person sends to their own accounts.
- **Deletion:** in the app (Account, Privacy and your account), by email, and
  by withdrawing consent for a twin's recordings.
- **AI-generated content:** a lip-synced video carries an on-screen
  "AI-generated" label and a note in the file, with no switch to remove them;
  an AI call opens by saying it is an automated AI assistant.
- **Reporting AI content:** every place that shows generated content has a
  "Report this content" control (reason and optional note); the report goes to
  the account's administrator in Admin and nowhere else (built 2026-11-23).

Open before the form is submitted, each marked **OWNER/COUNSEL** in
`store/data-safety.md`: counsel's reading of the consent text for face and
voice data in each region; whether the lip-sync face check counts as biometric
data; how long the speech service keeps a registered voice
after consent is withdrawn or the account is deleted; the wording of the
recording notice on AI calls; the legal basis for calling leads; and wording
for the swarm run reports, which are not sent today.
