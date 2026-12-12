---
type: Guide
title: "Deploy the quickstart BARN"
description: "The quickstart BARN is a one-replica object server in the data-systems namespace plus a seed Job that loads the Quillmere demo data (The quickstart data)."
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 150
resource: "https://docs.runink.org/barn/admin-guide/deploy-the-quickstart-barn"
---

# Deploy the quickstart BARN

> **Next release. Not for production. Not yet run in a cluster.** The manifests render with kustomize; the seeder is tested against a real object server on a workstation. Nothing has been applied. The directory is deliberately not part of the bundle CI applies on every merge: the platform operator applies it.

The quickstart BARN is a one-replica object server in the `data-systems` namespace plus a seed Job that loads the Quillmere demo data ([The quickstart data](/barn/user-guide/quickstart-data)).

## What gets created

| Object | What |
| --- | --- |
| Deployment `barn` | one `objectd` replica, strategy `Recreate`, HTTPS on port 9000, a 1 GiB temporary data volume |
| Service `barn` | headless, IPv6 first with IPv4 as the failsafe |
| NetworkPolicy `allow-ingress-to-barn` | port 9000 from the TIDDE and FACE namespaces, and from the seed Job's pods |
| Job `barn-quickstart-seed` | two containers: `seed` loads the objects, `tables` loads the tables |
| ConfigMap `quillmere-seed` | the 202 object files (generated) |
| ConfigMap `quillmere-sql` | the quickstart SQL, gzipped (about 800 KB encoded; generated) |

Pods are non-root with a read-only root filesystem, no capabilities and the default seccomp profile, as the namespace's Pod Security level requires.

## Before you apply

1. **Three Secrets**, created by the operator, never in git:

   | Secret | Keys |
   | --- | --- |
   | `data-barn-credentials` | `credentials.json` (the object server's credentials file: a **read-only** key for the registered connection and the seed key scoped to the bucket), `access-key` and `secret-key` (the read-only pair the connection names) |
   | `data-barn-tls` | `tls.crt`, `tls.key`, `ca.crt` (a private CA; clients trust that CA alone) |
   | `data-barn-seed` | `objectstore-access-key`, `objectstore-secret-key` (the seed key), `tidde-envelope-kek` (a quickstart-only sealing key, never the production one) |

   The object server refuses a credentials file that anyone may read; the Secret is mounted with mode 0440.
2. **Images.** Build the `objectd` and `tidde-demo-seed` images and set their immutable tags in the kustomization. Left as `RELEASE-TAG-UNSET` they cannot pull, on purpose. The seeder image is built by dispatching the images workflow for `tidde-demo-seed`.
3. **Regenerate the ConfigMaps** if FACE's quickstart changed:

   ```sh
   tidde-demo-seed configmap --face <face checkout> --pin <commit>   # the object files
   tidde-demo-seed sqlmap    --face <face checkout> --pin <commit>   # the SQL
   ```

   Both record the FACE commit they came from. `sqlmap` refuses output that would not fit one ConfigMap (`BARN-DEMO-006`).

## Apply

```sh
kubectl apply -k grpc/infrastructure/apps/onhost/barn-quickstart      # operator only
```

## Check

- The Deployment becomes ready (a TCP check on 9000, and a liveness check on the object server's health path).
- The Job completes: both containers exit 0. Their logs are JSON events with a code, bucket names and counts, never a key, a secret or a byte of content. A load prints the number of tables and rows written, or how many tables were already present.
- A second run writes nothing that is already there.

## Re-seed after a restart

The data volume is temporary, so a restart empties the store. Delete the Job and apply the directory again:

```sh
kubectl delete job barn-quickstart-seed -n data-systems
kubectl apply -k grpc/infrastructure/apps/onhost/barn-quickstart
```

## Reaching the data over SQL

Loading is not enough to query: the SQL gateway must be pointed at this store, with its tenant `quillmere` and bucket `quillmere-tables`, and a token minted for it ([Access and credentials](/barn/admin-guide/access-and-credentials)). That gateway is **not deployed yet**.

## Known gaps

- The seeder image is not built or tagged and the Job has never run in a cluster. The private-CA connection (`SSL_CERT_FILE`) and reading the key from the mounted Secret were not exercised end to end.
- The namespace's older allow-policy names a retired namespace; this quickstart adds its own policy instead.
- A pod loss is an outage and loses the data until the Job runs again.
