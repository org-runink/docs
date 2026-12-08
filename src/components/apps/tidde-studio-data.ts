export type StudioLaneKind = "pipeline" | "web";
export type StudioComponentCategory = "triggers" | "sources" | "transforms" | "outputs";
export type StudioComponentScope = "both" | "pipeline" | "web";
export type StudioCapabilityGrade = "LIVE" | "LIVE (FACE only)" | "BUILT" | "BUILT (declare)" | "PLANNED";
export type StudioConnectionRole = "input" | "trigger";

export interface StudioCatalogItem {
  id: string;
  name: string;
  category: StudioComponentCategory;
  grade: StudioCapabilityGrade;
  scope: StudioComponentScope;
  description: string;
  defaultTarget: string;
  plannedNote?: string;
}

export interface StudioNode {
  instanceId: string;
  catalogId: string;
  label: string;
  target: string;
  notes: string;
}

export interface StudioLane {
  id: string;
  kind: StudioLaneKind;
  name: string;
  path: string;
  brief: string;
  nodes: StudioNode[];
}

export interface StudioLaneConnection {
  id: string;
  fromLaneId: string;
  toLaneId: string;
  role: StudioConnectionRole;
  contract: string;
}

export interface StudioProjectDraft {
  id: string;
  name: string;
  repoSlug: string | null;
  branch: string;
  lanes: StudioLane[];
  connections: StudioLaneConnection[];
}

export const STUDIO_CATEGORY_META: {
  id: StudioComponentCategory;
  title: string;
  subtitle: string;
}[] = [
  { id: "triggers", title: "Triggers", subtitle: "What starts it?" },
  { id: "sources", title: "Sources / connectors", subtitle: "Where does the data come from?" },
  { id: "transforms", title: "Transforms & governance", subtitle: "How is it shaped and checked?" },
  { id: "outputs", title: "Screens, APIs & sinks", subtitle: "Where does it land?" },
];

const PLANNED_NOTE = "Not available here yet: recorded as a requirement; the agent must not fake it";

