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
  it("passes on docsagent's own reader-facing message for a rate limit or a bad question", () => {
    expect(describeAskFailure(429, "Slow down: 20 questions a minute.")).toBe("Slow down: 20 questions a minute.");
    expect(describeAskFailure(400, "Keep your question under 1000 characters.")).toBe(
      "Keep your question under 1000 characters.",
    );
  });

  it("has plain wording when the server gave none", () => {
    expect(describeAskFailure(429)).toMatch(/Too many questions/);
    expect(describeAskFailure(404)).toMatch(/could not answer/);
  });

  it("says the site is not allowed for 401 and 403, and does not echo the body", () => {
    expect(describeAskFailure(403, "secret internal detail")).toBe(
      "This site is not allowed to use the documentation assistant.",
    );
    expect(describeAskFailure(401)).toMatch(/not allowed/);
  });

  it("names the status for a server fault and does not repeat its body", () => {
    const msg = describeAskFailure(503, "stack trace at /srv/docsagent");
    expect(msg).toMatch(/status 503/);
    expect(msg).not.toMatch(/stack trace/);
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
