/**
 * Progressive reveal: every assistant answer should read like someone replying, not like a block
 * of text that appears. All the timing lives in this one file so it is tuned in one place.
 */

/** Least time the typing indicator is shown before a reply starts, however fast it arrived. */
export const TYPING_MIN_MS = 1500;
/** Time between two words. */
export const WORD_TICK_MS = 40;
/** Extra pause after a word that ends in , ; or : */
export const PAUSE_MINOR_MS = 160;
/** Extra pause after a word that ends in . ! or ?, and after a paragraph break. */
export const PAUSE_MAJOR_MS = 320;
/** The reader is "following" the answer while within this distance of the bottom. */
export const FOLLOW_THRESHOLD_PX = 48;

/**
 * Split text into whole words, each token keeping the whitespace that follows it, so joining any
 * prefix of the list never cuts a word in half and joining all of it gives back the text.
 */
export function tokenizeWords(text: string): string[] {
  return text.match(/\s*\S+\s*/g) ?? [];
}

/** How long to wait after showing this token before showing the next one. */
export function tickDelay(token: string): number {
  const trailing = /\s*$/.exec(token)?.[0] ?? "";
  const word = token.slice(0, token.length - trailing.length);
  const last = word.slice(-1);
  if (/\n\s*\n/.test(trailing) || /[.!?]/.test(last)) return WORD_TICK_MS + PAUSE_MAJOR_MS;
  if (/[,;:]/.test(last)) return WORD_TICK_MS + PAUSE_MINOR_MS;
  return WORD_TICK_MS;
}

/** What is left of the typing floor after `elapsedMs` have already passed. */
export function typingWait(elapsedMs: number): number {
  return Math.max(0, TYPING_MIN_MS - elapsedMs);
}

/** True when the reader is close enough to the bottom that new text should keep it in view. */
export function isNearBottom(
  el: Pick<HTMLElement, "scrollHeight" | "scrollTop" | "clientHeight">,
): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= FOLLOW_THRESHOLD_PX;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}
