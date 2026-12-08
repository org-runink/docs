import { brand } from "@/lib/brand";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import faceLogo from "@/assets/runink-face-logo.png.asset.json";
import pulseLogo from "@/assets/runink-pulse-logo.png.asset.json";
import tiddeLogo from "@/assets/runink-tidde-logo.png.asset.json";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StatusPill, type ConsoleTone } from "@/components/apps/ui";
import type { GuideId, ProductId } from "@/lib/docs/types";

export interface ConsoleNavItem {
  id: string;
  label: string;
  group: string;
  icon: ReactNode;
  badge?: string;
  docsPath: { product: ProductId; guide: GuideId; slug: string };
}

export interface ConsoleNotification {
  id: string;
  title: string;
  meta: string;
  tone?: ConsoleTone;
}

interface ConsoleShellProps {
  appId: "tidde" | "pulse" | "face";
  appName: string;
  appSubtitle: string;
  workspaces: string[];
  notifications: ConsoleNotification[];
  navItems: ConsoleNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: ReactNode;
}

const APP_LINKS = [
  { id: "tidde", label: "TIDDE", to: "/apps/tidde" as const, logoUrl: brand(tiddeLogo.url) },
  { id: "pulse", label: "PULSE", to: "/apps/pulse" as const, logoUrl: brand(pulseLogo.url) },
  { id: "face", label: "FACE", to: "/apps/face" as const, logoUrl: brand(faceLogo.url) },
];

function useDismiss(onDismiss: () => void, active: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) onDismiss();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [active, onDismiss]);

  return containerRef;
}

