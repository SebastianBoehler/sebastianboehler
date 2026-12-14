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
- **Keep one owner for each decision.** Try extending or simplifying the existing path first.
  Before adding an abstraction, identify the policy, state or complexity callers can forget.
  Try removing wrappers that only forward arguments. For a refactor, identify which future
  change becomes easier and check that callers still observe the same behavior.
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
- **Check what a pass means.** Run the project's relevant format, lint, dependency, type or
  compile checks and targeted tests. Check that they include the changed path. If the patch
  changes selection, suppressions, snapshots, thresholds or CI triggers, explain any change
  in coverage and verify the intended behavior independently. Report skipped checks and why.
  For project setup, connect the stack's standard checks to a local command and CI. Use
  `repository-quality` when available for setup, audits and recurring failures. Keep tooling
  changes out of unrelated patches.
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
