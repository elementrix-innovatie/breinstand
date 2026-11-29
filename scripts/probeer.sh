#!/bin/sh
# Opens a separate test browser (Google Chrome for Testing, from Playwright) with Breinstand loaded as a test
# installation, in its own profile, so your own browser and data are not touched.
# It opens the test settings and a Google search. Run: sh scripts/probeer.sh
set -eu
cd "$(dirname "$0")/.."
EXT="$(cd extension && pwd -P)"
APP="$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac*/"Google Chrome for Testing.app" 2>/dev/null | sort -V | tail -1)"
if [ -z "$APP" ]; then
  echo "Google Chrome for Testing niet gevonden. Installeer het met: npx playwright install chromium" >&2
  exit 1
fi
PROFIEL="${TMPDIR:-/tmp}/breinstand-proefprofiel"
# Chrome derives the ID of an unpacked extension from its folder: SHA-256 of the path, first 32 hex digits as a-p.
ID="$(printf '%s' "$EXT" | shasum -a 256 | cut -c1-32 | tr '0-9a-f' 'a-p')"
open -na "$APP" --args --user-data-dir="$PROFIEL" --load-extension="$EXT" --no-first-run --no-default-browser-check \
  "chrome-extension://$ID/test.html" "https://www.google.nl/search?q=spreekbeurt+over+vulkanen"
echo "Testbrowser geopend met Breinstand ($ID). Profiel: $PROFIEL"