export function ConsoleShell({
  appId,
  appName,
  appSubtitle,
  workspaces,
  notifications,
  navItems,
  activeTab,
  onSelectTab,
  children,
}: ConsoleShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspace, setWorkspace] = useState(workspaces[0] ?? "Sample workspace");
  const [filter, setFilter] = useState("");

  const currentItem = navItems.find((n) => n.id === activeTab) ?? navItems[0];
  const activeAppLogo = APP_LINKS.find((a) => a.id === appId)?.logoUrl ?? brand(tiddeLogo.url);
  const groups = Array.from(new Set(navItems.map((n) => n.group)));

  const query = filter.trim().toLowerCase();
  const visibleItems = query
    ? navItems.filter(
        (item) =>
          item.label.toLowerCase().includes(query) || item.group.toLowerCase().includes(query),
      )
    : navItems;
  const visibleGroups = groups.filter((group) =>
    visibleItems.some((item) => item.group === group),
  );

  const notifRef = useDismiss(() => setNotifOpen(false), notifOpen);
  const workspaceRef = useDismiss(() => setWorkspaceOpen(false), workspaceOpen);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const sidebarNav = (
    <nav aria-label={`${appName} console navigation`} className="space-y-5 pb-8">
      {visibleGroups.length === 0 ? (
        <p className="px-2.5 text-xs text-muted-foreground">
          No screen matches “{filter}”.
        </p>
      ) : null}
      {visibleGroups.map((group) => (
        <div key={group}>
          <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {group}
          </div>
          <ul className="space-y-0.5">
            {visibleItems
              .filter((item) => item.group === group)
              .map((item) => {
                const isActive = item.id === activeTab;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        setMobileOpen(false);
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                        isActive
                          ? "bg-tone-ok-wash font-medium text-primary"
                          : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span className="rounded-full border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-[96rem] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
              aria-label="Toggle console menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/apps" className="flex min-w-0 items-center gap-2.5">
              <img src={activeAppLogo} alt={`${appName} logo`} className="h-8 w-8 shrink-0 object-contain" />
              <div className="min-w-0 leading-tight">
                <div className="truncate text-sm font-semibold tracking-tight">{appName}</div>
                <div className="hidden truncate text-[11px] text-muted-foreground sm:block">
                  {appSubtitle}
                </div>
              </div>
            </Link>
          </div>

          <nav
            aria-label="Switch Runink application"
            className="hidden items-center gap-1 rounded-lg border border-border bg-card p-1 md:flex"
          >
            {APP_LINKS.map((app) => {
              const active = app.id === appId;
              return (
                <Link
                  key={app.id}
                  to={app.to}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <img src={app.logoUrl} alt="" aria-hidden="true" className="h-4 w-4 shrink-0 object-contain" />
                  {app.label}
                </Link>
              );
            })}
            <Link
              to="/"
              className="ml-1 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Docs
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block" ref={workspaceRef}>
              <button
                type="button"
                onClick={() => setWorkspaceOpen((p) => !p)}
                aria-expanded={workspaceOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-muted"
              >
                <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="max-w-40 truncate">{workspace}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
              {workspaceOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 z-40 mt-2 w-64 rounded-lg border border-border bg-popover p-1.5 shadow-md"
                >
                  <p className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Workspaces
                  </p>
                  {workspaces.map((name) => (
                    <button
                      key={name}
                      type="button"
                      role="menuitemradio"
                      aria-checked={name === workspace}
                      onClick={() => {
                        setWorkspace(name);
                        setWorkspaceOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted"
                    >
                      <span className="truncate">{name}</span>
                      {name === workspace ? <Check className="h-3.5 w-3.5 shrink-0 text-primary" /> : null}
                    </button>
                  ))}
                  <p className="border-t border-border px-2 pt-2 pb-1 text-[11px] text-muted-foreground">
                    Sample workspaces — not connected to a live account.
                  </p>
                </div>
              ) : null}
            </div>

            <Link
              to="/$product/$guide/$slug"
              params={currentItem?.docsPath ?? { product: appId as ProductId, guide: "user-guide", slug: "overview" }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Screen docs</span>
            </Link>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label={`Notifications (${notifications.length})`}
                aria-expanded={notifOpen}
                className="relative rounded-md border border-border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 ? (
                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
                ) : null}
              </button>
              {notifOpen ? (
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-lg border border-border bg-popover p-3 shadow-md">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Recent activity</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Close
                    </button>
                  </div>
                  <ul className="mt-2 space-y-2">
                    {notifications.map((item) => (
                      <li key={item.id} className="rounded-md border border-border bg-background px-2.5 py-2">
                        <StatusPill tone={item.tone ?? "neutral"}>{item.title}</StatusPill>
                        <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[96rem]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-border bg-sidebar px-3 py-5 lg:block">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Find a screen"
              aria-label="Filter console screens"
              className="w-full rounded-md border border-border bg-background py-1.5 pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
          {sidebarNav}
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div className="w-64 overflow-y-auto border-r border-border bg-sidebar p-4 shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold">{appName}</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative mb-4">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Find a screen"
                  aria-label="Filter console screens"
                  className="w-full rounded-md border border-border bg-background py-1.5 pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                />
              </div>
              {sidebarNav}
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-4">
                {APP_LINKS.map((app) => (
                  <Link
                    key={app.id}
                    to={app.to}
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground"
                  >
                    <img src={app.logoUrl} alt="" aria-hidden="true" className="h-3.5 w-3.5 object-contain" />
                    {app.label}
                  </Link>
                ))}
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Docs
                </Link>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close overlay"
              className="flex-1 bg-foreground/20"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        ) : null}

        <main className="min-w-0 flex-1 px-5 py-6 sm:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
            <div className="min-w-0">
              <nav aria-label="Screen location" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                <span>{appName}</span>
                <span aria-hidden="true">/</span>
                <span>{currentItem?.group ?? "Overview"}</span>
                <span aria-hidden="true">/</span>
                <span className="font-medium text-foreground">{currentItem?.label ?? "Overview"}</span>
              </nav>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
                {currentItem?.label ?? "Overview"}
              </h1>
            </div>
            <StatusPill tone="info">Sample data · preview</StatusPill>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
