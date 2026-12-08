import { brand } from "@/lib/brand";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileCheck2,
  FlaskConical,
  PhoneCall,
  Send,
  ShieldCheck,
  Thermometer,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import facePersona from "@/assets/face-persona.png.asset.json";
import { ConsoleShell, type ConsoleNavItem } from "@/components/apps/ConsoleShell";
import {
  ActivityFeed,
  ConsoleCard,
  ConsoleTable,
  KeyValueList,
  StatCard,
  StatusPill,
  type ConsoleColumn,
  type ConsoleTone,
} from "@/components/apps/ui";
import { Button } from "@/components/ui/button";
import {
  FACE_COMPLIANCE_CHECKS,
  FACE_NOTIFICATIONS,
  FACE_OCR_DOCS,
  FACE_SENSORS,
  FACE_SIMULATIONS,
  FACE_TWIN_NODES,
  FACE_VOICE_CALLS,
  FACE_WORKSPACES,
  INITIAL_FACE_CLAIMS,
  type FaceClaim,
} from "@/components/apps/face-data";

export const Route = createFileRoute("/apps/face")({
  head: () => ({
    meta: [
      { title: "FACE Console — Runink Applications" },
      {
        name: "description",
        content:
          "Interactive Runink FACE Console preview for zero-trust supply chain intelligence: claims recovery, digital twins, live sensors, customs documents, and voice dispatch.",
      },
      { property: "og:title", content: "FACE Console — Runink Applications" },
      {
        property: "og:description",
        content: "Supply chain, digital twin, cold-chain telemetry, and autonomous claims console for Runink FACE.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: FaceConsolePage,
});

const NAV_ITEMS: ConsoleNavItem[] = [
  {
    id: "command",
    label: "Command Center",
    group: "Operations",
    icon: <Cpu className="h-4 w-4" />,
    docsPath: { product: "face", guide: "user-guide", slug: "overview" },
  },
  {
    id: "claims",
    label: "Claims & Recovery",
    group: "Operations",
    icon: <AlertTriangle className="h-4 w-4" />,
    badge: "2",
    docsPath: { product: "face", guide: "user-guide", slug: "agents-catalog" },
  },
  {
    id: "sensors",
    label: "Live Sensors & Cold Chain",
    group: "Telemetry",
    icon: <Thermometer className="h-4 w-4" />,
    badge: "1",
    docsPath: { product: "face", guide: "user-guide", slug: "live-sensors-ocr-and-voice" },
  },
  {
    id: "ocr",
    label: "Customs & eBL Documents",
    group: "Documents",
    icon: <FileCheck2 className="h-4 w-4" />,
    docsPath: { product: "face", guide: "user-guide", slug: "live-sensors-ocr-and-voice" },
  },
  {
    id: "twins",
    label: "Digital Twins & Lab",
    group: "Simulation",
    icon: <FlaskConical className="h-4 w-4" />,
    docsPath: { product: "face", guide: "user-guide", slug: "concepts" },
  },
  {
    id: "voice",
    label: "Voice Dispatch",
    group: "Communications",
    icon: <PhoneCall className="h-4 w-4" />,
    docsPath: { product: "face", guide: "user-guide", slug: "live-sensors-ocr-and-voice" },
  },
  {
    id: "compliance",
    label: "Compliance & Posture",
    group: "Governance",
    icon: <ShieldCheck className="h-4 w-4" />,
    docsPath: { product: "face", guide: "admin-guide", slug: "security" },
  },
];

function statusTone(status: string): ConsoleTone {
  const s = status.toLowerCase();
  if (s.includes("nominal") || s.includes("validated") || s.includes("cleared") || s.includes("live") || s.includes("passing") || s.includes("filed")) {
    return "ok";
  }
  if (s.includes("extracted") || s.includes("review") || s.includes("simulated") || s.includes("ready")) {
    return "warn";
  }
  if (s.includes("excursion") || s.includes("offline") || s.includes("failed")) {
    return "danger";
  }
  return "neutral";
}

const OCR_COLUMNS: ConsoleColumn<(typeof FACE_OCR_DOCS)[number]>[] = [
  { header: "Document", cell: (d) => <span className="font-mono text-xs">{d.doc}</span> },
  { header: "Type", cell: (d) => <span className="text-muted-foreground">{d.type}</span> },
  { header: "Read confidence", numeric: true, cell: (d) => <span className="text-tone-ok">{d.confidence}</span> },
  { header: "State", cell: (d) => <StatusPill tone={statusTone(d.state)}>{d.state}</StatusPill> },
];

function FaceConsolePage() {
  const [tab, setTab] = useState("command");
  const [claims, setClaims] = useState<FaceClaim[]>(INITIAL_FACE_CLAIMS);
  const [prompt, setPrompt] = useState("");
  const [activity, setActivity] = useState([
    {
      id: "face-a1",
      title: "Corpus ready",
      meta: "15 supply-chain agents and 6 specialized models are online in this preview.",
      tone: "ok" as ConsoleTone,
    },
  ]);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const question = prompt.trim();
    if (!question) return;
    setActivity((prev) => [
      {
        id: `face-a${prev.length + 1}`,
        title: `You asked: ${question}`,
        meta: "Answers need a live corpus connection — this preview only records the question.",
        tone: "info" as ConsoleTone,
      },
      ...prev,
    ]);
    setPrompt("");
  };

  const handleFileClaim = (id: string) => {
    setClaims((prev) => prev.map((c) => (c.id === id ? { ...c, status: "filed" } : c)));
    toast.success(`Claim ${id} marked filed in this preview.`);
  };

  const openClaims = claims.filter((c) => c.status === "ready").length;
  const excursionSensors = FACE_SENSORS.filter((s) => s.status.toLowerCase().includes("excursion")).length;

  return (
    <ConsoleShell
      appId="face"
      appName="Runink FACE"
      appSubtitle="Supply Chain & Autonomous Claims"
      workspaces={FACE_WORKSPACES}
      notifications={FACE_NOTIFICATIONS}
      navItems={NAV_ITEMS}
      activeTab={tab}
      onSelectTab={setTab}
    >
      {tab === "command" ? (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Open claims" value={String(openClaims)} detail="Ready to file" tone={openClaims > 0 ? "warn" : "ok"} />
            <StatCard label="Sensor alerts" value={String(excursionSensors)} detail="Cold-chain excursions" tone={excursionSensors > 0 ? "danger" : "ok"} />
            <StatCard label="Documents read" value="3" detail="eBL, CMR, EUR.1" tone="ok" />
            <StatCard label="Voice dispatches" value="2" detail="Carrier calls today" tone="info" />
          </div>

          <ConsoleCard
            title="Ask the supply chain corpus"
            description="Ask about shipments, cold-chain excursions or customs status. Answers need a live corpus connection."
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <img
                src={brand(facePersona.url)}
                alt="Runink FACE persona"
                className="h-20 w-20 shrink-0 rounded-xl border border-border object-cover"
              />
              <form onSubmit={handleAsk} className="flex flex-1 flex-col gap-2 sm:flex-row">
                <label htmlFor="face-ask" className="sr-only">
                  Ask about a shipment
                </label>
                <input
                  id="face-ask"
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Summarize the evidence for the REEFER-EU-19 excursion"
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <Button type="submit">
                  <Send className="h-3.5 w-3.5" />
                  Ask
                </Button>
              </form>
            </div>
          </ConsoleCard>

          <ConsoleCard title="Recent activity" description="What happened across your shipments." bodyClassName="p-5">
            <ActivityFeed items={activity} />
          </ConsoleCard>
        </div>
      ) : null}

      {tab === "claims" ? (
        <div className="space-y-3">
          {claims.map((claim) => (
            <ConsoleCard
              key={claim.id}
              title={`${claim.id} · ${claim.carrier}`}
              description={`${claim.shipment} — ${claim.reason}`}
              action={<StatusPill tone={statusTone(claim.status)}>{claim.status}</StatusPill>}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-lg font-bold text-foreground">{claim.amount}</span>
                {claim.status === "ready" ? (
                  <Button size="sm" onClick={() => handleFileClaim(claim.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    File claim packet
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">Evidence bundle signed.</span>
                )}
              </div>
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "sensors" ? (
        <div className="grid gap-4 md:grid-cols-3">
          {FACE_SENSORS.map((sensor) => (
            <ConsoleCard key={sensor.unit} title={sensor.unit} action={<StatusPill tone={statusTone(sensor.status)}>{sensor.status}</StatusPill>}>
              <KeyValueList items={[{ label: "Route", value: sensor.route }]} />
              <div className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                {sensor.temp}
                <span className="ml-2 text-xs font-normal text-muted-foreground">RH {sensor.humidity}</span>
              </div>
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "ocr" ? (
        <ConsoleCard
          title="Customs and transport documents"
          description="Documents FACE has read, with how confident it was and what happened next."
          bodyClassName="p-0"
        >
          <ConsoleTable columns={OCR_COLUMNS} rows={FACE_OCR_DOCS} rowKey={(d) => d.doc} caption="Customs and transport documents" />
        </ConsoleCard>
      ) : null}

      {tab === "twins" ? (
        <div className="space-y-5">
          <ConsoleCard title="Modeled network" description="Physical and logical nodes in your supply chain twin." bodyClassName="p-0">
            <ConsoleTable
              columns={[
                { header: "Node", cell: (n) => <span className="font-medium">{n.name}</span> },
                { header: "Country", cell: (n) => <span className="font-mono text-xs">{n.location}</span> },
                { header: "Kind", cell: (n) => <span className="text-muted-foreground">{n.kind}</span> },
                { header: "State", cell: (n) => <StatusPill tone={statusTone(n.status)}>{n.status}</StatusPill> },
              ]}
              rows={FACE_TWIN_NODES}
              rowKey={(n) => n.name}
              caption="Modeled network"
            />
          </ConsoleCard>

          <ConsoleCard title="Hypothesis lab" description="Changes you can test against the twin before touching real freight.">
            <div className="space-y-3">
              {FACE_SIMULATIONS.map((sim) => (
                <div key={sim.name} className="rounded-lg border border-border bg-background px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{sim.name}</p>
                    <StatusPill tone="info">{sim.confidence} confidence</StatusPill>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{sim.hypothesis}</p>
                  <p className="mt-1.5 font-mono text-xs text-primary">{sim.impact}</p>
                </div>
              ))}
            </div>
          </ConsoleCard>
        </div>
      ) : null}

      {tab === "voice" ? (
        <div className="space-y-3">
          {FACE_VOICE_CALLS.map((call) => (
            <ConsoleCard key={call.callId} title={call.carrier} description={call.outcome}>
              <div className="flex items-center justify-between gap-3">
                <StatusPill tone="neutral">{call.callId}</StatusPill>
                <span className="text-xs text-muted-foreground">{call.duration}</span>
              </div>
            </ConsoleCard>
          ))}
        </div>
      ) : null}

      {tab === "compliance" ? (
        <ConsoleCard
          title="Data posture"
          description="Controls FACE keeps running so evidence stays admissible and data stays yours."
          bodyClassName="p-0"
        >
          <ConsoleTable
            columns={[
              { header: "Control", cell: (c) => <span className="font-medium">{c.control}</span> },
              { header: "Status", cell: (c) => <StatusPill tone={statusTone(c.status)}>{c.status}</StatusPill> },
              { header: "What it means", cell: (c) => <span className="text-muted-foreground">{c.detail}</span> },
            ]}
            rows={FACE_COMPLIANCE_CHECKS}
            rowKey={(c) => c.control}
            caption="Data posture controls"
          />
        </ConsoleCard>
      ) : null}
    </ConsoleShell>
  );
}
