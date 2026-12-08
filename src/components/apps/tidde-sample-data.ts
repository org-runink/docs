import type { ConsoleTone } from "@/components/apps/ui";
import { getTiddePage, type TiddeAreaId } from "@/components/apps/tidde-nav";

export interface TiddeResourceRow {
  id: string;
  name: string;
  kind: string;
  status: string;
  tone: ConsoleTone;
  owner: string;
  summary: string;
  updatedAt: string;
  metrics: { label: string; value: string }[];
  tags?: string[];
}

export interface EffectivePolicyRule {
  id: string;
  name: string;
  family:
    | "Access"
    | "Network"
    | "Data"
    | "Crypto & secrets"
    | "Workload"
    | "Agent"
    | "Compliance"
    | "Risk";
  effect: "Allow" | "Enforce" | "Require approval" | "Deny";
  tone: ConsoleTone;
  source: "Organization" | "Workspace" | "Resource";
  summary: string;
}

export interface PolicySimulationResult {
  allowed: boolean;
  verdict: "Allowed" | "Denied" | "Approval required";
  matchedRule: string;
  inheritedFrom: "Organization" | "Workspace" | "Resource";
  reason: string;
}

export interface LoopStage {
  id: string;
  step: string;
  title: string;
  detail: string;
  area: TiddeAreaId;
  page: string;
}

export const SELF_IMPROVING_LOOP: LoopStage[] = [
  {
    id: "runs",
    step: "1",
    title: "Fleet Runs",
    detail: "Pipelines, apps & agent jobs execute across clusters",
    area: "fleet",
    page: "runs",
  },
  {
    id: "doctor",
    step: "2",
    title: "Doctor & Evaluations",
    detail: "Automated diagnostics and golden-set checks score every run",
    area: "improve",
    page: "doctor",
  },
  {
    id: "improve",
    step: "3",
    title: "Improve Pipeline",
    detail: "Findings -> Verdicts -> Proposals -> Experiments -> Lessons -> Routing",
    area: "improve",
    page: "findings",
  },
  {
    id: "swarm",
    step: "4",
    title: "Swarm Updated",
    detail: "Harnesses, skills & routing rules upgrade automatically",
    area: "swarm",
    page: "harnesses",
  },
];

export interface AutonomyLevel {
  code: "L0" | "L1" | "L2" | "L3" | "L4";
  label: string;
  description: string;
}

export const AUTONOMY_LEVELS: AutonomyLevel[] = [
  { code: "L0", label: "Observe", description: "Read-only monitoring and anomaly alerts." },
  { code: "L1", label: "Suggest", description: "Drafts recommendations; humans make every change." },
  { code: "L2", label: "Guided", description: "Opens PRs and plans; human approval before merge." },
  { code: "L3", label: "Auto-PR", description: "Auto-merges low-risk fixes that pass all gates." },
  { code: "L4", label: "Autonomous", description: "Self-heals and deploys within policy guardrails." },
];

