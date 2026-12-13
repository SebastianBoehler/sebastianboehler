# Applying the workflow

## From feedback to a guardrail

Start with the exact failure, the boundary it crosses, and the intended alternative. A safe
interface can require a scoped destination rather than making every caller re-derive it. Use a
type or dependency check where it can distinguish good from bad deterministically; use a contract
test for behavior the checker cannot see. Add one fixture that the rule rejects and one legitimate
use that passes. A useful diagnostic names the boundary, the permitted replacement, and any
exception mechanism. If old debt makes cleanup risky, prevent new instances and track the debt
separately. Keep one-off decisions and genuine trade-offs in prose; don't promote every review
comment to policy. Use comments for why something exists, units, invariants that are not obvious,
or non-local constraints. A check enforces behavior; a comment does not. Prefer the
[executable boundary example](../examples/repo-guardrails/README.md) to a copied prohibition.

## Set up the repo for the next change

1. **Name boundaries and show a good path.** Put a small working example in the location an
   agent would inspect. Replace or mark stale patterns in that same area. Don't ask agents to
   distinguish three abandoned implementations by reading more Markdown.
2. **Make local and CI checks match.** Expose one fast command, or a few clearly named commands,
   for formatting *checks* (not auto-edits), lint, type or compile checks and relevant tests.
   Put the least expensive deterministic guard closest to the owning interface. Check a
   representative invalid use and an allowed one before turning it into a gate. For a legacy
   codebase, baseline known debt rather than blocking unrelated work.
3. **Keep one route to the truth.** The README should make it possible to install, run, and
   verify real behavior. Contracts belong in types, schemas, API docs and tests as appropriate;
   project guidance says where they live. Update an existing page instead of adding a status,
   planning, or decision file for an ordinary patch. Keep logs with their project or review
   rather than in permanent instructions. Preserve handoffs, operating procedures and durable
   intent that aren't expressed in code.
4. **Record when a real decision should change.** For example: “Keep the Python parser while
   network wait dominates. Reopen after a representative replay shows parsing dominates and a
   native trial improves end-to-end p95 at equivalent correctness.” A superseded decision gets
   removed from active guidance or clearly marked with its replacement. Don't rewrite an
   external contract or stable user requirement without their authorization.

## Decide proportional to the request

A wording change needs the owning component and a relevant smoke check, not a profiling
campaign. If you notice a slow bootstrap or an enforceable convention nearby, mention it
separately without modifying it. For a greenfield or agreed architecture change, pick the
smallest stack that meets the product goal and documented constraints. Compare realistic
alternatives, including keeping the current approach. Put security, resource budgets,
failure behavior, and ownership in that comparison before committing to a design.

## Diagnose throughput and latency

Define an output quality gate first. Refresh the representative profile after each significant
change, because the limiting stage can move. For a data-movement hypothesis, compare unavoidable
bytes divided by measured sustainable bandwidth under comparable conditions, not the advertised
peak alone; add separate irreducible stages only when they cannot overlap. Include startup,
marshaling, copies, synchronization, contention, and cold/warm differences when they affect users.
A native boundary is not itself an optimization: compare a simpler fix and count build, portability,
fallback, and release costs before making it the default.

## Review a performance patch

A faster RL encoder can increase steps per second without making a policy reach a target score
sooner. Compare the candidate and baseline on the same observations and training setup. Measure
time to a predeclared score on separate evaluation episodes and report throughput separately.
Label training-only or component-only measurements rather than treating them as proof that the
user-facing path improved. In the PR, explain the problem and change, give the reproduction
command and results, and name the limits. Keep exploratory alternatives outside the patch.

See Joseph Suarez's [PufferLib 4.0 engineering write-up](https://puffer.ai/blog/engineering-4.0/)
for the distinction between peak throughput and training time, and for checking generated
kernel code against a numerical reference before cleaning it up.

## Make closure repeatable

A short feature-map entry could be: “Export saved report → Reports / Export → run the desktop
smoke scenario on the seeded workspace → assert the account-scoped report was written and confirm
the prior file stays intact when the write is interrupted.” A CLI can use the installed artifact
and fixtures; a library can use a documented invocation from a clean environment. A screenshot
cannot prove persistence, and isolated tests cannot by themselves show the integrated entry point
works. Match the evidence to the claim.

## Source

[Lauren Tan, *All Code Is Slop (Except Mine)*, AI Engineer](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine):
5:00 for scoped framework and import constraints; 6:56 for misleading timer precedents and
actionable diagnostics; 9:40 for feature maps and running-app evidence. The talk's specific bans,
stack, and automation policy are case studies, not defaults.
