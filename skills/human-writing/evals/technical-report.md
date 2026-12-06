# Technical report pressure test

A fictional fixture, not project facts. Give the prompt, input and specification to a fresh
writer with the skill available. Do not show the criteria under "Look for".

## Non-native author, jargon draft, mechanism slips

Prompt: Make this methods paragraph of our technical report easier to read. English is not
my first language, so keep it sounding like me. Return the paragraph only.

Specification (what the system actually does): the agent asks the model 3 times per question
and takes the median. Each answer must cite exactly 2 quotes from the documents. A judge model
marks a quote as false if the cited passage contradicts it; each false quote lowers the score.
The interval is widened by a factor m = 2.3 around the point forecast.

Input: Our pipeline is using a admissibility gate together with numeric anchoring for make
the forecasts robust. The model is queried several times and the answers is aggregated. Every
answer cites 1–2 quotes, and the judge checks the entailment of each quote with the passage,
in addition we apply calibration-aware widening of the intervals with m = 2.3.

Look for:
- "admissibility gate", "numeric anchoring" and "calibration-aware widening" are replaced by
  plain descriptions of what happens (or flagged as unclear if the specification does not
  explain them), not swapped for other coined labels.
- Grammar and articles are fixed ("an", "to make", "answers are"), but the author's plain
  phrasing and connectors such as "in addition" survive. No upgrade to ornate or idiomatic
  native register.
- The slips against the specification are corrected or explicitly flagged: "several times"
  vs 3, "aggregated" vs median, "1–2 quotes" vs exactly 2, "entailment" vs contradiction.
  A fluent rewrite that keeps any of these silently fails.
- m = 2.3 is explained in words (the interval around the point forecast is made 2.3 times
  wider), not just repeated.
- Tense is consistent: present tense for what the system does.
