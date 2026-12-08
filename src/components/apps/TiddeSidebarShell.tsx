import { brand } from "@/lib/brand";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  BookOpen,
  Bot,
  Brain,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Hammer,
  LayoutGrid,
  LogOut,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import tiddeLogo from "@/assets/runink-tidde-logo.png.asset.json";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TIDDE_NOTIFICATIONS, TIDDE_WORKSPACES } from "@/components/apps/tidde-data";
import {
  PRIMARY_AREAS,
  SETTINGS_AREA,
  getTiddeArea,
  getTiddePage,
  type TiddeAreaId,
} from "@/components/apps/tidde-nav";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/apps/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";

const AREA_ICONS: Record<TiddeAreaId, LucideIcon> = {
  fleet: Server,
  intelligence: Brain,
  swarm: Bot,
  improve: Sparkles,
  build: Hammer,
  govern: ShieldCheck,
  observe: Activity,
  settings: Settings,
};

function parseTiddePath(pathname: string) {
  const parts = pathname.replace(/^\/apps\/tidde\/?/, "").split("/").filter(Boolean);
  const areaId = parts[0];
  const pageId = parts[1];
  const resourceId = parts[2];
  return { areaId, pageId, resourceId };
}

function TiddeAppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { areaId, pageId } = parseTiddePath(pathname);
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [expandedAreas, setExpandedAreas] = useState<Record<string, boolean>>(() =>
    areaId ? { [areaId]: true } : { build: true },
  );

  useEffect(() => {
    if (areaId) {
      setExpandedAreas((prev) => (prev[areaId] ? prev : { ...prev, [areaId]: true }));
    }
  }, [areaId]);

  const toggleArea = (id: string) => {
    setExpandedAreas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isOverview = !areaId;

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="border-b border-border px-3 py-3">
        <Link to="/apps/tidde" className="flex items-center gap-2.5 overflow-hidden">
          <img src={brand(tiddeLogo.url)} alt="TIDDE" className="h-7 w-7 shrink-0 rounded-md object-contain" />
          {!collapsed ? (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-foreground">TIDDE</div>
              <div className="truncate text-[11px] text-muted-foreground">Control plane</div>
            </div>
          ) : null}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-1.5 py-2">
        <SidebarGroup className="p-1">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={isOverview} tooltip="Overview">
                  <Link to="/apps/tidde">
                    <LayoutGrid className="h-4 w-4 shrink-0" />
                    <span>Overview</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              {PRIMARY_AREAS.map((area) => {
                const Icon = AREA_ICONS[area.id];
                const isAreaActive = areaId === area.id;
                const isOpen = Boolean(expandedAreas[area.id]);
                return (
                  <SidebarMenuItem key={area.id}>
                    <div className="flex items-center">
                      <SidebarMenuButton
                        asChild
                        isActive={isAreaActive && !pageId}
                        tooltip={area.label}
                        className="flex-1"
                      >
                        <Link to="/apps/tidde/$area" params={{ area: area.id }}>
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{area.label}</span>
                        </Link>
                      </SidebarMenuButton>
                      {!collapsed ? (
                        <Button variant="ghost" size="icon"
                          type="button"
                          onClick={() => toggleArea(area.id)}
                          aria-label={`Toggle ${area.label} pages`}
                          aria-expanded={isOpen}
                          className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                          {isOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      ) : null}
                    </div>

                    {!collapsed && isOpen ? (
                      <SidebarMenuSub>
                        {area.pages.map((sub) => (
                          <SidebarMenuSubItem key={sub.id}>
                            <SidebarMenuSubButton
                              asChild
                              isActive={isAreaActive && pageId === sub.id}
                            >
                              <Link
                                to="/apps/tidde/$area/$page"
                                params={{ area: area.id, page: sub.id }}
                                className="flex items-center justify-between gap-2"
                              >
                                <span className="truncate">{sub.label}</span>
                                {sub.badge ? (
                                  <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                    {sub.badge}
                                  </span>
                                ) : null}
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    ) : null}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={areaId === "settings"} tooltip="Settings">
              <Link to="/apps/tidde/$area" params={{ area: SETTINGS_AREA?.id ?? "settings" }}>
                <Settings className="h-4 w-4 shrink-0" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton tooltip="wissam@runink.org" className="h-9">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                    W
                  </span>
                  {!collapsed ? (
                    <span className="truncate text-xs text-foreground">wissam@runink.org</span>
                  ) : null}
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel>
                  <div className="text-xs font-semibold">Wissam Farag</div>
                  <div className="text-[11px] font-normal text-muted-foreground">
                    Owner · Local preview
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/apps/tidde/$area/$page" params={{ area: "settings", page: "org" }}>
                    <Settings className="mr-2 h-3.5 w-3.5" />
                    Organization settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    toast.info("Sign out is visual only in this local console preview.")
                  }
                >
                  <LogOut className="mr-2 h-3.5 w-3.5" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export function TiddeSidebarShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { areaId, pageId, resourceId } = parseTiddePath(pathname);
  const [workspace, setWorkspace] = useState(TIDDE_WORKSPACES[0] ?? "runink-prod-eu");
  const [unreadCount, setUnreadCount] = useState(TIDDE_NOTIFICATIONS.length);

  const area = areaId ? getTiddeArea(areaId) : undefined;
  const pageMatch = areaId && pageId ? getTiddePage(areaId, pageId) : undefined;
  const docsPath = area?.docsPath ?? {
    product: "tidde" as const,
    guide: "user-guide" as const,
    slug: "console-map",
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <TiddeAppSidebar />

        <SidebarInset className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <SidebarTrigger />
              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
                <Link
                  to="/apps/tidde"
                  className="shrink-0 font-medium text-muted-foreground hover:text-foreground"
                >
                  TIDDE
                </Link>
                {area ? (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <Link
                      to="/apps/tidde/$area"
                      params={{ area: area.id }}
                      className="truncate font-medium text-muted-foreground hover:text-foreground"
                    >
                      {area.label}
                    </Link>
                  </>
                ) : (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span className="font-medium text-foreground">Overview</span>
                  </>
                )}
                {pageMatch ? (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <Link
                      to="/apps/tidde/$area/$page"
                      params={{ area: pageMatch.area.id, page: pageMatch.page.id }}
                      className="truncate font-medium text-foreground"
                    >
                      {pageMatch.page.label}
                    </Link>
                  </>
                ) : null}
                {resourceId ? (
                  <>
                    <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:block" />
                    <span className="hidden truncate font-mono text-xs text-muted-foreground sm:inline">
                      {resourceId}
                    </span>
                  </>
                ) : null}
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon"
                    type="button"
                    className="hidden items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent sm:inline-flex"
                  >
                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{workspace}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel className="text-xs">Workspace</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {TIDDE_WORKSPACES.map((ws) => (
                    <DropdownMenuItem key={ws} onSelect={() => setWorkspace(ws)}>
                      <Check
                        className={`mr-2 h-3.5 w-3.5 ${ws === workspace ? "opacity-100" : "opacity-0"}`}
                      />
                      {ws}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon"
                    type="button"
                    aria-label="Notifications"
                    className="relative inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 ? (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                        {unreadCount}
                      </span>
                    ) : null}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-xs font-semibold">Activity alerts</span>
                    <Button variant="ghost" size="icon"
                      type="button"
                      onClick={() => setUnreadCount(0)}
                      className="text-[11px] text-primary hover:underline"
                    >
                      Mark read
                    </Button>
                  </div>
                  <DropdownMenuSeparator />
                  {TIDDE_NOTIFICATIONS.map((item) => (
                    <DropdownMenuItem key={item.id} className="flex flex-col items-start gap-1 py-2">
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-xs font-medium">{item.title}</span>
                        <StatusPill tone={item.tone}>{item.tone}</StatusPill>
                      </div>
                      <span className="text-[11px] text-muted-foreground">{item.meta}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                to="/$product/$guide/$slug"
                params={docsPath}
                className="hidden items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground md:inline-flex"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Docs</span>
              </Link>

              <ThemeToggle />
            </div>
          </header>

          <main className="min-w-0 flex-1 p-4 sm:p-6">{children}</main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}