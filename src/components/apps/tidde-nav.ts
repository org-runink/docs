import type { GuideId, ProductId } from "@/lib/docs/types";

export type TiddeAreaId =
  | "fleet"
  | "intelligence"
  | "swarm"
  | "improve"
  | "build"
  | "govern"
  | "observe"
  | "settings";

export type TiddeDetailTabId =
  | "overview"
  | "activity"
  | "policies"
  | "compliance"
  | "lineage"
  | "cost"
  | "settings";

export interface TiddeDetailTab {
  id: TiddeDetailTabId;
  label: string;
}

export const TIDDE_DETAIL_TABS: TiddeDetailTab[] = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "policies", label: "Policies" },
  { id: "compliance", label: "Compliance & Risk" },
  { id: "lineage", label: "Lineage" },
  { id: "cost", label: "Cost" },
  { id: "settings", label: "Settings" },
];

export interface TiddeSubPage {
  id: string;
  label: string;
  summary: string;
  valueProp: string;
  badge?: string;
  unavailableNote?: string;
}

export interface TiddeAreaKpi {
  label: string;
  value: string;
  meta: string;
  tone?: "neutral" | "ok" | "warn" | "danger" | "info";
}

export interface TiddeArea {
  id: TiddeAreaId;
  label: string;
  shortDesc: string;
  valueProp: string;
  docsPath: { product: ProductId; guide: GuideId; slug: string };
  kpis: TiddeAreaKpi[];
  pages: TiddeSubPage[];
}

