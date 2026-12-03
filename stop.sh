#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
if [ -f .retrozap.pid ]; then kill "$(cat .retrozap.pid)" 2>/dev/null; rm -f .retrozap.pid; echo "Rewind TV parado."; else echo "Rewind TV no está en marcha."; fi
