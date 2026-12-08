import { track } from "@/lib/analytics";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  Sparkles,
  X,
} from "lucide-react";
import { type MouseEvent as ReactMouseEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { DocsShell } from "@/components/docs/DocsShell";
import { AskGuidePanel } from "@/components/docs/AskGuidePanel";
import { MarkdownRenderer } from "@/components/docs/MarkdownRenderer";
import { ExportMarkdownButton } from "@/components/docs/ExportMarkdownButton";
import { getDoc, getGuideMeta, getPrevNext, getProductMeta } from "@/lib/docs/registry";
import {
  buildAiPromptUrls,
  buildArticleJsonLd,
  estimateReadingMinutes,
  formatHumanDate,
  SITE_URL,
} from "@/lib/docs/seo";

export const Route = createFileRoute("/$product/$guide/$slug")({
  loader: ({ params }) => {
    const doc = getDoc(params.product, params.guide, params.slug);
    if (!doc) {
      throw notFound();
    }
    return {
      doc,
      product: getProductMeta(doc.product),
      guide: getGuideMeta(doc.guide),
      nav: getPrevNext(doc),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Page not found — docs.runink.org" }] };
    }
    const { doc, product, guide } = loaderData;
    const fullTitle = `${doc.frontmatter.title} — ${product.name} ${guide.label} | docs.runink.org`;
    const canonicalUrl = `${SITE_URL}/${doc.product}/${doc.guide}/${doc.slug}`;
    return {
      meta: [
        { title: fullTitle },
        { name: "description", content: doc.frontmatter.description },
        { property: "og:title", content: fullTitle },
        { property: "og:description", content: doc.frontmatter.description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonicalUrl },
        { property: "article:modified_time", content: doc.frontmatter.updated },
        { property: "article:section", content: `${product.name} ${guide.label}` },
        ...doc.frontmatter.tags.slice(0, 6).map((tag) => ({
          property: "article:tag",
          content: tag,
        })),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: canonicalUrl },
        {
          rel: "alternate",
          type: "text/markdown",
          href: doc.rawPath,
          title: `${doc.frontmatter.title} (Markdown)`,
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify(buildArticleJsonLd(doc, product, guide)),
        },
      ],
    };
  },
  component: DocArticlePage,
});

