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
 * Both values are injected at build time (VITE_ASK_ENDPOINT, VITE_ASK_SITE_KEY; see
 * src/lib/docs/ask-client.ts). When they are not set there is nothing to send a question to, so
 * the panel says the assistant is not available and offers no question box that would only
 * pretend to send.
 */
import { ChevronDown, ChevronRight, Loader2, Send, Sparkles, Square, X } from "lucide-react";
import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/docs/MarkdownRenderer";
import { useFollowBottom } from "@/components/docs/use-follow-bottom";
import { type CitedSource, validateGuideQuestion } from "@/lib/docs/ask-context";
import {
  describeAskFailure,
  type AskFailureBody,
  INTERRUPTED_MESSAGE,
  parseSseFrames,
  loadAskConfig,
  type AskConfig,
  UNAVAILABLE_MESSAGE,
  UNREACHABLE_MESSAGE,
} from "@/lib/docs/ask-client";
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
  // What the assistant thought before it answered. Empty when the server sends no reasoning.
  const [reasoning, setReasoning] = useState("");
  // null = follow the default (open while thinking, folded once the answer starts); true/false =
  // the reader chose, and that choice is kept for the rest of this answer.
  const [reasoningChoice, setReasoningChoice] = useState<boolean | null>(null);
  const reasoningId = useId();
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // undefined while assistant.json is being read, null when there is nowhere to send questions.
  const [config, setConfig] = useState<AskConfig | null | undefined>(undefined);
  const configRequested = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);
  // While an answer streams in, stay at its bottom, but only for a reader who is already there.
  const followReset = useFollowBottom(sectionRef, answer.length + reasoning.length, open);

  useEffect(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setQuestion("");
    setAnswer("");
    setReasoning("");
    setReasoningChoice(null);
    setSources([]);
    setError(null);
    setStreaming(false);
  }, [doc.id]);

  // Read the assistant's address the first time the panel opens, not at build time.
  useEffect(() => {
    if (!open || configRequested.current) return;
    configRequested.current = true;
    // Read property by property: Vite substitutes these exact expressions at build time.
    void loadAskConfig(
      {
        VITE_ASK_ENDPOINT: import.meta.env.VITE_ASK_ENDPOINT,
        VITE_ASK_SITE_KEY: import.meta.env.VITE_ASK_SITE_KEY,
        VITE_DOCSAGENT_URL: import.meta.env.VITE_DOCSAGENT_URL,
        VITE_DOCS_SITE_KEY: import.meta.env.VITE_DOCS_SITE_KEY,
      },
      import.meta.env.BASE_URL,
      typeof window === "undefined" ? "" : window.location.hostname,
    ).then(setConfig);
  }, [open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  if (!open) return null;

  // Thinking = reasoning has arrived and the answer has not started. Open while thinking so the
  // reader watches it live; folded once the answer begins, unless the reader chose otherwise.
  const thinking = streaming && !answer;
  const reasoningOpen = reasoningChoice ?? !answer;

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
    followReset();
    setError(null);
    setAnswer("");
    setReasoning("");
    setReasoningChoice(null);
    setSources([]);
    setStreaming(true);

    if (!config) {
      // Not reachable from the UI (there is no form without a config), kept so a stale render
      // can never send a request to nowhere.
      setError(UNAVAILABLE_MESSAGE);
      setStreaming(false);
      abortRef.current = null;
      return;
    }

    let started = false;
    // docsagent drops reasoning that comes after the first answer text; a late piece is ignored
    // here too, so the thinking never grows underneath an answer the reader is already reading.
    let answering = false;
    try {
      const response = await fetch(config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Runink-Site-Key": config.siteKey,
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
        const payload = (await response.json().catch(() => null)) as AskFailureBody | null;
        setError(describeAskFailure(response.status, payload, response.headers.get("Retry-After")));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      started = true;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        // stream: true keeps a character split across two chunks intact.
        buffer += decoder.decode(value, { stream: true });
        const parsed = parseSseFrames(buffer);
        buffer = parsed.rest;

        for (const frame of parsed.frames) {
          if (frame.event === "sources") {
            setSources(frame.sources as CitedSource[]);
          } else if (frame.event === "reasoning") {
            if (!answering) setReasoning((prev) => prev + frame.text);
          } else if (frame.event === "delta") {
            answering = true;
            setAnswer((prev) => prev + frame.text);
          } else if (frame.event === "error") {
            setError(frame.message);
          }
        }
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        setError(started ? INTERRUPTED_MESSAGE : UNREACHABLE_MESSAGE);
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setStreaming(false);
    }
  };

  return (
    <section
      ref={sectionRef}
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

      {config === null ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {UNAVAILABLE_MESSAGE}
        </p>
      ) : null}

      {config ? (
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
      ) : null}

      {error && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      )}

      {(streaming || answer || reasoning) && (
        <div className="mt-4 border-t border-border pt-3">
          {reasoning ? (
            <div className="mb-3 rounded-md border border-border/70 bg-muted/40">
              <button
                type="button"
                onClick={() => setReasoningChoice(!reasoningOpen)}
                aria-expanded={reasoningOpen}
                aria-controls={reasoningId}
                className="flex w-full items-center gap-1.5 px-2.5 py-1.5 text-left text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                {reasoningOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
                <span>Reasoning</span>
                {thinking ? <Loader2 className="ml-1 h-3 w-3 animate-spin" /> : null}
              </button>
              <div
                id={reasoningId}
                hidden={!reasoningOpen}
                aria-live="polite"
                aria-busy={thinking}
                className="max-h-40 overflow-y-auto whitespace-pre-wrap border-t border-border/70 px-2.5 py-2 text-xs italic text-muted-foreground"
              >
                {reasoning}
              </div>
            </div>
          ) : null}

          {streaming && !answer && !reasoning ? (
            <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Reading documentation and citing sources…
            </p>
          ) : answer ? (
            <div className="text-sm">
              <MarkdownRenderer content={answer} />
            </div>
          ) : null}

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