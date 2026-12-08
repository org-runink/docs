import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ConsoleTone = "neutral" | "ok" | "warn" | "danger" | "info";

const TONE_PILL: Record<ConsoleTone, string> = {
  neutral: "border-border bg-background text-muted-foreground",
  ok: "border-tone-ok/35 bg-tone-ok-wash text-tone-ok",
  warn: "border-tone-warn/35 bg-tone-warn-wash text-tone-warn",
  danger: "border-tone-danger/35 bg-tone-danger-wash text-tone-danger",
  info: "border-tone-info/35 bg-tone-info-wash text-tone-info",
};

const TONE_DOT: Record<ConsoleTone, string> = {
  neutral: "bg-muted-foreground/50",
  ok: "bg-tone-ok",
  warn: "bg-tone-warn",
  danger: "bg-tone-danger",
  info: "bg-tone-info",
};

export function StatusPill({
  tone = "neutral",
  children,
  className,
}: {
  tone?: ConsoleTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_PILL[tone],
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", TONE_DOT[tone])} aria-hidden="true" />
      {children}
    </span>
  );
}

export function ConsoleCard({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-card", className)}>
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">{title}</h2>
            {description ? (
              <p className="mt-1 max-w-prose text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  detail,
  tone = "neutral",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: ConsoleTone;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={cn("h-2 w-2 shrink-0 rounded-full", TONE_DOT[tone])} aria-hidden="true" />
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-foreground tabular-nums">{value}</div>
      {detail ? <div className="mt-1 text-xs text-muted-foreground">{detail}</div> : null}
    </div>
  );
}

export interface ConsoleColumn<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  numeric?: boolean;
}

export function ConsoleTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = "Nothing to show here yet.",
  caption,
}: {
  columns: ConsoleColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  caption?: string;
}) {
  if (rows.length === 0) {
    return <ConsoleEmptyState title="Nothing here yet" description={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-border">
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn(
                  "px-4 py-2.5 text-xs font-semibold text-muted-foreground",
                  column.numeric && "text-right",
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={rowKey(row)} className="transition-colors hover:bg-muted/40">
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn(
                    "px-4 py-3 align-middle text-foreground",
                    column.numeric && "text-right tabular-nums",
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ConsoleEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description ? <p className="max-w-sm text-xs text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}

export function KeyValueList({
  items,
  className,
}: {
  items: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-border", className)}>
      {items.map((item) => (
        <div key={item.label} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="text-xs font-medium text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ActivityFeed({
  items,
}: {
  items: { id: string; title: string; meta: string; tone?: ConsoleTone }[];
}) {
  if (items.length === 0) {
    return <ConsoleEmptyState title="No recent activity" description="Nothing has happened yet." />;
  }
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5">
          <span
            className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", TONE_DOT[item.tone ?? "neutral"])}
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground">{item.title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{item.meta}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProgressBar({
  value,
  label,
  tone = "ok",
}: {
  value: number;
  label?: string;
  tone?: ConsoleTone;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColor: Record<ConsoleTone, string> = {
    neutral: "bg-muted-foreground/50",
    ok: "bg-tone-ok",
    warn: "bg-tone-warn",
    danger: "bg-tone-danger",
    info: "bg-tone-info",
  };
  return (
    <div>
      {label ? (
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-medium text-foreground tabular-nums">{clamped}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div className={cn("h-full rounded-full", barColor[tone])} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}
