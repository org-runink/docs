import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { TiddeArea } from "@/components/apps/tidde-nav";
import { StatCard, StatusPill } from "@/components/apps/ui";

export function TiddeAreaLanding({ area }: { area: TiddeArea }) {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="border-b border-border pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{area.label}</h1>
          <StatusPill tone="neutral">Local preview</StatusPill>
        </div>
        <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground">{area.valueProp}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {area.kpis.map((kpi) => (
          <StatCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            detail={kpi.meta}
            tone={kpi.tone ?? "neutral"}
          />
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {area.label} pages
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {area.pages.map((page) => (
            <Link
              key={page.id}
              to="/apps/tidde/$area/$page"
              params={{ area: area.id, page: page.id }}
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{page.label}</h3>
                  {page.badge ? (
                    <StatusPill tone="info">{page.badge}</StatusPill>
                  ) : (
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {page.valueProp}
                </p>
              </div>
              <div className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">
                {page.summary}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}