function DocArticlePage() {
  const { doc, product, guide, nav } = Route.useLoaderData();
  const [copied, setCopied] = useState(false);
  const [showRawModal, setShowRawModal] = useState(false);
  const [askPanelOpen, setAskPanelOpen] = useState(false);
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const aiMenuRef = useRef<HTMLDivElement>(null);

  const readingMinutes = estimateReadingMinutes(doc.body);
  const formattedDate = formatHumanDate(doc.frontmatter.updated);
  const aiUrls = buildAiPromptUrls(doc, product);

  useEffect(() => {
    if (!aiMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(event.target as Node)) {
        setAiMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAiMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [aiMenuOpen]);

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(doc.rawMarkdown);
      setCopied(true);
      toast.success("Copied page Markdown to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy Markdown");
    }
  };

  const handleCopyAiPrompt = async (blockedLabel?: string) => {
    if (!blockedLabel) {
      track("project.ask_ai_used", {
        option: "copy_prompt",
        product: doc.product,
        guide: doc.guide,
        fallback_used: false,
      });
    }
    try {
      await navigator.clipboard.writeText(aiUrls.prompt);
      if (blockedLabel) {
        toast.info(
          `New tab was blocked here — copied the prompt so you can paste it into ${blockedLabel}.`,
        );
      } else {
        toast.success("Copied AI prompt to clipboard");
      }
    } catch {
      toast.error(
        blockedLabel
          ? `New tab was blocked here. Open docs.runink.org directly to launch ${blockedLabel}.`
          : "Could not copy AI prompt",
      );
    }
  };

  const handleOpenAiLink = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    url: string,
    label: string,
    option: "chatgpt" | "claude" | "perplexity",
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      track("project.ask_ai_used", {
        option,
        product: doc.product,
        guide: doc.guide,
        fallback_used: false,
      });
      setTimeout(() => setAiMenuOpen(false), 0);
      return;
    }
    event.preventDefault();
    setAiMenuOpen(false);
    const opened = window.open(url, "_blank");
    track("project.ask_ai_used", {
      option,
      product: doc.product,
      guide: doc.guide,
      fallback_used: !opened,
    });
    if (opened) {
      opened.opener = null;
      return;
    }
    void handleCopyAiPrompt(label);
  };

  const handleOpenRawLink = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      track("project.ask_ai_used", {
        option: "direct_markdown",
        product: doc.product,
        guide: doc.guide,
        fallback_used: false,
      });
      setTimeout(() => setAiMenuOpen(false), 0);
      return;
    }
    event.preventDefault();
    setAiMenuOpen(false);
    const opened = window.open(doc.rawPath, "_blank");
    track("project.ask_ai_used", {
      option: "direct_markdown",
      product: doc.product,
      guide: doc.guide,
      fallback_used: !opened,
    });
    if (opened) {
      opened.opener = null;
      return;
    }
    setShowRawModal(true);
  };

  return (
    <DocsShell product={doc.product} activeDoc={doc} headings={doc.headings}>
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          docs.runink.org
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/$product" params={{ product: product.id }} className="hover:text-foreground">
          {product.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground/80">{guide.label}</span>
      </nav>

      <article itemScope itemType="https://schema.org/TechArticle">
        <meta itemProp="inLanguage" content="en" />
        <meta itemProp="articleSection" content={`${product.name} ${guide.label}`} />

        {/* Title + Human & AI Actions */}
        <header className="border-b border-border pb-6">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
            <span className="rounded-full border border-primary/20 bg-tone-ok-wash px-2.5 py-0.5 font-medium text-primary">
              {guide.label}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {readingMinutes} min read
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={doc.frontmatter.updated} itemProp="dateModified">
              Updated {formattedDate}
            </time>
          </div>

          <h1
            itemProp="headline"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            {doc.frontmatter.title}
          </h1>

          {doc.frontmatter.description && (
            <p
              itemProp="description"
              className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground"
            >
              {doc.frontmatter.description}
            </p>
          )}

          {/* Clean Action Bar for Humans + AI Assistants */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAskPanelOpen((v) => !v)}
              aria-expanded={askPanelOpen}
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/35 bg-tone-ok-wash px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:border-primary"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Ask this guide
            </button>
            <ExportMarkdownButton doc={doc} />
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied Markdown" : "Copy page"}
            </button>

            <div className="relative" ref={aiMenuRef}>
              <button
                type="button"
                onClick={() => setAiMenuOpen((v) => !v)}
                aria-expanded={aiMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Ask AI
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </button>
              {aiMenuOpen && (
                <div
                  role="menu"
                  className="absolute left-0 z-30 mt-1.5 w-52 rounded-lg border border-border bg-popover p-1.5 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAiMenuOpen(false);
                      setAskPanelOpen(true);
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs font-medium text-primary transition-colors hover:bg-muted"
                  >
                    <span>Ask this guide</span>
                    <Sparkles className="h-3 w-3" />
                  </button>
                  <div className="my-1 border-t border-border" />
                  <a
                    role="menuitem"
                    href={aiUrls.chatgpt}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => handleOpenAiLink(event, aiUrls.chatgpt, "ChatGPT", "chatgpt")}
                    className="flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    <span>Open in ChatGPT</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </a>
                  <a
                    role="menuitem"
                    href={aiUrls.claude}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => handleOpenAiLink(event, aiUrls.claude, "Claude", "claude")}
                    className="flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    <span>Open in Claude</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </a>
                  <a
                    role="menuitem"
                    href={aiUrls.perplexity}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) =>
                      handleOpenAiLink(event, aiUrls.perplexity, "Perplexity", "perplexity")
                    }
                    className="flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    <span>Ask Perplexity</span>
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </a>
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAiMenuOpen(false);
                      void handleCopyAiPrompt();
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    <span>Copy prompt for AI</span>
                    <Copy className="h-3 w-3 text-muted-foreground" />
                  </button>
                  <a
                    role="menuitem"
                    href={doc.rawPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleOpenRawLink}
                    className="flex items-center justify-between rounded-md px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <span>Direct Markdown URL</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowRawModal(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/45 hover:text-foreground"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              View Markdown
            </button>

            {doc.frontmatter.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
                {doc.frontmatter.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-secondary-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <AskGuidePanel
            doc={doc}
            productName={product.name}
            open={askPanelOpen}
            onClose={() => setAskPanelOpen(false)}
          />
        </header>

        {/* Article Body */}
        <div itemProp="articleBody" className="py-7">
          <MarkdownRenderer content={doc.body} />
        </div>
      </article>

      {/* Prev / Next GitBook Navigation */}
      <nav
        aria-label="Page pagination"
        className="mt-10 grid gap-3 border-t border-border pt-6 sm:grid-cols-2"
      >
        {nav.prev ? (
          <Link
            to="/$product/$guide/$slug"
            params={{
              product: nav.prev.product,
              guide: nav.prev.guide,
              slug: nav.prev.slug,
            }}
            className="group flex flex-col items-start rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/45"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </span>
            <span className="mt-1 font-semibold text-sm text-foreground group-hover:text-primary">
              {nav.prev.frontmatter.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nav.next ? (
          <Link
            to="/$product/$guide/$slug"
            params={{
              product: nav.next.product,
              guide: nav.next.guide,
              slug: nav.next.slug,
            }}
            className="group flex flex-col items-end rounded-lg border border-border bg-card p-4 text-right transition-colors hover:border-primary/45"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1 font-semibold text-sm text-foreground group-hover:text-primary">
              {nav.next.frontmatter.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </nav>

      {/* Raw OKF Markdown Modal */}
      {showRawModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          onClick={() => setShowRawModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Raw OKF Markdown source"
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-popover shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-xs text-foreground">
                <FileCode2 className="h-4 w-4 text-primary" />
                <span>{doc.rawPath}</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={doc.rawPath}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded border border-border px-2.5 py-1 font-mono text-xs text-primary hover:bg-muted"
                >
                  Open URL
                </a>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
                >
                  Copy
                </button>
                <button
                  type="button"
                  onClick={() => setShowRawModal(false)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Close raw view"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <pre className="overflow-auto bg-code-bg p-4 font-mono text-xs leading-relaxed text-code-fg">
              <code>{doc.rawMarkdown}</code>
            </pre>
          </div>
        </div>
      )}
    </DocsShell>
  );
}