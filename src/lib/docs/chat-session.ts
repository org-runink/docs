import type { UIMessage } from "ai";
import type { DocPage, ProductId } from "./types";

export type PersonaTone = "friendly" | "concise" | "technical";

export interface ApplicationPersona {
  name: string;
  tone: PersonaTone;
  instructions: string;
}

export interface PageThread {
  id: string;
  pageId: string;
  title: string;
  draft: string;
  messages: UIMessage[];
}

export interface ChatSession {
  threads: PageThread[];
  personas: Partial<Record<ProductId, ApplicationPersona>>;
}

export function createEmptyChatSession(): ChatSession {
  return { threads: [], personas: {} };
}

const APPLICATION_FOCUS: Record<ProductId, string> = {
  tidde: "Engineering, data governance, autonomous agents, and TIDDE Studio.",
  pulse: "Marketing, growth planning, content, and outreach approvals.",
  face: "Supply-chain operations, claims, digital twins, and sensors.",
  luna: "Personal routines, habits, nutrition, and training.",
  river: "Workstation installation, security, and system administration.",
  runi: "Go packages, integration examples, and library reference.",
  barn: "Application metadata tables, the SQL gateway, migrations, and operating a BARN server.",
};

export function defaultPersona(product: ProductId, name: string): ApplicationPersona {
  return {
    name: `${name} guide`,
    tone: "friendly",
    instructions: `${APPLICATION_FOCUS[product]} Explain clearly, cite the current documentation, and say when an answer is not documented.`,
  };
}

export function addPageThread(session: ChatSession, doc: DocPage, id: string): ChatSession {
  if (session.threads.some((thread) => thread.id === id)) return session;
  return {
    ...session,
    threads: [
      ...session.threads,
      {
        id,
        pageId: doc.id,
        title: `Conversation ${session.threads.filter((thread) => thread.pageId === doc.id).length + 1}`,
        draft: "",
        messages: [],
      },
    ],
  };
}

export function getPageThread(
  session: ChatSession,
  pageId: string,
  threadId: string,
): PageThread | undefined {
  return session.threads.find((thread) => thread.id === threadId && thread.pageId === pageId);
}

export function updateThreadDraft(
  session: ChatSession,
  pageId: string,
  threadId: string,
  draft: string,
): ChatSession {
  return {
    ...session,
    threads: session.threads.map((thread) =>
      thread.id === threadId && thread.pageId === pageId ? { ...thread, draft } : thread,
    ),
  };
}

export function setApplicationPersona(
  session: ChatSession,
  product: ProductId,
  persona: ApplicationPersona,
): ChatSession {
  return { ...session, personas: { ...session.personas, [product]: persona } };
}
