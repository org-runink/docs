#!/bin/sh
# SPDX-License-Identifier: LicenseRef-Runink-Proprietary
# SPDX-FileCopyrightText: 2026 Runink
#
# Stages the documentation sources on `main` into the layout the site reads.
#
#   sources:  <product>/docs/**/<page>.md              (any depth; front matter carries the guide)
#   staged:   src/content/docs/<product>/<guide>/<slug>.md      (generated, gitignored)
#
# Run by `npm run build` and `npm test` (the `prestage`-style wrappers in package.json). Deterministic:
# files are visited in C-locale sorted order and the output directory is emptied first.
#
# This is the SAME rule, character for character, as org-runink/river-rs deploy/docsagent/stage-docs.sh
# (which lays the same checkout out for docsagent), so a page has one slug in the site and in the
# assistant. Only the plumbing differs: this script defaults the source to the repository root, the
# output to src/content/docs, empties that output first, and prints a summary instead of a TSV.
#
# There is NO product list: every top-level folder that has a docs/ folder is a product. Every
# *.md under <product>/docs is staged or the script exits 1 naming the files it could not place.
#
# guide: the page's front-matter key `x-runink-guide`; when absent, its first folder under docs/ if
#        that is a guide id (user-guide|developer-guide|admin-guide).
# slug : the path under docs/ without `.md`, folders joined with `-`, a leading `_` dropped from each
#        part (`_index.md` -> `index`), and the first folder omitted when it IS the guide id. So
#        `user-guide/faq.md` is slug `faq` and `guide/butler.md` with x-runink-guide: user-guide is
#        slug `guide-butler`. A slug used twice is an error, never an overwrite.
# index pages: a product's root index (`docs/index.md`, `docs/_index.md`) is slug `index`; the site
#        serves `index` like any page, and a product whose landing page is that index points its
#        defaultPath at it (see src/lib/docs/registry.ts).
#
# Also writes <out-dir>/_manifest.tsv (product, guide, slug, source path), which the link rule reads.
# Images: <product>/_brand/** is copied to <assets-dir>/<product>/** (default public/_brand, generated,
#        gitignored), so Vite serves it under the site base like the rest of public/. The mapping
#        (repository path, public path) goes to <out-dir>/_assets.tsv; src/lib/docs/links.ts resolves an
#        image against it, so a page whose image file is not staged fails the link check.
# Usage: stage-content.sh [<docs-checkout> [<out-dir> [<assets-dir>]]]      STAGE_VERBOSE=1 also prints the TSV
set -eu
src=${1:-.}
out=${2:-src/content/docs}
assets=${3:-public/_brand}
verbose=${STAGE_VERBOSE:-}
[ -d "$src" ] || { echo "stage-content: $src is not a directory" >&2; exit 2; }
mkdir -p "$out"
find "$out" -mindepth 1 -delete
mkdir -p "$assets"
find "$assets" -mindepth 1 -delete
atsv=$(mktemp)
tsv=$(mktemp)
trap 'rm -f "$tsv" "$atsv"' EXIT
bad=0
for pdir in "$src"/*/; do
  [ -d "${pdir}docs" ] || continue
  product=$(basename "$pdir")
  if [ -d "${pdir}_brand" ]; then
    while IFS= read -r a; do
      arel=${a#"${pdir}_brand/"}
      mkdir -p "$assets/$product/$(dirname "$arel")"
      cp "$a" "$assets/$product/$arel"
      printf '%s\t%s\n' "${a#"$src"/}" "_brand/$product/$arel" >> "$atsv"
    done <<ASSETS
$(find "${pdir}_brand" -type f | LC_ALL=C sort)
ASSETS
  fi
  while IFS= read -r f; do
    rel=${f#"${pdir}docs/"}
    fg=$(awk 'NR==1 && $0 != "---" { exit } NR>1 && $0 == "---" { exit } /^x-runink-guide:/ { sub(/^x-runink-guide:[ \t]*/, ""); gsub(/["\047 \t\r]/, ""); print; exit }' "$f")
    first=${rel%%/*}
    case "$fg" in user-guide|developer-guide|admin-guide) guide=$fg ;; *)
      case "$first" in user-guide|developer-guide|admin-guide) guide=$first ;; *) guide="" ;; esac ;;
    esac
    if [ -z "$guide" ]; then echo "stage-content: NOT STAGED $f (no x-runink-guide front matter and not under a guide folder)" >&2; bad=1; continue; fi
    noext=${rel%.md}
    if [ "$first" = "$guide" ] && [ "$noext" != "$first" ]; then noext=${noext#*/}; fi
    slug=$(printf '%s' "$noext" | awk -F/ '{ o=""; for (i=1;i<=NF;i++) { p=$i; sub(/^_+/, "", p); o = (o == "" ? p : o "-" p) } print o }')
    if [ -z "$slug" ]; then echo "stage-content: NOT STAGED $f (empty slug)" >&2; bad=1; continue; fi
    dest="$out/$product/$guide/$slug.md"
    if [ -e "$dest" ]; then echo "stage-content: NOT STAGED $f (slug $product/$guide/$slug already taken)" >&2; bad=1; continue; fi
    mkdir -p "$out/$product/$guide"
    cp "$f" "$dest"
    printf '%s\t%s\t%s\t%s\n' "$product" "$guide" "$slug" "${f#"$src"/}" >> "$tsv"
  done <<LIST
$(find "${pdir}docs" -type f -name '*.md' | LC_ALL=C sort)
LIST
done
if [ "$bad" -ne 0 ]; then exit 1; fi
cp "$atsv" "$out/_assets.tsv"   # repository path, public path: read by src/lib/docs/links.ts (images)
cp "$tsv" "$out/_manifest.tsv"   # product, guide, slug, source: read by src/lib/docs/links.ts
if [ -n "$verbose" ]; then cat "$tsv"; fi
echo "stage-content: staged $(wc -l < "$tsv" | tr -d ' ') pages into $out, $(wc -l < "$atsv" | tr -d ' ') images into $assets"
awk -F'\t' '{ n[$1]++ } END { for (p in n) printf "  %s %d\n", p, n[p] }' "$tsv" | LC_ALL=C sort
exit 0
