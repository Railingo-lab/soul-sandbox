#!/bin/sh
# Rebuilds soul-sandbox.html from originals/ and src/. Needs Python 3.
set -e
cd "$(dirname "$0")"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cp originals/soul-sandbox_uploaded_2026-12-29.html "$T/new.html"
cp -r src "$T/src"; cp src/*hooks.py "$T/"
(cd "$T" && python3 src/build.py)
cp "$T/out.html" soul-sandbox.html
