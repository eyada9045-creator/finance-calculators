#!/usr/bin/env bash
# Swap the site's domain in one step.
#
#   ./set-domain.sh https://yourdomain.com
#
# build/domain.txt is the source. The pages, sitemap.xml, robots.txt and README
# carry the absolute URL (canonical, og:url, og:image, structured data), so this
# script rewrites them in place. Nothing else needs to change.
set -euo pipefail
cd "$(dirname "$0")"

if [ $# -ne 1 ]; then
  echo "usage: ./set-domain.sh https://yourdomain.com" >&2
  exit 1
fi

new="${1%/}"
case "$new" in
  http://*|https://*) ;;
  *) echo "the address must start with http:// or https://" >&2; exit 1 ;;
esac
case "$new" in
  */ ) echo "unexpected trailing slash" >&2; exit 1 ;;
esac

old="$(tr -d '\n' < build/domain.txt)"
printf '%s\n' "$new" > build/domain.txt

files=$(grep -rlF "$old" --exclude-dir=.git --exclude-dir=build --exclude-dir=tests . || true)
if [ -n "$files" ]; then
  # shellcheck disable=SC2086
  printf '%s\n' "$files" | while IFS= read -r file; do
    python3 - "$file" "$old" "$new" <<'PY'
import sys
path, old, new = sys.argv[1], sys.argv[2], sys.argv[3]
data = open(path, encoding='utf-8').read()
open(path, 'w', encoding='utf-8').write(data.replace(old, new))
PY
  done
fi

echo "domain set to $new"
echo "files rewritten:"
printf '%s\n' "$files"
echo
echo "now run: node tests/smoke.mjs && node tests/run-tests.mjs"
