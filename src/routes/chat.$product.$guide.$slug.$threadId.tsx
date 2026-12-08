import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Cable, MessageCircle, Plus, Settings2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { RuninkMark } from "@/components/RuninkMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useChatSession } from "@/components/docs/ChatSessionProvider";
import { PersonaDialog } from "@/components/docs/PersonaDialog";
import {
  addPageThread,
  defaultPersona,
  getPageThread,
  updateThreadDraft,
} from "@/lib/docs/chat-session";
import { getDoc, getProductMeta } from "@/lib/docs/registry";

export const Route = createFileRoute("/chat/$product/$guide/$slug/$threadId")({
  loader: ({ params }) => {
    const doc = getDoc(params.product, params.guide, params.slug);
    if (!doc) throw notFound();
    return { doc, product: getProductMeta(doc.product) };
  },
  head: ({ loaderData }) => {
    const title = loaderData
      ? `Discuss ${loaderData.doc.frontmatter.title} — ${loaderData.product.name} | Runink`
      : "Documentation chat — Runink";
    const description = loaderData
      ? `Page-scoped conversation about ${loaderData.doc.frontmatter.title} in ${loaderData.product.name} documentation.`
      : "Discuss Runink documentation.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex, nofollow" },
      ],
    };
  },
  component: PageChat,
});

