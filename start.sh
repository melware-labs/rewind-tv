#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
nohup node scripts/serve.mjs >/dev/null 2>&1 &
echo "Rewind TV en http://localhost:5173  (usa ./stop.sh para parar)"
