#!/usr/bin/env bash
# Bouwt de webapp en zet de inhoud van dist/ als nieuwe commit op de branch gh-pages
# (GitHub Pages: "Deploy from a branch" → gh-pages / root). Geen force-push nodig: elke publicatie is een gewone commit.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT=$(pwd)
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  echo "Er zijn wijzigingen die niet gecommit zijn. Commit eerst, dan publiceren." >&2
  exit 1
fi
npx tsc -b && npx vitest run && npx vitest run --config audit/web/vitest.config.ts && npm run build
touch dist/.nojekyll
# W-08: de losse achtergrond-viewer (een hulpmiddel om beelden te bekijken) hoort niet bij de app; alleen de beelden zelf worden gepubliceerd
rm -f dist/imageviewer/index.html dist/imageviewer/manifest.json
git fetch -q origin gh-pages:gh-pages 2>/dev/null || true
TMP=$(mktemp -d)
if git rev-parse -q --verify gh-pages >/dev/null; then
  git worktree add -q "$TMP" gh-pages
else
  git worktree add -q --detach "$TMP" && git -C "$TMP" checkout -q --orphan gh-pages
fi
( cd "$TMP" && git rm -rqf . >/dev/null 2>&1 || true
  cp -a "$ROOT/dist/." . && git add -A
  # Publicaties altijd op naam van de eigenaar, ongeacht wie of wat het script draait
  git -c user.name=Techpainter -c user.email=Techpainter@users.noreply.github.com \
    commit -qm "Publicatie $(git -C "$ROOT" rev-parse --short HEAD)" || echo "Geen wijzigingen." )
git worktree remove --force "$TMP"
echo "Klaar: branch gh-pages bijgewerkt. Publiceren: git push origin gh-pages"
