import { withBase } from "@/lib/brand";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  ExternalLink,
  FileCode2,
  Menu,
  Search,
  Shield,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { RuninkMark } from "@/components/RuninkMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getDoc, getDocsByGuide, getProductMeta, GUIDES, PRODUCTS } from "@/lib/docs/registry";
import type { DocHeading, DocPage, GuideId, ProductId } from "@/lib/docs/types";
import { SearchDialog } from "./SearchDialog";
import { PageChatLauncher } from "./PageChatLauncher";

interface DocsShellProps {
  product: ProductId;
  activeDoc?: DocPage;
  headings?: DocHeading[];
  children: ReactNode;
}

const GUIDE_ICONS: Record<GuideId, ReactNode> = {
  "user-guide": <BookOpen className="h-3.5 w-3.5" />,
  "developer-guide": <Code2 className="h-3.5 w-3.5" />,
  "admin-guide": <Shield className="h-3.5 w-3.5" />,
};

export function DocsShell({ product, activeDoc, headings = [], children }: DocsShellProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const currentProductMeta = getProductMeta(product);
  const chatDoc = activeDoc ?? getDoc(product, "user-guide", "overview");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveHeadingId(visible.target.id);
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0.1 },
    );
    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  const sidebarContent = (
    <nav aria-label="Product documentation" className="space-y-6 pb-10">
      <Link
        to="/$product"
        params={{ product }}
        onClick={() => setMobileNavOpen(false)}
        className="flex items-center gap-2.5 rounded-lg border border-sidebar-border bg-background/60 px-2.5 py-2 transition-colors hover:border-primary/40"
      >
        {currentProductMeta.logoUrl ? (
          <img
            src={currentProductMeta.logoUrl}
            alt={`${currentProductMeta.name} logo`}
            className="h-8 w-8 shrink-0 object-contain"
          />
        ) : null}
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-semibold text-foreground">
            {currentProductMeta.name}
          </div>
          <div className="truncate text-[11px] text-muted-foreground">
            {currentProductMeta.badge}
          </div>
        </div>
      </Link>
      {GUIDES.map((guide) => {
        const pages = getDocsByGuide(product, guide.id);
        if (pages.length === 0) return null;
        const groupOrder: string[] = [];
        const byGroup = new Map<string, DocPage[]>();
        for (const page of pages) {
          const g = page.frontmatter.group ?? "";
          if (!byGroup.has(g)) {
            byGroup.set(g, []);
            groupOrder.push(g);
          }
          byGroup.get(g)?.push(page);
        }
        const useGroups =
          groupOrder.length > 1 || (groupOrder.length === 1 && groupOrder[0] !== "");
        return (
          <div key={guide.id}>
            <div className="mb-2 flex items-center justify-between gap-2 px-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                {GUIDE_ICONS[guide.id]}
                <span>{guide.label}</span>
              </span>
              <span className="font-mono text-[10px] opacity-70">{pages.length}</span>
            </div>
            {useGroups ? (
              <div className="space-y-2">
                {groupOrder.map((groupName) => {
                  const groupPages = byGroup.get(groupName) ?? [];
                  const groupKey = `${product}:${guide.id}:${groupName}`;
                  const containsActive = groupPages.some((p) => p.id === activeDoc?.id);
                  const defaultCollapsed = groupPages.length > 10 && !containsActive;
                  const isCollapsed = collapsedGroups[groupKey] ?? defaultCollapsed;
                  return (
                    <div key={groupKey}>
                      {groupName ? (
                        <button
                          type="button"
                          onClick={() => toggleGroup(groupKey)}
                          className="flex w-full items-center justify-between rounded-md px-2.5 py-1 text-left text-[11px] font-semibold text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {isCollapsed ? (
                              <ChevronRight className="h-3 w-3 shrink-0" />
                            ) : (
                              <ChevronDown className="h-3 w-3 shrink-0" />
                            )}
                            <span>{groupName}</span>
                          </span>
                          <span className="font-mono text-[10px] opacity-70">
                            {groupPages.length}
                          </span>
                        </button>
                      ) : null}
                      {!isCollapsed ? (
                        <ul className="mt-0.5 space-y-0.5 pl-2">
                          {groupPages.map((page) => {
                            const isActive = activeDoc?.id === page.id;
                            return (
                              <li key={page.id}>
                                <Link
                                  to="/$product/$guide/$slug"
                                  params={{
                                    product: page.product,
                                    guide: page.guide,
                                    slug: page.slug,
                                  }}
                                  onClick={() => setMobileNavOpen(false)}
                                  className={`block rounded-md px-2.5 py-1.5 text-[13px] leading-snug transition-colors ${
                                    isActive
                                      ? "bg-tone-ok-wash font-medium text-primary"
                                      : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                  }`}
                                >
                                  {page.frontmatter.title}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : (
              <ul className="space-y-0.5">
                {pages.map((page) => {
                  const isActive = activeDoc?.id === page.id;
                  return (
                    <li key={page.id}>
                      <Link
                        to="/$product/$guide/$slug"
                        params={{ product: page.product, guide: page.guide, slug: page.slug }}
                        onClick={() => setMobileNavOpen(false)}
                        className={`block rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                          isActive
                            ? "bg-tone-ok-wash font-medium text-primary"
                            : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        }`}
                      >
                        {page.frontmatter.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-[92rem] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
              aria-label="Toggle navigation"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" className="flex items-center gap-2.5">
              <RuninkMark className="h-7 w-6 shrink-0 text-foreground" />
              <span className="font-semibold tracking-tight text-foreground">
                docs<span className="text-muted-foreground font-normal">.runink.org</span>
              </span>
            </Link>
          </div>

          <nav aria-label="Products" className="hidden items-center gap-1 md:flex">
            {PRODUCTS.map((p) => {
              const isCurrent = p.id === product;
              return (
                <Link
                  key={p.id}
                  to="/$product/$guide/$slug"
                  params={p.defaultPath}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                    isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {p.logoUrl ? (
                    <img
                      src={p.logoUrl}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                  ) : null}
                  {p.name}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search {currentProductMeta.name}…</span>
              <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                ⌘K
              </kbd>
            </button>
            <a
              href={withBase("/llms.txt")}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-md border border-border px-2.5 py-1.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
              title="OKF v0.3 AI index"
            >
              llms.txt
              <ExternalLink className="h-3 w-3" />
            </a>
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile product switcher */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 md:hidden">
          {PRODUCTS.map((p) => {
            const isCurrent = p.id === product;
            return (
              <Link
                key={p.id}
                to="/$product/$guide/$slug"
                params={p.defaultPath}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                  isCurrent
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                {p.logoUrl ? (
                  <img
                    src={p.logoUrl}
                    alt=""
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                ) : null}
                {p.name}
              </Link>
            );
          })}
        </div>
      </header>

      <div className="mx-auto flex max-w-[92rem]">
        {/* Desktop left sidebar */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-sidebar-border bg-sidebar px-3.5 pt-6 lg:block">
          {sidebarContent}
        </aside>

        {/* Mobile sidebar drawer */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-40 bg-foreground/40 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          >
            <aside
              className="h-full w-72 overflow-y-auto border-r border-sidebar-border bg-sidebar p-4 pt-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Center article */}
        <main className="min-w-0 flex-1 px-5 py-8 sm:px-10 lg:px-12">
          <div className="mx-auto max-w-3xl">{children}</div>
        </main>

        {/* Right TOC & OKF rail */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto px-4 pt-8 xl:block">
          {headings.length > 0 && (
            <div className="mb-8">
              <div className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                On this page
              </div>
              <ul className="space-y-1.5 border-l border-border pl-3 text-xs">
                {headings.map((h) => {
                  const isActive = activeHeadingId === h.id;
                  return (
                    <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                      <a
                        href={`#${h.id}`}
                        className={`block py-0.5 leading-snug transition-colors ${
                          isActive
                            ? "font-medium text-primary"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {h.text}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-3.5 text-xs">
            <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-foreground">
              <FileCode2 className="h-3.5 w-3.5 text-primary" />
              <span>Use with AI tools</span>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Share this page or the full documentation directly with your AI assistant in clean
              Markdown.
            </p>
            <div className="mt-3 flex flex-col gap-1.5 text-xs">
              {activeDoc && (
                <a
                  href={activeDoc.rawPath}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  View raw Markdown →
                </a>
              )}
              <a
                href={withBase("/llms.txt")}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                Docs index (llms.txt) →
              </a>
              <a
                href={withBase("/llms-full.txt")}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                Full text bundle →
              </a>
            </div>
          </div>
        </aside>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} product={product} />
      {chatDoc && <PageChatLauncher doc={chatDoc} productName={currentProductMeta.name} />}
    </div>
  );
}
