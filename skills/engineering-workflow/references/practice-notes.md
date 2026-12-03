# Applying the workflow

## From feedback to a guardrail

Start with the exact failure, the boundary it crosses, and the intended alternative. A safe
interface can require a scoped destination rather than making every caller re-derive it. Use a
type or dependency check where it can distinguish good from bad deterministically; use a contract
test for behavior the checker cannot see. Add one fixture that the rule rejects and one legitimate
use that passes. A useful diagnostic names the boundary, the permitted replacement, and any
exception mechanism. If old debt makes cleanup risky, prevent new instances and track the debt
separately. Keep one-off decisions and genuine trade-offs in prose; don't promote every review
comment to policy.

## Diagnose throughput and latency

Define an output quality gate first. Refresh the representative profile after each significant
change, because the limiting stage can move. For a data-movement hypothesis, compare unavoidable
bytes divided by measured sustainable bandwidth under comparable conditions, not the advertised
peak alone; add separate irreducible stages only when they cannot overlap. Include startup,
marshaling, copies, synchronization, contention, and cold/warm differences when they affect users.
A native boundary is not itself an optimization: compare a simpler fix and count build, portability,
fallback, and release costs before making it the default.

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
