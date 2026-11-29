#!/bin/sh
# Makes the zip for the Chrome Web Store from extension/.
set -eu
cd "$(dirname "$0")/.."
versie=$(node -p "require('./extension/manifest.json').version")
mkdir -p dist
rm -f "dist/breinstand-$versie.zip"
(cd extension && zip -qr "../dist/breinstand-$versie.zip" . -x '.*' '_metadata/*' 'test.html' 'test.js')
echo "dist/breinstand-$versie.zip"
