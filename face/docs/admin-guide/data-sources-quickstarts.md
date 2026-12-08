---
type: Quickstart
title: "Quickstarts"
description: "Connect your first data source in FACE and see it used: add it in Settings > Integrations > Data sources with the New connection wizard, test it, check it on Ask and Briefs, and open live views. Includes the trial's limits on which sources can be connected."
tags: [face, admin, data-sources]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Data Sources"
x-runink-order: 20
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/"
---

# Quickstarts

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

This page takes you from an empty instance to a connected, tested data source that Fetch
reads. FACE reads the sources you connect: nothing in the product stands in for a source,
and a new instance with no connections says **No data sources connected yet.**

## Before you start

- You need the Writer or Organisation admin role to add and test a connection. A Reader can only look. See [Connections and credentials](/face/admin-guide/data-sources-connections).
- Have the source's address and its login ready. FACE refuses a connection that is not encrypted or has no login where the protocol has one, so use the secured form of the address (`https`, `tls`, `rtsps` and so on) and, for databases, an `ssl_mode` of `require`, `verify-ca` or `verify-full`. The rules per type are on **Connections and credentials**.
- On a trial, pick one of Databricks, Snowflake, Google Cloud Storage, PostgreSQL or MySQL. A trial connects at most 3 sources. The trial lasts 14 days and then the instance is read-only. See [Access and the trial](/face/admin-guide/access-and-trial).

## Connect a source

1. Open **Settings > Integrations**, then the **Data sources** tab.
2. Choose **New connection**.
3. **Source.** Pick the type, or search by product or system (TMS, ERP, CRM). Each type has its own page in this guide.
4. **Details.** Name the connection, fill in its settings and enter its credentials. Credentials are stored encrypted and are never shown again. Snowflake and Databricks also accept a pasted connection string.
5. **Runner.** Leave the managed runner unless the source is inside your own network. In that case add a self-hosted runner first: see [Runners](/face/admin-guide/data-sources-runners). If the managed runner is the only runner, this step is skipped.
6. **Review**, then **Test & save**.

The test opens the source with the stored credential, read-only, and does not read data.
A pass reads `Tested: the source answered. It does not mean data has been read.` On a
stored connection the page then shows **What this connection can see**: the datasets the
credential can list. If it shows **None visible to this credential.**, the source answered
but this login has no grants, which is not proof that the source is empty.

If the test fails, read the sentence on the page. It names the setting to fix. A connection
that fails the security rules is not saved, and the sentence says which setting to change.
See [Troubleshooting data sources](/face/admin-guide/data-sources-troubleshooting).

## Use it in Fetch

1. **Ask.** Every connection appears as a card among Ask's sources, marked **Included in fetch** or **Not included**. An admin can switch a connection active or inactive; an inactive one reads **Switched off: not read by Fetch** and is not read. A source that fails the security rules reads **Not secure: not read until it is fixed**, with the link **Fix in Settings > Integrations > Data sources**.
2. **Briefs.** In a brief's editor, tick the connections it reads. With all ticked it reads every connection, including ones added later. A brief that reads nothing cannot be saved.
3. **Live sources.** A camera opens **Surveillance**. An MQTT, sensor-gateway, GPS or RFID connection opens **Live sensors** and **Devices**. A field reader opens **Field reader** and **Devices**. Each opens from that connection's card on Ask, already narrowed to it, with **Show all** to widen it.

## Next

- **Connections and credentials**: rotate a credential, upgrade security, delete a connection.
- **Explore, sample and profile**: what FACE reads from a source to learn what it holds, and its limits.
- **Runners**: read sources that must stay inside your network.
- **Event listeners**: be told when a source's schema changes.