export const TIDDE_AREAS: TiddeArea[] = [
  {
    id: "fleet",
    label: "Fleet",
    shortDesc: "Clusters, runners, security scans, blueprints, and registry",
    valueProp:
      "Keep every cluster, cloud tenant, and build runner healthy, secure, and right-sized from one place.",
    docsPath: { product: "tidde", guide: "user-guide", slug: "devex-cluster" },
    kpis: [
      { label: "Cluster health", value: "96.4%", meta: "2 healthy · 1 degraded", tone: "ok" },
      { label: "Capacity utilization", value: "52%", meta: "30-day forecast: 61%", tone: "info" },
      { label: "Failed runs (24h)", value: "3", meta: "Down from 7 yesterday", tone: "warn" },
      { label: "Open Doctor issues", value: "2", meta: "1 auto-fix ready", tone: "warn" },
    ],
    pages: [
      {
        id: "cloud-tenants",
        label: "Cloud tenants",
        summary: "Multi-cloud accounts, sovereign regions, and federation status",
        valueProp: "See every cloud account and sovereign boundary your workloads can legally run in.",
      },
      {
        id: "clusters",
        label: "Clusters",
        summary: "Control planes, worker nodes, gateways, and live workloads",
        valueProp: "Inspect cluster health, capacity headroom, and running applications without switching tools.",
      },
      {
        id: "runners",
        label: "Runners",
        summary: "Build and agent execution pools across Linux and edge nodes",
        valueProp: "Ensure builds and automated checks never wait in a queue.",
      },
      {
        id: "runs",
        label: "Runs",
        summary: "Pipeline and agent execution history with outcomes",
        valueProp: "Trace every automated run from trigger to verification result.",
      },
      {
        id: "capacity",
        label: "Capacity",
        summary: "Fleet-wide headroom, 30-day forecasts, and resource quotas",
        valueProp: "Spot capacity bottlenecks weeks before teams feel them.",
      },
      {
        id: "devsecops",
        label: "DevSecOps",
        summary: "SAST/SCA, secrets, container & IaC scans, CVEs, and SLSA signing",
        valueProp: "Catch vulnerable packages, leaked secrets, and unsigned images before deployment.",
      },
      {
        id: "blueprints",
        label: "Blueprints",
        summary: "Reference architectures, ADRs, C4 diagrams, golden paths, and Tech Radar",
        valueProp: "Give every team vetted architecture patterns instead of starting from scratch.",
      },
      {
        id: "registry",
        label: "Registry",
        summary: "IaC modules, states, drift checks, OCI images, Helm, Kustomize, and mirrors",
        valueProp: "Track approved artifacts and detect infrastructure drift against your live estate.",
      },
    ],
  },
  {
    id: "intelligence",
    label: "Intelligence",
    shortDesc: "Data sources, semantic graph, models, lineage, and quality",
    valueProp:
      "Turn scattered databases, tables, and business rules into a single, trustworthy map anyone can understand.",
    docsPath: { product: "tidde", guide: "user-guide", slug: "crisp-dm-dama-and-ml" },
    kpis: [
      { label: "Sources connected", value: "14", meta: "Warehouse, OLTP, SaaS", tone: "ok" },
      { label: "DMBOK coverage", value: "84%", meta: "9 of 11 knowledge areas", tone: "info" },
      { label: "Lineage completeness", value: "93%", meta: "19,204 verified edges", tone: "ok" },
      { label: "Quality SLA breaches", value: "1", meta: "orders_v2 freshness", tone: "warn" },
    ],
    pages: [
      {
        id: "sources",
        label: "Sources",
        summary: "Connected operational databases, warehouses, and partner engines",
        valueProp: "Connect PostgreSQL, Snowflake, Databricks, and SaaS systems safely with sampled discovery.",
      },
      {
        id: "estate",
        label: "Estate",
        summary: "Data lifecycle, storage tiers, and retention schedules",
        valueProp: "Know where every dataset lives, how long it is kept, and when it expires.",
      },
      {
        id: "graph",
        label: "Graph",
        summary: "Semantic and context layer linking systems, code, and meaning",
        valueProp: "Let both people and AI agents understand how business terms map to real tables and APIs.",
      },
      {
        id: "data-models",
        label: "Data models",
        summary: "OLTP (3NF, ODS, Operational Vault) and OLAP (EDW, Data Marts, Presentation Vault)",
        valueProp: "Standardize transactional and analytical models without requiring deep data-modeling specialists.",
      },
      {
        id: "data-products",
        label: "Data products",
        summary: "Curated, domain-owned datasets ready for analytics and apps",
        valueProp: "Package reliable data with clear owners, contracts, and consumers.",
      },
      {
        id: "lineage",
        label: "Lineage (CRISP-DM)",
        summary: "End-to-end functional lineage from business goal to deployed output",
        valueProp: "See exactly which upstream tables and rules feed every report, model, and application.",
      },
      {
        id: "dmbok",
        label: "DMBOK coverage",
        summary: "DAMA-DMBOK maturity scorecard across data management domains",
        valueProp: "Measure data-management maturity in plain business terms and spot the biggest gaps.",
      },
      {
        id: "catalog",
        label: "Catalog",
        summary: "Business glossary, owners, stewards, and discoverable assets",
        valueProp: "Help every team find the right dataset and who is responsible for it.",
      },
      {
        id: "quality",
        label: "Quality",
        summary: "Data contracts, automated checks, freshness monitors, and SLAs",
        valueProp: "Catch broken pipelines and stale numbers before executives see them.",
      },
      {
        id: "classification",
        label: "Classification",
        summary: "PII and sensitivity tags that automatically drive masking policies",
        valueProp: "Identify sensitive fields automatically so privacy protections apply everywhere.",
      },
    ],
  },
  {
    id: "swarm",
    label: "Swarm",
    shortDesc: "Agents, harnesses, skills, MCPs, models, guardrails, and budgets",
    valueProp:
      "Coordinate specialized AI agents with clear permissions, reusable skills, and strict spend limits.",
    docsPath: { product: "tidde", guide: "user-guide", slug: "agents-swarm" },
    kpis: [
      { label: "Active agents", value: "13", meta: "All within guardrails", tone: "ok" },
      { label: "Eval pass rate", value: "97.2%", meta: "Last 7 days", tone: "ok" },
      { label: "Token spend vs budget", value: "68%", meta: "$2,840 / $4,200 mo", tone: "info" },
      { label: "Guardrail blocks", value: "6", meta: "Prevented unsafe actions", tone: "warn" },
    ],
    pages: [
      {
        id: "agents",
        label: "Agents",
        summary: "Specialized delivery, governance, review, and operations agents",
        valueProp: "See every active agent, its autonomy tier, and how reliably it completes work.",
      },
      {
        id: "harnesses",
        label: "Harnesses",
        summary: "Execution wrappers that run, constrain, and verify agent tasks",
        valueProp: "Standardize how agents receive context, run checks, and hand back work.",
      },
      {
        id: "skills",
        label: "Skills",
        summary: "Reusable domain capabilities and playbooks shared across agents",
        valueProp: "Teach a workflow once and let every authorized agent reuse it consistently.",
      },
      {
        id: "mcps",
        label: "MCPs",
        summary: "Model Context Protocol servers and A2A tool endpoints",
        valueProp: "Control which external tools and partner agents your swarm is allowed to call.",
        unavailableNote: "Live A2A and MCP transport status is unavailable until connected.",
      },
      {
        id: "models",
        label: "Models",
        summary: "Approved foundation and fine-tuned models with routing rules",
        valueProp: "Pick the right model for each task based on quality, privacy, and cost.",
      },
      {
        id: "knowledge",
        label: "Knowledge",
        summary: "OKF documentation packs and institutional context indexed for agents",
        valueProp: "Ground every agent decision in your real specifications and runbooks.",
      },
      {
        id: "prompts",
        label: "Prompts",
        summary: "Versioned system instructions with approval history",
        valueProp: "Review and roll back agent instructions like production code.",
      },
      {
        id: "guardrails",
        label: "Guardrails",
        summary: "Tool allowlists, output filters, and human-in-the-loop approval gates",
        valueProp: "Keep high-impact changes behind explicit human approval.",
      },
      {
        id: "memory",
        label: "Memory",
        summary: "Scoped agent memory stores and retention policies",
        valueProp: "Control what agents remember across sessions and when memories expire.",
      },
      {
        id: "sessions",
        label: "Sessions",
        summary: "Live and historical agent execution traces",
        valueProp: "Inspect every step an agent took to verify how a decision was made.",
      },
      {
        id: "budgets",
        label: "Budgets",
        summary: "Token and compute quotas per agent, project, and team",
        valueProp: "Prevent runaway AI spend with automatic caps and alerts.",
      },
    ],
  },
  {
    id: "improve",
    label: "Improve",
    shortDesc: "Findings, verdicts, experiments, evaluations, Doctor, and routing",
    valueProp:
      "Turn every run, failure, and human review into measurable improvements that automatically upgrade your agents.",
    docsPath: { product: "tidde", guide: "user-guide", slug: "agents-improvements" },
    kpis: [
      { label: "Open findings", value: "9", meta: "3 high priority", tone: "warn" },
      { label: "Experiments running", value: "4", meta: "2 beating baseline", tone: "info" },
      { label: "Lessons promoted", value: "18", meta: "This month", tone: "ok" },
      { label: "Regressions", value: "1", meta: "Isolated to staging", tone: "danger" },
    ],
    pages: [
      {
        id: "findings",
        label: "Findings",
        summary: "Issues detected from runs, reviews, and data checks",
        valueProp: "Collect every recurring problem in one queue instead of losing it in chat threads.",
      },
      {
        id: "verdicts",
        label: "Verdicts",
        summary: "Independent judge decisions on agent outputs and merge gates",
        valueProp: "Verify quality objectively before work reaches production.",
      },
      {
        id: "model-training",
        label: "Model training",
        summary: "Fine-tuning runs and domain adaptation pipelines",
        valueProp: "Adapt models to your organization's standards using vetted examples.",
        unavailableNote: "Training job dispatch is unavailable until connected.",
      },
      {
        id: "proposals",
        label: "Proposals",
        summary: "Suggested updates to harnesses, prompts, skills, and playbooks",
        valueProp: "Review concrete improvement proposals generated from real operational evidence.",
      },
      {
        id: "experiments",
        label: "Experiments",
        summary: "Side-by-side trials comparing candidate workflows against baseline",
        valueProp: "Prove a change actually helps before rolling it out to every team.",
      },
      {
        id: "evaluations",
        label: "Evaluations",
        summary: "Automated scoring runs against golden benchmarks",
        valueProp: "Track accuracy, safety, and speed over time with repeatable checks.",
      },
      {
        id: "lessons",
        label: "Lessons",
        summary: "Distilled operational learnings promoted into shared knowledge",
        valueProp: "Ensure the platform never repeats the same mistake twice.",
      },
      {
        id: "doctor",
        label: "Doctor",
        summary: "Automated diagnostics and remediation playbooks for fleet and CI",
        valueProp: "Diagnose flaky builds and degraded clusters with ready-to-review fixes.",
      },
      {
        id: "routing",
        label: "Routing",
        summary: "Task-to-agent and model selection rules shaped by eval results",
        valueProp: "Send each task to the fastest, safest agent and model for the job.",
      },
      {
        id: "datasets",
        label: "Datasets",
        summary: "Golden test sets and benchmark suites for evaluations",
        valueProp: "Maintain realistic test cases that reflect your actual business rules.",
      },
      {
        id: "regressions",
        label: "Regressions",
        summary: "Auto-detected quality drops after a model, prompt, or code change",
        valueProp: "Spot silent quality drops immediately and pinpoint what caused them.",
      },
      {
        id: "feedback",
        label: "Feedback",
        summary: "Human ratings and corrections feeding back into findings",
        valueProp: "Turn everyday user corrections into structured platform upgrades.",
      },
    ],
  },
  {
    id: "build",
    label: "Build",
    shortDesc: "Canvas studio, coding sessions, data modeling, repos, and releases",
    valueProp:
      "Go from business brief or visual canvas to tested apps, data pipelines, and governed releases on one branch.",
    docsPath: { product: "tidde", guide: "user-guide", slug: "agent-studio" },
    kpis: [
      { label: "Deploy frequency", value: "18 / wk", meta: "DORA · Elite band", tone: "ok" },
      { label: "Lead time", value: "3.4 hrs", meta: "Brief to verified PR", tone: "ok" },
      { label: "Change failure rate", value: "2.1%", meta: "Down 0.8% this month", tone: "info" },
      { label: "Time to restore", value: "14 min", meta: "Automated rollback ready", tone: "ok" },
    ],
    pages: [
      {
        id: "sessions",
        label: "Sessions",
        summary: "Active coding and architecture sessions with brief-to-code traces",
        valueProp: "Watch and guide agents as they turn specs and documents into working code.",
      },
      {
        id: "canvas",
        label: "Canvas",
        summary: "No-code drag-and-drop TIDDE Studio for pipelines and web apps",
        valueProp: "Compose interconnected RIVER pipelines and web apps visually and export Kustomize specs.",
        badge: "Studio",
      },
      {
        id: "data-modeling",
        label: "Data modeling",
        summary: "Source-to-target mappings from PDF, Word, and Excel briefs into pipelines",
        valueProp: "Translate business spreadsheets and mapping documents directly into governed data models.",
      },
      {
        id: "deploy-lineage",
        label: "Deploy lineage",
        summary: "Traceability from architecture brief to commit, build, and live environment",
        valueProp: "Know exactly which requirement and approval produced every running service.",
      },
      {
        id: "repos-reviews",
        label: "Repos & reviews",
        summary: "Connected repositories, pull requests, and automated code reviews",
        valueProp: "Keep code quality high with consistent reviews and generated OKF documentation.",
      },
      {
        id: "pipelines",
        label: "Pipelines",
        summary: "CI/CD build, test, and verification pipelines",
        valueProp: "Verify every change automatically before it can merge or deploy.",
      },
      {
        id: "environments",
        label: "Environments",
        summary: "Dev, staging, production, and ephemeral preview environments",
        valueProp: "Preview every branch safely before promoting it to customers.",
      },
      {
        id: "templates",
        label: "Templates",
        summary: "Golden paths and opinionated project scaffolds",
        valueProp: "Start new services and pipelines with security, logging, and docs built in.",
      },
      {
        id: "releases",
        label: "Releases",
        summary: "Change approvals, promotions, feature flags, rollbacks, and retention",
        valueProp: "Ship confidently with clear approval gates and one-click rollback plans.",
      },
    ],
  },
  {
    id: "govern",
    label: "Govern",
    shortDesc: "Policies, compliance, ontology, risk, identity, secrets, and audit",
    valueProp:
      "Define security, privacy, and compliance rules once and enforce them consistently across every resource.",
    docsPath: { product: "tidde", guide: "user-guide", slug: "dataex-trust" },
    kpis: [
      { label: "Compliance posture", value: "94%", meta: "SOC 2 · ISO 27001 · EU AI", tone: "ok" },
      { label: "High risks open", value: "2", meta: "Both have owners & ETA", tone: "warn" },
      { label: "Certs expiring (30d)", value: "1", meta: "edge-gateway TLS cert", tone: "warn" },
      { label: "Policy violations", value: "1", meta: "Blocked in staging", tone: "danger" },
    ],
    pages: [
      {
        id: "policies",
        label: "Policies",
        summary: "Org-wide library for access, network, data, crypto, workload, and agent rules",
        valueProp: "Manage every rule in one place and inherit it cleanly down to workspaces and resources.",
      },
      {
        id: "compliance",
        label: "Compliance",
        summary: "SOC 2, ISO 27001, GDPR, NIST AI RMF, and EU AI Act controls and evidence",
        valueProp: "Stay audit-ready continuously with automatically collected control evidence.",
      },
      {
        id: "ontology",
        label: "Ontology",
        summary: "Canonical business entities, relationships, and domain definitions",
        valueProp: "Align business stakeholders, engineers, and AI agents on shared definitions.",
      },
      {
        id: "taxonomy",
        label: "Taxonomy",
        summary: "Classification hierarchies for data sensitivity, risk tiers, and domains",
        valueProp: "Label assets consistently so automated policies apply without manual work.",
      },
      {
        id: "risk",
        label: "Risk",
        summary: "Risk register, impact scoring, time-bound waivers, and attestations",
        valueProp: "Track exceptions openly with clear owners and automatic expiry dates.",
      },
      {
        id: "identity",
        label: "Identity",
        summary: "Users, teams, service accounts, RBAC/ABAC/ReBAC, and workload identity",
        valueProp: "Ensure every person, service, and agent has only the access it truly needs.",
      },
      {
        id: "secrets",
        label: "Secrets",
        summary: "Certificates, PEM keys, SSH configs, KMS, and rotation schedules",
        valueProp: "Eliminate surprise outages from expired certificates and stale credentials.",
      },
      {
        id: "audit",
        label: "Audit",
        summary: "Immutable, hash-chained activity log across people and agents",
        valueProp: "Prove who changed what, when, and under which approval at any time.",
      },
    ],
  },
  {
    id: "observe",
    label: "Observe",
    shortDesc: "Alerts, service health, SLOs, telemetry, and FinOps cost control",
    valueProp:
      "See service reliability and cloud-plus-AI spend side by side so issues and cost spikes never surprise you.",
    docsPath: { product: "tidde", guide: "admin-guide", slug: "notifications-mobile-and-telemetry" },
    kpis: [
      { label: "SLO burn", value: "12%", meta: "Healthy error budget", tone: "ok" },
      { label: "Open incidents", value: "1", meta: "SEV-3 · staging runner", tone: "warn" },
      { label: "MTD cost vs forecast", value: "$18.4k", meta: "On track for $24.1k", tone: "info" },
      { label: "Service health", value: "99.94%", meta: "30-day availability", tone: "ok" },
    ],
    pages: [
      {
        id: "alerts-incidents",
        label: "Alerts & incidents",
        summary: "Active alerts, incident timelines, owners, and postmortems",
        valueProp: "Respond quickly with clear ownership and context linked to recent changes.",
      },
      {
        id: "service-health",
        label: "Service health",
        summary: "Real-time availability and dependency status across services",
        valueProp: "See at a glance which customer-facing services are healthy or degraded.",
      },
      {
        id: "slos",
        label: "SLOs",
        summary: "Service level objectives, error budgets, and burn-rate alerts",
        valueProp: "Balance delivery speed with reliability using clear error budgets.",
      },
      {
        id: "telemetry",
        label: "Logs, traces & metrics",
        summary: "Unified operational telemetry across apps, pipelines, and agents",
        valueProp: "Jump straight from an alert to the exact trace, log line, and metric.",
        unavailableNote: "Live log and trace streaming is unavailable until connected.",
      },
      {
        id: "finops",
        label: "FinOps",
        summary: "Cost explorer, showback, budgets, anomalies, token spend, and rightsizing",
        valueProp: "Understand compute, storage, and AI token costs by team and product.",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    shortDesc: "Organization, workspaces, integrations, SSO/SCIM, tokens, and billing",
    valueProp:
      "Configure organization defaults, identity federation, and connected tools in one predictable place.",
    docsPath: { product: "tidde", guide: "admin-guide", slug: "github-marketplace-configuration" },
    kpis: [
      { label: "Workspaces", value: "3", meta: "Prod, staging, lab", tone: "info" },
      { label: "Integrations", value: "8", meta: "7 active · 1 needs scope", tone: "warn" },
      { label: "SSO / SCIM", value: "Configured", meta: "OIDC + SAML preview", tone: "ok" },
      { label: "Active API tokens", value: "6", meta: "All scoped & expiring", tone: "ok" },
    ],
    pages: [
      {
        id: "org",
        label: "Organization",
        summary: "Organization profile, default regions, and global guardrails",
        valueProp: "Set company-wide defaults that every new workspace inherits automatically.",
      },
      {
        id: "workspaces",
        label: "Workspaces & tenants",
        summary: "Environment boundaries, team isolation, and resource quotas",
        valueProp: "Keep production, staging, and experimental teams cleanly separated.",
      },
      {
        id: "integrations",
        label: "Integrations",
        summary: "GitHub App, Snowflake, Databricks, Jira, Slack, and webhook bridges",
        valueProp: "Connect TIDDE to the tools your teams already use.",
      },
      {
        id: "sso-scim",
        label: "SSO & SCIM",
        summary: "Enterprise single sign-on and automated group provisioning",
        valueProp: "Sync team access automatically from your corporate identity provider.",
      },
      {
        id: "api-tokens",
        label: "API tokens",
        summary: "Scoped automation tokens with rotation and audit history",
        valueProp: "Issue short-lived, least-privilege credentials for CI and CLI tools.",
      },
      {
        id: "billing",
        label: "Billing & usage",
        summary: "Plan usage, seat counts, and compute/token metering",
        valueProp: "Track platform consumption transparently with no billing surprises.",
      },
    ],
  },
];

export const PRIMARY_AREAS = TIDDE_AREAS.filter((area) => area.id !== "settings");
export const SETTINGS_AREA = TIDDE_AREAS.find((area) => area.id === "settings");

export function getTiddeArea(areaId: string): TiddeArea | undefined {
  return TIDDE_AREAS.find((area) => area.id === areaId);
}

export function getTiddePage(
  areaId: string,
  pageId: string,
): { area: TiddeArea; page: TiddeSubPage } | undefined {
  const area = getTiddeArea(areaId);
  if (!area) return undefined;
  const page = area.pages.find((p) => p.id === pageId);
  if (!page) return undefined;
  return { area, page };
}

export const LEGACY_TAB_REDIRECTS: Record<string, { area?: TiddeAreaId; page?: string }> = {
  overview: {},
  studio: { area: "build", page: "canvas" },
  agents: { area: "swarm", page: "agents" },
  devex: { area: "fleet", page: "clusters" },
  dataex: { area: "govern", page: "policies" },
  intelligence: { area: "intelligence", page: "graph" },
  settings: { area: "settings", page: "org" },
};