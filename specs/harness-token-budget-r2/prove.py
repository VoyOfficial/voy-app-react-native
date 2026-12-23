#!/usr/bin/env python3
"""r2 proofs: thin src glob, excerpt feedforward, trimmed rules that keep policy."""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RULES = ROOT / ".cursor" / "rules"
SOURCE_GLOB = '"{src,tests}/**/*.{ts,tsx,js,jsx}"'

CEILINGS = {
    "architecture.mdc": 4000,
    "solid-principles.mdc": 3500,
    "validation-pyramid.mdc": 3500,
    "documentation.mdc": 2500,
    "pre-commit-hooks.mdc": 3000,
    "definition-of-done.mdc": 6500,
    "e2e-testing.mdc": 3000,
}

POLICY = {
    "architecture.mdc": ["Dependency rule", "UseCase", "ViewModel", "domain", "data", "presentation"],
    "solid-principles.mdc": [
        "Single Responsibility",
        "Open/Closed",
        "Liskov",
        "Interface Segregation",
        "Dependency Inversion",
    ],
    "validation-pyramid.mdc": ["yarn test --coverage", "yarn test:integration", "Maestro", "Stryker"],
    "documentation.mdc": ["English", "docs/changes/", "root cause"],
    "pre-commit-hooks.mdc": ["commit-msg", "pre-push", "yarn test:integration", "--no-verify", "HUSKY=0"],
    "definition-of-done.mdc": ["yarn test:integration", "validate-dod.sh", "Gate 2"],
    "e2e-testing.mdc": ["testID", "home_container_id", "search_button_id", "Maestro"],
}

failures: list[str] = []


def check(claim: str, ok: bool, detail: str) -> None:
    print(f"{'PASS' if ok else 'FAIL'} {claim}: {detail}")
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
    globbed = []
    for path in sorted(RULES.glob("*.mdc")):
        text = path.read_text(encoding="utf-8")
        if glob_of(text) == SOURCE_GLOB:
            globbed.append(path.name)
    check(
        "C001",
        globbed == ["code-conventions.mdc", "voy-app.mdc"],
        f"src glob files={globbed}",
    )

    for claim, name in (("C002", "architecture.mdc"), ("C003", "solid-principles.mdc")):
        text = read(f".cursor/rules/{name}")
        check(
            claim,
            (not always_apply(text)) and glob_of(text) == "",
            f"{name} always={always_apply(text)} globs={glob_of(text)!r}",
        )

    workflow = read(".cursor/rules/harness-workflow.mdc")
    check(
        "C004",
        "somente `voy-app.mdc` e `code-conventions.mdc`" in workflow,
        "always-on says the src glob loads only playbook and conventions",
    )
    check(
        "C005",
        "Feedforward de implementacao e feature nova: `architecture.mdc`, `solid-principles.mdc`" in workflow,
        "always-on loads architecture and SOLID at feedforward",
    )

    playbook = read(".cursor/rules/voy-app.mdc")
    check(
        "C006",
        "Feedforward / feature nova" in playbook and "| Always |" not in playbook,
        "voy-app load map puts architecture and SOLID on feedforward",
    )

    for claim, rel in (
        ("C007", ".cursor/rules/harness-engineering.mdc"),
        ("C008", ".cursor/rules/memory-system.mdc"),
        ("C009", ".cursor/rules/harness-workflow.mdc"),
    ):
        text = read(rel)
        check(
            claim,
            "Recorte" in text or "recorte" in text,
            f"{rel} asks for an excerpt",
        )

    graphify = read(".cursor/rules/graphify.mdc")
    check(
        "C010",
        "excerpt" in graphify and "read .graphify/GRAPH_REPORT.md for god nodes" not in graphify,
        "graphify asks for an excerpt, not a full report read",
    )

    check(
        "C011",
        "leia `GRAPH_REPORT.md`" not in workflow and "consultar os dois arquivos" not in workflow,
        "always-on does not order a full graph or glossary dump",
    )

    for name, ceiling in CEILINGS.items():
        size = (RULES / name).stat().st_size
        check(f"C012-{name}", size <= ceiling, f"{name} is {size} bytes (max {ceiling})")

    for name, needles in POLICY.items():
        text = read(f".cursor/rules/{name}")
        missing = [needle for needle in needles if needle not in text]
        check(f"C013-{name}", not missing, f"{name} missing policy {missing}" if missing else f"{name} keeps policy")

    rules_text = "\n".join(p.read_text(encoding="utf-8") for p in RULES.glob("*.mdc"))
    check("C014", "reactotron.mdc" not in rules_text, "no dead reactotron.mdc reference")
    check("C015", (ROOT / ".cursor" / "skills" / "reactotron" / "SKILL.md").exists(), "reactotron skill exists")
    check("C016", "yarn test:integration" in workflow and "/speckit.verify" in workflow, "gates remain in the always-on summary")

    if failures:
        print(f"\n{len(failures)} claim(s) failed: {', '.join(failures)}")
        return 1
    print("\nr2 proofs passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
