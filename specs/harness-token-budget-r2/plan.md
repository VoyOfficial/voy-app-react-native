# Lean Plan — Harness token budget r2

**Depends on:** r1 proofs green.

## 1. Problem

After r1, opening `src/` still attached `architecture.mdc` and `solid-principles.mdc`. Feedforward could still pull a full graph or glossary. Several Cursor rules were long examples around a short policy.

## 2. Flow

1. Confirm r1 proof exits 0.
2. Keep the `src/` glob on `voy-app.mdc` and `code-conventions.mdc` only.
3. Architecture and SOLID load at implementation feedforward.
4. Feedforward excerpts Work Item, latest session, graph, and glossary.
5. Trim long rules and prove the policy text remains.
6. Re-run r1 proof.

## 3. Impact

Harness rules only. No product code.

## 4. Relations

Continues `specs/harness-token-budget/`. No new product module.

## 5. Surface

A one-line edit in `src/` no longer attaches architecture and SOLID. Those files still exist and are named by the always-on summary.

## 6. Landing

`.cursor/rules/` and `specs/harness-token-budget-r2/`.

## 7. Criteria

- `src/` glob is only playbook and conventions.
- `architecture.mdc` and `solid-principles.mdc` have no globs.
- Feedforward asks for excerpts.
- Trimmed rules stay under the ceilings and keep their policy phrases.
- Both prove scripts exit 0.
