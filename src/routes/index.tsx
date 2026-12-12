import { withBase } from "@/lib/brand";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Heart,
  Layers,
  Package,
  Shield,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { ReactNode } from "react";
import { HomeChatMenu } from "@/components/docs/HomeChatMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getAllDocs, getDocsByGuide, GUIDES, PRODUCTS } from "@/lib/docs/registry";
import { buildHomeJsonLd, SITE_URL } from "@/lib/docs/seo";
import type { ProductId } from "@/lib/docs/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Runink Documentation — docs.runink.org" },
      {
        name: "description",
        content:
          "Guides, quickstarts, API references, and runbooks for Runink TIDDE, PULSE, FACE, LUNA, RIVER, and Runi — written clearly for people and structured for AI assistants.",
      },
      { property: "og:title", content: "Runink Documentation — docs.runink.org" },
      {
        property: "og:description",
        content:
          "Guides, quickstarts, API references, and runbooks for Runink TIDDE, PULSE, FACE, LUNA, RIVER, and Runi — written clearly for people and structured for AI assistants.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: `${SITE_URL}/` },
      {
        rel: "alternate",
        type: "text/markdown",
        href: withBase("/llms.txt"),
        title: "Runink Documentation AI Index (llms.txt)",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(buildHomeJsonLd(getAllDocs().length)),
      },
    ],
  }),
  component: Index,
});

const PRODUCT_ICONS: Record<ProductId, ReactNode> = {
  tidde: <Layers className="h-5 w-5 text-primary" />,
  pulse: <Sparkles className="h-5 w-5 text-primary" />,
  face: <Cpu className="h-5 w-5 text-primary" />,
  luna: <Heart className="h-5 w-5 text-primary" />,
  river: <Terminal className="h-5 w-5 text-primary" />,
  runi: <Package className="h-5 w-5 text-primary" />,
  barn: <Database className="h-5 w-5 text-primary" />,
};

function Index() {
  const totalDocs = getAllDocs().length;
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <div className="absolute right-5 top-5 z-20 flex items-center gap-2 sm:right-8">
        <ThemeToggle />
      </div>
      <HomeChatMenu />

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {/* Header */}
        <section className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-tone-ok-wash px-3 py-1 text-xs font-medium text-primary">
            Runink Knowledge Base · {totalDocs} pages
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Runink Documentation
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Guides, quickstarts, API references, and runbooks for{" "}
            <strong className="font-semibold text-foreground">TIDDE</strong>,{" "}
            <strong className="font-semibold text-foreground">PULSE</strong>,{" "}
            <strong className="font-semibold text-foreground">FACE</strong>,{" "}
            <strong className="font-semibold text-foreground">LUNA</strong>,{" "}
            <strong className="font-semibold text-foreground">RIVER</strong>, and{" "}
            <strong className="font-semibold text-foreground">Runi</strong> — written clearly for
            people and structured for AI assistants.
          </p>
        </section>

        {/* Four Products Grid */}
        <section className="mt-12" aria-label="Products">
          <div className="grid gap-5 md:grid-cols-2">
            {PRODUCTS.map((product) => {
              const userDocs = getDocsByGuide(product.id, "user-guide");
              const devDocs = getDocsByGuide(product.id, "developer-guide");
              const adminDocs = getDocsByGuide(product.id, "admin-guide");
              return (
                <article
                  key={product.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {product.logoUrl ? (
                          <img
                            src={product.logoUrl}
                            alt={`${product.name} logo`}
                            className="h-12 w-12 shrink-0 object-contain"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                            {PRODUCT_ICONS[product.id]}
                          </div>
                        )}
                        <div>
                          <h2 className="text-xl font-bold tracking-tight text-foreground">
                            {product.name}
                          </h2>
                          <p className="text-xs font-medium text-muted-foreground">
                            {product.tagline}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                        {product.badge}
                      </span>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground">
                      {product.summary}
                    </p>

                    <div className="mt-5 grid gap-2 sm:grid-cols-3">
                      {[
                        { guide: GUIDES[0]!, docs: userDocs, icon: <BookOpen className="h-3.5 w-3.5" /> },
                        { guide: GUIDES[1]!, docs: devDocs, icon: <Code2 className="h-3.5 w-3.5" /> },
                        { guide: GUIDES[2]!, docs: adminDocs, icon: <Shield className="h-3.5 w-3.5" /> },
                      ].map(({ guide, docs, icon }) => {
                        const first = docs[0];
                        if (!first) return null;
                        return (
                          <Link
                            key={guide.id}
                            to="/$product/$guide/$slug"
                            params={{ product: product.id, guide: guide.id, slug: first.slug }}
                            className="group rounded-lg border border-border bg-background px-3 py-2.5 transition-colors hover:border-primary/45 hover:bg-tone-ok-wash/50"
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground group-hover:text-primary">
                              {icon}
                              <span>{guide.shortLabel} Guide</span>
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                              {docs.length} {docs.length === 1 ? "page" : "pages"}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center border-t border-border pt-4 text-sm">
                    <Link
                      to="/$product"
                      params={{ product: product.id }}
                      className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                    >
                      Browse all {product.name} docs
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* AI Assistants Band */}
        <section className="mt-14 rounded-xl border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                <FileCode2 className="h-4 w-4" />
                <span>Works with AI assistants</span>
              </div>
              <h2 className="mt-1.5 text-xl font-bold tracking-tight text-foreground">
                Read here or share directly with your AI tools
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Every guide is also published in clean, structured Markdown (OKF) so your AI assistants, coding tools
                and your Runink agents can all read the exact same documentation you do.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:min-w-[19rem]">
              <a
                href={withBase("/llms.txt")}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-2.5 text-sm transition-colors hover:border-primary/50"
              >
                <span className="font-medium text-foreground">Docs index</span>
                <span className="font-mono text-xs text-muted-foreground">/llms.txt</span>
              </a>
              <a
                href={withBase("/llms-full.txt")}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-2.5 text-sm transition-colors hover:border-primary/50"
              >
                <span className="font-medium text-foreground">Complete text bundle</span>
                <span className="font-mono text-xs text-muted-foreground">/llms-full.txt</span>
              </a>
              <a
                href={withBase("/raw/tidde/user-guide/overview.md")}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-4 py-2.5 text-sm transition-colors hover:border-primary/50"
              >
                <span className="font-medium text-foreground">Single page Markdown</span>
                <span className="font-mono text-xs text-muted-foreground">/raw/…/*.md</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © 2026 Runink · docs.runink.org · Formatted in{" "}
        <a href="https://okf.md/" target="_blank" rel="noreferrer" className="text-primary hover:underline">
          OKF v0.3
        </a>
      </footer>
    </div>
  );
}