export const STUDIO_COMPONENT_CATALOG: StudioCatalogItem[] = [
  { id: "studio-brief", name: "Studio brief", category: "triggers", grade: "LIVE", scope: "both", description: "new app / pipeline or change -> repo + verbatim studio issue", defaultTarget: "studio/brief" },
  { id: "queue-sweep", name: "Studio queue sweep (every 6h)", category: "triggers", grade: "LIVE", scope: "both", description: "picks an open studio issue -> a coding session", defaultTarget: "0 */6 * * *" },
  { id: "pr-opened", name: "Pull request opened", category: "triggers", grade: "LIVE", scope: "both", description: "reviewer -> fixer -> resolver", defaultTarget: "main" },
  { id: "issue-opened", name: "Issue opened", category: "triggers", grade: "LIVE", scope: "both", description: "triage", defaultTarget: "label:studio" },
  { id: "comment-cmd", name: "Comment command", category: "triggers", grade: "LIVE", scope: "both", description: "@tidde_review / @tidde_fix / @tidde_deploy / @tidde_datagov", defaultTarget: "@tidde_review" },
  { id: "recurring-fetch", name: "Recurring fetch (FACE)", category: "triggers", grade: "LIVE (FACE only)", scope: "pipeline", description: "interval fetch schedule", defaultTarget: "every 15m" },
  { id: "ci-completed", name: "CI run completed", category: "triggers", grade: "LIVE", scope: "web", description: "self-heal diagnosis", defaultTarget: "workflow:ci" },
  { id: "whatsapp-sms", name: "WhatsApp/SMS inbound", category: "triggers", grade: "BUILT", scope: "web", description: "Twilio webhook / poller", defaultTarget: "/hooks/inbound-sms" },
  { id: "app-schedule", name: "Schedule in a Studio app", category: "triggers", grade: "PLANNED", scope: "both", description: "cron inside the app", defaultTarget: "0 8 * * 1-5", plannedNote: PLANNED_NOTE },
  { id: "app-webhook", name: "Webhook into a Studio app", category: "triggers", grade: "PLANNED", scope: "web", description: "inbound HTTP trigger", defaultTarget: "/api/webhook", plannedNote: PLANNED_NOTE },

  { id: "postgresql", name: "PostgreSQL", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read tables from a Postgres database", defaultTarget: "public.orders" },
  { id: "mysql", name: "MySQL", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read tables from a MySQL database", defaultTarget: "erp.shipments" },
  { id: "snowflake", name: "Snowflake", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read tables from a Snowflake warehouse", defaultTarget: "ANALYTICS.CARRIER_SLA" },
  { id: "bigquery", name: "BigQuery", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read a BigQuery dataset", defaultTarget: "prod.events_raw" },
  { id: "databricks", name: "Databricks", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read a Databricks SQL endpoint", defaultTarget: "gold.supply_metrics" },
  { id: "salesforce", name: "Salesforce", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read Salesforce objects", defaultTarget: "Account, Opportunity" },
  { id: "hubspot", name: "HubSpot", category: "sources", grade: "BUILT (declare)", scope: "both", description: "read HubSpot CRM objects", defaultTarget: "Contacts, Deals" },

  { id: "river-sql", name: "RIVER SQL transform", category: "transforms", grade: "LIVE", scope: "pipeline", description: "governed SQL model with lineage hash", defaultTarget: "models/orders_clean.sql" },
  { id: "dataex-pii", name: "DataEx PII mask", category: "transforms", grade: "LIVE", scope: "pipeline", description: "mask sensitive columns before sink", defaultTarget: "rule:PII-MASK-01" },
  { id: "quality-gate", name: "Quality gate", category: "transforms", grade: "LIVE", scope: "pipeline", description: "block pipeline on schema drift or stale rows", defaultTarget: "freshness <= 15m" },
  { id: "semantic-layer", name: "Semantic layer binding", category: "transforms", grade: "BUILT", scope: "both", description: "bind L5 business metrics & ontology terms", defaultTarget: "metric:on_time_rate" },

  { id: "river-table", name: "Governed RIVER table", category: "outputs", grade: "LIVE", scope: "pipeline", description: "write versioned governed table sink", defaultTarget: "warehouse.orders_v2" },
  { id: "tidde-ui", name: "TIDDE authenticated UI", category: "outputs", grade: "LIVE", scope: "web", description: "screens served behind TIDDE sign-in", defaultTarget: "/portal/overview" },
  { id: "typed-api", name: "Typed API endpoint", category: "outputs", grade: "LIVE", scope: "web", description: "gRPC / HTTP endpoints with audit trail", defaultTarget: "/api/v1/shipments" },
  { id: "alert-sink", name: "Alert & notification sink", category: "outputs", grade: "BUILT", scope: "both", description: "dispatch alerts to PULSE or webhook", defaultTarget: "pulse://ops-alerts" },
];

export const STUDIO_CATALOG_BY_ID: Record<string, StudioCatalogItem> = Object.fromEntries(
  STUDIO_COMPONENT_CATALOG.map((item) => [item.id, item]),
);

export function canDropInLane(scope: StudioComponentScope, laneKind: StudioLaneKind): boolean {
  return scope === "both" || scope === laneKind;
}

export function scopeLabel(scope: StudioComponentScope): string {
  if (scope === "both") return "web · pipeline";
  return scope;
}

export function normalizeProjectSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function normalizeBranchName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._/-]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/\/{2,}/g, "/")
    .replace(/^[./-]+|[./-]+$/g, "")
    .slice(0, 64);
}

export function canConnectLanes(
  fromLaneId: string,
  toLaneId: string,
  role: StudioConnectionRole,
  existing: StudioLaneConnection[],
): { ok: true } | { ok: false; reason: string } {
  if (!fromLaneId || !toLaneId) {
    return { ok: false, reason: "Select both source and target lanes." };
  }
  if (fromLaneId === toLaneId) {
    return { ok: false, reason: "A lane cannot connect to itself." };
  }
  if (existing.some((c) => c.fromLaneId === fromLaneId && c.toLaneId === toLaneId && c.role === role)) {
    return { ok: false, reason: `This lane already feeds that target as a ${role}.` };
  }
  return { ok: true };
}

export function defaultLaneOutputContract(lane: StudioLane): string {
  for (let i = lane.nodes.length - 1; i >= 0; i -= 1) {
    const node = lane.nodes[i];
    if (node && STUDIO_CATALOG_BY_ID[node.catalogId]?.category === "outputs") {
      return node.target;
    }
  }
  const lastNode = lane.nodes[lane.nodes.length - 1];
  if (lastNode?.target) return lastNode.target;
  return lane.kind === "pipeline" ? "warehouse.output_table" : "/api/v1/events";
}

export function createLane(kind: StudioLaneKind, index: number): StudioLane {
  const suffix = index > 1 ? `-${index}` : "";
  if (kind === "pipeline") {
    return {
      id: `lane-pipeline-${Date.now()}-${index}`,
      kind: "pipeline",
      name: index > 1 ? `RIVER pipeline ${index}` : "RIVER pipeline",
      path: `pipelines/river-pipeline${suffix}/`,
      brief: "",
      nodes: [],
    };
  }
  return {
    id: `lane-web-${Date.now()}-${index}`,
    kind: "web",
    name: index > 1 ? `Web app ${index}` : "Web app",
    path: `apps/web-app${suffix}/`,
    brief: "",
    nodes: [],
  };
}

export const STUDIO_PROJECT_PRESETS: StudioProjectDraft[] = [
  {
    id: "new-project",
    name: "New project",
    repoSlug: null,
    branch: "main",
    lanes: [
      { id: "lane-river-1", kind: "pipeline", name: "RIVER pipeline", path: "pipelines/river-pipeline/", brief: "", nodes: [] },
      { id: "lane-web-1", kind: "web", name: "Web app", path: "apps/web-app/", brief: "", nodes: [] },
    ],
    connections: [],
  },
  {
    id: "supply-chain-portal",
    name: "supply-chain-portal",
    repoSlug: "supply-chain-portal",
    branch: "main",
    lanes: [
      {
        id: "lane-sc-pipe",
        kind: "pipeline",
        name: "RIVER pipeline",
        path: "pipelines/orders-ingest/",
        brief: "Ingest PostgreSQL orders every 15 minutes, mask customer_tax_id via DataEx, and publish warehouse.orders_v2.",
        nodes: [
          { instanceId: "n-1", catalogId: "recurring-fetch", label: "Recurring fetch (FACE)", target: "every 15m", notes: "Sync incremental rows" },
          { instanceId: "n-2", catalogId: "postgresql", label: "PostgreSQL", target: "public.orders", notes: "Read replica" },
          { instanceId: "n-3", catalogId: "dataex-pii", label: "DataEx PII mask", target: "rule:PII-MASK-01", notes: "Mask customer_tax_id" },
          { instanceId: "n-4", catalogId: "river-table", label: "Governed RIVER table", target: "warehouse.orders_v2", notes: "Versioned sink" },
        ],
      },
      {
        id: "lane-sc-web",
        kind: "web",
        name: "Web app",
        path: "apps/supply-portal/",
        brief: "Authenticated operations portal showing live shipment exceptions and carrier SLA metrics.",
        nodes: [
          { instanceId: "n-5", catalogId: "studio-brief", label: "Studio brief", target: "studio/brief", notes: "Tracks spec changes" },
          { instanceId: "n-6", catalogId: "semantic-layer", label: "Semantic layer binding", target: "metric:on_time_rate", notes: "L5 governed KPI" },
          { instanceId: "n-7", catalogId: "tidde-ui", label: "TIDDE authenticated UI", target: "/portal/overview", notes: "SSO protected" },
        ],
      },
    ],
    connections: [
      {
        id: "conn-sc-1",
        fromLaneId: "lane-sc-pipe",
        toLaneId: "lane-sc-web",
        role: "input",
        contract: "warehouse.orders_v2",
      },
    ],
  },
];

function k8sLabelValue(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "")
    .slice(0, 63);
  return cleaned || "main";
}

export function buildKustomizeDeploymentYaml(project: StudioProjectDraft): string {
  const slug = project.repoSlug || "draft-project";
  const repo = project.repoSlug ? `org-runink/${project.repoSlug}` : "org-runink/<project>";
  const branch = project.branch.trim() || "main";
  const laneById = Object.fromEntries(project.lanes.map((l) => [l.id, l]));

  const lines: string[] = [
    `# kustomization.yaml — TIDDE Studio Kustomize deployment (local preview)`,
    `apiVersion: kustomize.config.k8s.io/v1beta1`,
    `kind: Kustomization`,
    `namespace: tidde-${k8sLabelValue(slug)}`,
    `commonLabels:`,
    `  app.kubernetes.io/part-of: ${k8sLabelValue(slug)}`,
    `  tidde.runink.org/branch: ${k8sLabelValue(branch)}`,
    `  tidde.runink.org/managed-by: tidde-studio`,
    `commonAnnotations:`,
    `  tidde.runink.org/repo: ${JSON.stringify(repo)}`,
    `  tidde.runink.org/branch: ${JSON.stringify(branch)}`,
    `  tidde.runink.org/deploy-strategy: "single_branch"`,
    `resources:`,
  ];

  for (const lane of project.lanes) {
    const cleanPath = lane.path.replace(/^\/+|\/+$/g, "");
    lines.push(`  - ./${cleanPath}/manifest.yaml`);
  }

  lines.push(`configMapGenerator:`);
  lines.push(`  - name: ${k8sLabelValue(slug)}-lane-links`);
  lines.push(`    literals:`);
  lines.push(`      - GIT_REPO=${repo}`);
  lines.push(`      - GIT_BRANCH=${branch}`);
  lines.push(`      - DEPLOY_STRATEGY=single_branch`);

  project.connections.forEach((conn, idx) => {
    const fromLane = laneById[conn.fromLaneId];
    const toLane = laneById[conn.toLaneId];
    if (!fromLane || !toLane) return;
    lines.push(
      `      - LANE_LINK_${idx + 1}=${fromLane.path}->${toLane.path}[${conn.role}:${conn.contract}]`,
    );
  });

  const plannedNodes = project.lanes.flatMap((lane) =>
    lane.nodes
      .filter((n) => STUDIO_CATALOG_BY_ID[n.catalogId]?.grade === "PLANNED")
      .map((n) => ({ lane: lane.name, label: n.label, target: n.target })),
  );
  if (plannedNodes.length > 0) {
    lines.push(`# Recorded requirements (not provisioned by Kustomize yet):`);
    for (const req of plannedNodes) {
      lines.push(`# - [${req.lane}] ${req.label} (${req.target})`);
    }
  }

  return lines.join("\n");
}

export function buildLaneManifestYaml(project: StudioProjectDraft, lane: StudioLane): string {
  const slug = project.repoSlug || "draft-project";
  const branch = project.branch.trim() || "main";
  const laneName = k8sLabelValue(lane.name);
  const cleanPath = lane.path.replace(/^\/+|\/+$/g, "");
  const laneById = Object.fromEntries(project.lanes.map((l) => [l.id, l]));
  const capabilities = lane.nodes.filter((n) => STUDIO_CATALOG_BY_ID[n.catalogId]?.grade !== "PLANNED");
  const requirements = lane.nodes.filter((n) => STUDIO_CATALOG_BY_ID[n.catalogId]?.grade === "PLANNED");
  const incoming = project.connections.filter((c) => c.toLaneId === lane.id);
  const outgoing = project.connections.filter((c) => c.fromLaneId === lane.id);

  const lines: string[] = [
    `# ${cleanPath}/manifest.yaml — referenced by root kustomization.yaml`,
    lane.kind === "pipeline" ? `apiVersion: river.runink.org/v1alpha1` : `apiVersion: apps/v1`,
    lane.kind === "pipeline" ? `kind: RiverPipeline` : `kind: Deployment`,
    `metadata:`,
    `  name: ${laneName}`,
    `  labels:`,
    `    tidde.runink.org/lane-kind: ${lane.kind === "pipeline" ? "river-pipeline" : "web-app"}`,
    `    tidde.runink.org/branch: ${k8sLabelValue(branch)}`,
    `  annotations:`,
    `    tidde.runink.org/path: ${JSON.stringify(lane.path)}`,
    `    tidde.runink.org/brief: ${JSON.stringify(lane.brief.trim() || "waiting")}`,
    `spec:`,
  ];

  if (lane.kind === "pipeline") {
    lines.push(`  sourceBranch: ${JSON.stringify(branch)}`);
    if (capabilities.length > 0) {
      lines.push(`  capabilities:`);
      for (const node of capabilities) {
        const item = STUDIO_CATALOG_BY_ID[node.catalogId];
        lines.push(`    - id: ${node.catalogId}`);
        lines.push(`      grade: ${item?.grade ?? "BUILT"}`);
        lines.push(`      target: ${JSON.stringify(node.target)}`);
      }
    } else {
      lines.push(`  capabilities: []`);
    }
  } else {
    lines.push(`  replicas: 1`);
    lines.push(`  selector:`);
    lines.push(`    matchLabels:`);
    lines.push(`      app: ${laneName}`);
    lines.push(`  template:`);
    lines.push(`    metadata:`);
    lines.push(`      labels:`);
    lines.push(`        app: ${laneName}`);
    lines.push(`    spec:`);
    lines.push(`      containers:`);
    lines.push(`        - name: ${laneName}`);
    lines.push(`          image: ghcr.io/org-runink/${k8sLabelValue(slug)}-${laneName}:${k8sLabelValue(branch)}`);
    lines.push(`          envFrom:`);
    lines.push(`            - configMapRef:`);
    lines.push(`                name: ${k8sLabelValue(slug)}-lane-links`);
    if (capabilities.length > 0) {
      lines.push(`          # Declared capabilities:`);
      for (const node of capabilities) {
        const item = STUDIO_CATALOG_BY_ID[node.catalogId];
        lines.push(`          # - ${node.catalogId} (${item?.grade ?? "BUILT"}): ${node.target}`);
      }
    }
  }

  if (incoming.length > 0) {
    lines.push(`# Incoming lane connections:`);
    for (const conn of incoming) {
      const from = laneById[conn.fromLaneId];
      if (from) lines.push(`# <- ${from.path} [${conn.role}] ${conn.contract}`);
    }
  }
  if (outgoing.length > 0) {
    lines.push(`# Outgoing lane connections:`);
    for (const conn of outgoing) {
      const to = laneById[conn.toLaneId];
      if (to) lines.push(`# -> ${to.path} [${conn.role}] ${conn.contract}`);
    }
  }
  if (requirements.length > 0) {
    lines.push(`# Requirements (PLANNED — recorded as requirements, never capabilities):`);
    for (const node of requirements) {
      lines.push(`# - ${node.catalogId}: ${node.target}`);
    }
  }

  return lines.join("\n");
}