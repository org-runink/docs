// SPDX-License-Identifier: LicenseRef-Runink-Proprietary
// SPDX-FileCopyrightText: 2026 Runink

/**
 * Analytics, on our terms.
 *
 * This replaces the generator's `window.__lovableEvents.track`, which reported what readers did
 * to a third party's telemetry, with the analytics the cookie banner actually declares.
 *
 * HARD GATE, NOT CONSENT MODE. Google's own pattern is to load gtag immediately with
 * `analytics_storage: denied` and flip it later. That still sends cookieless pings -- and the
 * reader's IP address -- to Google before anyone has said yes. So nothing is loaded here until
 * the reader grants analytics, which is what our banner promises. Consent-mode signals are still
 * sent after loading, so `applySignals` in lib/consent keeps working and a later refusal is
 * honoured by Google as well as by us.
 *
 * The existing consent module decides, not this one: it already handles Global Privacy Control,
 * regional defaults and the reader changing their mind. Anything measured here is gated on its
 * answer, never on a cached copy of it.
 *
 * No identifier, no page content, and never a reader's question, is sent. An event name and a
 * product id is the most any caller should pass.
 */

import { onConsentChange, readChoice } from "@/lib/consent";

type Props = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function allowed(): boolean {
  return readChoice("analytics") === "granted";
}

let loaded = false;

/** Loads gtag once, after a yes. */
function load(measurementId: string): void {
  if (loaded || typeof window === "undefined" || !measurementId) return;
  loaded = true;

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };

  // Denied first, then granted for analytics only: if the script is slow, nothing is assumed
  // in the meantime, and advertising storage is never granted at all.
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  window.gtag("consent", "update", { analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { anonymize_ip: true });

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(s);
}

/** Removes what Google set, so changing your mind actually takes the cookies away. */
function clearCookies(): void {
  if (typeof document === "undefined") return;
  const host = location.hostname;
  const domains = [host, `.${host}`];
  const bare = host.split(".").slice(-2).join(".");
  if (bare !== host) domains.push(`.${bare}`);
  for (const entry of document.cookie.split(";")) {
    const name = entry.split("=")[0]?.trim();
    if (!name || (!name.startsWith("_ga") && !name.startsWith("_gid"))) continue;
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${d}`;
    }
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

/**
 * Starts analytics, and keeps it in step with the reader's choice. Returns the unsubscribe
 * function so a root component can clean up.
 */
export function initAnalytics(measurementId: string): () => void {
  if (typeof window === "undefined" || !measurementId) return () => {};

  const sync = () => {
    if (allowed()) {
      load(measurementId);
      window.gtag?.("consent", "update", { analytics_storage: "granted" });
    } else {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      clearCookies();
    }
  };

  sync();
  return onConsentChange(sync);
}

export function track(event: string, props?: Props): void {
  if (typeof window === "undefined") return;
  if (!allowed()) return;
  window.gtag?.("event", event, props ?? {});
}
