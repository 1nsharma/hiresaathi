#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "=========================================="
echo "  HireSaathi - Apna Job & Resume Saathi"
echo "=========================================="

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js is required (v22.5+ or v24 recommended). Install from https://nodejs.org"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing frontend packages..."
  npm install
fi

if [ ! -d "backend/node_modules" ]; then
  echo "Installing local server packages..."
  npm --prefix backend install
fi

if [ ! -f "dist/index.html" ]; then
  echo "Building HireSaathi interface..."
  npm run build
fi

if [ ! -f "backend/dist/server.js" ]; then
  echo "Building HireSaathi local server..."
  npm --prefix backend run build
fi

echo ""
echo "Starting HireSaathi on http://localhost:4000"
echo "Open http://localhost:4000 in your browser (Ctrl+C to stop)."

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 1 && xdg-open "http://localhost:4000" >/dev/null 2>&1) &
elif command -v open >/dev/null 2>&1; then
  (sleep 1 && open "http://localhost:4000" >/dev/null 2>&1) &
fi

exec node backend/dist/server.js
