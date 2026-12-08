// SPDX-License-Identifier: LicenseRef-Runink-Proprietary
// SPDX-FileCopyrightText: 2026 Runink

/**
 * Where a crash in the documentation site goes.
 *
 * It goes to the browser console, and nowhere else. This replaces the generator's error
 * reporting, which handed every exception -- message, stack and the page it happened on -- to a
 * third party's telemetry endpoint. A documentation site does not need to tell anyone outside
 * our own infrastructure that a reader hit a bug.
 *
 * If we later want crashes collected, they go to something we run, and this is the one place to
 * change.
 */

export type ErrorContext = Record<string, unknown>;

export function reportError(error: unknown, context?: ErrorContext): void {
  if (typeof console === "undefined") return;
  if (context && Object.keys(context).length > 0) {
    console.error("[docs]", error, context);
  } else {
    console.error("[docs]", error);
  }
}
