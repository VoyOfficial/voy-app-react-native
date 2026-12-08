#!/usr/bin/env sh
# Invoked by .github/workflows/e2e-android.yml inside android-emulator-runner.
# Keep this as one file: the action runs each `script:` line in a separate shell,
# so multi-line maestro invocations with backslashes break.
set -eux

ROOT=${GITHUB_WORKSPACE:-$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)}
APK="${ROOT}/android/app/build/outputs/apk/debug/app-debug.apk"
ARTIFACTS="${ROOT}/e2e/artifacts"

adb wait-for-device
adb install -r "${APK}"
adb shell pm grant com.voy android.permission.ACCESS_FINE_LOCATION
adb shell pm grant com.voy android.permission.ACCESS_COARSE_LOCATION
adb emu geo fix -46.6333 -23.5505

mkdir -p "${ARTIFACTS}"
# Run every flow under e2e/flows/ (Home lists, search card data, filter/order, place details).
maestro test \
  --config "${ROOT}/e2e/config.yaml" \
  --format junit \
  --output "${ARTIFACTS}/report.xml" \
  --test-output-dir "${ARTIFACTS}" \
  "${ROOT}/e2e/flows"
