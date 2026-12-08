import { track } from "@/lib/analytics";
import { Link } from "@tanstack/react-router";

/**
 * Where an answer comes from.
 *
 * The site is published as static files, so there is no server of ours between the reader and
 * the assistant: the browser calls docsagent itself, which answers with this product's own agent
 * over our model router. The site key is public by necessity -- it is in this bundle -- and does
 * not pretend to be a secret; docsagent pins the origin and rate limits the key, and that, not
 * the key, is what bounds abuse. See crates/docsagent/src/visitor.rs in river-rs.
 *
 * Both values are injected at build time. An unset endpoint is a deployment mistake, and the
 * panel says so rather than looking merely unlucky.
 */
const ASK_URL = import.meta.env.VITE_DOCSAGENT_URL ?? "";
const SITE_KEY = import.meta.env.VITE_DOCS_SITE_KEY ?? "";

function askEndpoint(): string {
  return `${ASK_URL.replace(/\/$/, "")}/api/ask-doc`;
}
import { Loader2, Send, Sparkles, Square, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/docs/MarkdownRenderer";
import { type CitedSource, validateGuideQuestion } from "@/lib/docs/ask-context";
import type { DocPage } from "@/lib/docs/types";

interface AskGuidePanelProps {
  doc: DocPage;
  productName: string;
  open: boolean;
  onClose: () => void;
  /**
   * Where the panel is being rendered.
   *
   * "inline" is the card under the page heading: it sits in the flow and pushes the article down.
   * "window" is the same conversation docked in the corner over the page, so reading and asking
   * happen in one place instead of the question taking you off the page you asked it about.
   * Only the frame differs -- the conversation, the request and the citations are identical.
   */
  variant?: "inline" | "window";
}

export function AskGuidePanel({
  doc,
  productName,
  open,
  onClose,
  variant = "inline",
}: AskGuidePanelProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<CitedSource[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setQuestion("");
    setAnswer("");
    setSources([]);
    setError(null);
    setStreaming(false);
  }, [doc.id]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!open) return null;

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (streaming) return;

    const checked = validateGuideQuestion(question);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }

    track("project.ask_ai_used", {
      option: "in_app_qa",
      product: doc.product,
      guide: doc.guide,
      fallback_used: false,
    });

    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setAnswer("");
    setSources([]);
    setStreaming(true);

    if (!ASK_URL || !SITE_KEY) {
      // Configuration, not the reader's luck: telling them to try again would be a lie.
      setError("The documentation assistant is not configured.");
      setStreaming(false);
      abortRef.current = null;
      return;
    }

    try {
      const response = await fetch(askEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Runink-Site-Key": SITE_KEY,
        },
        body: JSON.stringify({
          product: doc.product,
          guide: doc.guide,
          slug: doc.slug,
          question: checked.question,
        }),
        signal: controller.signal,
        // The reader is anonymous: no cookie is sent, so nothing identifies them to us.
        credentials: "omit",
      });

      if (!response.ok || !response.body) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "Could not generate an answer right now.");
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          let eventName = "message";
          let dataLine = "";
          for (const line of frame.split("\n")) {
            if (line.startsWith("event:")) eventName = line.slice(6).trim();
            else if (line.startsWith("data:")) dataLine += line.slice(5).trim();
          }
          if (!dataLine) continue;
          const parsed = JSON.parse(dataLine) as {
            sources?: CitedSource[];
            text?: string;
            message?: string;
          };
          if (eventName === "sources" && Array.isArray(parsed.sources)) {
            setSources(parsed.sources);
          } else if (eventName === "delta" && typeof parsed.text === "string") {
            setAnswer((prev) => prev + parsed.text);
          } else if (eventName === "error" && typeof parsed.message === "string") {
            setError(parsed.message);
          }
        }
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setError("Connection interrupted while generating the answer. Please try again.");
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setStreaming(false);
    }
  };

  return (
    <section
      aria-label={`Ask about ${doc.frontmatter.title}`}
      className={
        variant === "window"
          ? // The docked window: its own scroll, so a long answer scrolls inside the corner
            // instead of growing the window past the viewport. max-h keeps it clear of both
            // edges on a short screen, and on a phone it spans the width with a margin.
            "flex max-h-[min(32rem,calc(100vh-7rem))] flex-col overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-2xl"
          : "mt-5 rounded-lg border border-border bg-card p-4"
      }
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          <span>Ask about this {productName} guide</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close guide assistant"
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={1000}
          placeholder={`Ask a question about "${doc.frontmatter.title}"…`}
          aria-label="Question about this guide"
          className="h-9 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        {streaming ? (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-border bg-muted px-3 text-xs font-medium text-foreground hover:bg-accent"
          >
            <Square className="h-3.5 w-3.5" />
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" />
            Ask
          </button>
        )}
      </form>

      {error && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      )}

      {(streaming || answer) && (
        <div className="mt-4 border-t border-border pt-3">
          {streaming && !answer ? (
            <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Reading documentation and citing sources…
            </p>
          ) : (
            <div className="text-sm">
              <MarkdownRenderer content={answer} />
            </div>
          )}

          {sources.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-3">
              <span className="text-[11px] font-medium text-muted-foreground">Sources:</span>
              {sources.map((src) => (
                <Link
                  key={src.path}
                  to={src.path}
                  className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {src.title}
                  {src.isCurrent ? " (this page)" : ""}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}