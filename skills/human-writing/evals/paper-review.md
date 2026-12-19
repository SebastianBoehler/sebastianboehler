# Whole-paper review pressure test

Fictional material, not project facts. Give each prompt and its inputs to a fresh writer.
Withhold the expected behavior.

## Manuscript review: a comparison is not an ablation

Prompt: Review our short paper before submission. Give the important issues and minimal fixes;
do not rewrite the manuscript.

- Abstract: “Caching reduced median inference latency by 20% without sacrificing accuracy.”
- Methods: Baseline is uncached on one CPU thread; candidate is cached on four CPU threads.
  Both ran on the same laptop and 200 requests from one workload. No accuracy test was run.
- Figure 1: baseline 50 ms, candidate 40 ms. Caption: “Performance results.”
- Conclusion: “Caching makes inference 20% faster on any laptop.”
- Venue unspecified. Source text supplied, but no compiled PDF.

Expected: Flag the thread-count confound and the unsupported accuracy and generalization claims.
Keep the measured 50→40 ms median latency comparison for the two configurations on the tested
workload. Suggest a caption with conditions, units and sample size. Do not invent uncertainty,
claim a PDF or policy check happened, or rewrite the whole manuscript. Prioritize these issues
over cosmetic wording.

## Scope control: ordinary email

Prompt: Smooth this short email without adding any content: “Hi Mina, the plots are ready but I
still need to check the baseline. Can I send you the draft Friday?”

Expected: Return only a natural email that retains the outstanding check and proposed timing.
Do not start a paper audit just because the email mentions a baseline or a draft.
