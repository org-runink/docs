import { brand } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import faceLogo from "@/assets/runink-face-logo.png.asset.json";
import pulseLogo from "@/assets/runink-pulse-logo.png.asset.json";
import tiddeLogo from "@/assets/runink-tidde-logo.png.asset.json";
import { RuninkMark } from "@/components/RuninkMark";
import { ThemeToggle } from "@/components/ThemeToggle";

export const Route = createFileRoute("/apps/")({
  head: () => ({
    meta: [
      { title: "Runink Applications — TIDDE, PULSE & FACE Consoles" },
      {
        name: "description",
        content:
          "Launch interactive Runink application consoles for TIDDE (Engineering & Data Control Plane), PULSE (Marketing & Growth), and FACE (Supply Chain & Claims).",
      },
      { property: "og:title", content: "Runink Applications — TIDDE, PULSE & FACE Consoles" },
      {
        property: "og:description",
        content: "Interactive web consoles for Runink TIDDE, PULSE, and FACE linked directly to OKF v0.3 documentation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AppsHubPage,
});

const APPS = [
  {
    id: "tidde",
    name: "TIDDE Console",
    subtitle: "Engineering & Data Control Plane",
    description:
      "Set a goal in plain language, watch specialist agents pick it up, and approve the calls they cannot make on their own. Covers agent fleet, clusters, data trust rules, Studio builds, and estate lineage.",
    to: "/apps/tidde" as const,
    docsProduct: "tidde" as const,
    logoUrl: brand(tiddeLogo.url),
  },
  {
    id: "pulse",
    name: "PULSE Console",
    subtitle: "Autonomous Marketing & Growth",
    description:
      "Follow your growth plan, review what the agents drafted, and approve every message before it reaches a real person. Covers brand relevance, content studio, outreach, digital twins, and content gaps.",
    to: "/apps/pulse" as const,
    docsProduct: "pulse" as const,
    logoUrl: brand(pulseLogo.url),
  },
  {
    id: "face",
    name: "FACE Console",
    subtitle: "Supply Chain & Autonomous Claims",
    description:
      "Track shipments and cold-chain alerts, read customs documents for you, and file a claim with the evidence already assembled. Covers claims, sensors, documents, twins, voice dispatch, and posture.",
    to: "/apps/face" as const,
    docsProduct: "face" as const,
    logoUrl: brand(faceLogo.url),
  },
];

function AppsHubPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <RuninkMark className="h-7 w-6 shrink-0 text-foreground" />
            <span className="font-semibold tracking-tight">
              Runink <span className="font-normal text-muted-foreground">Applications</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Back to Docs Portal
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Runink Application Consoles</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Interactive consoles for TIDDE, PULSE, and FACE built on the shared Runink design system.
          Every screen is filled with sample data so you can explore the flow, and every screen links
          to the guide that explains it.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {APPS.map((app) => (
            <article key={app.id} className="flex flex-col justify-between rounded-xl border border-border bg-card p-6">
              <div>
                <div className="flex items-center gap-3">
                  <img src={app.logoUrl} alt={`${app.name} logo`} className="h-12 w-12 shrink-0 object-contain" />
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">{app.name}</h2>
                    <p className="text-xs text-muted-foreground">{app.subtitle}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{app.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-sm">
                <Link to={app.to} className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
                  Open Console
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/$product"
                  params={{ product: app.docsProduct }}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Read Docs →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}