import type { ReactNode } from "react";

/**
 * The frame the assistant sits in: docked in the bottom-right corner, above the round button,
 * on a desktop screen; spanning the width as a bottom sheet on a phone. The panel inside has its
 * own height limit and scrolls itself, so a long answer never pushes the frame off the screen.
 *
 * Both launchers (the one on every documentation page and the one on the home page) use this, so
 * the assistant looks and sits the same wherever it is opened.
 */
export function AssistantWindow({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-2 bottom-20 z-50 sm:inset-x-auto sm:bottom-24 sm:right-5 sm:w-[26rem]">
      {children}
    </div>
  );
}
