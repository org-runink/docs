#!/bin/sh
# SPDX-License-Identifier: LicenseRef-Runink-Proprietary
# SPDX-FileCopyrightText: 2026 Runink
#
# Run after the prerender: scans dist/client for third-party hosts.
#  - A font host in any HTML or CSS file FAILS the build (fonts are self-hosted from /fonts/; a request
#    to Google at page load sends the reader's IP address before a consent choice).
#  - Hosts a page asks the browser to LOAD (<link>, <script src>, <img>, <iframe>, <source>, CSS url() and
#    @import to an http(s) host) are listed with their consent state. Hosts that appear only as <a href> or
#    in text are documentation content (a click, not a request) and are only counted.
#  - The JavaScript is checked against a watch-list of analytics and tracking hosts, with the consent state.
# Usage: scan-third-party.sh [<dist-dir>]
set -eu
dist=${1:-dist/client}
[ -d "$dist" ] || { echo "scan-third-party: $dist is not a directory" >&2; exit 2; }
fonts='fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.adobe\.com|use\.fontawesome\.com|kit\.fontawesome\.com|fonts\.bunny\.net'
if grep -rlE "$fonts" --include='*.html' --include='*.css' "$dist"; then
  echo "scan-third-party: FAIL, a third-party font host is referenced in the built HTML/CSS above" >&2
  exit 1
fi
own='docs\.runink\.org|org-runink\.github\.io|runink\.org|www\.w3\.org|schema\.org|www\.sitemaps\.org|localhost|127\.0\.0\.1'
note() {
  case "$1" in
    www.googletagmanager.com) echo "Google gtag: loaded only after the reader grants analytics (src/lib/analytics.ts), never at page load" ;;
    *) echo "UNKNOWN: review" ;;
  esac
}
hostof() { sed -E 's#^[^"(]*["(]?https?://([A-Za-z0-9.-]+).*#\1#'; }
load=$( { grep -rhoE '<(link|script|img|iframe|source|video|audio|embed|object)[^>]*(src|href|srcset|data)="https?://[^"]+"' --include='*.html' "$dist" || true
          grep -rhoE 'url\(["]?https?://[^)]+\)|@import[^;]*https?://[^;)]+' --include='*.css' "$dist" || true; } \
        | grep -oE 'https?://[A-Za-z0-9.-]+' | sed 's#^https\?://##' | grep -vE "^($own)\$" | LC_ALL=C sort | uniq -c | sort -rn || true)
echo "third-party hosts loaded by the built HTML/CSS at page load:"
if [ -n "$load" ]; then echo "$load" | while read -r n h; do echo "  $h ($n): $(note "$h")"; done; else echo "  none"; fi
links=$(grep -rhoE '<a [^>]*href="https?://[^"]+"' --include='*.html' "$dist" | grep -oE 'https?://[A-Za-z0-9.-]+' | sed 's#^https\?://##' | grep -vE "^($own)\$" | LC_ALL=C sort -u | wc -l | tr -d ' ')
echo "outbound <a href> hosts (documentation links, a click not a request): $links distinct"
watch='googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|facebook\.net|connect\.facebook|hotjar\.com|clarity\.ms|segment\.(io|com)|sentry\.io|plausible\.io|mixpanel\.com|amplitude\.com|posthog\.com|cloudflareinsights\.com|hubspot\.com|intercom\.io|lovable\.dev|gpteng\.co'
echo "tracking/analytics hosts named in the JavaScript (code paths):"
found=$(grep -rhoE "https?://[A-Za-z0-9.-]*($watch)" --include='*.js' "$dist" | sed 's#^https\?://##' | LC_ALL=C sort | uniq -c || true)
if [ -n "$found" ]; then echo "$found" | while read -r n h; do echo "  $h ($n): $(note "$h")"; done; else echo "  none"; fi
echo "scan-third-party: OK, no font host in $dist"
