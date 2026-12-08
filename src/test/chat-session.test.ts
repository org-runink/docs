import { describe, expect, it } from "vitest";
import {
  addPageThread,
  createEmptyChatSession,
  defaultPersona,
  getPageThread,
  setApplicationPersona,
  updateThreadDraft,
} from "@/lib/docs/chat-session";
import type { DocPage } from "@/lib/docs/types";

function page(product: "tidde" | "pulse", slug = "overview"): DocPage {
  return {
    id: `${product}/user-guide/${slug}`,
    product,
    guide: "user-guide",
    slug,
    rawMarkdown: "# Overview",
    body: "# Overview",
    headings: [],
    rawPath: `/raw/${product}/user-guide/${slug}.md`,
    frontmatter: {
      title: "Overview",
      description: "Overview",
      type: "guide",
      tags: [],
      okfVersion: "0.3",
      updated: "2026-12-02",
      product,
      guide: "user-guide",
      order: 0,
      related: [],
    },
  };
}

describe("Session-only page conversations", () => {
  it("keeps separate threads and drafts on the same page", () => {
    const doc = page("tidde");
    let session = addPageThread(createEmptyChatSession(), doc, "first");
    session = addPageThread(session, doc, "second");
    session = updateThreadDraft(session, doc.id, "first", "Explain TIDDE Studio");
    expect(session.threads).toHaveLength(2);
    expect(getPageThread(session, doc.id, "first")?.draft).toBe("Explain TIDDE Studio");
    expect(getPageThread(session, doc.id, "second")?.draft).toBe("");
  });

  it("never reads or updates another page's thread", () => {
    const doc = page("tidde");
    let session = addPageThread(createEmptyChatSession(), doc, "first");
    session = updateThreadDraft(session, page("pulse").id, "first", "Wrong application");
    expect(getPageThread(session, page("pulse").id, "first")).toBeUndefined();
    expect(getPageThread(session, page("tidde", "studio").id, "first")).toBeUndefined();
    expect(getPageThread(session, doc.id, "first")?.draft).toBe("");
  });

  it("starts a fresh session with no saved conversations or personas", () => {
    const old = addPageThread(createEmptyChatSession(), page("tidde"), "first");
    const configured = setApplicationPersona(old, "tidde", {
      name: "Engineering guide",
      tone: "technical",
      instructions: "Cite examples.",
    });
    expect(configured.threads).toHaveLength(1);
    expect(createEmptyChatSession()).toEqual({ threads: [], personas: {} });
  });

  it("keeps application persona overrides isolated", () => {
    const persona = {
      name: "Engineering guide",
      tone: "technical",
      instructions: "Cite examples.",
    } as const;
    const session = setApplicationPersona(createEmptyChatSession(), "tidde", persona);
    expect(session.personas.tidde).toEqual(persona);
    expect(session.personas.pulse).toBeUndefined();
    expect(defaultPersona("pulse", "PULSE").name).toBe("PULSE guide");
  });

  it("does not duplicate a thread during repeated initialization", () => {
    const doc = page("tidde");
    const session = addPageThread(createEmptyChatSession(), doc, "first");
    expect(addPageThread(session, doc, "first").threads).toHaveLength(1);
  });
});
