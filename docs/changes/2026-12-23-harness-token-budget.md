# Harness token budget

**Date**: 2026-12-23
**Type**: Refactor
**Files Changed**: `.cursor/rules/*`, `AGENTS.md`, `specs/harness-token-budget/`, `specs/harness-token-budget-r2/`

## Problem

Every agent turn loaded several always-on rules, and opening `src/` also attached long architecture and SOLID templates. Startup read sessions before any implementation work.

### Root Cause

Load mode, not missing gates. Implementation context was paid on turns that never edited product code.

## Solution

One always-on summary points at the detailed workflow. Edits under `src/` or `tests/` load only the playbook and conventions. Architecture and SOLID load at feedforward. Feedforward excerpts session, graph, and glossary instead of reading those files in full. Long rules keep their commands and policy in shorter text.

### Impact

**Affected components**: Cursor harness only. No `src/` behavior change.

**Breaking Changes**: No. Agents must follow the new load map in `harness-workflow.mdc`.

## Validation

```bash
python3 specs/harness-token-budget/prove.py
python3 specs/harness-token-budget-r2/prove.py
```

Both commands must exit 0.

## References

- `docs/obsidian/Decisions/002-harness-token-budget.md`
