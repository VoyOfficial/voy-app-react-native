# Checks — Harness token budget r1

## C1 — Um unico always-on curto
- Proof: `python3 specs/harness-token-budget/prove.py` claims C001-C003
- Layer: harness
- Files: `.cursor/rules/harness-workflow.mdc`

## C2 — Playbook e convencoes saem do always-on
- Proof: prove.py claims C004-C005
- Layer: harness
- Files: `.cursor/rules/voy-app.mdc`, `.cursor/rules/code-conventions.mdc`

## C3 — Startup barato
- Proof: prove.py claims C010-C012
- Layer: harness
- Files: `.cursor/rules/harness-workflow.mdc`, `.cursor/rules/harness-engineering.mdc`, `.cursor/rules/memory-system.mdc`

## C4 — Gates preservados
- Proof: prove.py claims C015, C019, C022
- Layer: harness
- Files: `.cursor/rules/harness-workflow.mdc`, `.husky/pre-commit`, `.husky/pre-push`

## Coverage

Cada criterio acima tem um claim na prova. Nao ha teste de produto porque o diff nao toca `src/`.

## Handoff

Verify independente: rodar `python3 specs/harness-token-budget/prove.py` e conferir o diff contra este plano. O autor nao declara done.
