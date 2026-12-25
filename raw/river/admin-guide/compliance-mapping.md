---
type: Security
title: "Compliance mapping: CIS, SOC 2 and ISO 27001"
description: "Which Runink River mechanism covers which control family of the CIS Linux benchmarks, SOC 2 and ISO 27001 Annex A, where the evidence is, and what is not covered. A mapping, not a certification."
tags: [river, admin, security, compliance]
okf_version: "0.3"
updated: "2026-12-12"
x-runink-product: river
x-runink-guide: admin-guide
x-runink-group: "Security and Trust"
x-runink-order: 15
resource: "https://docs.runink.org/river/admin-guide/compliance-mapping/"
---

# Compliance mapping: CIS, SOC 2 and ISO 27001

This page maps control families from three frameworks to what Runink River does, and says where to find the evidence. **It is a mapping, not a certification, an audit or an attestation.** Runink River holds no CIS, SOC 2 or ISO 27001 certificate, has had no independent assessment, and nothing here says otherwise. A mapping helps your own assessor find what the operating system contributes; whether your organisation meets a framework is decided by your organisation's controls and your assessor, not by an operating system. Runink River is a name, not an abbreviation.

## How to read the status column

| Status | Meaning |
|---|---|
| Implemented and tested | The code exists and automated tests, build-time lints or a test virtual machine exercise it. It has **not** been run on real hardware. |
| Implemented, unrun on ISO | The code exists, but no run of the released ISO on a machine has shown it working, or it is tested only against stand-ins for the real disk, TPM or firmware. |
| Not implemented | Nothing in Runink River does this. |
| Owner process | A person or an organisation does this, not the software. Runink River's part is a document, not a mechanism. |

No signed Runink River release exists yet (see [Release signing](release-signing.md)), so no row describes a published release. Rows describe the current source tree.

## CIS Linux benchmark areas

The CIS benchmarks are written for a particular distribution and version. Runink River is not a CIS-benchmarked distribution, and no CIS scoring tool has been run against it. These rows map the benchmark's *areas*, not its numbered recommendations.

| Area | Runink River mechanism | Evidence | Status |
|---|---|---|---|
| Filesystem: encryption and layout | ZFS root with native `aes-256-gcm` encryption inherited by every dataset; only the EFI partition is unencrypted and holds boot files. Swap is compressed RAM, never disk. See [ZFS and encryption](zfs-encryption.md). | `river lint at-rest` (build-time lint); installer checks the pool is encrypted after creating it; installer run in a test virtual machine | Implemented, unrun on ISO |
| Filesystem: secret file modes | The `river-perms` s6 oneshot re-asserts owners and modes of secret files at every boot. | s6 service `river-perms`; `river-acl` crate (declared ACLs, read-only drift check) | Implemented, unrun on ISO |
| Filesystem: per-directory mount options (`nodev`, `nosuid`, `noexec`) | Not mapped. | none | Not implemented |
| Services: no unneeded services | No systemd; a small s6 service tree; the package set is closure-linted. See [Services with s6](services-s6.md). | `river lint closure`; the `s6` service directories in the image profile; `crates/riverd/tests/s6.rs` | Implemented and tested |
| Services: remote access | `sshd` is supervised but port 22 stays closed until the owner lists it. | `runink-fw` rules; `river lint firewall` | Implemented and tested |
| Network: host firewall | One default-deny nftables table (`inet runink_fw`), loaded before the network starts, dropped packets logged. See [Firewall](firewall.md). | `river lint firewall` (also loads the ruleset into a throwaway network namespace where the host allows); `crates/river-ingress` tests for the ingress rules | Implemented and tested |
| Network: kernel parameters | Pointer hiding, `dmesg` restriction, kexec disabled, ptrace scope, BPF JIT hardening, in a separate `sysctl.d` file. | `etc/sysctl.d/10-runink-hardening.conf` in the image profile | Implemented, unrun on ISO |
| Network: internal traffic | Cluster traffic between River nodes is IPv6 only. The riverd A2A and Raft peer plane is mutual TLS 1.3 with short-lived certificates and a SPIFFE allowlist. | `crates/riverd/tests/mtls.rs`, `ipv6_only.rs`; `river lint ipv6-internal` | Implemented and tested |
| Logging and auditing: tamper-evident record | The doctor's audit log is sealed at rest and hash-chained; `river-doctor verify` checks it. See [The self-healing doctor](self-healing-doctor.md). | `crates/river-doctor` (`audit.rs`, `scenarios.rs`); `runi-chain` and `runi-seal` crates | Implemented and tested |
| Logging and auditing: other records | Firewall drops go to the kernel log; the janitor writes its own action log. | [Firewall](firewall.md), [The janitor](janitor.md) | Implemented, unrun on ISO |
| Logging and auditing: system-call audit, central log shipping | Not mapped. | none | Not implemented |
| Access and authentication: disk | Passphrase at every boot; opt-in TPM unlock keeps the passphrase valid. See [Secure Boot](secure-boot.md). | `crates/river-tpm` tests with a software TPM; `tpm-guest.sh` | Implemented, unrun on ISO |
| Access and authentication: accounts | Password policy, lockout and multi-factor sign-in are not mapped. | none | Not implemented |
| Access and authentication: confined code | `river-sandbox` runs untrusted code with no capabilities and a deny-list of paths. See [river-sandbox](sandbox.md). | `crates/riverd/tests/sandbox-confinement.sh` (skips, and says so, where the host lacks bubblewrap) | Implemented and tested |
| System maintenance: signed updates | Every package and database must carry a valid signature from the one release key. See [The package repositories](package-repository.md). | pacman `SigLevel = Required DatabaseRequired`; `river repo verify` (publisher side) | Implemented, unrun on ISO |
| System maintenance: rollback | A boot environment is taken before every package transaction and the transaction stops if that fails. | `crates/river-be` tests; test virtual machine with real ZFS. See [Boot environments](boot-environments.md) | Implemented and tested |
| System maintenance: whole-release upgrade | `river-upgrade` stages a release into a new boot environment. | `crates/river-upgrade` tests against stand-ins; **not run on a real disk** | Implemented, unrun on ISO |
| System maintenance: pinned inputs | Upstream sources and package snapshots are pinned and checked at build time. | `seed.lock`, `sources.lock`; `river lint k0s-pin`, `river lint rust-lock` | Implemented and tested |