export const RESOURCE_ROWS_BY_PAGE: Record<string, TiddeResourceRow[]> = {
  "fleet/clusters": [
    {
      id: "eu-sovereign-01",
      name: "eu-sovereign-01",
      kind: "Kubernetes · Sovereign EU",
      status: "Healthy",
      tone: "ok",
      owner: "platform-eu",
      summary: "Primary production cluster hosting TIDDE, PULSE, and FACE control planes.",
      updatedAt: "2 min ago",
      metrics: [
        { label: "Nodes", value: "12" },
        { label: "CPU", value: "44%" },
        { label: "Headroom", value: "56%" },
      ],
      tags: ["eu-central", "prod", "sovereign"],
    },
    {
      id: "us-east-edge-02",
      name: "us-east-edge-02",
      kind: "Kubernetes · Edge",
      status: "Healthy",
      tone: "ok",
      owner: "edge-ops",
      summary: "Regional edge cluster running FACE edge workers and CI runners.",
      updatedAt: "5 min ago",
      metrics: [
        { label: "Nodes", value: "8" },
        { label: "CPU", value: "38%" },
        { label: "Headroom", value: "62%" },
      ],
      tags: ["us-east", "edge"],
    },
    {
      id: "lab-staging-03",
      name: "lab-staging-03",
      kind: "Kubernetes · Staging",
      status: "Degraded",
      tone: "warn",
      owner: "devex-team",
      summary: "Preview and staging cluster experiencing elevated CPU from parallel load tests.",
      updatedAt: "1 min ago",
      metrics: [
        { label: "Nodes", value: "4" },
        { label: "CPU", value: "76%" },
        { label: "Headroom", value: "24%" },
      ],
      tags: ["staging", "preview"],
    },
  ],
  "fleet/cloud-tenants": [
    {
      id: "aws-eu-sovereign",
      name: "aws-eu-sovereign",
      kind: "AWS Organization",
      status: "Verified",
      tone: "ok",
      owner: "cloud-foundation",
      summary: "EU-resident production tenant with OIDC workload federation.",
      updatedAt: "8 min ago",
      metrics: [
        { label: "Regions", value: "2" },
        { label: "Clusters", value: "1" },
        { label: "Monthly spend", value: "$11.2k" },
      ],
    },
    {
      id: "gcp-analytics-eu",
      name: "gcp-analytics-eu",
      kind: "Google Cloud",
      status: "Verified",
      tone: "ok",
      owner: "data-platform",
      summary: "BigQuery and RIVER analytical compute tenant.",
      updatedAt: "14 min ago",
      metrics: [
        { label: "Regions", value: "1" },
        { label: "Datasets", value: "38" },
        { label: "Monthly spend", value: "$4.8k" },
      ],
    },
  ],
  "fleet/devsecops": [
    {
      id: "scan-slsa-482",
      name: "tidde-engine:v2.14.0",
      kind: "Container & SLSA Scan",
      status: "Signed · 0 Critical",
      tone: "ok",
      owner: "secops",
      summary: "Image attested with SLSA Level 3 provenance and zero critical CVEs.",
      updatedAt: "11 min ago",
      metrics: [
        { label: "Critical CVEs", value: "0" },
        { label: "High CVEs", value: "1" },
        { label: "Secrets", value: "0" },
      ],
    },
    {
      id: "iac-drift-09",
      name: "kustomize/eu-gateway",
      kind: "IaC Policy Check",
      status: "Review required",
      tone: "warn",
      owner: "network-sec",
      summary: "Egress allowlist rule widened in PR #482; awaiting security approval.",
      updatedAt: "19 min ago",
      metrics: [
        { label: "Rules checked", value: "48" },
        { label: "Warnings", value: "2" },
        { label: "Blocked", value: "0" },
      ],
    },
  ],
  "intelligence/sources": [
    {
      id: "pg-orders-prod",
      name: "PostgreSQL · orders_prod",
      kind: "OLTP Database",
      status: "Connected",
      tone: "ok",
      owner: "commerce-data",
      summary: "Primary transactional orders database with sampled schema discovery enabled.",
      updatedAt: "3 min ago",
      metrics: [
        { label: "Tables", value: "64" },
        { label: "PII columns", value: "11" },
        { label: "Freshness", value: "Live" },
      ],
    },
    {
      id: "snowflake-edw",
      name: "Snowflake · enterprise_dw",
      kind: "Cloud Data Warehouse",
      status: "Connected",
      tone: "ok",
      owner: "analytics-eng",
      summary: "Federated EDW and presentation vault serving executive and operational marts.",
      updatedAt: "9 min ago",
      metrics: [
        { label: "Models", value: "142" },
        { label: "SLAs met", value: "99%" },
        { label: "Consumers", value: "28" },
      ],
    },
    {
      id: "databricks-lakehouse",
      name: "Databricks · river_lakehouse",
      kind: "Spark Lakehouse",
      status: "Connected",
      tone: "ok",
      owner: "data-platform",
      summary: "Native Spark integration running custom Runink reconciliation libraries.",
      updatedAt: "6 min ago",
      metrics: [
        { label: "Pipelines", value: "19" },
        { label: "Rules checked", value: "312" },
        { label: "Drift", value: "0" },
      ],
    },
  ],
  "swarm/agents": [
    {
      id: "code-reviewer",
      name: "Code Reviewer",
      kind: "DevEx Agent · L2 Guided",
      status: "Active",
      tone: "ok",
      owner: "devex-team",
      summary: "Reviews pull requests for security, architecture fit, and OKF doc sync.",
      updatedAt: "2 min ago",
      metrics: [
        { label: "Runs today", value: "42" },
        { label: "Eval pass", value: "98%" },
        { label: "Spend (24h)", value: "$18.40" },
      ],
    },
    {
      id: "data-governance-checker",
      name: "Data Governance Checker",
      kind: "DataEx Agent · L3 Enforce",
      status: "Active",
      tone: "ok",
      owner: "data-stewards",
      summary: "Validates PII masking, business-rule reconciliation, and lineage hashes.",
      updatedAt: "4 min ago",
      metrics: [
        { label: "Runs today", value: "53" },
        { label: "Eval pass", value: "99%" },
        { label: "Blocks", value: "2" },
      ],
    },
    {
      id: "ci-doctor",
      name: "CI Doctor",
      kind: "Ops Agent · L3 Auto-PR",
      status: "Active",
      tone: "ok",
      owner: "platform-eu",
      summary: "Diagnoses flaky tests and broken pipelines, drafting verified fixes automatically.",
      updatedAt: "7 min ago",
      metrics: [
        { label: "Runs today", value: "27" },
        { label: "Eval pass", value: "96%" },
        { label: "Fixes merged", value: "9" },
      ],
    },
  ],
  "improve/findings": [
    {
      id: "fnd-901",
      name: "Unmasked PII in staging orders_v2",
      kind: "Data Governance Finding",
      status: "Open · High",
      tone: "danger",
      owner: "data-stewards",
      summary: "Column customer_tax_id arrived without a masking policy; staging publish blocked.",
      updatedAt: "6 min ago",
      metrics: [
        { label: "Severity", value: "High" },
        { label: "Affected", value: "1 table" },
        { label: "Proposal", value: "Ready" },
      ],
    },
    {
      id: "fnd-902",
      name: "Flaky retry timeout in studio_pipeline_test",
      kind: "CI Doctor Finding",
      status: "Fix proposed",
      tone: "warn",
      owner: "devex-team",
      summary: "Test failed 4 times in 48h under high runner load; deterministic clock patch drafted.",
      updatedAt: "22 min ago",
      metrics: [
        { label: "Severity", value: "Medium" },
        { label: "Recurrences", value: "4" },
        { label: "Experiment", value: "Running" },
      ],
    },
  ],
  "build/repos-reviews": [
    {
      id: "repo-supply-chain-portal",
      name: "org-runink/supply-chain-portal",
      kind: "App + RIVER Pipeline Repo",
      status: "2 PRs open",
      tone: "info",
      owner: "supply-chain",
      summary: "Shared branch repository deploying both the RIVER pipeline and portal web app.",
      updatedAt: "4 min ago",
      metrics: [
        { label: "Open PRs", value: "2" },
        { label: "OKF Docs", value: "Synced" },
        { label: "Last build", value: "Passed" },
      ],
    },
    {
      id: "repo-tidde-engine",
      name: "org-runink/tidde-engine",
      kind: "Core Control Plane",
      status: "Merge gate",
      tone: "warn",
      owner: "platform-eu",
      summary: "PR #482 upgrades gRPC TLS cipher suite; awaiting security review sign-off.",
      updatedAt: "2 min ago",
      metrics: [
        { label: "Open PRs", value: "1" },
        { label: "Checks", value: "14/14" },
        { label: "Gate", value: "Human" },
      ],
    },
  ],
  "govern/policies": [
    {
      id: "pol-pii-mask-01",
      name: "PII-MASK-01 · Automatic column masking",
      kind: "Data Policy",
      status: "Enforced",
      tone: "ok",
      owner: "data-stewards",
      summary: "Masks classified PII columns outside approved sovereign analytics roles.",
      updatedAt: "1 hr ago",
      metrics: [
        { label: "Scope", value: "Organization" },
        { label: "Resources", value: "84" },
        { label: "Blocks (7d)", value: "3" },
      ],
    },
    {
      id: "pol-agent-mcp-allow",
      name: "AGENT-MCP-04 · Approved MCP allowlist",
      kind: "Agent Policy",
      status: "Enforced",
      tone: "ok",
      owner: "secops",
      summary: "Restricts production agents to signed MCP servers with explicit human gates.",
      updatedAt: "3 hrs ago",
      metrics: [
        { label: "Scope", value: "Organization" },
        { label: "Agents", value: "13" },
        { label: "Blocks (7d)", value: "6" },
      ],
    },
  ],
  "observe/finops": [
    {
      id: "finops-compute-eu",
      name: "Production Compute · EU Sovereign",
      kind: "Compute & Storage",
      status: "On budget",
      tone: "ok",
      owner: "platform-eu",
      summary: "Right-sized worker pools with 21% savings from commitment coverage.",
      updatedAt: "10 min ago",
      metrics: [
        { label: "MTD Spend", value: "$11,240" },
        { label: "Forecast", value: "$14,800" },
        { label: "Anomaly", value: "None" },
      ],
    },
    {
      id: "finops-agent-tokens",
      name: "Swarm Token Spend · All Teams",
      kind: "AI Token Spend",
      status: "Watch",
      tone: "warn",
      owner: "devex-team",
      summary: "Higher review volume this week; smart model routing kept unit cost flat.",
      updatedAt: "10 min ago",
      metrics: [
        { label: "MTD Spend", value: "$2,840" },
        { label: "Budget", value: "$4,200" },
        { label: "Unit cost", value: "$0.14/run" },
      ],
    },
  ],
};

