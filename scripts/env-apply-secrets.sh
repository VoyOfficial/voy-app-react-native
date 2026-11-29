#!/usr/bin/env sh
# Overlay .env.secrets onto the active .env before a native build.
# react-native-config embeds .env in the binary; Metro reload does not.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
ENV_FILE="$ROOT_DIR/.env"
SECRETS="$ROOT_DIR/.env.secrets"

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE. Run yarn env:local or yarn env:prod first." >&2
  exit 1
fi

if [ ! -f "$SECRETS" ]; then
  exit 0
fi

tmp=$(mktemp)
awk '
  FNR == NR {
    if ($0 ~ /^[A-Za-z_][A-Za-z0-9_]*=/) {
      key = substr($0, 1, index($0, "=") - 1)
      secret[key] = $0
      order[++n] = key
    }
    next
  }
  /^[A-Za-z_][A-Za-z0-9_]*=/ {
    key = substr($0, 1, index($0, "=") - 1)
    if (key in secret) {
      next
    }
  }
  { print }
  END {
    for (i = 1; i <= n; i++) {
      print secret[order[i]]
    }
  }
' "$SECRETS" "$ENV_FILE" > "$tmp"
mv "$tmp" "$ENV_FILE"
echo "Applied .env.secrets onto .env (rebuild the app so react-native-config picks it up)"
