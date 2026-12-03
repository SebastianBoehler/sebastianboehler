# An enforceable boundary, instead of a reminder

Imagine a Python project where domain code must not import network, storage,
or UI adapters. Put clean reference implementations in `app/domain` and
outer dependencies in `app/adapters`. The composition layer supplies adapters
through an interface or callback. A warning comment would still let the next
patch import the adapter directly.

The example [checker](check_boundary.py) inspects static imports under
`app/domain`. It exits nonzero and explains the supported alternative:

```text
app/domain/quotes.py:4: DEP001 domain code cannot import adapters; pass an interface or callback from the application composition layer instead.
```

From this example directory, run the [contract tests](test_check_boundary.py):

```sh
python3 -m unittest -q test_check_boundary
```

In a project with the example layout, put the checker in its tools directory
and run the same read-only command both locally and in CI:

```sh
python3 tools/check_boundary.py src
```

This checks standard absolute and relative static imports. It does not catch
dynamic imports, import aliases through re-exported modules, or runtime calls.
Prefer a language-native module boundary, compiler check, or existing linter
rule over maintaining a custom parser when the project has one. Only install
a rule that matches the actual architecture and has both a failing and an
allowed fixture.
