# Agent Instructions

Ponte para o workflow. O unico always-on e `.cursor/rules/harness-workflow.mdc`. O detalhe fica em `.cursor/rules/harness-engineering.mdc`.

## O que carregar

- Sempre: `harness-workflow.mdc`
- Ao editar `{src,tests}/**/*.{ts,tsx,js,jsx}`: `voy-app.mdc`, `code-conventions.mdc`
- No feedforward de implementacao e feature nova: `architecture.mdc`, `solid-principles.mdc`, `testing-workflow.mdc`, `definition-of-done.mdc`
- Sob demanda: `harness-engineering.mdc`, `spec-lean.mdc`, `validation-pyramid.mdc`, `memory-system.mdc`, `pre-commit-hooks.mdc`

Skills em `.cursor/skills/`. Subagentes em `.cursor/agents/` (`/code-reviewer`, `/github`, `/qa`, `/ui`, `/feature`).
Comandos em `.cursor/commands/`. Fluxo default de spec: `/speckit.lean-plan`. Os comandos `speckit.specify`, `speckit.plan` e `speckit.tasks` ficam para feature grande ou multi-modulo.

Nao commitar `CURRENT_WORK.md` nem `CONTEXT.md`.

<!-- SPECKIT START -->

Nenhuma feature em andamento via Spec Kit no momento. Ao rodar `/speckit.specify`, o contexto desta secao e atualizado automaticamente.

<!-- SPECKIT END -->
