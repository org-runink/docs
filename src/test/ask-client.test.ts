import { describe, expect, it } from "vitest";
import {
  describeAskFailure,
  parseSseFrames,
  resolveAskConfig,
} from "@/lib/docs/ask-client";

describe("resolveAskConfig", () => {
  it("is null when nothing is set, so the panel says the assistant is not available", () => {
    expect(resolveAskConfig({})).toBeNull();
  });

  it("needs both the endpoint and the site key", () => {
    expect(resolveAskConfig({ VITE_ASK_ENDPOINT: "https://ask.example.test/api/ask-doc" })).toBeNull();
    expect(resolveAskConfig({ VITE_ASK_SITE_KEY: "rnk-docs-x" })).toBeNull();
    expect(resolveAskConfig({ VITE_ASK_ENDPOINT: "  ", VITE_ASK_SITE_KEY: "rnk-docs-x" })).toBeNull();
  });

  it("uses the full endpoint as given", () => {
    expect(
      resolveAskConfig({
        VITE_ASK_ENDPOINT: "https://ask.example.test/api/ask-doc",
        VITE_ASK_SITE_KEY: "rnk-docs-x",
      }),
    ).toEqual({ endpoint: "https://ask.example.test/api/ask-doc", siteKey: "rnk-docs-x" });
  });

  it("still reads the older base-URL and key names", () => {
    expect(
      resolveAskConfig({
        VITE_DOCSAGENT_URL: "https://ask.example.test/",
        VITE_DOCS_SITE_KEY: "rnk-docs-old",
      }),
    ).toEqual({ endpoint: "https://ask.example.test/api/ask-doc", siteKey: "rnk-docs-old" });
  });

  it("ignores a loopback endpoint on a real site, so a local .env cannot leak into a release", () => {
    const env = { VITE_DOCSAGENT_URL: "http://[::1]:8098", VITE_DOCS_SITE_KEY: "rnk-docs-local" };
    expect(resolveAskConfig(env, "docs.runink.org")).toBeNull();
    expect(resolveAskConfig(env, "")).toBeNull();
    expect(
      resolveAskConfig({ VITE_ASK_ENDPOINT: "http://127.0.0.1:9/api/ask-doc", VITE_ASK_SITE_KEY: "k" }, "org-runink.github.io"),
    ).toBeNull();
    expect(
      resolveAskConfig({ VITE_ASK_ENDPOINT: "http://localhost:9/api/ask-doc", VITE_ASK_SITE_KEY: "k" }, "docs.runink.org"),
    ).toBeNull();
  });

  it("allows a loopback endpoint when the page itself is on loopback", () => {
    const env = { VITE_ASK_ENDPOINT: "http://127.0.0.1:4180/api/ask-doc", VITE_ASK_SITE_KEY: "k" };
    expect(resolveAskConfig(env, "127.0.0.1")).not.toBeNull();
    expect(resolveAskConfig(env, "localhost")).not.toBeNull();
    expect(resolveAskConfig({ ...env, VITE_ASK_ENDPOINT: "http://[::1]:8098/api/ask-doc" }, "[::1]")).not.toBeNull();
  });

  it("refuses an endpoint that is not an http(s) URL", () => {
    expect(resolveAskConfig({ VITE_ASK_ENDPOINT: "ask.example.test", VITE_ASK_SITE_KEY: "k" })).toBeNull();
    expect(resolveAskConfig({ VITE_ASK_ENDPOINT: "javascript:alert(1)", VITE_ASK_SITE_KEY: "k" })).toBeNull();
  });
});

