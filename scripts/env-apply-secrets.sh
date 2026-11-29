#!/usr/bin/env sh
# Overlay .env.secrets onto the active .env before a native build.
# react-native-config embeds .env in the binary; Metro reload does not.
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
# shellcheck source=overlay-env-secrets.sh
. "$ROOT_DIR/scripts/overlay-env-secrets.sh"

ENV_FILE="$ROOT_DIR/.env"
SECRETS="$ROOT_DIR/.env.secrets"

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE. Run yarn env:local or yarn env:prod first." >&2
  exit 1
fi

if [ ! -f "$SECRETS" ]; then
  exit 0
fi

overlay_env_secrets "$ENV_FILE" "$SECRETS" "$ENV_FILE"
echo "Applied .env.secrets onto .env (rebuild the app so react-native-config picks it up)"
