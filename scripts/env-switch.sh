#!/usr/bin/env sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
# shellcheck source=overlay-env-secrets.sh
. "$ROOT_DIR/scripts/overlay-env-secrets.sh"
TARGET=${1:-}

usage() {
  echo "Usage: yarn env:local | yarn env:prod"
  echo "Copies .env.<name> to .env for react-native-config."
}

case "$TARGET" in
  local|prod)
    SRC="$ROOT_DIR/.env.$TARGET"
    if [ ! -f "$SRC" ]; then
      echo "Missing env package: $SRC" >&2
      exit 1
    fi
    SECRETS="$ROOT_DIR/.env.secrets"
    if [ -f "$SECRETS" ]; then
      overlay_env_secrets "$SRC" "$SECRETS" "$ROOT_DIR/.env"
      echo "Active env: $TARGET (API_URL from .env.$TARGET, secrets overlaid from .env.secrets → .env)"
    else
      cp "$SRC" "$ROOT_DIR/.env"
      echo "Active env: $TARGET (API_URL from .env.$TARGET → .env)"
    fi
    ;;
  *)
    usage >&2
    exit 1
    ;;
esac
