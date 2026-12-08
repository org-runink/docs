import { withBase } from "@/lib/brand";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Code2, FileCode2, Search, Shield } from "lucide-react";
import { useState, type ReactNode } from "react";
import { DocsShell } from "@/components/docs/DocsShell";
import { SearchDialog } from "@/components/docs/SearchDialog";
import {
  getDocsByGuide,
  getDocsByProduct,
  getProductMeta,
  GUIDES,
  isProductId,
} from "@/lib/docs/registry";
import { buildProductJsonLd, SITE_URL } from "@/lib/docs/seo";
import type { GuideId } from "@/lib/docs/types";

export const Route = createFileRoute("/$product/")({
  loader: ({ params }) => {
    if (!isProductId(params.product)) {
      throw notFound();
    }
    const product = getProductMeta(params.product);
    return { product, docCount: getDocsByProduct(params.product).length };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Not found — docs.runink.org" }] };
    }
    const { product: p, docCount } = loaderData;
    const canonicalUrl = `${SITE_URL}/${p.id}`;
    return {
      meta: [
        { title: `${p.fullName} Documentation — docs.runink.org` },
        { name: "description", content: p.summary },
        { property: "og:title", content: `${p.fullName} Documentation — docs.runink.org` },
        { property: "og:description", content: p.summary },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonicalUrl },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: canonicalUrl },
        {
          rel: "alternate",
          type: "text/markdown",
          href: withBase(`/raw/${p.id}/llms.txt`),
          title: `${p.name} Documentation AI Index`,
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(buildProductJsonLd(p, docCount)),
        },
      ],
    };
  },
  component: ProductIndexPage,
});

const GUIDE_ICONS: Record<GuideId, ReactNode> = {
  "user-guide": <BookOpen className="h-4 w-4 text-primary" />,
  "developer-guide": <Code2 className="h-4 w-4 text-primary" />,
  "admin-guide": <Shield className="h-4 w-4 text-primary" />,
};

function ProductIndexPage() {
  const { product, docCount } = Route.useLoaderData();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <DocsShell product={product.id}>
      <header className="mb-10 border-b border-border pb-8">
        <div className="flex items-center gap-4">
          {product.logoUrl ? (
            <img
              src={product.logoUrl}
              alt={`${product.name} logo`}
              className="h-16 w-16 shrink-0 object-contain"
            />
          ) : null}
          <div>
            <span className="inline-block rounded-full border border-border bg-card px-3 py-0.5 text-xs font-medium text-muted-foreground">
              {product.badge} · {docCount} pages
            </span>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {product.fullName}
            </h1>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {product.summary}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex w-full max-w-md items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground shadow-xs transition-colors hover:border-primary/50 hover:text-foreground"
          >
            <span className="inline-flex items-center gap-2.5">
              <Search className="h-4 w-4 text-primary" />
              Search {product.name} guides, APIs, CLI flags, troubleshooting…
            </span>
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]">
              ⌘K
            </kbd>
          </button>
          <a
            href={withBase(`/raw/${product.id}/llms.txt`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            <FileCode2 className="h-3.5 w-3.5 text-primary" />
            {product.name} AI index
          </a>
        </div>
      </header>

      <div className="space-y-10">
        {GUIDES.map((guide) => {
          const docs = getDocsByGuide(product.id, guide.id);
          if (docs.length === 0) return null;
          return (
            <section key={guide.id} id={guide.id}>
              <div className="mb-2 flex items-center gap-2">
                {GUIDE_ICONS[guide.id]}
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  {guide.label}
                </h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {docs.length}
                </span>
              </div>
              <p className="mb-4 text-sm text-muted-foreground">{guide.description}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {docs.map((doc) => (
                  <Link
                    key={doc.id}
                    to="/$product/$guide/$slug"
                    params={{ product: doc.product, guide: doc.guide, slug: doc.slug }}
                    className="group flex flex-col justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/45"
                  >
                    <div>
                      <span className="font-semibold text-sm text-foreground group-hover:text-primary">
                        {doc.frontmatter.title}
                      </span>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {doc.frontmatter.description}
                      </p>
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary">
                      Read page
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} product={product.id} />
    </DocsShell>
  );
}