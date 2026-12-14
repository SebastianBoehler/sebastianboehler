"""Contract tests for the example guardrail, not Python's AST semantics."""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class BoundaryContract(unittest.TestCase):
    def run_checker(self, domain_source, domain_path="app/domain/quotes.py"):
        with tempfile.TemporaryDirectory() as work:
            root = Path(work)
            for name, source in (
                (domain_path, domain_source),
                ("app/adapters/web.py", "from app.domain import quotes\n"),
            ):
                target = root / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(source)
            return subprocess.run(
                [sys.executable, str(Path(__file__).with_name("check_boundary.py")), str(root)],
                capture_output=True,
                text=True,
            )

    def test_blocks_adapter_imports_with_an_actionable_diagnostic(self):
        result = self.run_checker(
            "import app.adapters.web\nfrom app import adapters\nfrom ..adapters import web\n"
        )
        self.assertEqual(result.returncode, 1)
        for line in (1, 2, 3):
            self.assertIn(f"app/domain/quotes.py:{line}: DEP001", result.stderr)
        self.assertIn("pass an interface", result.stderr)

    def test_checks_nested_domain_packages(self):
        path = "app/domain/orders/load.py"
        result = self.run_checker("from app.adapters import web\n", domain_path=path)
        self.assertEqual(result.returncode, 1)
        self.assertIn(f"{path}:1: DEP001", result.stderr)

    def test_allows_reverse_dependency_and_ignores_example_text(self):
        result = self.run_checker(
            'from app.domain.types import Quote\n'
            '# import app.adapters.web is prohibited in this layer\n'
            'EXAMPLE = "from app import adapters"\n'
        )
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stderr, "")


if __name__ == "__main__":
    unittest.main()
