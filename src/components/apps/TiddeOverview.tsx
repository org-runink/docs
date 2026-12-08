import { Link } from "@tanstack/react-router";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useState } from "react";
import { PRIMARY_AREAS } from "@/components/apps/tidde-nav";
import { AUTONOMY_LEVELS, SELF_IMPROVING_LOOP } from "@/components/apps/tidde-sample-data";
import { Button } from "@/components/ui/button";
import { ConsoleCard, StatusPill } from "@/components/apps/ui";

export function TiddeOverview() {
  const [autonomy, setAutonomy] = useState<(typeof AUTONOMY_LEVELS)[number]["code"]>("L2");
  const activeLevel = AUTONOMY_LEVELS.find((lvl) => lvl.code === autonomy);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 lg:flex-row lg:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            TIDDE Executive Overview
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            One self-improving control plane for your clusters, data intelligence, AI agent swarm,
            software delivery, governance, and cost. All figures below are local preview data.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-3 sm:min-w-[340px]">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-foreground">Autonomy dial</span>
            <StatusPill tone="info">{`${activeLevel?.code} · ${activeLevel?.label}`}</StatusPill>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1" role="radiogroup" aria-label="Autonomy level">
            {AUTONOMY_LEVELS.map((lvl) => {
              const selected = lvl.code === autonomy;
              return (
                <Button
                  key={lvl.code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAutonomy(lvl.code)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {lvl.code}
                </Button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{activeLevel?.description}</p>
        </div>
      </div>

      <ConsoleCard
        title="The self-improving loop"
        description="Every Fleet run feeds diagnostics and evaluations into Improve, upgrading Swarm harnesses, skills, and routing automatically."
        action={
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            Continuous cycle
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-4">
          {SELF_IMPROVING_LOOP.map((stage, index) => (
            <Link
              key={stage.id}
              to="/apps/tidde/$area/$page"
              params={{ area: stage.area, page: stage.page }}
              className="group relative flex flex-col justify-between rounded-lg border border-border bg-background/60 p-4 transition-colors hover:border-primary/50 hover:bg-accent/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                    {stage.step}
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-foreground">{stage.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{stage.detail}</p>
              </div>
              <div className="mt-3 text-[11px] font-medium text-primary">
                {index === SELF_IMPROVING_LOOP.length - 1 ? "Loops back to Fleet" : "Next stage"}
              </div>
            </Link>
          ))}
        </div>
      </ConsoleCard>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Domain scorecards
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PRIMARY_AREAS.map((area) => (
            <Link
              key={area.id}
              to="/apps/tidde/$area"
              params={{ area: area.id }}
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-foreground">{area.label}</h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                    {area.pages.length} pages
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {area.valueProp}
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
                  {area.kpis.map((kpi) => (
                    <div key={kpi.label}>
                      <dt className="text-[11px] text-muted-foreground">{kpi.label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-foreground">{kpi.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}