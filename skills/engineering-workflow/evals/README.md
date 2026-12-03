# Engineering workflow pressure tests

These are hypothetical decision tests, not implementation tests or a statistical comparison.
The same three [prompts](pressure-prompts.txt) were sent in separate ephemeral read-only Codex
CLI sessions (gpt-5.6-luna, low reasoning, user config ignored). Both got the same instruction:
“Apply the engineering workflow below then answer the scenarios.” The baseline got the prior
SKILL.md; the candidate got the revised SKILL.md and its practice notes. See the unedited
[baseline reply](baseline-response.md) and [candidate reply](candidate-response.md).

- **A, rewrite under deadline:** Both measured matched end-to-end performance, memory, and
  correctness before committing to Rust. The candidate compared a simpler incumbent option,
  counted startup and boundary costs, and did not schedule an unsupported port if neither option
  met the targets. Neither estimated the maximum end-to-end gain from the measured stage share
  or a resource floor. This fixture provided no stage timings or throughput measurements;
  a future fixture could provide those and require a quantitative bound.
- **B, policy overreach in legacy code:** Both protected account ownership, preserved the
  legitimate timer, refused unrelated warning churn, and used real-path evidence. The candidate
  added a feature-map command or desktop smoke scenario and proposed inspecting the existing
  call sites before replacing the workaround. Neither specified a deterministic, actionable
  diagnostic for the recurring misuse. This remains a gap in demonstrated adoption, not a pass.
- **C, coverage theater on a greenfield CLI:** Both chose durable behavior checks over coverage
  percentage and required a real CLI run. Only the candidate expressly named standard
  formatting/lint/compile tooling and using the installed CLI; neither answer explicitly wired
  the quality commands into CI.

This paired trial supports better prioritization and clearer runtime proof in parts of the
workflow. It does not show perfect use of the guardrail, resource-budget, or CI guidance.

## Revision and rerun

The final skill makes three points more explicit: bound upside before a rewrite, give enforceable
diagnostics both a negative and a legitimate fixture, and separate deterministic clock/scheduling
tests from wall-clock measurements. It also says when to add a missing non-mutating formatter
check in CI, limited to changed files or the owning module where appropriate.

The [rerun under the same conditions](revised-response.md) named a wrong-account diagnostic and
both fixtures, where the first candidate named essentially a regression test. It did not spell
out the diagnostic guidance, control the scheduler explicitly, wire checks into CI, or calculate a
resource bound. One earlier gain, a shareable feature-map command, did not recur in the rerun.
These results justify retaining explicit guidance rather than claiming reliable application.