describe("parseSseFrames", () => {
  it("reads the four frames docsagent sends", () => {
    const { frames, rest } = parseSseFrames(
      'event: sources\ndata: {"sources":[{"title":"Overview","path":"/tidde/user-guide/overview","isCurrent":true}]}\n\n' +
        'event: delta\ndata: {"text":"Hello"}\n\n' +
        'event: error\ndata: {"message":"nope"}\n\n' +
        "event: done\ndata: {}\n\n",
    );
    expect(rest).toBe("");
    expect(frames.map((f) => f.event)).toEqual(["sources", "delta", "error", "done"]);
    expect(frames[1]).toEqual({ event: "delta", text: "Hello" });
    expect(frames[2]).toEqual({ event: "error", message: "nope" });
  });

  it("reads a reasoning frame, which a server without reasoning simply never sends", () => {
    const { frames } = parseSseFrames(
      'event: reasoning\ndata: {"text":"The page says "}\n\n' +
        'event: reasoning\ndata: {"text":"it runs locally."}\n\n' +
        'event: delta\ndata: {"text":"Locally."}\n\n' +
        'event: reasoning\ndata: {"text":5}\n\n',
    );
    // The malformed one (text is not a string) is dropped, the rest keep their order.
    expect(frames).toEqual([
      { event: "reasoning", text: "The page says " },
      { event: "reasoning", text: "it runs locally." },
      { event: "delta", text: "Locally." },
    ]);
  });

  it("keeps an unfinished frame for the next chunk", () => {
    const first = parseSseFrames('event: delta\ndata: {"text":"He"}\n\nevent: delta\ndata: {"te');
    expect(first.frames).toEqual([{ event: "delta", text: "He" }]);
    const second = parseSseFrames(first.rest + 'xt":"llo"}\n\n');
    expect(second.frames).toEqual([{ event: "delta", text: "llo" }]);
    expect(second.rest).toBe("");
  });

  it("accepts CRLF line endings", () => {
    const { frames } = parseSseFrames('event: delta\r\ndata: {"text":"x"}\r\n\r\n');
    expect(frames).toEqual([{ event: "delta", text: "x" }]);
  });

  it("drops a malformed or unknown frame instead of ending the answer", () => {
    const { frames } = parseSseFrames(
      "event: delta\ndata: {not json}\n\n" +
        'event: mystery\ndata: {"a":1}\n\n' +
        'event: delta\ndata: {"text":42}\n\n' +
        'event: delta\ndata: {"text":"ok"}\n\n',
    );
    expect(frames).toEqual([{ event: "delta", text: "ok" }]);
  });

  it("marks an aborted done frame", () => {
    expect(parseSseFrames('event: done\ndata: {"aborted":true}\n\n').frames).toEqual([
      { event: "done", aborted: true },
    ]);
  });
});

describe("describeAskFailure", () => {
  it("passes on a readable server message for a rate limit or a bad question (docsagent's own shape)", () => {
    expect(describeAskFailure(429, { message: "Slow down: 20 questions a minute." })).toBe(
      "Slow down: 20 questions a minute.",
    );
    expect(describeAskFailure(400, { message: "Keep your question under 1000 characters." })).toBe(
      "Keep your question under 1000 characters.",
    );
  });

  it("has plain wording when the server gave none", () => {
    expect(describeAskFailure(429)).toMatch(/Too many questions/);
    expect(describeAskFailure(404)).toMatch(/could not answer/);
    expect(describeAskFailure(429, null)).toBe("Too many questions in a short time. Wait a minute and try again.");
  });

  it("says the site is not allowed for 401, 403 and the origin code, and does not echo the body", () => {
    expect(describeAskFailure(403, { message: "secret internal detail" })).toBe(
      "This site is not allowed to use the documentation assistant.",
    );
    expect(describeAskFailure(403, { error: "origin" })).toBe(
      "This site is not allowed to use the documentation assistant.",
    );
    expect(describeAskFailure(403, { message: "not allowed" })).toMatch(/not allowed to use/);
    expect(describeAskFailure(401)).toMatch(/not allowed/);
  });

  it("names the status for a server fault and does not repeat its body", () => {
    const msg = describeAskFailure(503, { message: "stack trace at /srv/docsagent" });
    expect(msg).toMatch(/status 503/);
    expect(msg).not.toMatch(/stack trace/);
    expect(describeAskFailure(500, { error: "boom_internal" })).toMatch(/status 500/);
  });

  describe("the PULSE relay's machine codes", () => {
    it("rate_limited: waits N seconds from retry_after, then from the Retry-After header", () => {
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: 30 })).toBe(
        "Too many questions in a short time. Wait 30 seconds and try again.",
      );
      expect(describeAskFailure(429, { error: "rate_limited" }, "45")).toBe(
        "Too many questions in a short time. Wait 45 seconds and try again.",
      );
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: "7" })).toMatch(/Wait 7 seconds/);
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: 1 })).toMatch(/Wait 1 second and/);
    });

    it("rate_limited: caps the wait at 600 and ignores nonsense", () => {
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: 99999 })).toMatch(/Wait 600 seconds/);
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: -5 }, "abc")).toBe(
        "Too many questions in a short time. Wait a minute and try again.",
      );
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: 0 }, "Wed, 21 Oct 2026 07:28:00 GMT")).toMatch(
        /Wait a minute/,
      );
    });

    it("rate_limited: a readable message from the relay wins, a bare code never shows", () => {
      expect(describeAskFailure(429, { error: "rate_limited", retry_after: 30, message: "Please wait a moment." })).toBe(
        "Please wait a moment.",
      );
      const msg = describeAskFailure(429, { error: "rate_limited", message: "rate_limited" });
      expect(msg).not.toMatch(/rate_limited/);
      expect(msg).toMatch(/Too many questions/);
    });

    it("bad_request, method, 413 and 415 become one plain sentence and never show the code", () => {
      for (const status of [400, 405, 413, 415]) {
        const code = status === 405 ? "method" : "bad_request";
        const msg = describeAskFailure(status, { error: code });
        expect(msg).toBe("The assistant could not answer that question.");
        expect(msg).not.toMatch(/bad_request|method/);
      }
    });

    it("unavailable (503) says so in our words", () => {
      expect(describeAskFailure(503, { error: "unavailable" })).toBe(
        "The documentation assistant is not available right now. Please try again later.",
      );
    });

    it("an unknown code falls to the generic status sentence, never the code", () => {
      const msg = describeAskFailure(418, { error: "teapot_error" });
      expect(msg).toBe("The documentation assistant answered with status 418.");
      expect(msg).not.toMatch(/teapot/);
    });
  });

  describe("a server message that is not safe to show", () => {
    it("is dropped when it is HTML, JSON, over 200 characters, has control characters, or is not a string", () => {
      const generic400 = "The assistant could not answer that question.";
      expect(describeAskFailure(400, { message: "<b>bad</b> request" })).toBe(generic400);
      expect(describeAskFailure(400, { message: '{"error":"bad_request"}' })).toBe(generic400);
      expect(describeAskFailure(400, { message: "[object Object]" })).toBe(generic400);
      expect(describeAskFailure(400, { message: "x".repeat(201) })).toBe(generic400);
      expect(describeAskFailure(400, { message: "line one\nline two" })).toBe(generic400);
      expect(describeAskFailure(400, { message: "ok\u0007" })).toBe(generic400);
      expect(describeAskFailure(400, { message: 42 })).toBe(generic400);
      expect(describeAskFailure(400, { message: "   " })).toBe(generic400);
    });

    it("keeps a message of exactly 200 characters", () => {
      const text = `${"a".repeat(100)} ${"b".repeat(99)}`;
      expect(text).toHaveLength(200);
      expect(describeAskFailure(400, { message: text })).toBe(text);
    });
  });
});

