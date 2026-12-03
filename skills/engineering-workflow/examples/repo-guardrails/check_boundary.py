"""Example: statically prevent app.domain from depending on app.adapters."""

import argparse
import ast
import sys
from importlib.util import resolve_name
from pathlib import Path


def imported_modules(node, package):
    if isinstance(node, ast.Import):
        return [alias.name for alias in node.names]
    if not isinstance(node, ast.ImportFrom):
        return []
    base = node.module or ""
    if node.level:
        base = resolve_name("." * node.level + base, package)
    return [base, *(f"{base}.{alias.name}" for alias in node.names)]


def violations(root):
    domain = root / "app" / "domain"
    if not domain.is_dir():
        yield "DEP000: expected app/domain under the supplied source root"
        return
    for path in sorted(domain.rglob("*.py")):
        name = path.relative_to(root)
        package = ".".join(name.parent.parts)
        try:
            tree = ast.parse(path.read_bytes(), filename=str(name))
            for node in ast.walk(tree):
                modules = imported_modules(node, package)
                if any(m == "app.adapters" or m.startswith("app.adapters.") for m in modules):
                    yield (
                        f"{name}:{node.lineno}: DEP001 domain code cannot import adapters; "
                        "pass an interface or callback from the application composition layer instead."
                    )
        except (SyntaxError, ImportError) as error:
            yield f"{name}: DEP000 could not analyze imports: {error}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_root", type=Path)
    problems = list(violations(parser.parse_args().source_root))
    for problem in problems:
        print(problem, file=sys.stderr)
    return int(bool(problems))


if __name__ == "__main__":
    raise SystemExit(main())
