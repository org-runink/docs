/**
 * The browser side of the documentation assistant's contract with docsagent.
 *
 * The request and the stream are the ones crates/docsagent/contrib/site/docs-chat.js speaks in
 * river-rs: POST {product, guide, slug, question} with the public site key in
 * X-Runink-Site-Key, and an SSE reply made of `sources`, `reasoning`, `delta`, `error` and `done` frames.
 *
 * Everything here is pure so it can be tested without a network or a DOM.
 */

export interface AskConfig {
  /** The full URL the question is POSTed to. */
  endpoint: string;
  /** The public site key. It is in the bundle by necessity and is not a secret. */
  siteKey: string;
}

export interface Env {
  VITE_ASK_ENDPOINT?: string | undefined;
  VITE_ASK_SITE_KEY?: string | undefined;
  VITE_DOCSAGENT_URL?: string | undefined;
  VITE_DOCS_SITE_KEY?: string | undefined;
}

interface FramePayload {
  sources?: unknown;
  text?: unknown;
  message?: unknown;
  aborted?: unknown;
}

/**
 * Where to send questions, or null when the assistant is not set up.
 *
 * VITE_ASK_ENDPOINT is the full URL (https://<host>/api/ask-doc) and VITE_ASK_SITE_KEY the key.
 * The two older names, VITE_DOCSAGENT_URL (a base URL) and VITE_DOCS_SITE_KEY, are still read so
 * an existing build setting keeps working. Both values are required: an endpoint without a key
 * would be refused by docsagent, so it is treated as not configured instead of failing later.
 */
export function resolveAskConfig(env: Env, pageHostname = ""): AskConfig | null {
  const explicit = env.VITE_ASK_ENDPOINT?.trim();
  const legacyBase = env.VITE_DOCSAGENT_URL?.trim();
  const endpoint = explicit || (legacyBase ? `${legacyBase.replace(/\/+$/, "")}/api/ask-doc` : "");
  const siteKey = (env.VITE_ASK_SITE_KEY ?? env.VITE_DOCS_SITE_KEY ?? "").trim();
  if (!endpoint || !siteKey) return null;
  if (!/^https?:\/\/[^/\s]+/i.test(endpoint)) return null;
  // A loopback endpoint is only ever meaningful on the developer's own machine. If one was baked
  // into a build that is served from a real site (a local .env leaking into a release build),
  // every visitor's browser would try to reach THEIR OWN localhost, so it counts as not set up.
  let host = "";
  try {
    host = new URL(endpoint).hostname;
  } catch {
    return null;
  }
  if (isLoopbackHost(host) && !isLoopbackHost(pageHostname)) return null;
  return { endpoint, siteKey };
}

/** localhost, *.localhost, 127.x.x.x and ::1, with or without the brackets a URL puts on IPv6. */
export function isLoopbackHost(host: string): boolean {
  const h = host.replace(/^\[|\]$/g, "").toLowerCase();
  return h === "localhost" || h.endsWith(".localhost") || h === "::1" || /^127\./.test(h);
}

export type AskFrame =
  | { event: "sources"; sources: unknown[] }
  | { event: "reasoning"; text: string }
  | { event: "delta"; text: string }
  | { event: "error"; message: string }
  | { event: "done"; aborted?: boolean };

/**
 * Split what has arrived so far into complete frames, and return the unfinished tail to carry
 * into the next chunk. `reasoning` frames carry the model's thinking, ahead of the first `delta`; a
 * server that never sends them simply produces none. A frame whose JSON is malformed, or whose event
 * is not one of the five above, is dropped rather than thrown on: one bad frame must not end the answer.
 */
export function parseSseFrames(buffer: string): { frames: AskFrame[]; rest: string } {
  const parts = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = parts.pop() ?? "";
  const frames: AskFrame[] = [];
  for (const part of parts) {
    let event = "";
    let data = "";
    for (const line of part.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data += line.slice(5).trim();
    }
    if (!event || !data) continue;
    let payload: FramePayload;
    try {
      const parsed: unknown = JSON.parse(data);
      if (typeof parsed !== "object" || parsed === null) continue;
      payload = parsed as FramePayload;
    } catch {
      continue;
    }
    if (event === "sources" && Array.isArray(payload.sources)) {
      frames.push({ event, sources: payload.sources });
    } else if (event === "reasoning" && typeof payload.text === "string") {
      frames.push({ event, text: payload.text });
    } else if (event === "delta" && typeof payload.text === "string") {
      frames.push({ event, text: payload.text });
    } else if (event === "error") {
      frames.push({
        event,
        message:
          typeof payload.message === "string" ? payload.message : "Could not generate an answer.",
      });
    } else if (event === "done") {
      frames.push({ event, aborted: payload.aborted === true });
    }
  }
  return { frames, rest };
}

/** The JSON body of a non-stream failure, as docsagent or the PULSE relay sends it. Every field is untrusted. */
export interface AskFailureBody {
  error?: unknown;
  message?: unknown;
  retry_after?: unknown;
}

/**
 * A server message is shown only when it is a short sentence meant for readers: plain text, at most 200
 * characters, no markup, no JSON, no control characters, and not a bare machine code such as `rate_limited`.
 */