export function getPageResources(areaId: string, pageId: string): TiddeResourceRow[] {
  const key = `${areaId}/${pageId}`;
  const explicit = RESOURCE_ROWS_BY_PAGE[key];
  if (explicit) return explicit;

  const match = getTiddePage(areaId, pageId);
  const label = match?.page.label ?? pageId;
  const slug = pageId.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  return [
    {
      id: `${slug}-prod-01`,
      name: `${label} · Production baseline`,
      kind: match?.area.label ?? areaId,
      status: "Healthy",
      tone: "ok",
      owner: "platform-eu",
      summary: match?.page.summary ?? "Managed production resource.",
      updatedAt: "5 min ago",
      metrics: [
        { label: "Coverage", value: "98%" },
        { label: "Checks", value: "Passing" },
      ],
    },
    {
      id: `${slug}-staging-02`,
      name: `${label} · Staging workspace`,
      kind: match?.area.label ?? areaId,
      status: "Review",
      tone: "info",
      owner: "devex-team",
      summary: "Active staging configuration synced from the shared workspace template.",
      updatedAt: "18 min ago",
      metrics: [
        { label: "Coverage", value: "91%" },
        { label: "Checks", value: "1 note" },
      ],
    },
    {
      id: `${slug}-eu-03`,
      name: `${label} · Sovereign EU policy`,
      kind: match?.area.label ?? areaId,
      status: "Enforced",
      tone: "ok",
      owner: "secops",
      summary: "EU-residency configuration with automated evidence collection enabled.",
      updatedAt: "42 min ago",
      metrics: [
        { label: "Coverage", value: "100%" },
        { label: "Audit", value: "Verified" },
      ],
    },
  ];
}

