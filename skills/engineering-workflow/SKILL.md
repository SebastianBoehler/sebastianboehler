---
name: engineering-workflow
description: Use for software implementation, debugging, refactoring, performance work, technical design, and code review.
---

# Engineering workflow

Adapt to the project and user. This is not a fixed sequence or an extra approval gate. Respect
existing authorization, preserve others' work, and update the plan and checks when direction changes.

- **Define the observable result.** Find the owning code, governing contract, and real caller.
  Identify what must work from that caller's point of view and the evidence that would show it.
  Inspect existing patterns for intent, constraints, and known workarounds; old code is evidence,
  not a mandate to copy it. Preserve real compatibility requirements.
- **Investigate before prescribing.** Reproduce or get a trace; name the hypothesis and what would
  falsify it. If evidence contradicts the plan, revisit the cause, abstraction, or design before
  polishing the patch. When evidence is incomplete, use a small bounded probe or report the gap.
- **Optimize the actual limit.** Set a relevant workload, quality/correctness conditions, and
  target. Measure the end-to-end baseline and profile the limiting stage; include synchronization
  and data movement where relevant. For consequential headroom, estimate a resource floor or
  ceiling from measured effective throughput, unavoidable work, and traffic; state assumptions.
  Ask whether eliminating that stage entirely could meet the target before rewriting it.
  Compare matched workload/quality and report component and end-to-end results. Choose a native
  module or binary only when evidence supports a meaningful gain or requirement after accounting
  for boundary, distribution, and maintenance costs. Stop when the target is met or further gains
  do not justify complexity; do not infer a production bottleneck from component timings alone.
- **Design out bad choices.** Put invariants and safe defaults in the owning interface; make invalid
  choices impossible where practical and handle failure explicitly. Consider data, permissions,
  untrusted inputs, dependencies, and misuse in proportion to exposure. For a meaningful recurring
  mistake, prefer a narrow deterministic check at the boundary when the API cannot prevent it.
  Require a bad-use fixture and an allowed-use fixture; the diagnostic says where it failed,
  why it matters, and the supported alternative. Keep legitimate exceptions explicit, remove or mark
  misleading precedents in scope, and do not generalize a local fix into a repository-wide ban.
- **Keep decisions revisable.** A scratch plan, comment, or Markdown note is not a permanent
  requirement. Check it against the current user goal, governing contract, and evidence. Keep
  hard requirements explicit. For a consequential choice, record the reason, trade-off and
  what would reopen it in the existing source of truth. Update or retire superseded guidance
  alongside the change; don't grow permanent Markdown for every task.
- **Make quality checks usable.** In greenfield work, start with the stack's standard formatter,
  linter, type/compiler check where supported, and tests; give people a simple local command and
  enforce it in CI. In legacy repos, reuse existing tooling and enforce on the affected boundary
  or no-new-violations baseline before broadening. If the formatter exists but CI does not check it,
  add its non-mutating check to CI for changed files or the owning module when that gate is in
  scope; avoid unrelated cleanup or a CI rewrite for a tiny unrelated patch.
- **Test first where the risk warrants it.** For critical behavior or a regression, write the
  narrowest meaningful contract check and see it fail for the right reason before fixing. Capture
  a passing baseline for behavior-preserving refactors. Cover consequential failure paths and
  safeguards, not every line or implementation detail. For timing-sensitive behavior, control
  scheduling or use a fake clock in the contract test; measure wall-clock performance separately.
  If red-first is infeasible, say why and use
  the best available seam, reproduction, or verification.
- **Run the path the user uses.** Exercise the running app, CLI, service, or installed package.
  When the path isn't obvious or is repeatedly exercised, add or update a small feature map:
  user-facing name, entry point, runnable invocation or steps, and expected outcome. Keep evidence
  appropriate to the claim (assertion, trace, screenshot, recording, or artifact). Record what
  actually ran, what passed, what was unverified, and distinguish implemented from released.

See [practice notes](references/practice-notes.md) for examples and the source of the guardrail
and runtime-evidence ideas. Use specialist workflows when they improve the result.
