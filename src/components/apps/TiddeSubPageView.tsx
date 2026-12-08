import { Link } from "@tanstack/react-router";
import { ArrowRight, Info, Search } from "lucide-react";
import { useMemo } from "react";
import { TiddeStudioWorkspace } from "@/components/apps/TiddeStudioWorkspace";
import type { TiddeArea, TiddeSubPage } from "@/components/apps/tidde-nav";
import { getPageResources } from "@/components/apps/tidde-sample-data";
import { ConsoleCard, StatusPill } from "@/components/apps/ui";

export function TiddeSubPageView({ area, page, query, statusFilter, onFilter }: {
  area: TiddeArea; page: TiddeSubPage; query: string; statusFilter: string;
  onFilter: (query: string, status: string) => void;
}) {

  const rows = useMemo(() => getPageResources(area.id, page.id), [area.id, page.id]);
  const statuses = useMemo(
    () => ["all", ...Array.from(new Set(rows.map((r) => r.status)))],
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesStatus = statusFilter === "all" || row.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.kind.toLowerCase().includes(q) ||
        row.owner.toLowerCase().includes(q) ||
        row.summary.toLowerCase().includes(q)
      );
    });
  }, [rows, query, statusFilter]);

  if (area.id === "build" && page.id === "canvas") {
    return <TiddeStudioWorkspace />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{page.label}</h1>
          <StatusPill tone="neutral">Local preview</StatusPill>
        </div>
        <p className="mt-1.5 max-w-3xl text-sm text-muted-foreground">{page.valueProp}</p>
      </div>

      {page.unavailableNote ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/50 px-4 py-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>{page.unavailableNote}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            aria-label={`Filter ${page.label}`}
            onChange={(e) => onFilter(e.target.value, statusFilter)}
            placeholder={`Filter ${page.label.toLowerCase()}...`}
            className="h-9 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <select aria-label="Status filter" value={statusFilter} onChange={(e) => onFilter(query, e.target.value)} className="h-9 rounded-md border border-border bg-card px-3 text-sm">
          {statuses.map((status) => <option key={status} value={status}>{status === "all" ? "All statuses" : status}</option>)}
        </select>
      </div>

      <ConsoleCard
        title={`${page.label} (${filtered.length})`}
        description={page.summary}
      >
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No matching resources in this local preview.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="pb-2.5 pr-4 font-medium">Resource</th>
                  <th className="pb-2.5 pr-4 font-medium">Type</th>
                  <th className="pb-2.5 pr-4 font-medium">Status</th>
                  <th className="pb-2.5 pr-4 font-medium">Owner</th>
                  <th className="pb-2.5 pr-4 font-medium">Key metrics</th>
                  <th className="pb-2.5 text-right font-medium">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((row) => (
                  <tr key={row.id} className="group hover:bg-accent/40">
                    <td className="py-3 pr-4">
                      <Link
                        to="/apps/tidde/$area/$page/$resourceId"
                        params={{ area: area.id, page: page.id, resourceId: row.id }}
                        className="inline-flex items-center gap-1.5 font-medium text-foreground group-hover:text-primary"
                      >
                        <span>{row.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                      <div className="mt-0.5 text-xs text-muted-foreground">{row.summary}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{row.kind}</td>
                    <td className="py-3 pr-4">
                      <StatusPill tone={row.tone}>{row.status}</StatusPill>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{row.owner}</td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-2">
                        {row.metrics.map((m) => (
                          <span
                            key={m.label}
                            className="rounded bg-muted px-2 py-0.5 text-[11px] text-foreground"
                          >
                            {m.label}: <strong>{m.value}</strong>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 text-right text-xs text-muted-foreground">
                      {row.updatedAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ConsoleCard>
    </div>
  );
}