export function getResourceById(
  areaId: string,
  pageId: string,
  resourceId: string,
): TiddeResourceRow | undefined {
  return getPageResources(areaId, pageId).find((item) => item.id === resourceId);
}

export const EFFECTIVE_POLICIES: EffectivePolicyRule[] = [
  {
    id: "POL-ACC-01",
    name: "Least-privilege ReBAC + Workload Identity (SPIFFE)",
    family: "Access",
    effect: "Enforce",
    tone: "ok",
    source: "Organization",
    summary: "Every human, runner, and agent authenticates with short-lived federated identity.",
  },
  {
    id: "POL-NET-02",
    name: "Default-deny egress with approved gateway routes",
    family: "Network",
    effect: "Enforce",
    tone: "ok",
    source: "Workspace",
    summary: "Outbound traffic must traverse signed gateways and explicit DNS allowlists.",
  },
  {
    id: "POL-DAT-01",
    name: "Mask PII columns outside sovereign analytics roles",
    family: "Data",
    effect: "Enforce",
    tone: "ok",
    source: "Organization",
    summary: "Classification tags automatically trigger dynamic masking on query and export.",
  },
  {
    id: "POL-CRY-03",
    name: "TLS & PEM rotation before 30-day expiry window",
    family: "Crypto & secrets",
    effect: "Require approval",
    tone: "warn",
    source: "Resource",
    summary: "Alerts and drafts rotation PRs when any certificate or key enters the 30-day window.",
  },
  {
    id: "POL-WKL-01",
    name: "Signed container images & OPA admission control",
    family: "Workload",
    effect: "Enforce",
    tone: "ok",
    source: "Organization",
    summary: "Blocks unsigned images or pods requesting privileged escalation.",
  },
  {
    id: "POL-AGT-04",
    name: "MCP allowlist + human approval for prod writes",
    family: "Agent",
    effect: "Require approval",
    tone: "info",
    source: "Workspace",
    summary: "Agents may read freely within scope, but production writes require a human gate.",
  },
];

