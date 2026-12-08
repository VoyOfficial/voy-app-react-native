#!/usr/bin/env sh
# Optional local Maestro smoke against a connected Android emulator/device.
# Expects: Maestro CLI on PATH, adb device online, app installed, mock reachable.
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$ROOT"

if ! command -v maestro >/dev/null 2>&1; then
  echo "maestro CLI not found. Install: curl -fsSL https://get.maestro.mobile.dev | bash" >&2
  exit 1
fi

if ! command -v adb >/dev/null 2>&1; then
  echo "adb not found. Install Android platform-tools." >&2
  exit 1
fi

adb wait-for-device
# Package must already be installed (yarn android / adb install).
adb shell pm grant com.voy android.permission.ACCESS_FINE_LOCATION
adb shell pm grant com.voy android.permission.ACCESS_COARSE_LOCATION
# lon lat (Sao Paulo). Physical devices may lack emu; ignore only then.
adb emu geo fix -46.6333 -23.5505 2>/dev/null || true

mkdir -p e2e/artifacts
maestro test \
  --config e2e/config.yaml \
  --format junit \
  --output e2e/artifacts/report.xml \
  --test-output-dir e2e/artifacts \
  e2e/flows/smoke-home-search.yaml