export function readableMessage(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!text || text.length > 200) return null;
  if (/[<>{}[\]\u0000-\u001f\u007f]/.test(text)) return null;
  if (/^[a-z][a-z0-9_.-]*$/.test(text)) return null;
  return text;
}

/** Whole seconds to wait, from the body's retry_after or the Retry-After header; 1 to 600, or null. */
export function waitSeconds(bodyValue: unknown, header?: string | null): number | null {
  for (const raw of [bodyValue, header]) {
    const n = typeof raw === "number" ? raw : typeof raw === "string" && /^\d{1,6}$/.test(raw.trim()) ? Number(raw) : NaN;
    if (Number.isFinite(n) && n >= 1) return Math.min(Math.ceil(n), 600);
  }
  return null;
}

/**
 * What to tell the reader when the server answered with an error status instead of a stream.
 * A readable `message` from the server is used for a rate limit or a bad question. The relay's machine
 * codes (`rate_limited`, `bad_request`, `origin`, `method`, `unavailable`) are turned into our own
 * sentences, and a raw code, a status body or JSON is never shown. For a server fault the status is
 * named and nothing from the body is repeated.
 */
export function describeAskFailure(status: number, body?: AskFailureBody | null, retryAfterHeader?: string | null): string {
  const code = typeof body?.error === "string" ? body.error : "";
  const said = readableMessage(body?.message);
  if (status === 429 || code === "rate_limited") {
    if (said) return said;
    const wait = waitSeconds(body?.retry_after, retryAfterHeader);
    return wait
      ? `Too many questions in a short time. Wait ${wait} ${wait === 1 ? "second" : "seconds"} and try again.`
      : "Too many questions in a short time. Wait a minute and try again.";
  }
  if (status === 401 || status === 403 || code === "origin") {
    return "This site is not allowed to use the documentation assistant.";
  }
  if (code === "unavailable" && status >= 500) {
    return "The documentation assistant is not available right now. Please try again later.";
  }
  if (status >= 500) {
    return `The documentation assistant had a problem (status ${status}). Please try again later.`;
  }
  if (status === 400 || status === 404 || status === 405 || status === 413 || status === 415 || status === 422) {
    return said || "The assistant could not answer that question.";
  }
  return said || `The documentation assistant answered with status ${status}.`;
}

/** Shown when the request never got an answer at all (offline, DNS, blocked, certificate). */
export const UNREACHABLE_MESSAGE =
  "The documentation assistant could not be reached. Check your connection and try again.";

/** Shown when the stream broke after it had started. */
export const INTERRUPTED_MESSAGE = "The connection was interrupted while the answer was being written.";

/** Shown instead of a question box when no endpoint is configured. */
export const UNAVAILABLE_MESSAGE = "The documentation assistant is not available yet.";

/**
 * The assistant's address is read at RUNTIME, from a small file served next to index.html
 * (`assistant.json`), so the owner changes it by editing that file: no rebuild. Shape:
 *
 *   { "endpoint": "https://<one of our application hosts>/api/ask-doc", "siteKey": "<public key>" }
 *
 * Both fields are optional. The key is public by design (docsagent pins origins and rate limits
 * it). The build-time VITE_ASK_* values remain as the fallback for any field the file leaves out.
 */
export interface AssistantFile {
  endpoint?: string;
  siteKey?: string;
}

/** https, or http only to a loopback host (a developer's own machine). */
export function isAllowedEndpoint(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol === "https:") return true;
  return url.protocol === "http:" && isLoopbackHost(url.hostname);
}

/**
 * Validate the parsed file. Returns null when the shape is wrong (not an object, a field that is
 * not a string, an endpoint that is not https/loopback) so a bad edit falls back instead of
 * pointing readers' questions somewhere unintended.
 */
export function parseAssistantFile(value: unknown): AssistantFile | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const out: AssistantFile = {};
  for (const key of ["endpoint", "siteKey"] as const) {
    const field = raw[key];
    if (field === undefined || field === null || field === "") continue;
    if (typeof field !== "string") return null;
    out[key] = field.trim();
  }
  if (out.endpoint !== undefined && !isAllowedEndpoint(out.endpoint)) return null;
  return out;
}

/**
 * File first, build-time values for whatever the file does not give. Null (unavailable) unless an
 * endpoint and a key both end up set and pass the same checks as resolveAskConfig.
 */
export async function loadAskConfig(
  env: Env,
  baseUrl: string,
  pageHostname = "",
  fetchFn: typeof fetch = fetch,
): Promise<AskConfig | null> {
  let file: AssistantFile = {};
  try {
    const response = await fetchFn(`${baseUrl}assistant.json`, { cache: "no-cache", credentials: "omit" });
    if (response.ok) file = parseAssistantFile(await response.json()) ?? {};
  } catch {
    // Missing, offline or malformed: the build-time values (if any) are all there is.
  }
  const merged: Env = {
    ...env,
    VITE_ASK_ENDPOINT: file.endpoint || env.VITE_ASK_ENDPOINT,
    VITE_ASK_SITE_KEY: file.siteKey || env.VITE_ASK_SITE_KEY,
  };
  const config = resolveAskConfig(merged, pageHostname);
  return config && isAllowedEndpoint(config.endpoint) ? config : null;
}
