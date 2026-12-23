---
type: session
date: 2026-12-23
status: closed
parent_session: none
tags: [workflow, harness, tokens]
task: harness-token-budget
---

# Harness token budget

## Contexto

Aplicar neste repo o corte de contexto do playbook de token budget: always-on unico, glob fino e feedforward por recorte.

## O que foi feito

- Always-on passou de quatro rules para `harness-workflow.mdc` (2852 bytes).
- Playbook e convencoes sairam do always-on e entram pelo glob de `src/` e `tests/`.
- Architecture e SOLID sairam do glob e carregam no feedforward.
- Startup deixou de ler sessao, grafo e glossario.
- Rules longas foram aparadas sem tirar gates, principios ou comandos.

## Decisoes

- [[Decisions/002-harness-token-budget]]

## Proximos passos

- Checklist humano de plugin/MCP na maquina. O build nao altera `.cursor/settings.json` nem `~/.cursor`.
