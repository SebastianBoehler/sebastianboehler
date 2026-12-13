---
name: engineering-workflow
description: Use for software implementation, debugging, refactoring, performance work, technical design, and code review.
---

# Engineering workflow

Adapt to the project and user. This is a decision aid, not a mandatory repo audit, cleanup,
optimization pass, or extra approval gate for the requested work. Inspect only the relevant
paths by default. If a broader rewrite, performance project, security audit, or tooling rollout
looks valuable, explain the benefit, risk, and scope. Start that separate work only with the
user's agreement. Continue the agreed task unless that work is genuinely blocked.

- **Define the observable result.** Find the owning code, governing contract, and real caller.
  Identify what must work from that caller's point of view and the evidence that would show it.
  Inspect existing patterns for intent, constraints, and known workarounds; old code is evidence,
  not a mandate to copy it. Preserve real compatibility requirements.
- **Choose against the objective.** For a material design decision, compare the existing path
  with a viable simpler alternative. Weigh security and failure modes, latency, throughput,
  compute, peak memory, portability, operational cost, and maintainability as relevant. Treat stack
  choice as a means, not a preference to impose. Keep the existing stack when it serves the goal.
- **Investigate before prescribing.** Reproduce or get a trace; name the hypothesis and what would
  falsify it. If evidence contradicts the plan, revisit the cause, abstraction, or design before
  polishing the patch. When evidence is incomplete, use a small bounded probe or report the gap.
- **Optimize the actual limit.** Set a relevant workload, quality/correctness conditions, and
  target. Measure the end-to-end baseline and profile the limiting stage; include synchronization
  and data movement where relevant. For consequential headroom, estimate a resource floor or
  ceiling from measured effective throughput, unavoidable work, and traffic; state assumptions.
  Ask whether eliminating that stage entirely could meet the target before rewriting it.
  Compare matched workload/quality and report component and end-to-end results. Approach the real
  resource limit by reducing avoidable software work where the design and measurements justify
  it. A native binary isn't the goal; start with the simplest viable approach and consider changing
  the stack or adding a native path only if evidence and total costs warrant it. Stop when
  the target is met or further gains
  do not justify complexity; do not infer a production bottleneck from component timings alone.
- **Make performance patches reviewable.** Keep one measured change in the patch; leave unrelated cleanup
  and speculative abstractions out. State the behavior that must stay the same and run the smallest
  check that can catch a regression. Give one reproduction command and a matched before/after result
  with the workload, relevant environment, and untested cases. When the goal is reaching a quality
  target, report time to a fixed outcome; report throughput separately. Label a component-only improvement
  as such. Review AI-assisted code line by line, check it against an independent reference where
  practical, and be able to explain every changed invariant.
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
  scope; avoid unrelated cleanup or a CI rewrite for a tiny unrelated patch. Run the applicable
  checks yourself against what changed, such as a formatter check, lint, dependency boundary or
  graph check, type check, and targeted tests. Record which commands passed, what was skipped,
  and why. A rule described in Markdown alone is not a passing check.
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
