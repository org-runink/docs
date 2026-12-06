---
type: Guide
title: "High availability and the live cut-over"
description: "The read-only tooling that plans moving a running installation from the old tide names to tidde (inventory, plan, render), and the replicated object-store manifests that are provided but not yet applied."
tags: [tidde, admin, cutover, high-availability, operations]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 40
resource: "https://docs.runink.org/tidde/docs/admin-guide/ha-and-cutover/"
---

# High availability and the live cut-over

This page covers two operator topics: how to plan the move of a running installation from the old `tide` names to `tidde`, and the replicated object-store manifests. For the regular deploy pipeline see **Install guide**; for day-to-day node care see **Node disk and registry care**.

## The live cut-over tool: `tidde-cutover`

A running installation that was deployed under the old names still has objects, Secrets, ConfigMaps, environment variables and images spelled `tide`. `tidde-cutover` (`rust/crates/cutover`) reads that state and produces the steps to move it. **It never changes a cluster.** It reduces `kubectl get -o json` output to a **names-only snapshot**: Secret and ConfigMap values are dropped while the output is parsed, so only key names, environment variable names and image references are kept. The only code that runs a command is the live reader, and it can only issue `kubectl get`.

```sh
tidde-cutover snapshot --live <cluster> [--out FILE]            # read the cluster (get only), write the names-only snapshot
tidde-cutover snapshot FILE... [--cluster NAME] [--out FILE]    # reduce kubectl JSON files to a snapshot
tidde-cutover inventory [--namespace move|keep] [--format text|md|json] FILE...
tidde-cutover plan [--namespace move|keep] FILE...
tidde-cutover render --script [--cluster NAME] [--namespace move|keep] FILE...
```

`FILE` is a snapshot or any `kubectl get -o json` output. `--namespace move` (the default) moves the platform namespace from its old name to `tidde-system`; `keep` leaves it where it is.

| Subcommand | Produces |
| --- | --- |
| `snapshot` | the names-only record of what is running |
| `inventory` | the **pair table**: each old object next to its new counterpart, marked done, needed, or left to the installation's owner |
| `plan` | the pair table ordered into owner-run steps, each with a run, a dry run, a verification read and a rollback |
| `render --script` | one idempotent POSIX `sh` script, printed on standard output and never committed, that performs the cluster-side copies |

### The generated script

The script is a **dry run unless `APPLY=1`**: every apply and patch carries `--dry-run=server` until you set it. Creating the new namespace is left to the installation's owner and is skipped unless you also set `CONFIRM_NEW_NAMESPACE=tidde-system`. Copies are same-bytes copies with the old key names renamed, and after an apply the script prints a short hash of each copied key, old against new, as a check. Copies are point-in-time: a Secret that a running component keeps rewriting (certificates, issuer keys) diverges from its copy, so run the script again at the moment of the switch with the old writers stopped.

### The order of the steps

`plan` names each step. In order: `preflight` (re-read and confirm every live image predates the rename), `hold-cd` (pin the deploy target to the old namespace so continuous delivery cannot roll the wrong one), `ns-create`, the Secret and ConfigMap copies, custom-resource environment pins, the image rebuilds (each rebuilt image reads only the new names), the manifest applies (each as a dry run first), `data-tidde-system` (volume claims and node directories, **blocked** until the installation's owner decides, with no tool yet), `retire-old-objects` (printed only; each line says who still reads the object), and `unhold-cd`.

Steps that change a cluster are run by the owner of the installation. Agents never run them.

### Before you start

- Confirm the last continuous-delivery runs finished and were not cancelled, and that nothing is mid-roll.
- Re-read the cluster immediately before the plan; the table is a snapshot.
- Keep what is kept on purpose: the custom-resource groups do not contain the old name, and a few environment names are still read under their old spelling by a component that has not been rebuilt.

The recorded plan for one installation is `docs/migrations/live-cutover-2026-11-29.md`; the procedure for the regular pipeline is `docs/deploy-cutover-runbook.md`.

## Replicated object store (HA)

The manifests for a replicated `objectd` are in `grpc/infrastructure/apps/_shared/objectd-ha/`. **They are provided as a kustomize base and are not applied by any parent kustomization.** The replicated image, its environment contract and its admin routes are not built yet, and some names in the files are placeholders to be reconciled with the binary first.

| File | Contents |
| --- | --- |
| `statefulset.yaml` | a ServiceAccount and a StatefulSet of 3 replicas started in parallel, a volume claim per pod, anti-affinity and spread, a hardened security context and probes |
| `services.yaml` | a headless service for peer discovery and a client service, routed by readiness |
| `poddisruptionbudget.yaml` | at most 1 pod unavailable |
| `networkpolicy.yaml` | ingress from the peers and from the platform and app namespaces; egress for the lifelines |
| `configmap.yaml` | the cluster name, node ids, the SPIFFE allowlist, the inline threshold (256 KiB) and the log level |

Storage is one disk per replica through `volumeClaimTemplates`, not the single-node host path. To use the base, an operator must create the credentials, key-encryption-key and peer-TLS Secrets (the credentials and key identical on every node; back the key up off the node), provision three persistent volumes for the `objectd-ha-local` storage class, one per node, and apply from an overlay that sets the namespace and the SPIFFE allowlist namespace.