function PageChat() {
  const { doc, product } = Route.useLoaderData();
  const { threadId } = Route.useParams();
  const { session, setSession } = useChatSession();
  const navigate = useNavigate();
  const [personaOpen, setPersonaOpen] = useState(false);
  const thread = getPageThread(session, doc.id, threadId);
  const threads = session.threads.filter((item) => item.pageId === doc.id);
  const persona = session.personas[product.id] ?? defaultPersona(product.id, product.name);
  const hasThread = Boolean(thread);

  useEffect(() => {
    if (personaOpen || !hasThread) return;
    const frame = requestAnimationFrame(() =>
      document.getElementById("page-chat-question")?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [threadId, personaOpen, hasThread]);

  const newConversation = () => {
    const id = crypto.randomUUID();
    setSession((current) => addPageThread(current, doc, id));
    void navigate({
      to: "/chat/$product/$guide/$slug/$threadId",
      params: { product: doc.product, guide: doc.guide, slug: doc.slug, threadId: id },
    });
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon" asChild title="Back to documentation">
            <Link
              to="/$product/$guide/$slug"
              params={{ product: doc.product, guide: doc.guide, slug: doc.slug }}
              aria-label="Back to documentation"
            >
              <ArrowLeft />
            </Link>
          </Button>
          <Link to="/" aria-label="Runink documentation home" className="hidden sm:block">
            <RuninkMark className="h-7 w-6" />
          </Link>
          <div className="min-w-0 border-l border-border pl-3">
            <p className="text-xs text-muted-foreground">{product.name} documentation</p>
            <h1 className="truncate text-sm font-semibold">{doc.frontmatter.title}</h1>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            title="Application agent settings"
            aria-label="Application agent settings"
            onClick={() => setPersonaOpen(true)}
          >
            <Settings2 />
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        <aside className="flex shrink-0 flex-col border-b border-border bg-sidebar p-3 sm:w-60 sm:border-b-0 sm:border-r sm:p-4">
          <div className="mb-4 hidden items-center gap-3 sm:flex">
            {product.logoUrl && (
              <img
                src={product.logoUrl}
                alt={`${product.name} logo`}
                className="h-11 w-11 object-contain"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{persona.name}</p>
              <p className="text-xs text-muted-foreground">{product.name}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-medium text-muted-foreground">Page conversations</h2>
            <Button
              size="icon-sm"
              variant="ghost"
              title="New conversation"
              aria-label="New conversation"
              onClick={newConversation}
            >
              <Plus />
            </Button>
          </div>
          <nav
            aria-label="Page conversations"
            className="mt-2 flex gap-1 overflow-x-auto sm:flex-col sm:overflow-x-hidden sm:overflow-y-auto"
          >
            {threads.map((item) => (
              <div
                key={item.id}
                className={`flex shrink-0 items-center rounded-md ${item.id === threadId ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground"}`}
              >
                <Link
                  to="/chat/$product/$guide/$slug/$threadId"
                  params={{
                    product: doc.product,
                    guide: doc.guide,
                    slug: doc.slug,
                    threadId: item.id,
                  }}
                  aria-current={item.id === threadId ? "page" : undefined}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-sidebar-accent"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </Link>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Delete ${item.title}`}
                  title={`Delete ${item.title}`}
                  onClick={() => {
                    setSession((current) => ({
                      ...current,
                      threads: current.threads.filter(
                        (entry) => entry.id !== item.id || entry.pageId !== doc.id,
                      ),
                    }));
                    if (item.id === threadId) {
                      const next = threads.find((entry) => entry.id !== item.id);
                      if (next)
                        void navigate({
                          to: "/chat/$product/$guide/$slug/$threadId",
                          params: {
                            product: doc.product,
                            guide: doc.guide,
                            slug: doc.slug,
                            threadId: next.id,
                          },
                        });
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </nav>
          <div className="mt-auto hidden border-t border-border pt-4 sm:block">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Session only. Conversations, drafts, and persona changes are cleared on reload.
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full justify-start"
              onClick={() => setPersonaOpen(true)}
            >
              <Cable /> Agent access
            </Button>
          </div>
        </aside>

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="truncate font-medium">{persona.name}</span>
              <span className="shrink-0 rounded-sm bg-tone-warn-wash px-2 py-0.5 text-[11px] text-tone-warn">
                Not connected
              </span>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link
                to="/$product/$guide/$slug"
                params={{ product: doc.product, guide: doc.guide, slug: doc.slug }}
              >
                <BookOpen />
                <span className="hidden md:inline">Source page</span>
              </Link>
            </Button>
          </div>

          {!thread ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
              {product.logoUrl && (
                <img src={product.logoUrl} alt="" className="h-20 w-20 object-contain" />
              )}
              <h2 className="text-xl font-semibold">This conversation is no longer available</h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                Conversations are not saved. A reload, a closed tab, or deleting a thread ends its
                session.
              </p>
              <Button onClick={newConversation}>
                <Plus /> New conversation
              </Button>
            </div>
          ) : (
            <>
              <Conversation key={threadId} className="min-h-0">
                <ConversationContent className="mx-auto h-full max-w-3xl gap-6 px-5 py-8 sm:px-8">
                  {thread.messages.length === 0 ? (
                    <ConversationEmptyState className="px-2">
                      {product.logoUrl && (
                        <img
                          src={product.logoUrl}
                          alt=""
                          className="mb-3 h-24 w-24 object-contain"
                        />
                      )}
                      <h2 className="text-2xl font-semibold">{persona.name}</h2>
                      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                        {doc.frontmatter.title}
                      </p>
                      <span className="mt-3 text-xs text-muted-foreground">
                        {thread.title} · Session only
                      </span>
                    </ConversationEmptyState>
                  ) : (
                    thread.messages.map((message) => (
                      <Message key={message.id} from={message.role}>
                        <MessageContent
                          className={
                            message.role === "user"
                              ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground"
                              : ""
                          }
                        >
                          {message.parts.map((part, index) =>
                            part.type === "text" ? (
                              <MessageResponse key={`${message.id}-${index}`}>
                                {part.text}
                              </MessageResponse>
                            ) : null,
                          )}
                        </MessageContent>
                      </Message>
                    ))
                  )}
                </ConversationContent>
                <ConversationScrollButton aria-label="Scroll to latest message" />
              </Conversation>
              <div className="mx-auto w-full max-w-3xl shrink-0 px-5 pb-5 sm:px-8 sm:pb-6">
                <p
                  role="status"
                  className="mb-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                >
                  <Cable className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Live replies and A2A messaging
                  are not enabled in this build. Drafts stay on this device.
                </p>
                <PromptInput
                  key={threadId}
                  onSubmit={() => {
                    toast.error("Live chat is not connected. Your draft has been kept.");
                  }}
                >
                  <PromptInputTextarea
                    id="page-chat-question"
                    aria-label="Question for this page"
                    placeholder={`Draft a question about ${product.name}…`}
                    maxLength={12000}
                    value={thread.draft}
                    onChange={(event) =>
                      setSession((current) =>
                        updateThreadDraft(current, doc.id, threadId, event.target.value),
                      )
                    }
                  />
                  <PromptInputFooter>
                    <span className="text-[11px] text-muted-foreground">
                      Not saved · Draft only
                    </span>
                    <PromptInputSubmit
                      status="ready"
                      disabled
                      title="Live chat is not connected"
                      aria-label="Send message (not connected)"
                    />
                  </PromptInputFooter>
                </PromptInput>
              </div>
            </>
          )}
        </main>
      </div>
      {personaOpen && (
        <PersonaDialog
          key={product.id}
          product={product}
          open={personaOpen}
          onOpenChange={setPersonaOpen}
        />
      )}
    </div>
  );
}
