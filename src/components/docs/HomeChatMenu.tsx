import { MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CHAT_ASSISTANTS, getDoc } from "@/lib/docs/registry";
import type { DocPage } from "@/lib/docs/types";
import { AskGuidePanel } from "./AskGuidePanel";
import { AssistantWindow } from "./AssistantWindow";
import { RuninkAskPanel } from "./RuninkAskPanel";

/**
 * The assistant on the home page, where no guide is open yet.
 *
 * Choosing a product used to navigate to the full-page chat route. It now opens the same corner
 * panel every documentation page has, about that product's overview, so the home page stays in
 * view. The full chat route still exists for a bookmarked link; nothing here sends anyone to it.
 */
export function HomeChatMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState<{ kind: "guide"; doc: DocPage; name: string } | { kind: "runink" } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const closeWindow = () => {
    setActive(null);
    buttonRef.current?.focus();
  };

  // Escape closes the panel and hands focus back to the button.
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setActive(null);
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <>
      {active ? (
        <AssistantWindow>
          {active.kind === "runink" ? (
            <RuninkAskPanel onClose={closeWindow} />
          ) : (
            <AskGuidePanel
              doc={active.doc}
              productName={active.name}
              open
              variant="window"
              onClose={closeWindow}
            />
          )}
        </AssistantWindow>
      ) : null}

      <div className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
        <span className="pointer-events-none select-none rounded-md border border-border bg-popover px-2.5 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
          Chatbot
        </span>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger asChild>
            <button
              ref={buttonRef}
              type="button"
              aria-label="Open documentation chatbots"
              title="Chatbot"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-1 ring-border/40 transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <MessageCircle className="h-5 w-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            sideOffset={12}
            className="w-[min(24rem,calc(100vw-2rem))] p-3"
          >
            <div className="px-1 pb-3">
              <h2 className="text-sm font-semibold">Documentation chatbots</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Choose an assistant: the general Runink one, or one for a product. Nothing you type is stored in this browser.
              </p>
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {CHAT_ASSISTANTS.map((assistant) => (
                <button
                  key={assistant.id}
                  type="button"
                  className="flex items-center gap-2.5 rounded-lg border border-border bg-background p-2.5 text-left transition-colors hover:border-primary/50 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => {
                    setMenuOpen(false);
                    if (assistant.kind === "runink") {
                      setActive({ kind: "runink" });
                      return;
                    }
                    const { product } = assistant;
                    const doc = getDoc(
                      product.defaultPath.product,
                      product.defaultPath.guide,
                      product.defaultPath.slug,
                    );
                    if (!doc) return;
                    setActive({ kind: "guide", doc, name: product.name });
                  }}
                >
                  {assistant.logoUrl ? (
                    <img src={assistant.logoUrl} alt="" className="h-9 w-9 shrink-0 object-contain" />
                  ) : (
                    <MessageCircle className="h-5 w-5 shrink-0 text-primary" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{assistant.name}</span>
                    <span className="block text-[11px] leading-tight text-muted-foreground">
                      {assistant.tagline}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
