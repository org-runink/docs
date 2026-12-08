export interface AttentionItem {
  id: string;
  title: string;
  agent: string;
  severity: "high" | "medium" | "low";
  repo: string;
  status: "pending" | "approved" | "dismissed";
}

export const INITIAL_ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: "att-1",
    title: "Approve merge gate for PR #482: upgrade gRPC TLS cipher suite",
    agent: "Code Reviewer",
    severity: "high",
    repo: "runink/tidde-engine",
    status: "pending",
  },
  {
    id: "att-2",
    title: "PII column `customer_tax_id` detected without mask policy in staging",
    agent: "Data Governance Checker",
    severity: "high",
    repo: "warehouse.orders_v2",
    status: "pending",
  },
  {
    id: "att-3",
    title: "CI Doctor drafted flaky test fix for `studio_pipeline_test.go`",
    agent: "CI Doctor",
    severity: "medium",
    repo: "runink/tidde-studio",
    status: "pending",
  },
];

export const TIDDE_AGENTS = [
  { name: "Code Reviewer", domain: "DevEx", tier: "L2 · Guided", runsToday: 42, passRate: "98%" },
  { name: "Fix Drafter", domain: "DevEx", tier: "L2 · Guided", runsToday: 19, passRate: "94%" },
  { name: "CI Doctor", domain: "DevEx", tier: "L3 · Auto-PR", runsToday: 27, passRate: "96%" },
  { name: "Issue Triager", domain: "DevEx", tier: "L3 · Auto-Label", runsToday: 61, passRate: "99%" },
  { name: "Backlog Hunter", domain: "DevEx", tier: "L1 · Suggest", runsToday: 11, passRate: "92%" },
  { name: "Dependency Risk", domain: "Security", tier: "L2 · Guided", runsToday: 14, passRate: "100%" },
  { name: "Compliance Evidence", domain: "Audit", tier: "L3 · Auto-Pack", runsToday: 8, passRate: "100%" },
  { name: "Release Curator", domain: "DevEx", tier: "L2 · Guided", runsToday: 4, passRate: "100%" },
  { name: "Independent Assessor", domain: "Judge", tier: "L3 · Gate", runsToday: 38, passRate: "97%" },
  { name: "Data Governance Checker", domain: "DataEx", tier: "L3 · Enforce", runsToday: 53, passRate: "99%" },
  { name: "Task Deployer", domain: "Cluster", tier: "L2 · Guided", runsToday: 12, passRate: "100%" },
  { name: "Ask TIDDE", domain: "Knowledge", tier: "L1 · Interactive", runsToday: 84, passRate: "98%" },
  { name: "TIDDE Studio Agent", domain: "Studio", tier: "L2 · Guided", runsToday: 22, passRate: "95%" },
];

export const TIDDE_CLUSTERS = [
  { name: "eu-sovereign-01", nodes: 12, status: "Healthy", apps: "TIDDE, PULSE, FACE", cpu: "44%" },
  { name: "us-east-edge-02", nodes: 8, status: "Healthy", apps: "FACE Edge, Runners", cpu: "38%" },
  { name: "lab-staging-03", nodes: 4, status: "Degraded", apps: "TIDDE Studio Preview", cpu: "76%" },
];

export const DATAEX_FINDINGS = [
  { id: "DX-901", dataset: "warehouse.orders_v2", rule: "PII-MASK-01", severity: "High", status: "Blocked" },
  { id: "DX-902", dataset: "analytics.carrier_sla", rule: "FRESHNESS-15M", severity: "Low", status: "Passed" },
  { id: "DX-903", dataset: "finance.claim_payouts", rule: "LINEAGE-HASH", severity: "Medium", status: "Verified" },
];

export const STUDIO_PROJECTS = [
  { name: "supply-chain-portal", branch: "main", profile: "strict-go-ts", lastBuild: "Passed · 2m 14s" },
  { name: "carrier-webhook-relay", branch: "release/2.4", profile: "rust-musl", lastBuild: "Passed · 1m 08s" },
  { name: "coldchain-ingestor", branch: "feat/mqtt-v5", profile: "edge-arm64", lastBuild: "Verifying · 48s" },
];
export const TIDDE_WORKSPACES = ["runink-prod-eu", "runink-staging", "runink-lab"];

export const TIDDE_NOTIFICATIONS = [
  {
    id: "tidde-n1",
    title: "Merge gate waiting on you",
    meta: "PR #482 · Code Reviewer flagged a TLS cipher change 2 minutes ago.",
    tone: "warn" as const,
  },
  {
    id: "tidde-n2",
    title: "Audit chain verified",
    meta: "Checkpoint #88,412 sealed with SHA-256 · 6 minutes ago.",
    tone: "ok" as const,
  },
  {
    id: "tidde-n3",
    title: "Cluster running hot",
    meta: "lab-staging-03 at 76% CPU · 4 workers draining.",
    tone: "danger" as const,
  },
];

export const TIDDE_INTELLIGENCE_STATS = [
  { label: "Indexed repositories", value: "1,420" },
  { label: "Registered data assets", value: "84" },
  { label: "Lineage edges", value: "19,204" },
  { label: "Verified against audit chain", value: "100%" },
];

export const TIDDE_LINEAGE = [
  { asset: "warehouse.orders_v2", source: "PostgreSQL · orders", downstream: "3 models, 12 reports", verified: "Verified" },
  { asset: "analytics.carrier_sla", source: "Snowflake · carrier_sla", downstream: "5 dashboards", verified: "Verified" },
  { asset: "finance.claim_payouts", source: "Ledger export", downstream: "2 models", verified: "Pending" },
];

export const TIDDE_ROLES = [
  { principal: "wissam@runink.org", role: "Owner", scope: "All workspaces", mfa: "Required" },
  { principal: "platform-eng", role: "Administrator", scope: "DevEx + Clusters", mfa: "Required" },
  { principal: "data-governance", role: "Data Steward", scope: "DataEx only", mfa: "Required" },
  { principal: "auditors", role: "Read-only", scope: "Audit chain + reports", mfa: "Optional" },
];

export const TIDDE_RUNNERS = [
  { name: "runner-eu-a", os: "Linux · ZFS", status: "Online", jobs: 6 },
  { name: "runner-eu-b", os: "Linux · ZFS", status: "Online", jobs: 4 },
  { name: "runner-us-a", os: "Linux · ext4", status: "Draining", jobs: 1 },
];

export const TIDDE_CONNECTIONS = [
  { name: "GitHub App", kind: "Source control", status: "Connected", lastSync: "1 min ago" },
  { name: "Snowflake", kind: "Data warehouse", status: "Connected", lastSync: "12 min ago" },
  { name: "Jira", kind: "Issue tracking", status: "Needs permission", lastSync: "3 days ago" },
];
