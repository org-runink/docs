/**
 * The general Runink assistant, the same one as on runink.org.
 *
 * It lives on the same host as the documentation assistant but on a different path, and it is a
 * different contract: POST {kind: "reception", messages, page, lang} and a JSON {reply} comes
 * back. There is no site key (the service checks the Origin), so none is ever sent here.
 */
import { readableMessage, UNREACHABLE_MESSAGE, waitSeconds } from "./ask-client";

export const RUNINK_PATH = "/site-chat/runink/v1/message";
export const MAX_HISTORY = 20;
export const RUNINK_UNAVAILABLE_MESSAGE = "The Runink assistant is not available yet.";
export const RUNINK_NEUTRAL_MESSAGE =
  "The Runink assistant could not answer that. Please try again.";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

/** The runink endpoint on the host the documentation endpoint points at; null if that is not a URL. */
export function runinkEndpoint(docsEndpoint: string): string | null {
  try {
    return new URL(docsEndpoint).origin + RUNINK_PATH;
  } catch {
    return null;
  }
}

export function describeRuninkFailure(
  status: number,
  body?: { message?: unknown; retry_after?: unknown } | null,
  retryAfterHeader?: string | null,
): string {
  if (status === 503) return RUNINK_UNAVAILABLE_MESSAGE;
  if (status === 429) {
    const wait = waitSeconds(body?.retry_after, retryAfterHeader);
    return wait
      ? `Too many questions in a short time. Wait ${wait} ${wait === 1 ? "second" : "seconds"} and try again.`
      : "Too many questions in a short time. Wait a minute and try again.";
  }
  return readableMessage(body?.message) ?? RUNINK_NEUTRAL_MESSAGE;
}

export type RuninkResult = { ok: true; reply: string } | { ok: false; message: string };

/** Send the conversation (last MAX_HISTORY turns) and return the reply or a sentence for the reader. */
export async function askRunink(
  endpoint: string,
  turns: ChatTurn[],
  page: string,
  signal?: AbortSignal,
  fetchFn: typeof fetch = fetch,
): Promise<RuninkResult> {
  let response: Response;
  try {
    response = await fetchFn(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "reception",
        messages: turns.slice(-MAX_HISTORY),
        page,
        lang: "en",
      }),
      signal: signal ?? null,
      credentials: "omit",
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return {
      ok: false,
      message: UNREACHABLE_MESSAGE.replace("documentation assistant", "Runink assistant"),
    };
  }
  const payload = (await response.json().catch(() => null)) as {
    reply?: unknown;
    message?: unknown;
    retry_after?: unknown;
  } | null;
  if (!response.ok) {
    return {
      ok: false,
      message: describeRuninkFailure(response.status, payload, response.headers.get("Retry-After")),
    };
  }
  const reply = typeof payload?.reply === "string" ? payload.reply.trim() : "";
  return reply ? { ok: true, reply } : { ok: false, message: RUNINK_NEUTRAL_MESSAGE };
}
