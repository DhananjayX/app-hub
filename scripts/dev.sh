#!/usr/bin/env bash
# Serve the hub on this machine. Open the printed address in Chrome.
set -euo pipefail
cd "$(dirname "$0")/../src"
PORT="${1:-8090}"
echo "Open http://localhost:$PORT   (Ctrl+C to stop; F12 then Ctrl+Shift+M for phone size)"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
