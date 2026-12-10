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

// assistant.json is the runtime source of the endpoint; a test fetch answers it 404 unless it is
// given content, and every other URL goes to the handler under test.
let assistantFile: Response | null = null;
function stubFetch(handler: ReturnType<typeof vi.fn>) {
  vi.stubGlobal("fetch", (url: string, init?: RequestInit) =>
    String(url).endsWith("assistant.json")
      ? Promise.resolve(assistantFile ?? new Response("", { status: 404 }))
      : handler(url, init),
  );
  return handler;
}

async function renderPanel() {
  const view = render(<AskGuidePanel doc={doc} productName="TIDDE" open variant="window" onClose={() => {}} />);
  await waitFor(() =>
    expect(
      screen.queryByLabelText("Question about this guide") ?? screen.queryByText(/not available yet/),
    ).not.toBeNull(),
  );
  return view;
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
    assistantFile = null;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("without an endpoint", () => {
    it("says it is not available yet and offers no question box", async () => {
      const fetchSpy = stubFetch(vi.fn());
      await renderPanel();
      expect(screen.getByText("The documentation assistant is not available yet.")).toBeInTheDocument();
      expect(screen.queryByLabelText("Question about this guide")).toBeNull();
      expect(screen.queryByRole("button", { name: /^Ask$/ })).toBeNull();
      expect(fetchSpy).not.toHaveBeenCalled();
    });
  });

  describe("with the runtime assistant.json", () => {
    it("reads endpoint and key from the file when the build set none, with no rebuild", async () => {
      assistantFile = new Response(JSON.stringify({ endpoint: "https://apps.example.test/api/ask-doc", siteKey: "rnk-file" }));
      const ask_ = stubFetch(vi.fn().mockResolvedValue(sse('event: delta\ndata: {"text":"ok"}\n\n')));
      await renderPanel();
      ask("q");
      await waitFor(() => expect(screen.getByText("ok")).toBeInTheDocument());
      const [url, init] = ask_.mock.calls[0] as [string, { headers: Record<string, string> }];
      expect(url).toBe("https://apps.example.test/api/ask-doc");
      expect(init.headers["X-Runink-Site-Key"]).toBe("rnk-file");
    });

    it("stays unavailable when the file names a non-https endpoint", async () => {
      assistantFile = new Response(JSON.stringify({ endpoint: "http://apps.example.test/api/ask-doc", siteKey: "k" }));
      stubFetch(vi.fn());
      await renderPanel();
      expect(screen.getByText("The documentation assistant is not available yet.")).toBeInTheDocument();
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
      stubFetch(fetchSpy);
      await renderPanel();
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
      stubFetch(vi.fn().mockResolvedValue(sse('event: delta\ndata: {"text":"ok"}\n\n')));
      await renderPanel();
      ask("anything");
      await waitFor(() => expect(screen.getByText("ok")).toBeInTheDocument());
      expect(local).not.toHaveBeenCalled();
      expect(document.cookie).toBe("");
    });

    it("shows a rate limit in plain words", async () => {
      stubFetch(
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ message: "Too many questions. Try again in a minute." }), { status: 429 }),
        ),
      );
      await renderPanel();
      ask("q");
      expect(await screen.findByRole("alert")).toHaveTextContent("Too many questions. Try again in a minute.");
    });

    it("turns the relay's rate_limited code into a sentence with the wait", async () => {
      stubFetch(
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ error: "rate_limited", retry_after: 30 }), {
            status: 429,
            headers: { "Retry-After": "30" },
          }),
        ),
      );
      await renderPanel();
      ask("q");
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Wait 30 seconds and try again.");
      expect(alert).not.toHaveTextContent("rate_limited");
    });

    it("never shows the relay's bad_request or origin codes", async () => {
      stubFetch(vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "bad_request" }), { status: 400 })));
      await renderPanel();
      ask("q");
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("The assistant could not answer that question.");
      expect(alert).not.toHaveTextContent("bad_request");
    });

    it("names the status when the server fails and does not repeat its body", async () => {
      stubFetch(vi.fn().mockResolvedValue(new Response("internal trace", { status: 502 })));
      await renderPanel();
      ask("q");
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("status 502");
      expect(alert).not.toHaveTextContent("internal trace");
    });

    it("says it could not be reached when the request fails outright", async () => {
      stubFetch(vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
      await renderPanel();
      ask("q");
      expect(await screen.findByRole("alert")).toHaveTextContent("could not be reached");
    });

    it("shows an error frame from the stream", async () => {
      stubFetch(
        vi.fn().mockResolvedValue(sse('event: error\ndata: {"message":"The model is busy."}\n\n')),
      );
      await renderPanel();
      ask("q");
      expect(await screen.findByRole("alert")).toHaveTextContent("The model is busy.");
    });

    it("offers Stop while streaming and aborts the request", async () => {
      let signal: AbortSignal | undefined;
      stubFetch(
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
      await renderPanel();
      ask("long one");
      fireEvent.click(await screen.findByRole("button", { name: /Stop/ }));
      await waitFor(() => expect(signal?.aborted).toBe(true));
      await waitFor(() => expect(screen.getByRole("button", { name: /^Ask$/ })).toBeInTheDocument());
      expect(screen.queryByRole("alert")).toBeNull();
    });

    it("refuses an empty question without calling the server", async () => {
      const fetchSpy = vi.fn();
      stubFetch(fetchSpy);
      await renderPanel();
      fireEvent.click(screen.getByRole("button", { name: /^Ask$/ }));
      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(fetchSpy).not.toHaveBeenCalled();
    });
    describe("reasoning", () => {
      // A stream the test pushes into, so it can look at the panel between two frames.
      function liveStream() {
        const encoder = new TextEncoder();
        let controller!: ReadableStreamDefaultController<Uint8Array>;
        const body = new ReadableStream<Uint8Array>({
          start(c) {
            controller = c;
          },
        });
        return {
          response: new Response(body, { status: 200 }),
          push: (frame: string) => controller.enqueue(encoder.encode(frame)),
          end: () => controller.close(),
        };
      }

      it("streams the reasoning open, then folds it when the answer starts, and lets the reader reopen it", async () => {
        const live = liveStream();
        stubFetch(vi.fn().mockResolvedValue(live.response));
        await renderPanel();
        ask("Where does it run?");

        live.push('event: reasoning\ndata: {"text":"Checking the overview. "}\n\n');
        const toggle = await screen.findByRole("button", { name: /Reasoning/ });
        await waitFor(() => expect(screen.getByText(/Checking the overview\./)).toBeVisible());
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        const region = screen.getByText(/Checking the overview\./);
        expect(region).toHaveAttribute("aria-live", "polite");
        expect(toggle).toHaveAttribute("aria-controls", region.id);

        live.push('event: reasoning\ndata: {"text":"It runs on your hardware."}\n\n');
        await waitFor(() =>
          expect(region).toHaveTextContent("Checking the overview. It runs on your hardware."),
        );

        live.push('event: delta\ndata: {"text":"On your hardware."}\n\n');
        await waitFor(() => expect(screen.getByText("On your hardware.")).toBeInTheDocument());
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(region).not.toBeVisible();

        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(region).toBeVisible();
        live.end();
      });

      it("keeps the reader's choice: a block they folded stays folded while more reasoning arrives", async () => {
        const live = liveStream();
        stubFetch(vi.fn().mockResolvedValue(live.response));
        await renderPanel();
        ask("q");
        live.push('event: reasoning\ndata: {"text":"one "}\n\n');
        const toggle = await screen.findByRole("button", { name: /Reasoning/ });
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        live.push('event: reasoning\ndata: {"text":"two"}\n\n');
        await waitFor(() =>
          expect(screen.getByRole("button", { name: /Reasoning/ })).toBeInTheDocument(),
        );
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        live.end();
      });

      it("shows no reasoning block when the server sends none", async () => {
        stubFetch(
          vi
            .fn()
            .mockResolvedValue(
              sse('event: delta\ndata: {"text":"Plain answer."}\n\n', "event: done\ndata: {}\n\n"),
            ),
        );
        await renderPanel();
        ask("q");
        await waitFor(() => expect(screen.getByText("Plain answer.")).toBeInTheDocument());
        expect(screen.queryByRole("button", { name: /Reasoning/ })).toBeNull();
      });

      it("clears the reasoning when a new question is asked", async () => {
        const fetchSpy = vi
          .fn()
          .mockResolvedValueOnce(
            sse(
              'event: reasoning\ndata: {"text":"first thought"}\n\n',
              'event: delta\ndata: {"text":"A1"}\n\n',
              "event: done\ndata: {}\n\n",
            ),
          )
          .mockResolvedValueOnce(
            sse('event: delta\ndata: {"text":"A2"}\n\n', "event: done\ndata: {}\n\n"),
          );
        stubFetch(fetchSpy);
        await renderPanel();
        ask("one");
        await waitFor(() => expect(screen.getByText("A1")).toBeInTheDocument());
        expect(screen.getByRole("button", { name: /Reasoning/ })).toBeInTheDocument();
        ask("two");
        await waitFor(() => expect(screen.getByText("A2")).toBeInTheDocument());
        expect(screen.queryByRole("button", { name: /Reasoning/ })).toBeNull();
        expect(screen.queryByText("first thought")).toBeNull();
      });

      it("ignores reasoning that arrives after the answer has started", async () => {
        const live = liveStream();
        stubFetch(vi.fn().mockResolvedValue(live.response));
        await renderPanel();
        ask("q");
        live.push('event: reasoning\ndata: {"text":"early"}\n\n');
        live.push('event: delta\ndata: {"text":"Answer."}\n\n');
        await waitFor(() => expect(screen.getByText("Answer.")).toBeInTheDocument());
        live.push('event: reasoning\ndata: {"text":" LATE"}\n\n');
        live.push('event: delta\ndata: {"text":" More."}\n\n');
        await waitFor(() => expect(screen.getByText(/Answer\. More\./)).toBeInTheDocument());
        expect(screen.getByText("early")).toBeInTheDocument();
        expect(screen.queryByText(/LATE/)).toBeNull();
        live.end();
      });

      it("works in the inline variant too", async () => {
        stubFetch(
          vi
            .fn()
            .mockResolvedValue(
              sse(
                'event: reasoning\ndata: {"text":"inline thought"}\n\n',
                'event: delta\ndata: {"text":"Done."}\n\n',
                "event: done\ndata: {}\n\n",
              ),
            ),
        );
        render(
          <AskGuidePanel doc={doc} productName="TIDDE" open variant="inline" onClose={() => {}} />,
        );
        await screen.findByLabelText("Question about this guide");
        ask("q");
        await waitFor(() => expect(screen.getByText("Done.")).toBeInTheDocument());
        expect(screen.getByRole("button", { name: /Reasoning/ })).toHaveAttribute(
          "aria-expanded",
          "false",
        );
      });
    });
  });
});
