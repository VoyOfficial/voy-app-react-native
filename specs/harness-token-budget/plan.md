# Lean Plan — Harness token budget r1

**Pedido:** aplicar o playbook de token budget ao workflow deste repositorio. Sem Issue numerada.

## 1. Problem

Todo turno paga always-on grande: `harness-engineering.mdc`, `voy-app.mdc`, `code-conventions.mdc` e `graphify.mdc`. O startup ainda manda ler sessao. O agente precisa do contexto de implementacao so quando vai implementar. Os gates ficam iguais.

## 2. Flow

1. Inventario de bytes e modo de carga.
2. Um unico always-on, `harness-workflow.mdc`, abaixo de 4500 bytes.
3. Playbook e convencoes saem do always-on e entram pelo glob de `src/`.
4. Startup le branch e `CURRENT_WORK.md` se existir. Nao le sessao, grafo nem glossario.
5. `prove.py` da r1 sai 0.

Vazio: `CURRENT_WORK.md` ausente segue como sessao nova.
Erro: qualquer claim da prova falha e o exit code e 1.

## 3. Impact

Harness Cursor. Sem mudanca em `domain`, `data` ou `presentation`.

Arquivos: `harness-workflow.mdc`, `harness-engineering.mdc`, `voy-app.mdc`, `code-conventions.mdc`, `graphify.mdc`, `memory-system.mdc`, `AGENTS.md`, `.cursor/skills/README.md`, `specs/harness-token-budget/`.

## 4. Relations

Reusa o workflow lean ja aceito em `docs/obsidian/Decisions/001-workflow-lean-contexto-e-validacao.md`. Nao cria componente de produto.

## 5. Surface

O agente carrega o resumo always-on. Quem edita `src/` recebe playbook e convencoes. Gates de teste, DoD, verify e husky continuam escritos.

## 6. Landing

`.cursor/rules/` e `specs/harness-token-budget/`. Nada em `src/shared`.

## 7. Criteria

- Um unico `alwaysApply: true`.
- Always-on <= 4500 bytes.
- `voy-app.mdc` e `code-conventions.mdc` no glob de `src/` e fora do always-on.
- Startup nao le sessao, `GRAPH_REPORT.md` nem `CONTEXT.md`.
- `python3 specs/harness-token-budget/prove.py` sai 0.
- Integration, verify, DoD e husky continuam citados.
