import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  CheckCircle2,
  Compass,
  FileText,
  Home,
  Megaphone,
  PauseCircle,
  Plug,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConsoleShell, type ConsoleNavItem } from "@/components/apps/ConsoleShell";
import {
  ConsoleCard,
  ConsoleTable,
  KeyValueList,
  ProgressBar,
  StatCard,
  StatusPill,
  type ConsoleColumn,
  type ConsoleTone,
} from "@/components/apps/ui";
import { Button } from "@/components/ui/button";
import {
  INITIAL_OUTREACH,
  PULSE_BILLING,
  PULSE_CONTENT_GAPS,
  PULSE_INTEGRATIONS,
  PULSE_NOTIFICATIONS,
  PULSE_PLAN_PHASES,
  PULSE_STUDIO_ASSETS,
  PULSE_TWINS,
  PULSE_WORKSPACES,
  type OutreachApproval,
} from "@/components/apps/pulse-data";

export const Route = createFileRoute("/apps/pulse")({
  head: () => ({
    meta: [
      { title: "PULSE Console — Runink Applications" },
      {
        name: "description",
        content:
          "Interactive Runink PULSE Console preview for autonomous marketing growth: brand analysis, growth plans, content studio, outreach approvals, digital twins, and impact analytics.",
      },
      { property: "og:title", content: "PULSE Console — Runink Applications" },
      {
        property: "og:description",
        content: "Sovereign autonomous marketing & growth engine console for Runink PULSE.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PulseConsolePage,
});

const NAV_ITEMS: ConsoleNavItem[] = [
  {
    id: "home",
    label: "Home & Autopilot",
    group: "Growth Command",
    icon: <Home className="h-4 w-4" />,
    docsPath: { product: "pulse", guide: "user-guide", slug: "overview" },
  },
  {
    id: "plan",
    label: "Brand & Growth Plan",
    group: "Growth Command",
    icon: <Compass className="h-4 w-4" />,
    docsPath: { product: "pulse", guide: "user-guide", slug: "concepts" },
  },
  {
    id: "studio",
    label: "Content Studio",
    group: "Creation",
    icon: <FileText className="h-4 w-4" />,
    badge: "4",
    docsPath: { product: "pulse", guide: "user-guide", slug: "studio" },
  },
  {
    id: "outreach",
    label: "Outreach & Approvals",
    group: "Distribution",
    icon: <Megaphone className="h-4 w-4" />,
    badge: "3",
    docsPath: { product: "pulse", guide: "user-guide", slug: "outreach-sequences" },
  },
  {
    id: "twins",
    label: "Digital Twins & Voice",
    group: "Distribution",
    icon: <Users className="h-4 w-4" />,
    docsPath: { product: "pulse", guide: "user-guide", slug: "digital-twins" },
  },
  {
    id: "analytics",
    label: "Impact & Content Gaps",
    group: "Intelligence",
    icon: <BarChart3 className="h-4 w-4" />,
    docsPath: { product: "pulse", guide: "user-guide", slug: "results-and-reports" },
  },
  {
    id: "integrations",
    label: "Integrations & Billing",
    group: "Workspace",
    icon: <Plug className="h-4 w-4" />,
    docsPath: { product: "pulse", guide: "user-guide", slug: "integrations" },
  },
];

function statusTone(status: string): ConsoleTone {
  const s = status.toLowerCase();
  if (s.includes("connected") || s.includes("complete") || s.includes("calibrated") || s.includes("published") || s.includes("ready") || s.includes("mastered")) {
    return "ok";
  }
  if (s.includes("progress") || s.includes("scheduled") || s.includes("review") || s.includes("queued")) {
    return "warn";
  }
  if (s.includes("needs") || s.includes("failed") || s.includes("paused")) {
    return "danger";
  }
  return "neutral";
}

const GAP_COLUMNS: ConsoleColumn<(typeof PULSE_CONTENT_GAPS)[number]>[] = [
  { header: "Topic", cell: (g) => <span className="font-medium">{g.topic}</span> },
  { header: "Search intent", cell: (g) => <StatusPill tone="info">{g.searchIntent}</StatusPill> },
  { header: "Current rank", cell: (g) => <span className="font-mono text-xs">{g.currentRank}</span> },
  { header: "Suggested format", cell: (g) => <span className="text-muted-foreground">{g.recommendedFormat}</span> },
];

function PulseConsolePage() {
  const [tab, setTab] = useState("home");
  const [autopilot, setAutopilot] = useState(true);
  const [outreach, setOutreach] = useState<OutreachApproval[]>(INITIAL_OUTREACH);

  const handleApproval = (id: string, status: "approved" | "held") => {
    setOutreach((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    toast.success(status === "approved" ? "Marked approved in this preview." : "Placed on hold in this preview.");
  };

  const pendingCount = outreach.filter((o) => o.status === "pending").length;

  return (
    <ConsoleShell
      appId="pulse"
      appName="Runink PULSE"
      appSubtitle="Growth & Marketing Engine"
      workspaces={PULSE_WORKSPACES}
      notifications={PULSE_NOTIFICATIONS}
      navItems={NAV_ITEMS}
      activeTab={tab}
      onSelectTab={setTab}
    >
      {tab === "home" ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Brand relevance" value="87 / 100" detail="+6 points vs last 30 days" tone="ok" />
            <StatCard label="Qualified pipeline" value="142 leads" detail="38 verified this week" tone="info" />
            <StatCard label="Waiting on you" value={String(pendingCount)} detail="Nothing sends before you approve" tone={pendingCount > 0 ? "warn" : "ok"} />
            <StatCard label="Autopilot" value={autopilot ? "Active" : "Paused"} detail="9 growth agents" tone={autopilot ? "ok" : "warn"} />
          </div>

          <ConsoleCard
            title="Sovereign autopilot"
            description="Agents keep drafting campaigns, creatives and outreach. Nothing reaches anyone outside this workspace until you approve it."
            action={
              <Button
                variant={autopilot ? "outline" : "default"}
                size="sm"
                onClick={() => {
                  setAutopilot((p) => !p);
                  toast.success(autopilot ? "Autopilot paused in this preview." : "Autopilot resumed in this preview.");
                }}
              >
                {autopilot ? "Pause autopilot" : "Resume autopilot"}
              </Button>
            }
          >
            <KeyValueList
              items={[
                { label: "Agents running", value: "9" },
                { label: "External sends", value: "Owner-approved only" },
                { label: "Data stays", value: "Inside your workspace" },
              ]}
            />
          </ConsoleCard>
        </div>
      ) : null}

      {tab === "plan" ? (
        <div className="space-y-4">
          {PULSE_PLAN_PHASES.map((phase) => (
            <ConsoleCard
              key={phase.name}
              title={phase.name}
              description={phase.focus}
              action={<StatusPill tone={statusTone(phase.status)}>{phase.status}</StatusPill>}
            >
              <div className="mb-2 text-xs text-muted-foreground">{phase.window}</div>
              <ProgressBar value={phase.progress} label="Phase progress" tone={statusTone(phase.status)} />
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "studio" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {PULSE_STUDIO_ASSETS.map((asset) => (
            <ConsoleCard key={asset.title} title={asset.title} action={<StatusPill tone={statusTone(asset.stage)}>{asset.stage}</StatusPill>}>
              <KeyValueList
                items={[
                  { label: "Format", value: asset.format },
                  { label: "Drafted by", value: asset.agent },
                ]}
              />
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "outreach" ? (
        <div className="space-y-3">
          {outreach.map((item) => (
            <ConsoleCard key={item.id} title={item.recipient} description={item.summary}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <StatusPill tone="info">{item.channel}</StatusPill>
                  <StatusPill tone="neutral">{item.campaign}</StatusPill>
                </div>
                {item.status === "pending" ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button size="sm" onClick={() => handleApproval(item.id, "approved")}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve send
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleApproval(item.id, "held")}>
                      <PauseCircle className="h-3.5 w-3.5" />
                      Hold
                    </Button>
                  </div>
                ) : (
                  <StatusPill tone={item.status === "approved" ? "ok" : "warn"}>{item.status}</StatusPill>
                )}
              </div>
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "twins" ? (
        <div className="grid gap-4 md:grid-cols-2">
          {PULSE_TWINS.map((twin) => (
            <ConsoleCard key={twin.name} title={twin.name} action={<StatusPill tone={statusTone(twin.status)}>{twin.status}</StatusPill>}>
              <KeyValueList
                items={[
                  { label: "Voice profile", value: twin.voice },
                  { label: "Clips recorded", value: twin.recordings },
                ]}
              />
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "analytics" ? (
        <ConsoleCard
          title="Content gaps"
          description="Topics your buyers search for where you are not showing up yet."
          bodyClassName="p-0"
        >
          <ConsoleTable columns={GAP_COLUMNS} rows={PULSE_CONTENT_GAPS} rowKey={(g) => g.topic} caption="Content gaps" />
        </ConsoleCard>
      ) : null}

      {tab === "integrations" ? (
        <div className="space-y-5">
          <ConsoleCard title="Connected channels" description="Where PULSE reads from and where it is allowed to publish." bodyClassName="p-0">
            <ConsoleTable
              columns={[
                { header: "Channel", cell: (i) => <span className="font-medium">{i.name}</span> },
                { header: "Kind", cell: (i) => <span className="text-muted-foreground">{i.kind}</span> },
                { header: "Status", cell: (i) => <StatusPill tone={statusTone(i.status)}>{i.status}</StatusPill> },
                { header: "What it is used for", cell: (i) => <span className="text-muted-foreground">{i.detail}</span> },
              ]}
              rows={PULSE_INTEGRATIONS}
              rowKey={(i) => i.name}
              caption="Connected channels"
            />
          </ConsoleCard>

          <ConsoleCard title="Plan & usage" description="Your workspace plan and this month's content credits.">
            <KeyValueList
              items={[
                { label: "Plan", value: PULSE_BILLING.plan },
                { label: "Seats", value: PULSE_BILLING.seats },
                { label: "Renewal", value: PULSE_BILLING.renewal },
              ]}
            />
            <div className="mt-3">
              <ProgressBar value={PULSE_BILLING.used} label={PULSE_BILLING.usage} tone="info" />
            </div>
          </ConsoleCard>
        </div>
      ) : null}
    </ConsoleShell>
  );
}
