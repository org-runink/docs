---
type: Guide
title: "Machine enrolment"
description: "Enrol a River machine with TIDDE: mint a one-time bundle, let the installer redeem it for a short-lived mesh identity, list, renew and revoke nodes."
tags: [tidde, admin, administration, river, enrolment]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Administration"
x-runink-order: 20
resource: "https://docs.runink.org/tidde/docs/admin-guide/machine-enrolment/"
---

# Machine enrolment

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

Enrolment gives a River machine a short-lived mesh identity that TIDDE can verify, with nobody typing on the machine. You mint a one-time **bundle** on the console; the River installer checks it, redeems it over TLS and receives a mesh certificate (a **leaf**) that names the machine. The machine then renews the leaf by itself until you revoke it (`docs/design/machine-enrolment.md`).

Enrolment is not River's own cluster membership, and it does not hand the machine a disk key: that key is generated on the machine and never travels in a bundle.

## What you need

| Item | Detail |
| --- | --- |
| Platform administrator | minting and revoking require a session whose identity is on `TIDDE_PLATFORM_ADMIN`. The variable **must** be set: with no list, nobody may mint |
| Signing key | an Ed25519 key file, `TIDDE_ENROL_SIGNING_KEY_FILE`, mode 0600, mounted read-only into the console only while you want to mint |
| Issuing CA | a dedicated CA directory, `TIDDE_ENROL_CA_DIR`, with `ca.crt` and `ca.key`. Never copy the mesh CA key into the console |
| Issuer address | `TIDDE_ENROL_ISSUER_URL`, `https://host[:port]` only |
| Public route | `/enrol/v1/*` must reach the console through the ingress. These two routes need no session |

Optional: `TIDDE_ENROL_TOKEN_TTL_HOURS` (default 24, at most 168) and `TIDDE_ENROL_LEAF_TTL_MINUTES` (default 60, at most 1440). If a required variable is unset, minting answers 503 and names it (`TIDE-ENROL-014`).

### Create the signing key

On a trusted workstation:

```sh
tidde-enrol-keygen /path/to/enrol-signing.pem
```

It writes the private key with mode 0600 and never prints it. It prints the public key (base64 and hex) and its `key_id`. Give only the **public** half to the River image build, which bakes it in; the installer verifies every bundle against it (`rust/crates/tidde-enrol/src/bin/keygen.rs`).

### Serve the public endpoint

Serve the issuer address with a TLS certificate that chains to the CA the bundle pins and names the issuer host. The installer validates the issuer against that CA only, never against system roots. Make sure the last `X-Forwarded-For` hop is the real client address, because the rate limit keys on it.

## Mint a bundle

A platform administrator posts the tenant and cluster, both DNS labels of at most 40 characters:

```sh
curl -sS -X POST https://<console-host>/api/enrol/tokens \
  -H 'Content-Type: application/json' \
  -b 'core_console_session=<your-session-cookie>' \
  -d '{"tenant":"example","cluster":"prod","ttl_hours":24}'
```

The answer is `201`, `Cache-Control: no-store`, and carries the signed bundle **once**. `ttl_hours` is optional; a lifetime of zero or over 7 days is refused. Copy the bundle onto the install medium or deliver it to the installer. Only the SHA-256 of the token is stored, so a lost bundle cannot be shown again: mint a new one.

The bundle is a signed envelope (at most 32 KiB) whose payload holds the tenant, cluster, issuer URL, the issuer's CA certificate and its fingerprint, the one-time token and a validity window of at most 7 days (`rust/crates/tidde-enrol-bundle/src/lib.rs`). Treat the token as a secret: never log it or paste it into a ticket.

## What the installer does

1. Verifies the bundle against the baked-in public key. A bundle that cannot be verified never enrols, and the installer writes nothing.
2. For a bundle on the install medium, a verified signature is the authorisation and there is no prompt. For a bundle that arrives over the network the installer shows one confirmation screen with the tenant, cluster, issuer URL, CA fingerprint and signer.
3. Generates a P-256 key on the machine; the private key never leaves it.
4. Redeems the token at `/enrol/v1/redeem` over TLS pinned to the bundle's CA.
5. Writes the CA and leaf certificates and sets the machine's River node id.