## SOC 2 trust services criteria

SOC 2 is an attestation by an auditor about an organisation's controls over a period. Software cannot be "SOC 2 compliant"; it can supply mechanisms for an organisation's controls. Only the common criteria CC6 to CC8 and availability A1 are mapped. CC1 to CC5 and CC9 (governance, risk assessment, monitoring of controls, vendor risk) are about the organisation and are not mapped here.

| Criterion | Runink River mechanism | Evidence | Status |
|---|---|---|---|
| CC6.1 Logical access security | Encrypted pool; default-deny firewall; mutual TLS between nodes; ACL manifest for service accounts. | See the CIS rows above; `crates/river-acl` | Implemented and tested |
| CC6.2, CC6.3 Registering users, granting and removing access | Who may have an account and what they may do is the operator's decision. | none | Owner process |
| CC6.6 Boundary protection | `runink-fw` inbound default-deny; forwarding dropped unless an interface is named. | `river lint firewall` | Implemented and tested |
| CC6.7 Transmission of data | The riverd A2A and Raft peer plane is mutual TLS 1.3 over IPv6 with a SPIFFE allowlist; release downloads are verified by signature and checksum ([Verify a release](verify-a-release.md)). | `crates/riverd/tests/mtls.rs` | Implemented and tested |
| CC6.8 Prevention of unauthorised or malicious software | Signed packages; optional own-key Secure Boot with kernel module signature enforcement; sandbox for untrusted code. | `crates/river-secureboot` tests (`modsig.sh`, `ovmf.sh` in a virtual machine); not run on real firmware | Implemented, unrun on ISO |
| CC7.1 Detection of configuration changes and vulnerabilities | The doctor watches services, pools, network, certificates, clock, kernel log and resources; lints check the build. | `crates/river-doctor` (`scenarios.rs`, `observers.rs`) | Implemented and tested |
| CC7.2 Monitoring for anomalies | The doctor learns a baseline per machine and flags a change of regime; every decision is audited. | `crates/river-doctor` | Implemented and tested (not watched on a real machine over weeks) |
| CC7.3, CC7.4 Evaluating and responding to incidents | Project-side process in [Incident response and vulnerability disclosure](incident-response.md); machine-side steps in [Runbooks](runbooks.md). | those pages | Owner process |
| CC7.5 Recovery from incidents | Boot-environment rollback; the disk has no recovery key or escrow: the passphrase is the only way in. | `crates/river-be` tests | Implemented and tested |
| CC8.1 Change management | Boot environment before every update; signed releases; pinned inputs; project review rules ([Contributing](../developer-guide/contributing.md)). No independent reviewer exists today. | `crates/river-be`; [Governance](../developer-guide/governance.md) | Implemented and tested for the update path; independent review is a gap (owner process) |
| A1.1 Capacity | The doctor watches memory and disk; the janitor removes only what it can prove unused. | `crates/river-doctor`, `crates/river-janitor` | Implemented and tested |
| A1.2 Recovery infrastructure, backups | Boot-environment snapshots are on the same pool; they are not a backup. No backup product is shipped. | none | Not implemented |
| A1.3 Testing of recovery | Rollback tested in a test virtual machine; never on real hardware. | `crates/river-be` | Implemented, unrun on ISO |

