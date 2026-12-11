import { describe, expect, it } from "vitest";
import {
  FOLLOW_THRESHOLD_PX,
  isNearBottom,
  PAUSE_MAJOR_MS,
  PAUSE_MINOR_MS,
  tickDelay,
  tokenizeWords,
  TYPING_MIN_MS,
  typingWait,
  WORD_TICK_MS,
} from "@/lib/docs/reveal";

describe("reveal timing", () => {
  it("keeps the agreed constants", () => {
    expect([
      TYPING_MIN_MS,
      WORD_TICK_MS,
      PAUSE_MINOR_MS,
      PAUSE_MAJOR_MS,
      FOLLOW_THRESHOLD_PX,
    ]).toEqual([1500, 40, 160, 320, 48]);
  });

  it("tokenizes whole words and round-trips the text", () => {
    const text = "Hello, world.\n\nSecond  paragraph here";
    const tokens = tokenizeWords(text);
    expect(tokens.join("")).toBe(text);
    for (const t of tokens) expect(t.trim()).not.toMatch(/\s/);
  });

  it("pauses by punctuation", () => {
    expect(tickDelay("word ")).toBe(WORD_TICK_MS);
    expect(tickDelay("word, ")).toBe(WORD_TICK_MS + PAUSE_MINOR_MS);
    expect(tickDelay("word; ")).toBe(WORD_TICK_MS + PAUSE_MINOR_MS);
    expect(tickDelay("word: ")).toBe(WORD_TICK_MS + PAUSE_MINOR_MS);
    expect(tickDelay("end. ")).toBe(WORD_TICK_MS + PAUSE_MAJOR_MS);
    expect(tickDelay("really? ")).toBe(WORD_TICK_MS + PAUSE_MAJOR_MS);
    expect(tickDelay("stop!")).toBe(WORD_TICK_MS + PAUSE_MAJOR_MS);
    expect(tickDelay("para\n\n")).toBe(WORD_TICK_MS + PAUSE_MAJOR_MS);
  });

  it("applies the typing floor only to what is left", () => {
    expect(typingWait(0)).toBe(1500);
    expect(typingWait(1000)).toBe(500);
    expect(typingWait(5000)).toBe(0);
  });

  it("follows only within the threshold of the bottom", () => {
    expect(isNearBottom({ scrollHeight: 1000, scrollTop: 500, clientHeight: 452 })).toBe(true); // 48 away
    expect(isNearBottom({ scrollHeight: 1000, scrollTop: 500, clientHeight: 451 })).toBe(false); // 49 away
  });
});
