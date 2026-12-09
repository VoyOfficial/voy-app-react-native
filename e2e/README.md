# E2E (Maestro) — Voy Android

Spike [#110](https://github.com/VoyOfficial/voy-app-react-native/issues/110): smoke Home → Search on an Android emulator, with a deterministic local mock (no Render / ms-registration).

## Layout

| Path | Role |
|------|------|
| `e2e/flows/*.yaml` | Maestro flows (selectors = React Native `testID` only) |
| `e2e/config.yaml` | Default `appId: com.voy` |
| `e2e/mock/` | HTTP mock for `/api/registration/v1/...` |
| `e2e/ci/google-services.json` | Dummy Firebase file so CI can assemble debug without the gitignored real file |
| `e2e/scripts/run-smoke-local.sh` | Optional local harness |

## Flows (PR suite)

| Flow | Covers |
|------|--------|
| `smoke-home-search.yaml` | Home lists + Search results with title/rating/distance from mock |
| `search-filter-order.yaml` | Re-search after changing order/filter; list adapts (Mais avaliados → Mais próximo → Cafeteiras) |
| `search-place-details.yaml` | Tap search card → Place Details title/description/rating |
| `search-load-more.yaml` | Search loadMore: short page 1 → fill-viewport append → `title_2_id` |
| `placelist-descobrir-load-more.yaml` | PlaceList Descobrir (`see_all_button_id`) loadMore append |
| `placelist-recommendations-load-more.yaml` | PlaceList Recomendações (`onpress-see-all`) loadMore append |

## Selectors in use

- Home / Search: `search_button_id`, `search_input_id`, `list_card_0_id`, `title_0_id`, `rating_0_id`, `distance_of_local_0_id`
- Filter: `filter_button_id`, `filter_panel_id`, `order_by_button_id`, `order_options_id`, `order_button_*_id`, `filter_by_button_id`, `filter_options_id`, `filter_button_*_id`
- Details: `place_details_container_id`, `title_id`, `description_id`, `rating_id`
- PlaceList / loadMore: `see_all_button_id`, `onpress-see-all`, `place_list_screen_id`, `load_more_button_id`, `title_2_id`, `list_card_2_id`

Do not add text/xpath selectors. If a screen lacks a `testID`, add the minimum one in presentation and keep the flow on ids.

## Add a flow

1. Create `e2e/flows/<name>.yaml` with `appId: com.voy`.
2. Prefer `id: "<testID>"` for every assert/tap.
3. Keep PR smoke short (this spike ships one happy path). Broader suites can hang off `workflow_dispatch` later.
4. Run locally (below) or wait for the `e2e-android` Actions job.

## Mock contract

Base URL the app must use: `{API_URL}` where `API_URL` ends with `/api/registration`.

Catalog size is 20 (`LIST_SIZE`); list/search return a short first page (`PAGE_SIZE=2`) with `nextPageToken=e2e-page-2`. Passing that token returns the remaining items without a further token. The short page lets CardList fill-viewport `loadMore` run under Maestro (accessibility scrolls do not reliably fire `FlatList.onEndReached`).

| Method | Path | Response |
|--------|------|----------|
| GET | `/v1/places/recommendations?latitude&longitude[&nextPageToken]` | `{ places, nextPageToken? }` |
| GET | `/v1/places?latitude&longitude[&nextPageToken]` | `{ places, nextPageToken? }` |
| POST | `/v1/places/search?place&latitude&longitude[&nextPageToken]` | `{ places, nextPageToken? }` (honors body `types` / `ordination`) |
| GET | `/v1/places/:id` | Place details payload for Place Details screen |

Start: `yarn e2e:mock` (listens on `0.0.0.0:8080` by default; override with `E2E_MOCK_PORT`).

Emulator → host: `http://10.0.2.2:8080/api/registration`.

## CI evidence

Workflow: `.github/workflows/e2e-android.yml` (job name **e2e-android**).

1. Open the PR → **Checks** / **Actions**.
2. Open the latest `E2E Android (Maestro)` run.
3. Download the artifact `maestro-e2e-android` (screenshots, recording, JUnit report) — uploaded on success **and** failure (`if: always()`).

**Gate status:** unit + integration remain the merge gates. This workflow is evidence-only for the spike; do **not** add `e2e-android` to required branch-protection checks until a follow-up issue promotes Gate 2.

## Local smoke (optional)

Needs Android SDK, a running emulator/`adb` device, Maestro CLI, and a debug APK that already points at the mock.

```bash
# terminal 1
yarn e2e:mock

# prepare .env for a rebuild that embeds the mock URL, then assemble/install
printf 'API_URL=http://10.0.2.2:8080/api/registration\n' > .env
cp e2e/ci/google-services.json android/app/google-services.json   # or your real file
ENTRY_FILE=index.native.js BUNDLE_IN_DEBUG=true yarn android      # or assemble + adb install

# terminal 2 (device online)
yarn e2e:maestro:smoke
# or: sh e2e/scripts/run-smoke-local.sh
```

Install the APK first, then grant location and fix coords **before** launching the smoke (Home reads geo once on mount; the flow waits on `search_button_id`, which only appears after a successful load):

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant com.voy android.permission.ACCESS_FINE_LOCATION
adb shell pm grant com.voy android.permission.ACCESS_COARSE_LOCATION
adb emu geo fix -46.6333 -23.5505
yarn e2e:maestro:smoke
```

## Related rules

- `.cursor/rules/e2e-testing.mdc` — Maestro conventions for this repo
- `.cursor/rules/validation-pyramid.mdc` — E2E present, not blocking yet
- `.cursor/rules/definition-of-done.mdc` — Gate 2 still optional in this spike
