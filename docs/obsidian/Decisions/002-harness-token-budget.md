---
type: decision
id: "002"
date: 2026-12-23
status: accepted
tags: [workflow, harness, tokens]
task: harness-token-budget
---

# 002 — Harness token budget

O agente paga contexto de implementacao so quando vai implementar. Gates de qualidade ficam iguais.

## Carga

- Unico always-on: `.cursor/rules/harness-workflow.mdc`.
- Glob de `{src,tests}/**/*.{ts,tsx,js,jsx}`: `voy-app.mdc` e `code-conventions.mdc`.
- `architecture.mdc` e `solid-principles.mdc` carregam no feedforward de implementacao e em feature nova.
- Startup le branch e `CURRENT_WORK.md` se existir. Nao le sessao, grafo nem `CONTEXT.md`.
- Feedforward usa recorte de Work Item, sessao mais recente, grafo e glossario.

## O que nao mudou

DoD, `yarn test:integration`, verify independente, husky e o smoke Maestro opcional continuam. Nao ha Kiro nem overlay skip-worktree neste repo. Plugin e MCP da maquina ficam fora do build.

## Provas

- `python3 specs/harness-token-budget/prove.py`
- `python3 specs/harness-token-budget-r2/prove.py`
