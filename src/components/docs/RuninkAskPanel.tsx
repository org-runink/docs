/**
 * The general Runink assistant in the documentation window.
 *
 * Same frame and look as AskGuidePanel, but a different conversation: it is not about one guide,
 * it keeps a running dialogue (in memory only, so closing the window forgets it) and it answers
 * with a whole reply that is then revealed word by word. See src/lib/docs/runink-client.ts for
 * the request and src/lib/docs/reveal.ts for the timing.
 */
import { Loader2, Send, Square, X } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { MarkdownRenderer } from "@/components/docs/MarkdownRenderer";
import { useFollowBottom } from "@/components/docs/use-follow-bottom";
import { type AskConfig, loadAskConfig } from "@/lib/docs/ask-client";
import { validateGuideQuestion } from "@/lib/docs/ask-context";
import { brand } from "@/lib/brand";
import runinkLogo from "@/assets/runink-logo.png.asset.json";
import { prefersReducedMotion, tickDelay, tokenizeWords, typingWait } from "@/lib/docs/reveal";
import {
  askRunink,
  type ChatTurn,
  RUNINK_UNAVAILABLE_MESSAGE,
  runinkEndpoint,
} from "@/lib/docs/runink-client";

export const RUNINK_ASSISTANT_NAME = "Runink assistant";

interface RuninkAskPanelProps {
  onClose: () => void;
}

/** Wait `ms`, or reject with an AbortError as soon as the signal aborts. */
function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export function RuninkAskPanel({ onClose }: RuninkAskPanelProps) {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The one assistant message still being revealed: its index and how many words are shown.
  const [reveal, setReveal] = useState<{ index: number; shown: number } | null>(null);
  const [config, setConfig] = useState<AskConfig | null | undefined>(undefined);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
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
    inputRef.current?.focus();
    return () => abortRef.current?.abort();
  }, []);

  const tokens = useMemo(
    () => (reveal ? tokenizeWords(turns[reveal.index]?.content ?? "") : []),
    [reveal?.index, turns], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // One word per tick; the delay after a word depends on its punctuation.
  useEffect(() => {
    if (!reveal) return;
    if (reveal.shown >= tokens.length) {
      setReveal(null);
      return;
    }
    const timer = setTimeout(
      () => setReveal((r) => (r ? { ...r, shown: r.shown + 1 } : r)),
      tickDelay(tokens[reveal.shown - 1] ?? ""),
    );
    return () => clearTimeout(timer);
  }, [reveal, tokens]);

  const followReset = useFollowBottom(
    sectionRef,
    `${turns.length}:${reveal?.shown ?? "-"}:${pending}`,
    true,
  );

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPending(false);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (pending || !config) return;
    const checked = validateGuideQuestion(question);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    const endpoint = runinkEndpoint(config.endpoint);
    if (!endpoint) {
      setError(RUNINK_UNAVAILABLE_MESSAGE);
      return;
    }

    const history: ChatTurn[] = [...turns, { role: "user", content: checked.question }];
    setReveal(null); // an answer still being revealed is shown whole before the next question
    setTurns(history);
    setQuestion("");
    setError(null);
    setPending(true);
    followReset();

    const controller = new AbortController();
    abortRef.current = controller;
    const startedAt = Date.now();
    try {
      const result = await askRunink(
        endpoint,
        history,
        typeof window === "undefined" ? "/" : window.location.pathname,
        controller.signal,
      );
      if (!result.ok) {
        setError(result.message); // errors appear at once, no typing floor
        return;
      }
      // The indicator stays up for at least TYPING_MIN_MS, so a fast reply still reads as typed.
      await pause(typingWait(Date.now() - startedAt), controller.signal);
      setTurns([...history, { role: "assistant", content: result.reply }]);
      if (!prefersReducedMotion()) setReveal({ index: history.length, shown: 1 });
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError"))
        setError(RUNINK_UNAVAILABLE_MESSAGE);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setPending(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label={RUNINK_ASSISTANT_NAME}
      className="flex max-h-[min(32rem,calc(100vh-7rem))] flex-col overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <img src={brand(runinkLogo.url)} alt="" className="h-6 w-6 object-contain" />
          <span>{RUNINK_ASSISTANT_NAME}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Runink assistant"
          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {config === null ? (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {RUNINK_UNAVAILABLE_MESSAGE}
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
            placeholder="Ask anything about Runink…"
            aria-label="Question for the Runink assistant"
            className="h-9 flex-1 rounded-md border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          {pending ? (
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

      {error ? (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      ) : null}

      {turns.length > 0 || pending ? (
        <div className="mt-4 flex flex-col gap-3 border-t border-border pt-3">
          {turns.map((turn, index) => {
            const revealing = reveal?.index === index;
            const text = revealing ? tokens.slice(0, reveal.shown).join("") : turn.content;
            return turn.role === "user" ? (
              <p
                key={index}
                className="ml-auto max-w-[85%] rounded-lg bg-primary/10 px-3 py-1.5 text-sm text-foreground"
              >
                {turn.content}
              </p>
            ) : (
              <div key={index} className="text-sm" data-revealing={revealing || undefined}>
                <MarkdownRenderer content={text} />
                {revealing ? (
                  <button
                    type="button"
                    onClick={() => setReveal(null)}
                    className="mt-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    Show full answer
                  </button>
                ) : null}
              </div>
            );
          })}
          {pending ? (
            <p
              role="status"
              className="inline-flex items-center gap-2 text-xs text-muted-foreground"
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Runink assistant is typing…
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
