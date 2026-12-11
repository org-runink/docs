import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RuninkAskPanel } from "@/components/docs/RuninkAskPanel";
import { CHAT_ASSISTANTS, PRODUCTS } from "@/lib/docs/registry";
import { runinkEndpoint } from "@/lib/docs/runink-client";

const ASK = "https://assistant.example.test/site-chat/docs/v1/message";

let runinkResponse: () => Response;
const calls: { url: string; init?: RequestInit | undefined }[] = [];

function stub() {
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
    if (String(url).endsWith("assistant.json")) {
      return Promise.resolve(
        new Response(JSON.stringify({ endpoint: ASK, siteKey: "public-test-key" })),
      );
    }
    calls.push({ url: String(url), init });
    return Promise.resolve(runinkResponse());
  });
}

function setReducedMotion(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as never;
}

async function open() {
  render(<RuninkAskPanel onClose={() => {}} />);
  await screen.findByLabelText("Question for the Runink assistant");
}

async function ask(q: string) {
  fireEvent.change(screen.getByLabelText("Question for the Runink assistant"), {
    target: { value: q },
  });
  fireEvent.click(screen.getByRole("button", { name: /^Ask$/ }));
}

describe("chat assistants list", () => {
  it("offers RUNINK first, then every product, without touching PRODUCTS", () => {
    expect(CHAT_ASSISTANTS[0]?.id).toBe("runink");
    expect(CHAT_ASSISTANTS[0]?.tagline).toBe("General questions about Runink");
    expect(CHAT_ASSISTANTS.slice(1).map((a) => a.id)).toEqual(PRODUCTS.map((p) => p.id));
    expect(PRODUCTS.some((p) => (p.id as string) === "runink")).toBe(false);
  });
});

describe("Runink assistant panel", () => {
  beforeEach(() => {
    calls.length = 0;
    runinkResponse = () => new Response(JSON.stringify({ reply: "Hello there, friend. Welcome." }));
    stub();
    setReducedMotion(false);
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("derives the host from the docs endpoint and sends no site key", async () => {
    expect(runinkEndpoint(ASK)).toBe("https://assistant.example.test/site-chat/runink/v1/message");
    await open();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await ask("What is Runink?");
    await vi.waitFor(() => expect(calls.length).toBe(1));
    const call = calls[0]!;
    expect(call.url).toBe("https://assistant.example.test/site-chat/runink/v1/message");
    expect(JSON.stringify(call.init?.headers)).not.toMatch(/site-key/i);
    const body = JSON.parse(String(call.init?.body));
    expect(body.kind).toBe("reception");
    expect(body.messages).toEqual([{ role: "user", content: "What is Runink?" }]);
    expect(call.init?.credentials).toBe("omit");
  });

  it("shows the indicator for at least 1500 ms, then reveals whole words progressively", async () => {
    await open();
    vi.useFakeTimers({ shouldAdvanceTime: false });
    await ask("Hi");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(screen.getByText(/is typing/)).toBeInTheDocument();
    expect(screen.queryByText(/Hello/)).toBeNull();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(screen.queryByText(/is typing/)).toBeNull();
    expect(screen.getByRole("button", { name: "Show full answer" })).toBeInTheDocument();
    expect(document.body.textContent).toContain("Hello");
    expect(document.body.textContent).not.toContain("Welcome");
    for (let i = 0; i < 60; i++)
      await act(async () => {
        await vi.advanceTimersByTimeAsync(100);
      });
    expect(document.body.textContent).toContain("Welcome.");
    expect(screen.queryByRole("button", { name: "Show full answer" })).toBeNull();
  });

  it("Show full answer finishes at once", async () => {
    await open();
    vi.useFakeTimers({ shouldAdvanceTime: false });
    await ask("Hi");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600);
    });
    fireEvent.click(screen.getByRole("button", { name: "Show full answer" }));
    expect(document.body.textContent).toContain("Welcome.");
  });

  it("reduced motion shows the full text after the indicator", async () => {
    setReducedMotion(true);
    await open();
    vi.useFakeTimers({ shouldAdvanceTime: false });
    await ask("Hi");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600);
    });
    expect(document.body.textContent).toContain("Welcome.");
    expect(screen.queryByRole("button", { name: "Show full answer" })).toBeNull();
  });

  it("shows errors at once, without the typing floor", async () => {
    runinkResponse = () => new Response(JSON.stringify({ error: "x" }), { status: 503 });
    await open();
    vi.useFakeTimers({ shouldAdvanceTime: false });
    await ask("Hi");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(screen.getByRole("alert")).toHaveTextContent("not available yet");
  });
});
