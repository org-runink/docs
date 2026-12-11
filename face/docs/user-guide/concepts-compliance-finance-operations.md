---
type: Concepts
title: "Compliance, finance, operations"
description: "You open the Compliance, Finance and Operations views from the Remediation links on Actionable Twins. Each runs its own analysis and lists what it found, with a remediation order f."
tags: [face, user, concepts]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: user-guide
x-runink-group: "Concepts"
x-runink-order: 10
resource: "https://docs.runink.org/face/user-guide/concepts-compliance-finance-operations/"
---

# Compliance, finance, operations

*This page is in the FACE user guide, for the people who work in the app every day. FACE is Runink's operational-intelligence product for logistics: it reads the systems an operation already runs, finds claims and exceptions, and drafts the evidence and the decision for a named person to approve. [What FACE is](/face/user-guide/overview-what-is-face).*

You open the **Compliance**, **Finance** and **Operations** views from the Remediation
links on **Actionable Twins**. Each runs its own analysis and lists what it found, with
a remediation order for each finding. You address an order to a department, set a
standing route for a category, and record the decision. Orders still waiting for a
decision are also listed in the **Waiting for you** lane on Actionable Twins. The
business rules behind the findings, and the policy you set on each, are on **Why**.

Three services share one request and response shape:

| Service | RPC |
| --- | --- |
| `ComplianceService` | `AnalyzeCompliance` |
| `FinanceService` | `AnalyzeFinance` |
| `OperationsService` | `AnalyzeOperations` |

Each takes an `AnalyzeComplianceRequest` (`system_context`) and returns an
`AnalyzeComplianceResponse` with these fields:

- `compliance_status`: `Pass`, `Warning`, `Fail`, or `Unable to Assess`.
- `violations` (`ComplianceViolation`): the category, severity, description, related rule and remediation for each finding.
- `audit_trail`.
- `spoken_response`.
- `orders`: remediation orders (see below).
- `live_data_note`.

## How a verdict is produced

The compliance agent assesses the instance's configuration and the session context sent with the request.

**Configuration values are labelled as declarations.** A value an operator asserted is not treated as evidence that a control is implemented.

**No usable answer means no verdict.** When an assessment cannot be made, the status is `Unable to Assess` with the reason, and the failure is audit-logged.

**`live_data_note` says which live data was read.** A current server always sets it.
The verdict rests on the session context sent with the request and on the instance's
own configuration, and the note tells the reader so.

## Remediation orders and the workflow

A `RemediationOrder` is the dispatchable form of a finding. It's shaped like an
evidence document: a subject, facts read from records (`specifications`), coded
`determinations`, `citations`, `deadlines`, ordered `steps`, and a `seal` written at
approval.

An order's steps and deadlines come from cited records, and the department is set by a person or by your routing rule.

Order ids are stable (the rule id plus the subject), so an operator's routing and
decision survive the next analysis. The operator's half of an order is stored apart
from the derived half and merged when the order is read:

How a derived order reaches a decision:

- An order starts **NOT_ROUTED**.
- **Did an operator address it?**
  - `AssignRemediation` → **OPERATOR_ASSIGNED**.
  - If not, **is there a routing rule for its category?**
    - `SetRemediationRoute` → **OPERATOR_ROUTING_RULE**.
    - If not, it **stays NOT_ROUTED**.
- From any of those three states, `DecideRemediation` resolves the order to **DRAFT / APPROVED / REJECTED / SENT**.
- **`AssignRemediation`** addresses one order to a department and contact. The server records `assigned_by` from the verified session, and ignores any author fields the client sends.
- **`SetRemediationRoute`, `ListRemediationRoutes` and `DeleteRemediationRoute`** manage a standing table. The table maps a finding `category`, matched exactly, to a department. An order routed by the table says so (`OPERATOR_ROUTING_RULE`), which is distinct from a person addressing that particular order. A person's assignment always takes precedence over a rule.
- **`DecideRemediation`** records the human decision (`RemediationDispatch`). An empty state means nobody has decided yet, which is not the same as `DRAFT`. `decided_by` is the verified subject. **FACE sends nothing by itself.** `SENT` records something a human did outside the platform, and `channel` records how.

`RemediationAssignment.basis` takes one of these values:

| `basis` | Meaning |
| --- | --- |
| `DERIVED_FROM_RECORD` | The provider was named on a cited record. |
| `OPERATOR_ASSIGNED` | A person addressed this order. |
| `OPERATOR_ROUTING_RULE` | A standing category rule addressed it. |
| `NOT_ROUTED` | The default. An unaddressed order is addressed to nobody, not to everybody. |

An empty `orders` list is a valid response. The overlay and routing apply to whatever
orders the analysis produced.

## Rules

`RulesService` serves the rules that the rules-reconciliation agent recognises in the
data. You see them on **Why**, each with its policy drawer:

- `ListRules`, `AnalyzeCode` and `CheckCode` read.
- `UpdateRulePolicy` sets only the operator-owned enforcement posture (`RulePolicy`), from the policy drawer. It can't edit the agent's findings (name, logic, proposed code or `reconciliation_status`). An operator who could overwrite a finding could make FACE agree with them. Saving a posture also re-runs the `compliance` and `twins` agents (see [Agents & oversight](/face/user-guide/concepts-agents-and-oversight)).

## Reading the results

- **A `Pass` is the model's reading of the context it was given.** Read `live_data_note` for what that context was.
- **Operator declarations are claims about the environment,** not controls the system has verified.
- **An order with an assignment has not necessarily been sent.** Only a recorded `SENT` dispatch says a person sent it.
