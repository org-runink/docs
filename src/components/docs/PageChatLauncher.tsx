import { MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { addPageThread } from "@/lib/docs/chat-session";
import type { DocPage } from "@/lib/docs/types";
import { AskGuidePanel } from "./AskGuidePanel";
import { AssistantWindow } from "./AssistantWindow";
import { useChatSession } from "./ChatSessionProvider";

/**
 * The corner assistant.
 *
 * This button used to navigate to /chat/$product/$guide/$slug/$threadId, a whole page. Asking a
 * question about the paragraph in front of you took the paragraph away -- you could read the
 * answer or the page it was about, never both, and coming back lost your place. The conversation
 * now opens docked in the corner, over the page it is about.
 *
 * The full chat route still exists and still works: it is what a shared or bookmarked
 * conversation link opens. This only changes what the button does.
 */
export function PageChatLauncher({ doc, productName }: { doc: DocPage; productName: string }) {
  const { session, setSession } = useChatSession();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // A thread is recorded the first time this page's conversation is opened, so the history the
  // chat page lists is the same whether the question was asked there or here.
  useEffect(() => {
    if (!open) return;
    const existing = session.threads.find((thread) => thread.pageId === doc.id);
    if (!existing) setSession((current) => addPageThread(current, doc, crypto.randomUUID()));
  }, [open, doc, session.threads, setSession]);

  // Escape closes it, as it does every other overlay on the site, and hands focus back to the
  // button so a keyboard reader is not dropped at the top of the page.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {open ? (
        <AssistantWindow>
          <AskGuidePanel
            doc={doc}
            productName={productName}
            open
            variant="window"
            onClose={() => setOpen(false)}
          />
        </AssistantWindow>
      ) : null}

      <div className="group fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
        {!open ? (
          <span className="pointer-events-none select-none rounded-md border border-border bg-popover px-2.5 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
            Discuss this page
          </span>
        ) : null}
        <button
          ref={buttonRef}
          type="button"
          aria-label={open ? "Close the conversation" : "Discuss this page"}
          title={open ? "Close the conversation" : "Discuss this page"}
          aria-expanded={open}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-1 ring-border/40 transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        </button>
      </div>
    </>
  );
}
