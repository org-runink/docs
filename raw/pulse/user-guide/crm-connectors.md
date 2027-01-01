---
type: Guide
title: "Salesforce, Pipedrive and SAP Sales Cloud"
description: "Connect your own CRM: send the contacts you have recorded consent for, fill only blank fields, and bring won deals back into your revenue reports. Each connection stays off until it is set up."
tags: [pulse, user, user-guide]
okf_version: "0.3"
updated: "2026-12-25"
x-runink-product: pulse
x-runink-guide: user-guide
x-runink-group: "User Guide"
x-runink-order: 15
resource: "https://docs.runink.org/pulse/user-guide/crm-connectors/"
---

# Salesforce, Pipedrive and SAP Sales Cloud

PULSE can send your contacts to your own CRM and read won deals back. The three cards are under
**Settings › Integrations**, in **Customers and CRM**. Each card says what is missing until it can
connect; it never shows an empty success.

## What all three do the same way

- **Only people with a recorded consent are sent** (Salesforce and Pipedrive). A person with no recorded consent, or with no email address, is held back, and the card counts them.
- **Only blanks are filled.** PULSE never overwrites a value your team typed in the CRM.
- **Won deals come back** into your revenue reports, so you can see which source brought them.
- **Sending again is safe.** A person already sent is found, not created twice.
- Tokens and secrets are stored sealed and are never shown again.

## Salesforce

1. Choose where you sign in to Salesforce: **Production**, **Sandbox** or **My Domain**.
2. Choose **Connect Salesforce** and finish in the browser window, then come back and choose **I have finished**.
3. **Send people now** sends your consented contacts as Leads or Contacts, adds your PULSE follow-ups as Tasks and Notes, and brings won Opportunities back.

The card shows the last run: created, updated, unchanged, tasks, notes and won deals. If Salesforce
asks PULSE to slow down, or your API allowance is nearly used, the run stops early and carries on next
time. **Disconnect** ends PULSE's access at Salesforce too.

## Pipedrive

1. Choose **Connect Pipedrive** and finish in the browser window, then choose **I have finished**.
2. Optional: **Also open one deal for each person sent**.
3. **Send people now** sends your consented contacts, adds your follow-ups as activities and notes, and brings won deals back.

**Disconnect** ends PULSE's access at Pipedrive too.

## SAP Sales Cloud

1. Enter your **Tenant address** (like `your-tenant.crm.cloud.sap`; nothing else is accepted), and an **OAuth client id** and **OAuth client secret** made for a technical user in your tenant.
2. Choose **Connect**.
3. **Send leads now** sends your leads. Nothing is sent until you press it. At most 200 leads are sent per run, and a lead with nothing PULSE may pass on is skipped.
4. **Read value by source** shows the won, open and lost opportunities, credited to the source of the lead they grew from.

No SAP certification or partnership is implied.

## Before a card can connect

Salesforce and Pipedrive need an app registered by whoever runs your PULSE, and a public https
address for PULSE. Until both are there, the card says which one is missing. On a PULSE that does
not offer the connection, the card says it is not available yet.