export function simulatePolicyCheck(
  actor: string,
  action: string,
): PolicySimulationResult {
  const normalizedAction = action.toLowerCase();
  if (normalizedAction.includes("unapproved") || normalizedAction.includes("unsigned")) {
    return {
      allowed: false,
      verdict: "Denied",
      matchedRule: "POL-WKL-01 · Signed container images & OPA admission control",
      inheritedFrom: "Organization",
      reason: `${actor} cannot run "${action}" because organization-level admission blocks unsigned or unapproved targets.`,
    };
  }
  if (normalizedAction.includes("deploy") || normalizedAction.includes("write") || normalizedAction.includes("delete")) {
    return {
      allowed: false,
      verdict: "Approval required",
      matchedRule: "POL-AGT-04 · MCP allowlist + human approval for prod writes",
      inheritedFrom: "Workspace",
      reason: `${actor} is permitted to prepare "${action}", but workspace policy requires a human approval gate before execution.`,
    };
  }
  return {
    allowed: true,
    verdict: "Allowed",
    matchedRule: "POL-ACC-01 · Least-privilege ReBAC + Workload Identity",
    inheritedFrom: "Organization",
    reason: `${actor} holds a valid federated identity for read/inspect action "${action}".`,
  };
}

export const CLUSTER_DETAIL_SECTIONS = {
  topology: [
    { level: "Control Plane", name: "cp-eu-sovereign-a", detail: "Kubernetes 1.31 · HA (3 replicas)", status: "Healthy" },
    { level: "Cluster", name: "eu-sovereign-01", detail: "3 availability zones · Sovereign EU", status: "Healthy" },
    { level: "Nodes", name: "12 worker nodes", detail: "8 general-purpose · 4 memory-optimized", status: "Healthy" },
    { level: "Namespaces", name: "tidde-sys, river-prod, face-edge, apps-prod", detail: "4 active namespaces · 68 pods · 22 services", status: "Healthy" },
  ],
  compute: [
    { pool: "Hosts (Bare-metal EU)", requests: "52%", limits: "78%", actual: "44%", headroom: "56%", forecast30d: "51%" },
    { pool: "Worker Nodes (K8s)", requests: "61%", limits: "84%", actual: "48%", headroom: "52%", forecast30d: "59%" },
    { pool: "CI & Agent Runners", requests: "40%", limits: "70%", actual: "35%", headroom: "65%", forecast30d: "46%" },
  ],
  traffic: [
    { resource: "gw-eu-public", kind: "Gateway · Ingress", route: "api.runink.org -> tidde-api:443", status: "TLS 1.3" },
    { resource: "gw-egress-proxy", kind: "Gateway · Egress", route: "Approved GitHub, Snowflake, Databricks CIDRs", status: "Enforced" },
    { resource: "svc-river-broker", kind: "Internal Service", route: "mTLS mesh · SPIFFE verified", status: "Healthy" },
  ],
  workloads: [
    { name: "supply-chain-portal", kind: "Web App", replicas: "3/3", status: "Running", lastRun: "2m ago · Passed" },
    { name: "orders-river-pipeline", kind: "RIVER Pipeline", replicas: "2/2", status: "Running", lastRun: "6m ago · Verified" },
    { name: "tidde-swarm-scheduler", kind: "Control Workload", replicas: "2/2", status: "Running", lastRun: "1m ago · Healthy" },
  ],
  clusterPolicies: [
    { category: "Certificates & PEM Keys", item: "gw-eu-public-tls.pem", state: "Expires in 24 days", tone: "warn" as ConsoleTone },
    { category: "Certificates & PEM Keys", item: "spiffe-root-ca.pem", state: "Valid · 290 days left", tone: "ok" as ConsoleTone },
    { category: "SSH Configurations", item: "bastion-eu-ed25519", state: "Short-lived certs only", tone: "ok" as ConsoleTone },
    { category: "Route Tables", item: "rt-sovereign-egress", state: "14 approved CIDRs", tone: "ok" as ConsoleTone },
    { category: "Workload Identity", item: "OIDC + SPIFFE trust domain", state: "Active", tone: "ok" as ConsoleTone },
    { category: "Admission & Quotas", item: "Kyverno signed-only + NS quotas", state: "Enforced", tone: "ok" as ConsoleTone },
    { category: "Backup & DR", item: "Hourly etcd + daily cross-AZ snapshot", state: "RPO 15m · Tested", tone: "ok" as ConsoleTone },
  ],
};