## ISO/IEC 27001 Annex A themes

The standard certifies an organisation's management system. Annex A lists controls an organisation may choose. Rows below cover the technological theme (A.8) where an operating system contributes, and say which other themes are not software.

| Annex A theme or control | Runink River mechanism | Evidence | Status |
|---|---|---|---|
| A.5 Organisational: policies, roles, supplier relationships, incident management | Security policy and disclosure process; the licence map. The package set includes third-party software under its own licences. | [Incident response and vulnerability disclosure](incident-response.md), [Licensing](../developer-guide/licensing.md) | Owner process |
| A.6 People | Not a software matter. | none | Owner process |
| A.7 Physical | Disk encryption protects a lost or stolen machine at rest. The rest is the operator's. | [ZFS and encryption](zfs-encryption.md) | Implemented, unrun on ISO (the rest is owner process) |
| A.8.5 Secure authentication | Boot passphrase; opt-in TPM unlock. Account policy not mapped. | `crates/river-tpm` | Implemented, unrun on ISO |
| A.8.7 Protection against malware | Signed packages; Secure Boot opt-in; sandbox. No malware scanner is shipped. | see CC6.8 | Implemented, unrun on ISO |
| A.8.8 Management of technical vulnerabilities | Pinned upstreams so a fixed version is a deliberate bump; private reporting channel. | `seed.lock`, `sources.lock`; [Report a vulnerability](reporting-vulnerabilities.md) | Implemented and tested (pins); owner process (response) |
| A.8.9 Configuration management | Image profile in source control; the lints check it at build time. | `river lint` | Implemented and tested |
| A.8.13 Information backup | Not shipped. Boot environments are snapshots on the same pool. | none | Not implemented |
| A.8.15, A.8.16 Logging, monitoring | See the CIS logging rows and CC7.1 and CC7.2. | `crates/river-doctor` | Implemented and tested (the doctor's log only) |
| A.8.20 to A.8.22 Network security | Default-deny firewall; IPv6-only mutual TLS between nodes. | see CIS network rows | Implemented and tested |
| A.8.24 Use of cryptography | ZFS `aes-256-gcm`; OpenPGP P-384 release signatures; sealed state at rest for the doctor and `riverd`. | `crates/riverd/tests/encryption.rs`; `runi-seal` | Implemented and tested |
| A.8.25 to A.8.29 Secure development and testing | Lints and automated tests run on changes; no external security review has been done. | [Contributing](../developer-guide/contributing.md) | Implemented, unrun on ISO |
| A.8.32 Change management | See CC8.1. | see CC8.1 | Implemented, unrun on ISO |

## Mechanisms behind the rows

One place for the facts the rows lean on:

- Default-deny firewall: [Firewall](firewall.md). No systemd, s6 service tree: [Services with s6](services-s6.md).
- Sealed state, hash-chained audit log, fixed action catalogue and kill switch: [The self-healing doctor](self-healing-doctor.md).
- ZFS native encryption and the disk passphrase: [ZFS and encryption](zfs-encryption.md). TPM unlock (opt-in) and Secure Boot chain: [Secure Boot](secure-boot.md).
- Signed releases and package pins: [Release signing](release-signing.md), [The package repositories](package-repository.md).
- Licence: Apache-2.0 for what Runink writes; a single third-party manifest for the ISO is **not yet published** ([Licensing](../developer-guide/licensing.md)).

## What this page does not cover (gaps)

- **No independent review.** No outside party has assessed Runink River, and one maintainer handles changes and reports today.
- **No hardware run.** Disk, TPM, Secure Boot and upgrade paths are tested in virtual machines and against stand-ins, not on real machines or over weeks of use.
- **No signed release yet**, so no row can be checked against a published artefact.
- **Not implemented:** per-directory mount options, system-call auditing, central log shipping, account policy, backups, a malware scanner, the third-party manifest.
- **Not claimed:** any numbered CIS recommendation, any SOC 2 control test, any ISO 27001 statement of applicability.

## Related pages

- [Runbooks](runbooks.md), [Incident response and vulnerability disclosure](incident-response.md), [Design principles](../developer-guide/design-principles.md).
