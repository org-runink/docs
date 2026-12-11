import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { isNearBottom } from "@/lib/docs/reveal";

/**
 * Keep a growing scroll container pinned to its bottom, but only for a reader who is already
 * there (within FOLLOW_THRESHOLD_PX). Scrolling up to read stops the following until they come
 * back down. `trigger` is whatever changes when content grows. A container that does not scroll
 * (the inline card, where the page scrolls) is left alone.
 */
export function useFollowBottom(
  ref: RefObject<HTMLElement | null>,
  trigger: unknown,
  attached: boolean,
): () => void {
  const following = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!attached || !el) return;
    const onScroll = () => {
      following.current = isNearBottom(el);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [ref, attached]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!attached || !el || !following.current) return;
    if (el.scrollHeight <= el.clientHeight) return;
    el.scrollTop = el.scrollHeight;
  }, [ref, trigger, attached]);

  /** Call when a new question starts: the reader is, by asking, at the bottom. */
  return useCallback(() => {
    following.current = true;
  }, []);
}
