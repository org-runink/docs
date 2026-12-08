import { Link } from "@tanstack/react-router";
import { ArrowLeft, Play, ShieldCheck } from "lucide-react";
import { useState } from "react";
import {
  TIDDE_DETAIL_TABS,
  type TiddeArea,
  type TiddeDetailTabId,
  type TiddeSubPage,
} from "@/components/apps/tidde-nav";
import {
  CLUSTER_DETAIL_SECTIONS,
  EFFECTIVE_POLICIES,
  simulatePolicyCheck,
  type PolicySimulationResult,
  type TiddeResourceRow,
} from "@/components/apps/tidde-sample-data";
import { ConsoleCard, KeyValueList, StatCard, StatusPill } from "@/components/apps/ui";
import { Button } from "@/components/ui/button";

export function TiddeResourceDetail({
  area,
  page,
  resource,
  activeTab,
}: {
  area: TiddeArea;
  page: TiddeSubPage;
  resource: TiddeResourceRow;
  activeTab: TiddeDetailTabId;
}) {
  const [simActor, setSimActor] = useState("Code Reviewer (agent)");
  const [simAction, setSimAction] = useState("call approved MCP tool");
  const [simResult, setSimResult] = useState<PolicySimulationResult | null>(null);

  const isCluster = area.id === "fleet" && page.id === "clusters";

  const runSimulation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simActor.trim() || !simAction.trim()) return;
    setSimResult(simulatePolicyCheck(simActor.trim(), simAction.trim()));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="space-y-3 border-b border-border pb-4">
        <Link
          to="/apps/tidde/$area/$page"
          params={{ area: area.id, page: page.id }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {page.label}
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {resource.name}
              </h1>
              <StatusPill tone={resource.tone}>{resource.status}</StatusPill>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{resource.summary}</p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <div>Owner: {resource.owner}</div>
            <div>{resource.kind}</div>
          </div>
        </div>

        <nav aria-label="Resource sections" className="-mb-4 flex gap-1 overflow-x-auto pt-2">
          {TIDDE_DETAIL_TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <Link
                key={tab.id}
                to="/apps/tidde/$area/$page/$resourceId"
                params={{ area: area.id, page: page.id, resourceId: resource.id }}
                search={tab.id === "overview" ? {} : { tab: tab.id }}
                className={`shrink-0 border-b-2 px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {activeTab === "overview" ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {resource.metrics.map((m) => (
              <StatCard key={m.label} label={m.label} value={m.value} detail={resource.kind} />
            ))}
          </div>

          {isCluster ? (
            <div className="grid gap-5 lg:grid-cols-2">
              <ConsoleCard title="Topology" description="Control Planes -> Clusters -> Nodes -> Namespaces -> Pods & Services">
                <div className="space-y-2.5">
                  {CLUSTER_DETAIL_SECTIONS.topology.map((row) => (
                    <div
                      key={row.level}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background/60 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-foreground">
                          {row.level}: {row.name}
                        </div>
                        <div className="mt-0.5 text-muted-foreground">{row.detail}</div>
                      </div>
                      <StatusPill tone="ok">{row.status}</StatusPill>
                    </div>
                  ))}
                </div>
              </ConsoleCard>

              <ConsoleCard title="Compute & Capacity" description="Requests vs. limits vs. actual, headroom, and 30-day forecast">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="pb-2 pr-3 font-medium">Pool</th>
                        <th className="pb-2 pr-3 font-medium">Req / Lim</th>
                        <th className="pb-2 pr-3 font-medium">Actual</th>
                        <th className="pb-2 pr-3 font-medium">Headroom</th>
                        <th className="pb-2 font-medium">30d</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {CLUSTER_DETAIL_SECTIONS.compute.map((c) => (
                        <tr key={c.pool}>
                          <td className="py-2.5 pr-3 font-medium text-foreground">{c.pool}</td>
                          <td className="py-2.5 pr-3 text-muted-foreground">
                            {c.requests} / {c.limits}
                          </td>
                          <td className="py-2.5 pr-3 text-foreground">{c.actual}</td>
                          <td className="py-2.5 pr-3 text-foreground">{c.headroom}</td>
                          <td className="py-2.5 text-muted-foreground">{c.forecast30d}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ConsoleCard>

              <ConsoleCard title="Traffic" description="Gateways, Services, ingress and egress">
                <div className="space-y-2.5">
                  {CLUSTER_DETAIL_SECTIONS.traffic.map((t) => (
                    <div
                      key={t.resource}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background/60 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-foreground">{t.resource}</div>
                        <div className="text-muted-foreground">
                          {t.kind} · {t.route}
                        </div>
                      </div>
                      <StatusPill tone="info">{t.status}</StatusPill>
                    </div>
                  ))}
                </div>
              </ConsoleCard>

              <ConsoleCard title="Workloads" description="Running apps and recent pipeline executions">
                <div className="space-y-2.5">
                  {CLUSTER_DETAIL_SECTIONS.workloads.map((w) => (
                    <div
                      key={w.name}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background/60 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-foreground">{w.name}</div>
                        <div className="text-muted-foreground">
                          {w.kind} · {w.replicas} · {w.lastRun}
                        </div>
                      </div>
                      <StatusPill tone="ok">{w.status}</StatusPill>
                    </div>
                  ))}
                </div>
              </ConsoleCard>
            </div>
          ) : (
            <ConsoleCard title="Resource summary" description="Local preview metadata">
              <KeyValueList
                items={[
                  { label: "Resource ID", value: resource.id },
                  { label: "Domain", value: `${area.label} / ${page.label}` },
                  { label: "Owner", value: resource.owner },
                  { label: "Last updated", value: resource.updatedAt },
                ]}
              />
            </ConsoleCard>
          )}
        </div>
      ) : null}

      {activeTab === "policies" ? (
        <div className="space-y-5">
          <ConsoleCard
            title="Dry-run / Simulate policy"
            description="Check whether an actor would be allowed to perform an action on this resource (local simulation)."
          >
            <form onSubmit={runSimulation} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
              <input
                type="text"
                value={simActor}
                onChange={(e) => setSimActor(e.target.value)}
                aria-label="Actor"
                placeholder="Actor (e.g. Code Reviewer)"
                className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
              />
              <input
                type="text"
                value={simAction}
                onChange={(e) => setSimAction(e.target.value)}
                aria-label="Action"
                placeholder="Action (e.g. deploy to prod, call unapproved MCP)"
                className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground"
              />
              <Button type="submit" size="sm" className="h-9 gap-1.5">
                <Play className="h-3.5 w-3.5" />
                Simulate
              </Button>
            </form>

            {simResult ? (
              <div className="mt-4 rounded-lg border border-border bg-background/70 p-3.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    tone={simResult.allowed ? "ok" : simResult.verdict === "Denied" ? "danger" : "warn"}
                  >
                    {simResult.verdict}
                  </StatusPill>
                  <span className="font-medium text-foreground">{simResult.matchedRule}</span>
                  <span className="text-muted-foreground">
                    (Inherited from {simResult.inheritedFrom})
                  </span>
                </div>
                <p className="mt-2 text-muted-foreground">{simResult.reason}</p>
              </div>
            ) : null}
          </ConsoleCard>

          <ConsoleCard
            title="Effective policy"
            description="Inherited from Organization -> Workspace -> Resource, showing where each rule comes from."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="pb-2 pr-3 font-medium">Policy</th>
                    <th className="pb-2 pr-3 font-medium">Family</th>
                    <th className="pb-2 pr-3 font-medium">Inherited from</th>
                    <th className="pb-2 font-medium">Effect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {EFFECTIVE_POLICIES.map((pol) => (
                    <tr key={pol.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-foreground">{pol.name}</div>
                        <div className="text-muted-foreground">{pol.summary}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-muted-foreground">{pol.family}</td>
                      <td className="py-2.5 pr-3">
                        <StatusPill tone="neutral">{pol.source}</StatusPill>
                      </td>
                      <td className="py-2.5">
                        <StatusPill tone={pol.tone}>{pol.effect}</StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ConsoleCard>

          {isCluster ? (
            <ConsoleCard
              title="Cluster security & expiry timeline"
              description="Certificates & PEM keys, SSH configs, route tables, workload identity, admission, quotas, and backup/DR."
            >
              <div className="space-y-2">
                {CLUSTER_DETAIL_SECTIONS.clusterPolicies.map((item) => (
                  <div
                    key={`${item.category}-${item.item}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background/60 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-foreground">{item.category}:</span>{" "}
                      <span className="text-muted-foreground">{item.item}</span>
                    </div>
                    <StatusPill tone={item.tone}>{item.state}</StatusPill>
                  </div>
                ))}
              </div>
            </ConsoleCard>
          ) : null}
        </div>
      ) : null}

      {activeTab === "compliance" ? (
        <ConsoleCard
          title="Compliance & Risk"
          description="Mapped frameworks, open risks, and time-bound exceptions (local preview)."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { framework: "SOC 2 Type II", status: "Passing · 18/18 controls", tone: "ok" as const },
              { framework: "ISO 27001", status: "Passing · Evidence synced", tone: "ok" as const },
              { framework: "GDPR & EU Residency", status: "Verified · EU Sovereign", tone: "ok" as const },
              { framework: "EU AI Act / NIST AI RMF", status: "1 review pending", tone: "warn" as const },
            ].map((item) => (
              <div
                key={item.framework}
                className="flex items-center justify-between rounded-lg border border-border bg-background/60 p-3 text-xs"
              >
                <span className="inline-flex items-center gap-2 font-medium text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  {item.framework}
                </span>
                <StatusPill tone={item.tone}>{item.status}</StatusPill>
              </div>
            ))}
          </div>
        </ConsoleCard>
      ) : null}

      {activeTab === "activity" ? (
        <ConsoleCard title="Recent activity" description="Immutable audit trail preview for this resource">
          <KeyValueList
            items={[
              { label: "2 min ago", value: `Health and policy check verified for ${resource.name}` },
              { label: "18 min ago", value: "Workspace policy POL-AGT-04 evaluated (Allowed)" },
              { label: "2 hrs ago", value: `Configuration snapshot signed by ${resource.owner}` },
            ]}
          />
        </ConsoleCard>
      ) : null}

      {activeTab === "lineage" ? (
        <ConsoleCard title="Lineage" description="Upstream inputs and downstream consumers linked to this resource">
          <KeyValueList
            items={[
              { label: "Upstream", value: "Brief & OKF specification -> Shared GitHub branch (main)" },
              { label: "Current resource", value: `${resource.name} (${resource.kind})` },
              { label: "Downstream", value: "Observability SLOs, Compliance Evidence Pack, FinOps showback" },
            ]}
          />
        </ConsoleCard>
      ) : null}

      {activeTab === "cost" ? (
        <ConsoleCard title="Cost & FinOps" description="Compute, storage, and token spend attribution (local preview)">
          <KeyValueList
            items={[
              { label: "Month-to-date spend", value: "$1,420" },
              { label: "30-day forecast", value: "$1,890 (within budget)" },
              { label: "Rightsizing note", value: "Utilization balanced; no idle nodes detected" },
            ]}
          />
        </ConsoleCard>
      ) : null}

      {activeTab === "settings" ? (
        <ConsoleCard
          title="Resource settings"
          description="Configuration editing is unavailable until connected to a live TIDDE control plane."
        >
          <KeyValueList
            items={[
              { label: "Owner", value: resource.owner },
              { label: "Policy inheritance", value: "Organization -> Workspace -> Resource" },
              { label: "Write mode", value: "Read-only local preview" },
            ]}
          />
        </ConsoleCard>
      ) : null}
    </div>
  );
}