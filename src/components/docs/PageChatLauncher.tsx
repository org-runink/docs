import { useNavigate } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { addPageThread } from "@/lib/docs/chat-session";
import type { DocPage } from "@/lib/docs/types";
import { useChatSession } from "./ChatSessionProvider";

export function PageChatLauncher({ doc }: { doc: DocPage }) {
  const { session, setSession } = useChatSession();
  const navigate = useNavigate();
  return (
    <div className="group fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
      <span className="pointer-events-none select-none rounded-md border border-border bg-popover px-2.5 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
        Discuss this page
      </span>
      <button
        type="button"
        aria-label="Discuss this page"
        title="Discuss this page"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-1 ring-border/40 transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        onClick={() => {
          const existing = session.threads.find((thread) => thread.pageId === doc.id);
          const threadId = existing?.id ?? crypto.randomUUID();
          if (!existing) setSession((current) => addPageThread(current, doc, threadId));
          void navigate({
            to: "/chat/$product/$guide/$slug/$threadId",
            params: { product: doc.product, guide: doc.guide, slug: doc.slug, threadId },
          });
        }}
      >
        <MessageCircle className="h-5 w-5" />
      </button>
    </div>
  );
}
