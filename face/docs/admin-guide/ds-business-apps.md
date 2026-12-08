---
type: Quickstart
title: "Business apps"
description: "The business applications FACE connects to, with the grade of each test-estate quickstart and what FACE reads from each."
tags: [face, admin, connector-quickstarts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Connector Quickstarts"
x-runink-order: 40
resource: "https://docs.runink.org/face/docs/admin-guide/data-sources/quickstarts/business-apps/"
---

# Business apps

*This page is in the FACE admin guide, for the people in your organisation who connect data sources, set policies and decide who uses FACE. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

These pages use the Quillmere test estate: invented payloads in each vendor system's own response shape. None of these systems can be stood up locally from the download, so each page says what you need from the vendor. See the [all-connectors walkthrough](/face/admin-guide/ds-all-connectors) for the estate as a whole.

| Grade | Meaning |
| --- | --- |
| **B** | The download holds the model, but the platform needs a vendor account or trial. |
| **C** | Model only. No freely available local edition. |
| **D** | Dataset only: the vendor's response payloads and an expected model. |

| Connection | Grade | Dataset | What FACE reads |
| --- | --- | --- | --- |
| **salesforce**: Salesforce | **B** | api | Catalogue from `/sobjects`, rows from a SOQL query |
| **sap**: SAP | **B** | api | OData `$metadata` catalogue, rows from one OData entity set |
| **guidewire**: Guidewire | **C** | api | Cloud API catalogue, rows from one route |
| **servicenow**: ServiceNow | **D** | api | Table API catalogue, rows from one table |
| **d365**: Microsoft Dynamics 365 | **D** | api | Dataverse catalogue, rows from one table |
| **sharepoint**: SharePoint | **D** | api | Documents of one site's default library; no catalogue |

The table above is the full list of business applications FACE connects to; no other CRM or code-hosting service is offered.
