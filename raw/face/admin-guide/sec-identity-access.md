---
type: Security
title: "Identity & access"
description: "Every gRPC call to FACE passes through one of two interceptors, AuthInterceptor (unary calls) or StreamAuthInterceptor (streaming calls). Both live in the backend's authentication."
tags: [face, admin, security-trust]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Security & Trust"
x-runink-order: 60
resource: "https://docs.runink.org/face/docs/architecture/security/identity-access/"
---

# Identity & access

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

Every gRPC call to FACE passes through one of two interceptors, `AuthInterceptor`
(unary calls) or `StreamAuthInterceptor` (streaming calls). Both live in
the backend's authentication interceptor and apply the same rules. Only the short list of
methods **below** runs without a session token.

## Sessions

- **The token is opaque and random.** A session token carries 256 random bits, base64url-encoded. The client never decodes it. The server keeps only the token's SHA-256 hash, in FACE's encrypted application root, together with the role, email and tenant it recorded at sign-in. None of those values come from the client.
- **Every request is validated.** The interceptor looks the token up in the session store on every call, reading through a cache that is at most 2 seconds old. A missing, unknown, revoked or expired token is refused with `invalid or expired session token`. A request with no token is refused with `authorization token is not provided`.
- **Lifetime.** Sessions last 12 hours. A service-account key is a session issued for 365 days.
- **A slow store is not a sign-out.** If the session store does not answer in time, the call fails with `Unavailable` (`the session store did not answer; try again`), not `Unauthenticated`, so the app retries instead of signing the person out.
- **Revocation.** Logout ends every session of the signed-in subject, as well as the bearer that made the call. The subject is taken from the verified request context, never from a token in the request body. Changing or deleting an account ends that account's sessions, because a session carries the role it was issued with. A revocation on any replica is honoured by every replica and runner within the 2-second cache window, and `TestARevokeOnTheControlPlaneIsRefusedOnARunner` tests exactly that.
- **The signing key is required.** A deployment-supplied signing key signs the short-lived MFA challenge. FACE refuses to start without it and never generates one. A key generated per process would differ between replicas.

## Sign-in methods

`IdentityService/Login` takes three methods: a password (`CREDENTIALS`), the
second step of a password sign-in (`MFA_VERIFY`), and an OIDC ID token
(`GOOGLE_OIDC`).

### Password, with TOTP

- Passwords are stored as bcrypt hashes.
- If the account has TOTP enrolled, a correct password does **not** issue a session. It returns `STATUS_MFA_REQUIRED` and a signed MFA challenge that expires after 5 minutes. A session is issued only after a valid TOTP code arrives with that challenge. TOTP verification accepts one 30-second step of clock skew either way.
- **A deployment can require TOTP.** A deployment setting names `all`, or a comma-separated list of roles (`admin`, `writer`, `reader`). A covered account with no TOTP enrolled is not signed in by its password alone: Login returns `STATUS_MFA_ENROLMENT_REQUIRED` with a fresh secret, and the session is issued only once the person has added it to an authenticator and entered a code. A value FACE does not understand stops the backend at startup. Unset, empty or `off` means no requirement.
- **The break-glass admin.** A deployment may define one break-glass administrator account, which FACE creates or updates with the `admin` role at every startup. Without that configuration no break-glass admin exists; FACE never invents one.
- When a deployment allows Google sign-in only, password sign-in is refused (`Password sign-in is disabled — use Google sign-in`) for every account except the break-glass admin.

### OIDC single sign-on

SSO is enabled when the deployment configures an OIDC issuer and client ID. The issuer
can be any standards-compliant OpenID provider. FACE verifies the ID token itself
against that issuer using Runink's shared OIDC verifier, so no identity
broker sits in between.

Verifying who someone is does not decide whether they may enter:

- The token must carry an email address with `email_verified` true. Otherwise the result is `SSO verification failed`.
- **The allowlist fails closed.** `AUTH_ALLOWED_EMAILS` lists who may sign in through SSO. If SSO is configured and the allowlist is empty, **nobody** can sign in through SSO (`SSO is not available on this instance`), and the operator gets a specific log line explaining why. A verified identity that is not on the list is refused with `This account is not authorized for this instance`.
- **The role comes from the instance's own grant.** On every SSO sign-in FACE reads the access grant for that email from its own instance (the users the Admin page edits) and records that role. An email the grant does not list, or whose grant has lapsed, keeps the role it already has. If the grant cannot be read, the sign-in is refused rather than given a guessed role.
- A first-time allowed user with no grant is given a local account with the lowest role (`Reader`) and a random password. That password is never derived from the OIDC subject, so password sign-in cannot become a predictable way into an SSO account.
- **The allowlist is re-checked on every request,** not only at sign-in, so removing an address from `AUTH_ALLOWED_EMAILS` refuses that person's next request. Runners do not hold the list: they accept the caller only as dispatched by the control plane over verified mesh mTLS.
- With TOTP, FACE checks the second factor only for password sign-in. For SSO the second factor belongs to the identity provider.

### Public bootstrap values

`GET /auth/config` tells the FACE web app how to sign in. It returns exactly
four fields and nothing else: `google_client_id` (the public OIDC client ID),
`oidc` (whether SSO is configured), `declared_variant` (the operator-declared
deployment variant, `standard` when unset) and `recaptcha_site_key`. No secret
ever passes through this endpoint.

reCAPTCHA is **not enforced on FACE**, and nothing on
these pages depends on it. The backend keeps an optional check that stays off
while its settings are unset, and they are unset on every FACE deployment.
With the check off,
`recaptcha_site_key` is empty and the app loads nothing from Google.

