# Checks — Harness token budget r2

## C1 — Glob de src fino
- Proof: `python3 specs/harness-token-budget-r2/prove.py` claims C001-C003
- Layer: harness
- Files: `.cursor/rules/architecture.mdc`, `.cursor/rules/solid-principles.mdc`, `.cursor/rules/voy-app.mdc`, `.cursor/rules/code-conventions.mdc`

## C2 — Always-on e playbook apontam o feedforward
- Proof: r2 prove.py claims C004-C006
- Layer: harness
- Files: `.cursor/rules/harness-workflow.mdc`, `.cursor/rules/voy-app.mdc`

## C3 — Feedforward por recorte
- Proof: r2 prove.py claims C007-C011
- Layer: harness
- Files: `.cursor/rules/harness-engineering.mdc`, `.cursor/rules/memory-system.mdc`, `.cursor/rules/graphify.mdc`

## C4 — Texto aparado com politica
- Proof: r2 prove.py claims C012-* and C013-*
- Layer: harness
- Files: architecture, SOLID, validation pyramid, documentation, pre-commit, DoD, E2E

## C5 — Regressao r1
- Proof: `python3 specs/harness-token-budget/prove.py`
- Layer: harness
- Files: `.cursor/rules/harness-workflow.mdc`

## Coverage

Provas computacionais. Sem teste de produto: o diff nao toca `src/`.

## Handoff

Verify independente roda os dois `prove.py`. O autor nao declara done.
