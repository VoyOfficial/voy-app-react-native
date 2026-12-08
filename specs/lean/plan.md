# Lean Plan — Spike E2E Maestro + emulador Android no GHA (#110)

**Issue:** [#110](https://github.com/VoyOfficial/voy-app-react-native/issues/110)  
**Grill:** quem revisa PR precisa de evidência visual sem rodar o app local. Maestro + AVD no GitHub Actions free; sem device farm; sem iOS; E2E ainda não vira gate bloqueante.

## 1. Problem

Review e desenvolvimento dependem de alguém subir o app na máquina para validar o caminho crítico Home → Search. Não há framework E2E nem workflow de emulador no CI (`.github/` só tem docs; zero workflows). A pirâmide já reserva a camada E2E (`validation-pyramid.mdc` / `testing-workflow.mdc` / Gate 2 do DoD), mas ela está suspensa.

O que muda: um smoke Maestro versionado, rodando sozinho em emulador Android no GitHub Actions, com artifact (vídeo/screenshot) e API determinística — sem Render free e sem device farm. Unit + integration seguem como gates; E2E neste spike é evidência opcional/não bloqueante.

## 2. Flow

### Smoke feliz (único fluxo do PR)

1. Trigger: push/PR (ou `workflow_dispatch`) dispara o workflow E2E Android.
2. CI sobe mock HTTP local (contrato atual `…/api/registration/v1/…`), gera APK debug com `API_URL` apontando para o host do emulador (`10.0.2.2`), sobe AVD, instala o APK, instala Maestro.
3. Emulador: permissão de localização concedida + posição fixa (`adb emu geo fix` ou equivalente Maestro).
4. App abre → Home sai de `finding` → `home_container_id` visível e `search_button_id` tocável (listas mockadas de recommendations/places evitam `error`).
5. Toque em `search_button_id` → tela Search (`search_input_id`).
6. Digita query → `pressKey: Enter` / submit → `RemoteSearchPlaces` POST em `/v1/places/search` no mock → `list_card_0_id` aparece.
7. Outcome: Maestro verde; workflow publica artifact (vídeo e/ou screenshots + report), sucesso ou falha.

### Vazio

- Mock de search responde `204` ou `{ places: [] }` → Search não monta `list_card_0_id`. Fora do smoke do PR (opcional depois).

### Erro

- Localização negada ou geo ausente → Home fica em `error` (`useHome`); smoke falha cedo se permissão/geo não forem armados no harness.
- Mock fora do ar / URL errada → Home em erro ou Search com lista vazia; Maestro falha na asserção do card.
- Build APK / AVD / Maestro quebram → job falha e ainda tenta subir artifact parcial quando existir.

## 3. Impact

**Bounded context:** harness E2E + CI. Não é feature de produto em `domain`/`data`/`presentation`. Um módulo de infra de validação.

| Layer | Mudança |
|-------|---------|
| `domain` | Nenhuma. |
| `data` | Nenhuma no app. Mock CI fala o contrato que `RemoteSearchPlaces` / listagens já consomem (`ApiNearbyPlace` / `NearbyPlacesResponse`). |
| `presentation` | Nenhuma, salvo gap de `testID` descoberta no smoke (só o mínimo; selectors só via `testID` existentes). |
| Harness / CI / docs | Pasta `e2e/`, workflow GHA, mock determinístico, rules da pirâmide, script local opcional, nota no PR template. |

**Arquivos (previstos)**

- Add: `e2e/README.md`, `e2e/flows/smoke-home-search.yaml` (nome final livre), opcional `e2e/config.yaml`
- Add: mock E2E alinhado ao v1 (adaptar `server.js`/`db.json` **ou** stub dedicado sob `e2e/mock/` — o `server.js` atual não cobre `/v1/places/search` nem o shape `ApiNearbyPlace`; ADR 0002 já descontinuou esse mock como fonte de verdade)
- Add: `.github/workflows/e2e-android.yml` (build APK isolado do run Maestro quando fizer sentido; cache Gradle/AVD)
- Add: `.cursor/rules/e2e-testing.mdc`
- Change: `.cursor/rules/validation-pyramid.mdc`, `testing-workflow.mdc`, `definition-of-done.mdc` (E2E existe, **ainda não** bloqueia merge; documentar caminho até virar Gate 2)
- Change: `.github/pull_request_template.md` (onde baixar artifact)
- Add (opcional): script/`yarn` command local para o mesmo smoke no emulador da máquina
- Android debug: cleartext / network config se o mock for HTTP em `10.0.2.2`; injeção de `google-services.json` via secret do Actions (arquivo gitignored hoje)

**Fora:** iOS, Appium, device farm, Render como backend do E2E, suite ampla, promover E2E a gate obrigatório do DoD, mudança de contrato da API de produto.

## 4. Relations

Reusar:

- `testID`s estáveis: `home_container_id`, `search_button_id`, `search_input_id`, `list_card_0_id` (+ `search_container_id` se útil)
- Navegação Home → Search (`useHome.search` → `navigate('Search')`)
- `RemoteSearchPlaces` + `apiEndpoints.search()` (`POST …/v1/places/search?place&latitude&longitude`)
- Listagens Home: `apiEndpoints.recommendations()` / `places()` para sair de loading/error
- `GeolocationAdapter` (permissão Android + `getCurrentPosition`) — harness arma permissão + geo no AVD
- Shape `ApiNearbyPlace` / fixtures de teste existentes como modelo do mock
- Pirâmide e DoD já descrevem o lugar do E2E; só atualizar o status “não configurado”

Não criar: UseCase, hook, componente em `src/shared/`, Appium, Detox, Playwright como substituto.

## 5. Surface

- **Caller:** GitHub Actions (PR smoke curto 1 flow; `workflow_dispatch` para rerun) e, opcionalmente, dev local via comando yarn/script.
- **Usuário do artifact:** revisor do PR baixa vídeo/screenshot do run Actions (documentado no template/README/`e2e-testing.mdc`).
- **App sob teste:** debug APK Android; fluxo visível Home → Search → card de resultado; sem UI nova de produto.

## 6. Landing

| Quê | Onde |
|-----|------|
| Flows Maestro + README E2E | `e2e/` (raiz do repo) |
| Mock determinístico do smoke | `e2e/mock/` (preferência) ou adaptação explícita de `server.js` **somente** se passar a falar o contrato v1 |
| Workflow CI | `.github/workflows/e2e-android.yml` |
| Guia Maestro do repo | `.cursor/rules/e2e-testing.mdc` |
| Status na pirâmide / DoD | `.cursor/rules/validation-pyramid.mdc`, `testing-workflow.mdc`, `definition-of-done.mdc` |
| Evidência no PR | `.github/pull_request_template.md` |
| App product code | sem landing em `src/features` / `src/shared` neste spike |

Shared (`src/shared`) não recebe nada: segundo consumidor de produto não existe; o harness é transversal na raiz.

## 7. Criteria

1. Existe ≥1 flow Maestro versionado em `e2e/` cobrindo Home → Search → resultado (`list_card_0_id`), só com selectors `testID`. **Prova:** arquivo no repo + run Maestro.
2. Workflow GHA sobe AVD Android, instala APK debug e roda o smoke sem passo manual. **Prova:** run do workflow verde no Actions.
3. Run (sucesso e, se possível, falha) publica artifact com evidência visual (vídeo e/ou screenshots ± report). **Prova:** artifact no run do workflow.
4. O smoke não chama `ms-registration` / Render; APK aponta para mock local determinístico no contrato v1. **Prova:** `API_URL` do job + implementação do mock; ausência de dependência de rede no host prod.
5. README em `e2e/` + `.cursor/rules/e2e-testing.mdc` explicam como adicionar flow e onde pegar a evidência do CI; pirâmide/DoD/testing-workflow registram E2E presente mas **não** gate bloqueante. **Prova:** diff dos docs + checklist manual de leitura.
6. `yarn test` e `yarn test:integration` continuam verdes; merge não exige E2E verde por padrão neste spike. **Prova:** suites atuais + workflow marcado como não-required / não bloqueante no branch protection (ou equivalente documentado no PR do spike).

---

**Stop.** Aguardando revisão humana. Próximo passo após aceite: `/speckit.lean-checks` (em seguida implementar só com `plan.md` + `checks.md` numa janela nova).

`specs/lean/checks.md` ainda refere a issue #98; será regenerado no lean-checks desta issue.
