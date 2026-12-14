---
name: repository-quality
description: Set up or audit project quality checks, enforce architectural boundaries, or repair slow, flaky or ineffective lint, test and CI workflows. Use for recurring engineering failures across a project, not routine feature edits.
---

# Repository quality

For an audit, rank findings by the mistakes that can escape. Give a reproduction and the
smallest effective fix. For setup or repair, implement and test the agreed controls. Keep
experiments in disposable copies. Preserve unrelated work, frozen inputs and existing exceptions.

## Find the risk

Trace a representative change from caller to owning module, local command and CI job. Use a
past regression, repeated review comment or the first runnable feature in a new project.
Identify the failure and the nearest legitimate case that must still work. Check which paths,
revisions, environments and events the current commands actually cover. A green job can run
on an empty diff or silently skip a package. Before widening a file list, trace every consumer.
The same selector may feed a read-only check and a formatter that rewrites files. Compare
their dry runs and check whether packaging or release exclusions use a different list.

## Choose the strongest simple control

- **Design first.** Give the rule one owner. Remove an invalid choice from the public API or
  express it in a type, schema or module boundary. Show the supported path where callers look.
- **Check the remaining risk.** Use an existing dependency or lint rule for forbidden code
  patterns. Before writing a custom checker, demonstrate a case the built-in rule misses or
  wrongly rejects. Test observable outcomes for behavioral rules. Keep subjective trade-offs in review.
  Treat size, duplication and coverage as clues unless a concrete contract justifies a limit.
- **Fit the project.** Reuse native tools. In a new project, connect non-mutating format and
  lint checks, compilation or type checking where supported, and the first behavior test.
  For legacy code, scope enforcement to the affected boundary or compare new violations
  against a known baseline. Do not mask new defects by raising a global allowance.

## Prove the control works

Run the entry point developers use. In a disposable copy, introduce the representative mistake
and require a nonzero exit for the intended reason. Check that the diagnostic locates the
problem and explains the supported fix. Restore the valid case and confirm it passes. Keep a
regression test for the distinction. When selection is suspect, try a nested or renamed file,
a clean checkout, or an empty test selection. Inspect the selected inputs and exit status.

Use the same fast, read-only checks locally and in CI when CI is in scope. Verify that the
parent command propagates failure and the job runs on the intended change. Examine new skips,
ignores, baseline updates and trigger changes for lost coverage. For slow or flaky workflows,
separate setup from execution, repeat a matched workload, and replay the failing case after
the change. Report timing variation and any coverage trade-off.

Return the command, observed results for both cases and remaining blind spots. Distinguish
local execution, configured CI, observed remote runs and enforced merge requirements. If a
check was blocked, state what prevented it and what remains unverified.
