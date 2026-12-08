---
type: Quickstart
title: "Databases & warehouses"
description: "The databases and warehouses FACE connects to, with the grade of each test-estate quickstart and what FACE reads from each."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/databases/"
---

# Databases & warehouses

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

These pages use the Quillmere test estate: invented data in each system's own dialect, for a scratch engine or a cloud account you own. See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the estate as a whole.

The grade says how much of a system the download gives you:

| Grade | Meaning |
| --- | --- |
| **A** | Open source. It stands up locally from the download, model and rows, end to end. |
| **B** | The download holds the model and rows, but the platform needs a vendor account or trial. |
| **C** | Model only. No freely available local edition. |
| **D** | Dataset only. Nothing to stand up beyond the dataset itself. |

| Connection | Grade | Dataset | What FACE reads |
| --- | --- | --- | --- |
| **postgres**: PostgreSQL | **A** | sql | Catalogue (`information_schema`, declared keys), read-only queries |
| **mysql**: MySQL | **A** | sql | Catalogue (`information_schema`, declared keys), read-only queries |
| **snowflake**: Snowflake | **B** | sql | Catalogue, read-only queries |
| **databricks**: Databricks | **B** | sql | Unity Catalog catalogue, read-only queries |
| **bigquery**: Google BigQuery | **D** | sql | Catalogue through the BigQuery REST API, read-only queries |
| **redshift**: Amazon Redshift | **D** | sql | Nothing: FACE has no Redshift connector, so it cannot be connected. The dataset is reference material. |
