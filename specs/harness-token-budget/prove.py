#!/usr/bin/env python3
"""r1 proofs: one short always-on, code rules off the always-on path, cheap startup."""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RULES = ROOT / ".cursor" / "rules"
ALWAYS_ON_MAX = 4500
CURRENT_WORK_MAX = 2500
SOURCE_GLOB = "src/**/*.{ts,tsx,js,jsx}"

failures: list[str] = []


def check(claim: str, ok: bool, detail: str) -> None:
    status = "PASS" if ok else "FAIL"
    print(f"{status} {claim}: {detail}")
    if not ok:
        failures.append(claim)


def frontmatter(text: str) -> str:
    if not text.startswith("---"):
        return ""
    parts = text.split("---", 2)
    return parts[1] if len(parts) > 2 else ""


def always_apply(text: str) -> bool:
    return bool(re.search(r"^alwaysApply:\s*true\s*$", frontmatter(text), re.M))


def glob_of(text: str) -> str:
    match = re.search(r"^globs:\s*(.+)$", frontmatter(text), re.M)
    return match.group(1).strip() if match else ""


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def main() -> int:
    rules = sorted(RULES.glob("*.mdc"))
    always = [p for p in rules if always_apply(p.read_text(encoding="utf-8"))]
    check("C001", len(always) == 1, f"always-on count={len(always)} files={[p.name for p in always]}")

    workflow = RULES / "harness-workflow.mdc"
    check("C002", workflow.exists() and always == [workflow], "single always-on is harness-workflow.mdc")

    size = workflow.stat().st_size if workflow.exists() else 0
    check("C003", 0 < size <= ALWAYS_ON_MAX, f"harness-workflow.mdc is {size} bytes (max {ALWAYS_ON_MAX})")

    for claim, name in (("C004", "voy-app.mdc"), ("C005", "code-conventions.mdc")):
        text = read(f".cursor/rules/{name}")
        check(
            claim,
            (not always_apply(text)) and glob_of(text) == SOURCE_GLOB,
            f"{name} always={always_apply(text)} globs={glob_of(text)!r}",
        )

    for claim, name in (("C006", "harness-engineering.mdc"), ("C007", "graphify.mdc")):
        text = read(f".cursor/rules/{name}")
        check(claim, not always_apply(text), f"{name} alwaysApply is false")

    for claim, name in (("C008", "architecture.mdc"), ("C009", "solid-principles.mdc")):
        text = read(f".cursor/rules/{name}")
        check(claim, not always_apply(text), f"{name} is not always-on")

    startup = read(".cursor/rules/harness-workflow.mdc")
    startup_block = startup.split("## Feedforward", 1)[0]
    check(
        "C010",
        "CURRENT_WORK.md" in startup_block and "git branch --show-current" in startup_block,
        "startup reads branch and CURRENT_WORK.md",
    )
    check(
        "C011",
        "Startup nao le sessao" in startup_block
        and "GRAPH_REPORT.md" in startup_block
        and "CONTEXT.md" in startup_block,
        "startup does not load session, graph, or glossary",
    )
    check(
        "C012",
        "Buscar sessoes anteriores" not in read(".cursor/rules/harness-engineering.mdc").split("## 2)", 1)[0],
        "detailed startup no longer searches sessions",
    )

    current = ROOT / "CURRENT_WORK.md"
    if current.exists():
        body = current.read_text(encoding="utf-8")
        check(
            "C013",
            current.stat().st_size <= CURRENT_WORK_MAX and "http" not in body.lower(),
            f"CURRENT_WORK.md is {current.stat().st_size} bytes and has no URL",
        )
    else:
        check("C013", True, "CURRENT_WORK.md absent on this checkout; ceiling applies when the file exists")

    hooks = ROOT / ".cursor" / "hooks.json"
    check("C014", not hooks.exists(), "no Cursor prompt hooks to shorten; husky remains the commit gate")

    workflow_text = read(".cursor/rules/harness-workflow.mdc")
    gates = [
        "yarn test:integration",
        "/speckit.verify",
        "validate-dod.sh",
        "--no-verify",
        "HUSKY=0",
    ]
    check("C015", all(token in workflow_text for token in gates), "always-on still names DoD, integration, verify, and husky")

    agents = read("AGENTS.md")
    check(
        "C016",
        "harness-workflow.mdc" in agents and "Sempre: `voy-app.mdc`" not in agents,
        "AGENTS.md points at the short always-on",
    )

    gitignore = read(".gitignore")
    check(
        "C017",
        "CURRENT_WORK.md" in gitignore and "CONTEXT.md" in gitignore,
        "CURRENT_WORK.md and CONTEXT.md stay untracked",
    )

    skill = ROOT / ".cursor" / "skills" / "reactotron" / "SKILL.md"
    check("C018", skill.exists() and "reactotron/SKILL.md" in workflow_text, "diagnostics point at the existing reactotron skill")

    check("C019", (ROOT / ".husky" / "pre-push").exists() and (ROOT / ".husky" / "pre-commit").exists(), "husky hooks remain")

    check("C020", not (ROOT / ".kiro").exists(), "no Kiro mirror in this repo")

    detailed = read(".cursor/rules/harness-engineering.mdc")
    check(
        "C021",
        "architecture.mdc" in workflow_text and "solid-principles.mdc" in workflow_text and "feedforward" in workflow_text.lower(),
        "always-on still cites architecture and SOLID for feedforward",
    )
    check(
        "C022",
        "yarn test:integration" in detailed and "E2E" in detailed,
        "detailed workflow keeps integration and E2E gates",
    )

    if failures:
        print(f"\n{len(failures)} claim(s) failed: {', '.join(failures)}")
        return 1
    print("\nr1 proofs passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
