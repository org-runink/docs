#!/bin/sh
# SPDX-License-Identifier: LicenseRef-Runink-Proprietary
# SPDX-FileCopyrightText: 2026 Runink
#
# pulse-grpc-catalog.sh <pulse checkout> [commit label]
#
# Prints the body of pulse/docs/developer-guide/grpc-services-catalog.md: every service and
# method in the PULSE .proto files (proto/api/pulse/v1 and proto/api/pulse/crm/v1), with its
# request and response message names. It reads the .proto files as text; it runs no code of the
# PULSE repository. The page's front matter and introduction are kept by hand above the marker
# line; regenerate with:
#
#   sh scripts/pulse-grpc-catalog.sh ../pulse "$(git -C ../pulse rev-parse --short origin/main)" \
#     > /tmp/catalog.md
#
# and paste the output under the marker in the page.
set -eu
root=${1:?usage: pulse-grpc-catalog.sh <pulse checkout> [commit label]}
label=${2:-}
api="$root/proto/api"
[ -d "$api/pulse/v1" ] || { echo "no $api/pulse/v1: not a PULSE checkout" >&2; exit 1; }

title() { # file stem -> heading words: crm_timeline -> Crm Timeline
  printf '%s\n' "$1" | awk -F_ '{ for (i = 1; i <= NF; i++) { $i = toupper(substr($i, 1, 1)) substr($i, 2) } print }' OFS=' '
}

services=0; methods=0
out=$(mktemp); trap 'rm -f "$out"' EXIT
for pkg in v1 crm/v1; do
  name="pulse.$(printf '%s' "$pkg" | tr / .)"
  printf '\n## Package `%s`\n' "$name" >> "$out"
  for f in $(find "$api/pulse/$pkg" -maxdepth 1 -name '*.proto' | LC_ALL=C sort); do
    grep -q '^service ' "$f" || continue
    stem=$(basename "$f" .proto)
    printf '\n### %s\n\nSource contract: `pulse/%s/%s.proto`\n' "$(title "$stem")" "$pkg" "$stem" >> "$out"
    # Strip comments, keep service bodies, and print "service|rpc|req|resp" lines.
    sed -e 's://.*$::' "$f" | awk -v pkgname="$name" '
      /^service[ \t]/ { svc = $2; sub(/\{.*/, "", svc); body = ""; insvc = 1; depth = 0 }
      insvc {
        line = $0
        body = body " " line
        n = gsub(/\{/, "{", line); m = gsub(/\}/, "}", line)
        depth += n - m
        if (depth <= 0 && n + m > 0) {
          printf "S|%s.%s\n", pkgname, svc
          while (match(body, /rpc[ \t]+[A-Za-z0-9_]+[ \t]*\([ \t]*(stream[ \t]+)?[A-Za-z0-9_.]+[ \t]*\)[ \t]*returns[ \t]*\([ \t]*(stream[ \t]+)?[A-Za-z0-9_.]+[ \t]*\)/)) {
            r = substr(body, RSTART, RLENGTH); body = substr(body, RSTART + RLENGTH)
            gsub(/[ \t]+/, " ", r); gsub(/\( /, "(", r); gsub(/ \)/, ")", r)
            split(r, a, /[()]/)
            m1 = a[1]; sub(/^rpc /, "", m1); sub(/ $/, "", m1)
            printf "R|%s|%s|%s\n", m1, a[2], a[4]
          }
          insvc = 0
        }
      }' > "$out.rows"
    while IFS='|' read -r kind a b c; do
      case $kind in
        S) services=$((services + 1))
           printf '\n#### `%s`\n\n| RPC Method | Request Message | Response Message |\n|---|---|---|\n' "$a" >> "$out" ;;
        R) methods=$((methods + 1))
           req=$(printf '%s' "$b" | sed 's/^stream /stream `/; t s; s/^/`/; :s'); req="$req\`"
           resp=$(printf '%s' "$c" | sed 's/^stream /stream `/; t s; s/^/`/; :s'); resp="$resp\`"
           printf '| `%s` | %s | %s |\n' "$a" "$req" "$resp" >> "$out" ;;
      esac
    done < "$out.rows"
    rm -f "$out.rows"
  done
done

if [ -n "$label" ]; then
  printf '%s services and %s methods, read from the .proto files of PULSE main at `%s`.\n' "$services" "$methods" "$label"
else
  printf '%s services and %s methods, read from the .proto files.\n' "$services" "$methods"
fi
cat "$out"
