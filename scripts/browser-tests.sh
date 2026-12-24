#!/bin/sh
# Runs the Playwright browser tests inside the official Playwright
# container, which has Chromium, Firefox and WebKit and a fixed set of
# fonts, so screenshots match the stored ones on any machine.
# Uses podman if it is installed, otherwise docker. Extra arguments go to
# Playwright, for example: npm run test:browser -- --update-snapshots
set -eu
IMAGE=mcr.microsoft.com/playwright:v1.66.1-noble
ENGINE=$(command -v podman || command -v docker)
cd "$(dirname "$0")/.."
exec "$ENGINE" run --rm --ipc=host --network=none \
  -v "$PWD:/work:Z" -w /work "$IMAGE" \
  npx playwright test "$@"
