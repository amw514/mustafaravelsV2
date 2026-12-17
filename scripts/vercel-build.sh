#!/usr/bin/env bash
# Vercel build entry point.
# Production (has CONVEX_DEPLOY_KEY): push Convex functions, then build the site
#   against that deployment (convex deploy sets NEXT_PUBLIC_CONVEX_URL).
# Preview / no key: build only, reading the production Convex URL (public).
set -euo pipefail

if [ -n "${CONVEX_DEPLOY_KEY:-}" ]; then
  npx convex deploy --cmd 'npx next build'
else
  export NEXT_PUBLIC_CONVEX_URL="${NEXT_PUBLIC_CONVEX_URL:-https://artful-cardinal-23.convex.cloud}"
  npx next build
fi