The server picks the machine's identity: `spiffe://runink/ns/river-<tenant>/sa/node-<node_id>`. Names requested in the certificate request are ignored. The `node_id` is the first 8 bytes (16 hex) of the SHA-256 of the machine's public key.

### One token, one machine

The token is consumed in the same atomic step that issues the leaf and registers the node. If the response is lost, the installer cannot retry the same token: mint a new bundle. A reinstalled machine generates a new key, so it is a **new** node; revoke the old record.

Every token that cannot enrol gets the same answer, `403 enrolment refused`, whether it is unknown, spent, revoked, expired or for another tenant or cluster. The reason is in the console log only. Public calls are limited to 20 a minute per source and 300 a minute in all, then answer `429` with `Retry-After`.

## Renewal

A leaf lives one hour by default and at most 24 hours. Before it expires the machine posts to `/enrol/v1/renew` with proof that it holds the current leaf key. The server checks that the node exists and is active, the request time is within 300 seconds, the leaf chains to the issuing CA and carries the node's identity, and the signature verifies. A node that missed its window, or was revoked, enrols again with a new bundle (a revoked key cannot).

## See and revoke nodes

`GET /api/enrol/nodes` returns the enrolled nodes and the token states to any signed-in session; it carries no hash and no secret. The console shows the same list as an **Enrolment** section, "River machines enrolled with this TIDDE", with each node's id, tenant, state (active or revoked), enrolment time and last seen time. The section is shown to platform administrators of the instance (`flutter/lib/features/enrol/enrol_view.dart`, `flutter/lib/features/main/views/main_scaffold.dart`).

To revoke:

- **A node:** choose **Revoke** on its row and give a reason (at most 300 printable bytes), or call `POST /api/enrol/nodes/{node_id}/revoke` with `{"reason":"..."}`.
- **An unused token:** `POST /api/enrol/tokens/{bundle_id}/revoke`.

Revoking stops renewal and the node's key can never enrol again. The mesh has no revocation list, so the node's access ends when its current leaf expires: at most `TIDDE_ENROL_LEAF_TTL_MINUTES` later, never more than 24 hours.

Minting and revoking are audited (`enrol.mint`, `enrol.revoke_node`, `enrol.revoke_token`) with the actor.

## Rotate keys

- **Signing key:** run `tidde-enrol-keygen` for a new path, give the new public half to the image build, swap the mounted file. Bundles signed with the old key stop verifying on images built with the new one, so mint again after the swap.
- **Issuing CA:** add the new CA to the trust bundles of the services that must accept machine leaves, then switch `TIDDE_ENROL_CA_DIR`. Leaves last at most 24 hours, so machines move to the new CA at their next renewal (`docs/ops/enrolment-provisioning.md`).

## Troubleshooting

Every refusal in the console log carries an `error_code`, `TIDE-ENROL-001` to `TIDE-ENROL-015`, with the reason and a hint; the table is `rust/crates/tidde-enrol/ERRORS.md`. The common ones:

| Code | Meaning | What to do |
| --- | --- | --- |
| `TIDE-ENROL-004` | a token was refused (spent, revoked, expired, wrong tenant or cluster) | mint a new bundle; repeated unknown tokens from one source are probing |
| `TIDE-ENROL-006` | rate limit | a flood or a retry loop |
| `TIDE-ENROL-007` | the issuing CA could not be loaded; nothing was consumed | provision `TIDDE_ENROL_CA_DIR` |
| `TIDE-ENROL-012` | a renewal was refused | enrol again with a new bundle |
| `TIDE-ENROL-014` | minting is withheld: a required variable is unset | set the variable the 503 names |
| `TIDE-ENROL-015` | a key that is already registered tried to enrol | a reinstalled machine must use a new key |

## Limits and what is not built

- The registry holds at most 5000 tokens and 5000 nodes by default (`rust/crates/tidde-enrol/src/limits.rs`) and a document budget of 1 MiB; used or expired tokens are pruned after 30 days.
- The console has no screen to mint a bundle; minting is the API above.
- A machine leaf is accepted by TIDDE services only after the issuing CA is in their trust bundles.
