---
type: Guide
title: "Access and credentials"
description: "Who may read or write BARN data, and with what. Three kinds of credential exist; none is stored in git."
tags: [barn, admin]
okf_version: "0.3"
updated: "2026-12-07"
x-runink-product: barn
x-runink-guide: admin-guide
x-runink-group: "Deployment & Operations"
x-runink-order: 160
resource: "https://docs.runink.org/barn/admin-guide/access-and-credentials"
---

# Access and credentials

Who may read or write BARN data, and with what. Three kinds of credential exist; none is stored in git.

## Object-server keys

The object server verifies every request's AWS Signature Version 4 signature. Keys have roles; a read-only key cannot write. The quickstart uses two:

| Key | Used by | Can |
| --- | --- | --- |
| read-only key | the registered connection and the SQL gateway | read the bucket |
| seed key | the seed Job | write the demo buckets (`quillmere-claims`, `quillmere-edi`, `quillmere-exports`, `quillmere-tables`) |

The seed key must cover all four buckets, because the `tables` container writes `quillmere-tables` as well as the object buckets. The seeder reads its key from files (`SECRET_BACKEND=file` with `SECRETS_DIR`), the same way the other TIDDE jobs do. It never prints a key.

## The sealing key

Every BARN object is sealed at rest; there is no plaintext mode. The sealing key (KEK) is a separate Secret. The quickstart uses a quickstart-only KEK, never the production one. Rotation is described in [Backup, restore and rotation](/barn/admin-guide/backup-restore-and-rotation) and the layers in [Security model](/barn/admin-guide/security-model).

## SQL gateway tokens

Clients do not use object-server keys. They use a short-lived gateway token, minted from a signing secret mounted as a file:

```sh
BARNSQL_SIGNING_SECRET_FILE=/path/to/signing-secret \
  tidde-barnsql token --tenant quillmere --ttl 1h --user <who>
```

- `--tenant quillmere` scopes the token to the demo tenant; add `--table quillmere/ops.shipments` to narrow it to named tables.
- A token lasts at most 24 hours. `--user` is required and labels the audit rows.
- The server stores no credential state, so any replica accepts any valid token and a token cannot outlive its expiry.
- A name outside the token's scope does not exist as far as the client can tell.

Full flags and the masking guard are in the [SQL gateway reference](/barn/developer-guide/sql-gateway-reference).

## What to rotate and when

| Secret | When |
| --- | --- |
| gateway signing secret | on suspicion of exposure; every outstanding token stops working |
| read-only and seed keys | per your key policy; re-mint, update the Secret, restart the pods |
| quickstart KEK | never reused for production; to change it, reseal or reseed (the quickstart data is reproducible) |

Nothing here is a production procedure: the quickstart store is a demo.