import { isAllowedEndpoint, loadAskConfig, parseAssistantFile } from "@/lib/docs/ask-client";

describe("assistant.json (runtime configuration)", () => {
  it("accepts an empty file, one field, or both, and ignores empty strings", () => {
    expect(parseAssistantFile({})).toEqual({});
    expect(parseAssistantFile({ siteKey: "k" })).toEqual({ siteKey: "k" });
    expect(parseAssistantFile({ endpoint: "https://apps.example.test/api/ask-doc", siteKey: "k" })).toEqual({
      endpoint: "https://apps.example.test/api/ask-doc",
      siteKey: "k",
    });
    expect(parseAssistantFile({ endpoint: "", siteKey: "" })).toEqual({});
  });

  it("rejects the wrong shape", () => {
    expect(parseAssistantFile(null)).toBeNull();
    expect(parseAssistantFile([])).toBeNull();
    expect(parseAssistantFile("https://x.test")).toBeNull();
    expect(parseAssistantFile({ endpoint: 5 })).toBeNull();
    expect(parseAssistantFile({ siteKey: { k: 1 } })).toBeNull();
  });

  it("refuses non-https endpoints except loopback", () => {
    expect(isAllowedEndpoint("https://apps.example.test/api/ask-doc")).toBe(true);
    expect(isAllowedEndpoint("http://localhost:4180/api/ask-doc")).toBe(true);
    expect(isAllowedEndpoint("http://127.0.0.1:4180/api/ask-doc")).toBe(true);
    expect(isAllowedEndpoint("http://apps.example.test/api/ask-doc")).toBe(false);
    expect(isAllowedEndpoint("javascript:alert(1)")).toBe(false);
    expect(isAllowedEndpoint("/api/ask-doc")).toBe(false);
    expect(parseAssistantFile({ endpoint: "http://apps.example.test/x" })).toBeNull();
  });

  it("takes the file first, falls back to build values, and is null when neither gives both", async () => {
    const file = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status });
    const env = { VITE_ASK_ENDPOINT: "https://env.example.test/a", VITE_ASK_SITE_KEY: "env-key" };
    expect(await loadAskConfig({}, "/docs/", "", file({ endpoint: "https://f.example.test/a", siteKey: "fk" }))).toEqual({
      endpoint: "https://f.example.test/a",
      siteKey: "fk",
    });
    expect(await loadAskConfig(env, "/docs/", "", file({ siteKey: "fk" }))).toEqual({
      endpoint: "https://env.example.test/a",
      siteKey: "fk",
    });
    expect(await loadAskConfig(env, "/docs/", "", file({}, 404))).toEqual({ endpoint: "https://env.example.test/a", siteKey: "env-key" });
    expect(await loadAskConfig(env, "/docs/", "", (async () => { throw new TypeError("offline"); }) as typeof fetch)).not.toBeNull();
    expect(await loadAskConfig({}, "/docs/", "", file({}))).toBeNull();
    expect(await loadAskConfig({}, "/docs/", "", file({ endpoint: "https://f.example.test/a" }))).toBeNull();
  });
});
