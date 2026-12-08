import { describe, expect, it } from "vitest";
import { buildGuideQuestionContext, validateGuideQuestion } from "@/lib/docs/ask-context";

describe("in-app guide Q&A context and validation", () => {
  it("rejects empty and overly long questions", () => {
    expect(validateGuideQuestion("   ").ok).toBe(false);
    expect(validateGuideQuestion("x".repeat(1001)).ok).toBe(false);
    expect(validateGuideQuestion("How does TIDDE isolate traffic?")).toEqual({
      ok: true,
      question: "How does TIDDE isolate traffic?",
    });
  });

  it("places the current guide first and scopes related citations to the same product", () => {
    const ctx = buildGuideQuestionContext(
      "tidde",
      "developer-guide",
      "architecture",
      "How do runners and trust boundaries work?",
    );
    expect(ctx).not.toBeNull();
    expect(ctx!.sources[0]).toMatchObject({
      path: "/tidde/developer-guide/architecture",
      isCurrent: true,
    });
    for (const src of ctx!.sources) {
      expect(src.path.startsWith("/tidde/")).toBe(true);
    }
  });

  it("returns null for unknown documentation pages", () => {
    expect(buildGuideQuestionContext("tidde", "user-guide", "does-not-exist", "hello")).toBeNull();
  });
});