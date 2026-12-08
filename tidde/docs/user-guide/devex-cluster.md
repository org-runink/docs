---
type: Guide
title: "Clusters"
description: "DevEx › Clusters is one page for each cluster: health, namespaces and workloads, nodes and servers, serving tiers, training runs, instances, routing, PKI and GitOps."
tags: [tidde, user, devex]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: tidde
x-runink-guide: user-guide
x-runink-group: "DevEx"
x-runink-order: 30
resource: "https://docs.runink.org/tidde/docs/user-guide/devex/cluster/"
---

# Clusters

This page is part of the Runink TIDDE guide. TIDDE (Trusted Intelligence for Developer & Data Experience) is the platform and console under the Runink applications: it runs on your own cluster, serves its own AI models, and holds the agents, data connections and trust checks described here.

**DevEx › Clusters** (`?tab=namespaces`) is **one page** of sections for this k0s cluster and every server it reaches: health, namespaces and workloads, nodes and servers, serving tiers, training runs, instances, routing, PKI and delivery (`flutter/lib/features/cluster/views/cluster_screen.dart`). Older links (`?tab=appConsoles`, `metrics`, `instances`, `routing`, `secrets`, `gitops`, `placement`) open the matching section. Every read needs a console session.

> **How to read absence.** A source the console could not read is shown as unread, with the reason.
> An empty list means "none"; an unreadable one says it was not read. See
> **Status and provenance**.

> **Regrouped rail:** the rail adds **Fleet › Clusters**; **Govern › Secrets** opens the PKI section of this page and **Swarm › Models** opens its Capacity section.

| Section | What it shows |
| --- | --- |
| **Health** | one headline for the cluster: required platform workloads ready |
| **Apps and agent planes** | whether FACE, PULSE, LUNA, TIDDE, CI and the inference plane are being served, graded from their required workloads. See [Clusters (Overview section)](/tidde/user-guide/devex-application-consoles) |
| **Capacity** | per node, in cores and GiB: what the scheduler may hand out, what is requested, the headroom, and live use when it is measured |
| **Namespaces and workloads** | problems first, each object once; then every namespace: admission level, workloads with ready/desired, their pods, events, quotas, one verdict. Container logs are not read: the console holds no log access by design, because logs can carry secrets (`grpc/operators/tidde/internal/console/cluster_namespaces.go`) |
| **Self-heal and incidents** | what the platform's own agents fixed, tried or were stopped from doing in the last 24 hours, the **Disk steward** (the node's ZFS pool, what the loop freed, whether builds are paused) and **Managed hosts (outside the cluster)** |
| **Servers** | **Cluster nodes** and **Servers outside the cluster**, each machine once |
| **Serving tiers** | each inference tier as deployed, its model, and how many replicas are ready |
| **Running tasks and training** | the training runs on each training server. With no training server declared, the section says so |
| **Instances** | the tenant `ClientInstance`s on this cluster |
| **Routing** | how each host reaches its workload, and whether each hop is serving; a route that is not serving says why |
| **PKI expiry** | the mesh CA in each platform namespace, with its expiry |
| **GitOps** | desired versus running per workload, and drift. See **GitOps** below |
| **Details: scheduling and the console process** | why each workload runs where it does, raw node figures and the console's own process metrics; collapsed by default |

**Reload** re-reads the page. Between reloads each section refreshes on its own.

## Nodes and servers

Node capacity is drawn once, in **Capacity**. The **Servers** section lists:

- the **servers outside the cluster** registered with the console, such as an inference server, with the model tiers each one serves. A server that does not answer is shown `unreachable` with the reason;
- any cluster node that serves a model, with what it serves.

Readings are cached for 20 seconds, so several viewers cost one read of the server (`grpc/operators/tidde/internal/console/servers.go`). An admin can **Add a new server** (name, role, address and bearer, which is never shown again) or **Remove** one; both are audited. Machines outside the cluster also report their disks every 10 minutes under **Managed hosts**, and the disk steward proposes cleaning that a person approves.

To inspect a node, open a pod in a namespace's workload list and follow its node link to the node inspector.

## GitOps

Delivery is a CI workflow (`tidde-cd.yml`): it builds the images a merge changed, applies the kustomize overlays, rolls the workloads, and records each deploy in the console's lineage record. There is no Argo CD. Per workload:

- **desired**: the newest lineage record of the delivery workflow that planned or rolled the workload: commit, image, digest, run, time and roll verdict;
- **running**: what the workload's pods report (image digests) and the version labels on the live object (`app.kubernetes.io/version`, `runink.org/commit`);
- **drift**: decided on the digest when the build reported one, else on the commit label. It is `null` when neither pair could be read, never `false`.

The section counts workloads in sync, drifted and not decidable, and lists the newest delivery runs beside it. GitOps and **Deploy lineage** read one record; each links to the other (`grpc/operators/tidde/internal/console/gitops_delivery.go`).

> **Warning:** A delivery roll pins every workload it rolls to an image digest. A bare restart of the workload restarts onto the **same** digest. To move a workload onto new images, run the delivery workflow for that image.
