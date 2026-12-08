# Lean Checks — Spike E2E Maestro + emulador Android no GHA (#110)

Derived from `specs/lean/plan.md`. Each block proves one plan criterion.

## C1 — Existe ≥1 flow Maestro em `e2e/` (Home → Search → `list_card_0_id`), só com selectors `testID`
- Proof: arquivo `e2e/flows/smoke-home-search.yaml` no repo; run Maestro no job `e2e-android` (e local via `yarn e2e:maestro:smoke`)
- Layer: presentation (harness; selectors nos `testID` existentes)
- Files: `e2e/flows/smoke-home-search.yaml`, `e2e/config.yaml`

## C2 — Workflow GHA sobe AVD, instala APK debug e roda o smoke sem passo manual
- Proof: run do workflow `.github/workflows/e2e-android.yml` no Actions (push/PR/`workflow_dispatch`)
- Layer: data (harness / CI)
- Files: `.github/workflows/e2e-android.yml`, `android/app/build.gradle` (`ENTRY_FILE` / `BUNDLE_IN_DEBUG`), `e2e/ci/google-services.json`

## C3 — Run (sucesso e falha) publica artifact com evidência visual
- Proof: step `upload-artifact` com `if: always()` no workflow; pasta Maestro (`--test-output-dir`) + report JUnit
- Layer: data (harness / CI)
- Files: `.github/workflows/e2e-android.yml`, `e2e/flows/smoke-home-search.yaml` (`takeScreenshot` / recording)

## C4 — Smoke não chama ms-registration/Render; APK aponta para mock local v1
- Proof: `tests/e2e/mockServer.spec.ts` (rotas v1 + shape `places`); job seta `API_URL=http://10.0.2.2:8080/api/registration` e sobe `e2e/mock/server.js` em `0.0.0.0:8080`
- Layer: data (harness mock)
- Files: `e2e/mock/server.js`, `e2e/mock/fixtures.js`, `tests/e2e/mockServer.spec.ts`

## C5 — README + `e2e-testing.mdc` explicam flows/evidência; pirâmide/DoD/testing-workflow registram E2E presente e não bloqueante
- Proof: diff dos docs + leitura manual do checklist em `e2e/README.md` / `.cursor/rules/e2e-testing.mdc`
- Layer: presentation (docs / rules)
- Files: `e2e/README.md`, `.cursor/rules/e2e-testing.mdc`, `.cursor/rules/validation-pyramid.mdc`, `.cursor/rules/testing-workflow.mdc`, `.cursor/rules/definition-of-done.mdc`, `.github/pull_request_template.md`, `scripts/validate-dod.sh`

## C6 — `yarn test` e `yarn test:integration` verdes; merge não exige E2E verde por padrão
- Proof: `yarn test` + `yarn test:integration`; PR do spike documenta que o check `e2e-android` **não** entra em required status checks / branch protection
- Layer: domain (suites existentes) + harness
- Files: suites atuais; `.github/workflows/e2e-android.yml` (job isolado, não gate DoD); texto no PR

---

## Coverage

| Criterion | Proof |
|-----------|--------|
| 1 flow Maestro Home → Search → card | C1 |
| 2 workflow AVD + APK + Maestro | C2 |
| 3 artifact visual | C3 |
| 4 mock local v1, sem Render | C4 |
| 5 docs + E2E não bloqueante | C5 |
| 6 unit/integration verdes; E2E não required | C6 |

All plan criteria have a proof. None added beyond the plan. C2/C3 depend on a GitHub Actions run; C5 includes a short reading checklist.

## Handoff

- **Base branch:** `develop`
- **Surface:** harness E2E (Maestro smoke + mock + GHA artifact); sem UI nova de produto
- **Files:** `e2e/**`, `.github/workflows/e2e-android.yml`, `.github/pull_request_template.md`, `.cursor/rules/e2e-testing.mdc`, `.cursor/rules/validation-pyramid.mdc`, `.cursor/rules/testing-workflow.mdc`, `.cursor/rules/definition-of-done.mdc`, `scripts/validate-dod.sh`, `android/app/build.gradle`, `package.json`, `tests/e2e/mockServer.spec.ts`
- **Next:** `/speckit.verify` in a context that did not write this code
