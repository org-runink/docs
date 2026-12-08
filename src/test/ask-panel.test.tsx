import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AskGuidePanel } from "@/components/docs/AskGuidePanel";
import { getDoc } from "@/lib/docs/registry";

const doc = getDoc("tidde", "user-guide", "overview")!;

function sse(...frames: string[]): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const f of frames) controller.enqueue(encoder.encode(f));
      controller.close();
    },
  });
  return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

function renderPanel() {
  return render(<AskGuidePanel doc={doc} productName="TIDDE" open variant="window" onClose={() => {}} />);
}

function ask(question: string) {
  fireEvent.change(screen.getByLabelText("Question about this guide"), { target: { value: question } });
  fireEvent.click(screen.getByRole("button", { name: /^Ask$/ }));
}

describe("the documentation assistant panel", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_ASK_ENDPOINT", "");
    vi.stubEnv("VITE_ASK_SITE_KEY", "");
    vi.stubEnv("VITE_DOCSAGENT_URL", "");
    vi.stubEnv("VITE_DOCS_SITE_KEY", "");
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("without an endpoint", () => {
    it("says it is not available yet and offers no question box", () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy);
      renderPanel();
      expect(screen.getByText("The documentation assistant is not available yet.")).toBeInTheDocument();
      expect(screen.queryByLabelText("Question about this guide")).toBeNull();
      expect(screen.queryByRole("button", { name: /^Ask$/ })).toBeNull();
      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  describe("with an endpoint", () => {
    beforeEach(() => {
      vi.stubEnv("VITE_ASK_ENDPOINT", "https://ask.example.test/api/ask-doc");
      vi.stubEnv("VITE_ASK_SITE_KEY", "rnk-docs-test");
    });

    it("posts the question with the site key and no credentials, and streams the answer", async () => {
      const fetchSpy = vi
        .fn()
        .mockResolvedValue(
          sse('event: delta\ndata: {"text":"TIDDE runs "}\n\n', 'event: delta\ndata: {"text":"on your hardware."}\n\n', "event: done\ndata: {}\n\n"),
        );
      vi.stubGlobal("fetch", fetchSpy);
      renderPanel();
      expect(screen.queryByText(/not available yet/)).toBeNull();

      ask("Where does it run?");

      await waitFor(() => expect(screen.getByText(/TIDDE runs on your hardware\./)).toBeInTheDocument());
      const [url, init] = fetchSpy.mock.calls[0] as [
        string,
        RequestInit & { headers: Record<string, string>; body: string },
      ];
      expect(url).toBe("https://ask.example.test/api/ask-doc");
      expect(init.method).toBe("POST");
      expect(init.credentials).toBe("omit");
      expect(init.headers["X-Runink-Site-Key"]).toBe("rnk-docs-test");
      expect(JSON.parse(init.body)).toEqual({
        product: "tidde",
        guide: "user-guide",
        slug: "overview",
        question: "Where does it run?",
      });
    });

    it("stores nothing in the browser", async () => {
      const local = vi.spyOn(Storage.prototype, "setItem");
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(sse('event: delta\ndata: {"text":"ok"}\n\n')));
      renderPanel();
      ask("anything");
      await waitFor(() => expect(screen.getByText("ok")).toBeInTheDocument());
      expect(local).not.toHaveBeenCalled();
      expect(document.cookie).toBe("");
    });

    it("shows a rate limit in plain words", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ error: "Too many questions. Try again in a minute." }), { status: 429 }),
        ),
      );
      renderPanel();
      ask("q");
      expect(await screen.findByRole("alert")).toHaveTextContent("Too many questions. Try again in a minute.");
    });

    it("names the status when the server fails and does not repeat its body", async () => {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("internal trace", { status: 502 })));
      renderPanel();
      ask("q");
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("status 502");
      expect(alert).not.toHaveTextContent("internal trace");
    });

    it("says it could not be reached when the request fails outright", async () => {
      vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
      renderPanel();
      ask("q");
      expect(await screen.findByRole("alert")).toHaveTextContent("could not be reached");
    });

    it("shows an error frame from the stream", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(sse('event: error\ndata: {"message":"The model is busy."}\n\n')),
      );
      renderPanel();
      ask("q");
      expect(await screen.findByRole("alert")).toHaveTextContent("The model is busy.");
    });

    it("offers Stop while streaming and aborts the request", async () => {
      let signal: AbortSignal | undefined;
      vi.stubGlobal(
        "fetch",
        vi.fn().mockImplementation((_url: string, init: RequestInit) => {
          signal = init.signal as AbortSignal;
          // A stream that never ends, until it is aborted.
          const body = new ReadableStream<Uint8Array>({
            start(controller) {
              signal!.addEventListener("abort", () => controller.error(new DOMException("aborted", "AbortError")));
            },
          });
          return Promise.resolve(new Response(body, { status: 200 }));
        }),
      );
      renderPanel();
      ask("long one");
      fireEvent.click(await screen.findByRole("button", { name: /Stop/ }));
      await waitFor(() => expect(signal?.aborted).toBe(true));
      await waitFor(() => expect(screen.getByRole("button", { name: /^Ask$/ })).toBeInTheDocument());
      expect(screen.queryByRole("alert")).toBeNull();
    });

    it("refuses an empty question without calling the server", () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy);
      renderPanel();
      fireEvent.click(screen.getByRole("button", { name: /^Ask$/ }));
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });
});