## Roles and authorisation

A session's stored role is mapped through the shared role vocabulary, and the
mapping fails closed:

| Stored role (accepted spellings) | FACE role | Policy tier |
| --- | --- | --- |
| `admin`, `org_admin`, `owner` | `ROLE_ORG_ADMIN` | Admin |
| `writer`, `editor` | `ROLE_WRITER` | Writer |
| `reader`, `viewer` | `ROLE_READER` | Reader |
| `service`, `service_account`, `svc` | `ROLE_SERVICE_ACCOUNT` | Reader |
| anything else, including empty | none: the request is refused | none |

An unrecognised role never falls back to a default. The request is refused with
`this account's role is not recognised on this instance, so it grants no access`.

Beyond the role, the interceptors enforce the following:

- **Service accounts cannot manage the instance.** A service account is refused on configuration, activation, identity and access-management methods with `RBAC: Service Accounts cannot perform management actions`. It keeps the reads a runner needs: `ListRunners` and `ListConnections`. In the policy engine it holds the Reader tier, so it cannot drive the agent loop's write-tier tools.
- **Licence and subscription checks fail closed.** If a signed (Ed25519) licence is configured, it takes precedence over the tenant registry. An invalid or expired licence refuses every call with `license expired or invalid`. Features restricted by subscription tier are refused with a `PermissionDenied` error.
- **Tenant scoping.** The verified tenant is the only tenant a handler may act on. A handler that accepts a tenant ID in its request has to compare it with the verified one. The service-account key issuer does exactly that and refuses with `cannot issue a service account for another tenant`. Only an organisation admin can issue service-account keys.
- **Scoped tokens stay scoped.** The token FACE mints for a carrier's media socket is refused as an API credential (`this token is scoped to the media socket and cannot be used for API calls`) and refused on the WebRTC signalling endpoint.

## The unauthenticated surface

This is the complete list of gRPC methods that skip session authentication.
`TestAuthExemptionsAreOnlyTheApprovedSet` parses both interceptors and fails if any other
method reaches its handler with no further check. The same test fails if one of
the two gated entries below loses its gate.

| Method (prefix) | Why it has no session token | What protects it instead |
| --- | --- | --- |
| `/semantics.v1.IdentityService/Login` | A caller cannot present a session before it has one. | The credential, MFA and SSO checks described above. |
| `/semantics.v1.ActivationService/ValidateLicense` | The licence key is itself the credential. | It returns a single boolean: whether the key is an Ed25519-signed licence within its validity window. |
| `/semantics.v1.RaftService/` | Consensus peers carry no user token. | Served **only** on the mesh mTLS listener. See [Defence in depth](/face/admin-guide/sec-zero-trust). |
| `/semantics.v1.ModelService/` | The backend dials its own model service. | **This process only:** a loopback caller that also presented a verified mesh certificate. Any other caller gets `ModelService is served to this process only (loopback + verified mesh mTLS)`. The one exception is `GetModelStatus`, which the app polls to show whether inference is ready; it is not exempt and needs a session like any read. |
| `/grpc.reflection.` | Debugging tools carry no user token. | **Verified mTLS peers only.** Loopback alone is not enough, because the edge delivers browser traffic over loopback. Any other caller gets `server reflection requires a verified mTLS peer`. |

A small set of plain-HTTP routes sits on the same server:

| Route | Authentication |
| --- | --- |
| `GET /auth/config` | Public by design. It returns only the four public fields listed above. |
| `GET /readyz`, `GET /livez` | Public, so the kubelet can probe them. They return check names and pass/fail results. |
| `/api/map/basemap/`, `/api/map/glyphs/` | Public. They serve the basemap tiles and glyphs the deployment configures, and answer `404` when none is configured. |
| `/twilio/voice`, `/twilio/message`, `/comms/twilio/status` | A valid carrier request signature is required, checked against the deployment's Twilio auth token or the one an admin set. With no token, the endpoint refuses every request (`503`) rather than accepting unsigned ones. Inbound messages are accepted only from senders that resolve to a known contact. |
| `/twilio/stream` | A short-lived signed token (10 minutes) in the stream URL FACE generated, checked **before** the WebSocket upgrade. |
| `/oauth/mail/callback` | No session, by design: it completes a mailbox connection, and the single-use OAuth state names which one. |
| `POST /webrtc/signal` | A session bearer token, verified exactly as on the gRPC path. |

The voice line is the one prompt path a person can reach without an account,
since it sits behind a phone number. The controls on that path are described in
**AI safety**.

> **Warning:** **Scope of these controls**
> 
> - **Session authentication is the authentication for user traffic.** A verified mTLS peer identity is recorded as an attribute, never accepted in place of a session (`TestAVerifiedMTLSPeerStillNeedsABearerToken`). Account hygiene (strong passwords, TOTP enrolment, a tight SSO allowlist) therefore bears the full weight of user authentication.
> - **MFA covers password sign-in.** TOTP is enforced for every account that has enrolled, and a deployment setting makes enrolment mandatory for the roles it lists. SSO sign-in relies on the identity provider's own second factor.
> - **One instance serves one customer.** Sessions and accounts are deployment-wide, and each customer gets its own FACE instance. The boundary between customers is the instance, not per-request routing inside one instance.
> - **Revocation takes up to 2 seconds to reach every replica.** It is prompt, but not instantaneous.
> - **Typed context keys prevent collisions, not false values.** The identity on a request is exactly as trustworthy as the session check that produced it.
