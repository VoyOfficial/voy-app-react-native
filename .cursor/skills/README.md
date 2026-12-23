# Skills Index

Skills disponíveis para os agentes neste projeto. Cada skill vive em `.cursor/skills/<nome>/SKILL.md`.

| Skill | Quando usar |
|-------|-------------|
| `agents` | Descobrir qual subagente (`/ui`, `/qa`, `/github`, `/code-reviewer`, `/feature`) usar para uma tarefa. |
| `figma` | Converter designs do Figma em componentes React Native. |
| `github` | Criar/gerenciar Issues e PRs no GitHub via `gh` CLI. |
| `grill-with-docs` | Clarificar features vagas antes de implementar; documenta em `CONTEXT.md`/ADRs. |
| `reactotron` | Debug local de React Native (state, timeline, actions). |
| `session-management` | Retomar/salvar progresso de trabalho em `docs/obsidian/Sessions/`. |
| `spec-driven-eval` | Avaliar o quão completa está uma implementação frente a um PRD/spec. |
| `thermo-nuclear-code-quality-review` | Padrão de review extremamente rigoroso, usado pelo `/code-reviewer`. |

Consulte `.cursor/agents/*.md` para os subagentes que usam essas skills. O always-on do workflow é `.cursor/rules/harness-workflow.mdc`. O detalhe está em `.cursor/rules/harness-engineering.mdc` (`AGENTS.md` aponta para o resumo).
