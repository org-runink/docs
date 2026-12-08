---
type: API Reference
title: "Supplier portal"
description: "SupplierPortalService lets a customer link a contact to a supplier party, and lets that supplier see its own purchase orders and propose changes that the customer approves."
tags: [face, developer, grpc-api-reference]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: developer-guide
x-runink-group: "gRPC API Reference"
x-runink-order: 27
resource: "https://docs.runink.org/face/docs/developer-guide/api/supplier-portal/"
---

# Supplier portal

*This page is in the FACE developer guide, for people who call FACE's gRPC API or build on its connector model. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

`SupplierPortalService` is how a supplier the customer has linked sees **only** the purchase
orders addressed to its own party. Every change a supplier makes (a confirmation, a new date or
quantity, a document, a sub-supplier) lands as a **proposal card** that the customer approves
through the approval gate. Nothing a supplier does changes the customer's data.

The service is mounted on the control plane only, and only when the portal's table and the contacts store open; otherwise it is not registered and a call answers `UNIMPLEMENTED`.

**Who may sign in** is not decided here. A supplier is approved on the platform's client
instance with the role `supplier` and a party, and there is no self-sign-up and no guest link. Its
session is `ROLE_SUPPLIER`, admitted to the three supplier methods below and `Logout` only, and
served only when its approved party and its contact's link name the same party. A link grants no
sign-in on its own: both must name the same party.

## Summary

| Service | RPC | Caller | Purpose |
| --- | --- | --- | --- |
| SupplierPortalService | **LinkSupplierContact** | Customer, org admin | Link a contact (one with an email) to a party of the supplier map |
| SupplierPortalService | **UnlinkSupplierContact** | Customer, org admin | Remove a link |
| SupplierPortalService | **ListSupplierContactLinks** | Customer, writer or admin | The links, and the contacts that could be linked |
| SupplierPortalService | **ListMySupplierOrders** | Supplier | The purchase orders addressed to the supplier's own party |
| SupplierPortalService | **ProposeSupplierChange** | Supplier | Propose a change to an order, or declare a sub-supplier |
| SupplierPortalService | **ListMySupplierProposals** | Supplier | The supplier's own proposals and where each stands |

## Customer side

`LinkSupplierContact` takes `contact_id` and `party_id` and returns the `link`. `may_sign_in` on
the returned `SupplierContactLink` says whether that address is approved now as a supplier of this
party. `UnlinkSupplierContact` takes `contact_id`. `ListSupplierContactLinks` takes no fields and
returns `links` and `candidates` (`SupplierLinkCandidate`: `contact_id`, `name`, `company`,
`email`).

### SupplierContactLink

| Field | Type | Description |
| --- | --- | --- |
| `contact_id`, `contact_name`, `email` | `string` | The linked contact. |
| `party_id`, `party_name` | `string` | The party of the supplier map the contact is linked to. |
| `linked_by` | `string` | Who made the link. |
| `linked_at_unix` | `int64` | When. |
| `may_sign_in` | `bool` | Whether the address is approved now as a supplier of this party. |

## Supplier side

`ListMySupplierOrders` takes no fields and returns `party_id`, `party_name` and `orders`. Each
`SupplierOrder` has an opaque `order_ref` (it names the order to `ProposeSupplierChange`),
`order_number`, `order_date`, `buyer_name`, `requested_date` (as stated; empty means not stated)
and `lines` (`line_number`, `item`, `quantity`, `unit`).

### ProposeSupplierChange

Creates a proposal card and changes nothing else. Returns `action_id` and the `proposal`.

| Request field | Type | Description |
| --- | --- | --- |
| `kind` | `string` | `confirm`, `reschedule`, `requantity`, `document` or `sub_supplier`. |
| `order_ref` | `string` | The order. Empty for `sub_supplier`. |
| `line_number` | `string` | The order line, when the change is for one line. |
| `new_date` | `string` | `YYYY-MM-DD`, for `reschedule`. |
| `new_quantity` | `string` | For `requantity`. |
| `document_type` | `string` | `certificate_of_origin`, `packing_list`, `uflpa_evidence`, `eudr_evidence` or `other`. Only the type is recorded: no screening is run here. |
| `document_name`, `document` | `string`, `bytes` | The document. Its size and SHA-256 are recorded on the proposal. |
| `sub_supplier` | `SubSupplierDeclaration` | `name`, `party_ref` (identifier with qualifier, for example a DUNS number; optional), `country` (ISO 3166-1 alpha-2), `item` (what it supplies) and `site`. |
| `note` | `string` | Free text. |

`ListMySupplierProposals` takes no fields and returns `proposals`. Each `SupplierProposal` carries
the fields above, who proposed it (`proposed_by`, the verified session's email), when
(`proposed_at_unix`), the approval card's `action_id` and its `status` (Preparing, Pending
Approval, Approved, Rejected and so on).
