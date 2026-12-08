import { useNavigate } from "@tanstack/react-router";
import { FileText, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getDocsByGuide, getGuideMeta, getProductMeta, GUIDES, searchDocs } from "@/lib/docs/registry";
import type { GuideId, ProductId } from "@/lib/docs/types";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductId;
}

export function SearchDialog({ open, onOpenChange, product }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [guideFilter, setGuideFilter] = useState<GuideId | "all">("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const productMeta = getProductMeta(product);
  const availableGuides = useMemo(
    () => GUIDES.filter((g) => getDocsByGuide(product, g.id).length > 0),
    [product],
  );

  useEffect(() => {
    if (open) {
      setGuideFilter("all");
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [open, product]);

  const results = useMemo(
    () => searchDocs(query, product, guideFilter),
    [query, product, guideFilter],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, guideFilter]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
        );
      } else if (e.key === "Enter" && results[activeIndex]) {
        e.preventDefault();
        const doc = results[activeIndex]!.doc;
        onOpenChange(false);
        void navigate({
          to: "/$product/$guide/$slug",
          params: { product: doc.product, guide: doc.guide, slug: doc.slug },
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, activeIndex, navigate, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 px-4 pt-[10vh] backdrop-blur-xs"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label={`Search ${productMeta.name} documentation`}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-popover shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          {productMeta.logoUrl ? (
            <img
              src={productMeta.logoUrl}
              alt=""
              aria-hidden="true"
              className="h-5 w-5 shrink-0 object-contain"
            />
          ) : (
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${productMeta.name} docs, guides, APIs, CLI…`}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/40 px-4 py-2">
          <button
            type="button"
            onClick={() => setGuideFilter("all")}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              guideFilter === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All {productMeta.name}
          </button>
          {availableGuides.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setGuideFilter(g.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                guideFilter === g.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              No {productMeta.name} pages matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const guide = getGuideMeta(item.doc.guide);
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.doc.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onOpenChange(false);
                        void navigate({
                          to: "/$product/$guide/$slug",
                          params: {
                            product: item.doc.product,
                            guide: item.doc.guide,
                            slug: item.doc.slug,
                          },
                        });
                      }}
                      className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        isSelected ? "bg-accent text-accent-foreground" : "hover:bg-muted/60"
                      }`}
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-sm text-foreground">
                            {item.doc.frontmatter.title}
                          </span>
                          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-muted-foreground">
                            {guide.shortLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {item.snippet}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
          <span>{productMeta.name} documentation</span>
          <span className="font-mono">↑↓ navigate · ↵ open · esc close</span>
        </div>
      </div>
    </div>
  );
}