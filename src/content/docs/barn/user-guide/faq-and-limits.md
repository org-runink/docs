---
type: Guide
title: "BARN FAQ and limits"
description: "What BARN does not do, from the code: no joins, no cross-app transactions, history that vacuum removes, and more."
tags: [barn, user]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: barn
x-runink-guide: user-guide
x-runink-group: "Start here"
x-runink-order: 40
resource: "https://docs.runink.org/barn/docs/user-guide/faq-and-limits/"
---

# BARN FAQ and limits

Every limit below is stated in the code or its docs. Where a number is not measured, the page says so.

## Limits of the table layer

| Question | Answer |
| --- | --- |
| Can I join two tables? | No. The table layer has no joins, no secondary indexes, no uniqueness beyond the key and no SQL (`river-rs/crates/runi-barn/src/lib.rs`, "What it is not"). |
| Can I run a transaction across tables? | Only inside one **group**, in one tenant: a transaction commits to several member tables atomically. A group is one-way (there is no un-adopt) and adopting needs every writer of the member tables to be upgraded first (`BARN-MT-017`). |
| Across apps? | No. Each app has its own sealed root, and nothing commits across apps (`store/rust/appfs/src/lib.rs`). |
| Can a group's tables be compacted? | Not in the first version. Grouped tables refuse direct compaction and vacuum; use the group's maintenance (`MULTITABLE.md`, limits). |
| Is read-modify-write safe? | Only if every writer uses the table-version check (`expect_version`). It covers the tables the transaction writes. A table that is only read cannot be asserted, so write skew is possible. A writer that skips the check can overwrite. |
| How long can a commit take? | 5 minutes from writing its data files; after that it fails as stale (`BARN-MT-010` in a group). |
| How much history is kept? | Until vacuum. The minimum retention is 10 minutes. After vacuum, reading an older version fails. |
| How fast is it? | Not claimed. Commit speed is bounded by the object store's atomic-create latency, and the code states that no throughput numbers are measured (`MULTITABLE.md`, "What is unproven"). |
| Is there a plaintext mode? | No. A missing key is an error. |

## Limits of access

| Question | Answer |
| --- | --- |

## Operating limits

- **App migrations on BARN** (a forward-only step runner using a group commit, error family `BARN-APPMIG-*`) are in the next release. See the developer guide page on migrations.

## What runs today

The Rust implementation reads and writes the same on-disk layout as the earlier Go implementation, so a tree written by one opens in the other. Consumers of the Go packages are still moving across: the cut-over table in `store/rust/README.md` lists, per package, who still imports Go. Check it before assuming an app already runs on the Rust engine.

## Related

- [What is BARN](../what-is-barn/)
- [Concepts](../concepts/)
