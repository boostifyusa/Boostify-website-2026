#!/usr/bin/env bash
# Safe deploy for boostifyusa.com. Run ON the live server:
#   bash /var/www/boostify-app/scripts/deploy.sh
#
# Why: `npm run build` empties dist/ and prerenders ~40 pages one by one (~10 min).
# While that runs, server/index.js answers 404 for every page whose dist/<page>/index.html
# isn't written yet, so Google saw About, Contact, Our Work and the city pages as "not found"
# on every deploy (found 2026-12-01). This script builds in a separate folder, checks that
# every sitemap page was prerendered, and only then swaps the finished dist/ in.
# If any page is missing, it stops and the live site is left untouched.
set -euo pipefail

APP=/var/www/boostify-app
STAGE=/var/www/boostify-build
SITE=https://boostifyusa.com

cd "$APP"
git fetch -q
git reset -q --hard origin/main
echo "commit: $(git log --oneline -1)"

# Fresh staging copy of the source (keeps .env, skips heavy/generated folders).
mkdir -p "$STAGE"
rsync -a --delete --exclude node_modules --exclude dist --exclude dist.prev --exclude dist.bak --exclude .git "$APP/" "$STAGE/"
ln -sfn "$APP/node_modules" "$STAGE/node_modules"

cd "$STAGE"
rm -rf dist
# The staging copy has no .git; clean-sitemap.js reads each page's last commit date from the live repo.
export SITEMAP_GIT_DIR="$APP/.git"
NODE_OPTIONS=--max-old-space-size=1536 npm run build

# Every page in the sitemap must have its prerendered file.
missing=0
for url in $(grep -oE '<loc>[^<]+' dist/sitemap.xml | sed "s#<loc>${SITE}##"); do
    p="${url%/}"
    if [ -z "$p" ]; then f="dist/index.html"; else f="dist${p}/index.html"; fi
    if [ ! -f "$f" ]; then echo "MISSING prerender: ${url:-/}"; missing=$((missing + 1)); fi
done
if [ "$missing" -gt 0 ]; then
    echo "ABORT: $missing page(s) failed to prerender. Live site left as it was."
    exit 1
fi

# Swap: two renames, well under a second.
cd "$APP"
rm -rf dist.prev
[ -d dist ] && mv dist dist.prev
mv "$STAGE/dist" dist
pm2 reload boostify --update-env >/dev/null 2>&1 || pm2 restart boostify >/dev/null
echo "deployed: $(find dist -name index.html | wc -l) prerendered pages. Previous build kept in dist.prev"
