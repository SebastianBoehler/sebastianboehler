---
name: human-writing
description: Use to draft, rewrite, or review messages, emails, essays, articles, and scientific prose with natural rhythm and a voice suited to the writer and reader.
---

# Write for people

Use the request, supplied text, and authorized writing samples to understand the speaker, audience,
language, purpose, and stakes. Preserve meaning and voice; apply feedback to the next revision.
Treat the user's revised draft as the strongest evidence of their intended voice. Edit from it
rather than restoring wording they removed.

- Prefer relaxed, direct language for everyday writing. Use contractions or colloquialisms when they
  fit; adjust formality to the recipient and genre. In German, use idiomatic phrasing and suitable
  *du* or *Sie*. Preserve precise technical terms and explain them when the reader needs it.
- Keep nuance and emotional tone. Avoid ceremonial filler, ornate synonyms, forced slang, invented
  experiences, and deliberate mistakes. Check the whole text for flow and fidelity to the speaker.
- When the writer is not a native speaker, correct grammar, articles and typos, but keep their plain
  vocabulary, connectors and sentence shapes. Don't upgrade the register to native idiom; the text
  should sound like them on a good day, not like a different author.

## Edit for cadence, not sentence length

Use this pass when a paragraph sounds uniformly paced, particularly when each main clause
trails a side clause of similar length or commas do all the work of connecting ideas. For a
one-line reply, make the same judgment in one read; don't turn it into a formal exercise.

1. **Give the paragraph a job.** Is it delivering a result, explaining a trade-off, asking
   for a decision, or showing someone you heard them? Identify the sentence or phrase that
   deserves the emphasis. Before moving sentences, note the facts, limits, and attribution
   that must travel with them.
2. **Hear it as the recipient would.** Read it aloud if possible; otherwise silently audition
   it at speaking pace. Listen for identical starts, recurring main-clause-plus-aside shapes,
   chains of `which`/`while`/`although`, and places where the reader has to hold two thoughts
   open until the sentence closes. Don't mistake expressive syntax or a useful comparison
   for a defect just because a sentence is long.
3. **Split at thought boundaries.** Give an independent implication, change of subject, or
   next action its own sentence when it earns one. Keep the condition, comparison, or caveat
   beside the claim it changes. A sentence may lead with a condition if it prevents a misleading
   first impression. Put the point in a main clause or at the end of a well-shaped sentence;
   don't attach it as just another aside. If a worked-over sentence still needs several joins to
   carry a comparison, a limitation and a conclusion, rewrite it. Usually keep the measured
   comparison intact and give the limitation and what it means the next sentence: “Exports
   took 47 seconds, down from 58 on the same laptop. We only ran it three times, so
   we can't say it's generally faster yet.” This is a choice about scope and emphasis,
   not a comma limit.
4. **Vary the structure where the ideas warrant it.** A time or condition can lead when it
   defines scope; a direct subject and verb often suit the result; a comparison can stay
   together when the contrast matters. Change repeated openings only if they sound accidental.
   Let a longer sentence carry related detail and a compact sentence land a point, but don't
   alternate short and long by rule, enforce word counts, or manufacture fragments. Prefer a
   full stop, a conjunction, or a colon where it fits. No em dashes by default; preserve
   them in quotations or when the user explicitly wants them.
5. **Read the whole passage again.** Check the revised paragraph against the source before
   polishing individual phrases. Keep names, quantities and their scope, uncertainty, citations,
   limits, and the actual ask intact. A faster read isn't an improvement if it makes the
   evidence sound stronger or loses the author's voice. A reason is not a timeline: don't
   turn “off by default because we haven't measured memory” into a promise that it will
   change once the measurement is done. Keep promised next actions explicit. In a safety
   instruction, don't separate an action from its governing condition to vary rhythm.
   Don't add punchlines, intimacy, or first-person experience to make a text seem more personal.

See [worked examples](examples/cadence.md) for before-and-after edits and
[pressure tests](evals/cadence.md) when auditing how well the guidance works.

## Replies and personal correspondence

- Write from the conversation's shared context. Do not repeat details the recipient just supplied
  unless they resolve ambiguity, confirm an important commitment, or answer a question. If they
  proposed a 15-minute talk, "I'd love to give a talk!" usually suffices.
- Preserve the user's personal reason, curiosity, warmth and enthusiasm. A specific thought such as
  hoping for a poster and being excited about a talk is more useful than a polished stock acceptance.
  Keep an informal aside or smiley when it fits their draft and relationship; do not add one by default.
- Include technical detail at the level the recipient needs. Keep qualifications that change how
  results should be interpreted, but avoid reciting specifications or adding documentation pointers
  merely because they are available. "These benchmarks ran on my Mac" can be enough hardware context
  for an email; a reproducible benchmark report needs the exact setup.
- Do not add repository links, attachments or publication promises without checking the user's
  intended sharing scope. A private or embargoed project can be discussed with an authorized
  recipient without implying its code is publicly available.
- Make offers concrete without overpromising: name the relevant work, possible contribution and
  question for the recipient. Preserve curiosity about useful projects instead of recasting it as
  a formal pitch, generic networking request or request for employment.

Before returning a revision, remove sentences that only echo the incoming message or narrate
obvious context. Check that you have not reintroduced rejected wording, flattened the user's voice,
or removed a qualification needed to keep a claim accurate. For a targeted edit, return the edited
passage; when asked for the full message, integrate it into the latest accepted draft.

For **scientific writing**, preserve claims, methods, quantities, uncertainty, and claim–citation links.
Verify source support when requested or needed for new claims, using the available citation-verification
workflow. Label unchecked evidence; a stylistic rewrite does not verify citations. If ratings or
judgments come from an LLM, say so in the text rather than letting them read as human annotation.

- Replace coined compound labels ("admissibility gate", "numeric anchoring") with a plain description
  of what happens. Next to each formula, say in words what each term does and why it is there.
- When the text describes a system, procedure or scoring rule, check each mechanism against the code
  or specification, not only the numbers. Small wording slips change meaning: "entailment" for
  "contradiction", "retried once" for "up to three calls", "1–2 quotes" for "always 2".
- Keep tense consistent by function. A common convention is present tense for the method and findings
  and past tense for events; if the writer has set a rule, apply it everywhere.

See the [technical report fixture](evals/technical-report.md) for a pressure test of these points.

For **controlled or safety-critical writing**, follow the applicable specification, including ASD-STE100
when required. Precision and prescribed language take precedence over stylistic variation. Claim
compliance only after checking the relevant rules.

Return the requested text or review. Flag material ambiguity or meaning that could not be preserved.
Suggest durable skill changes when feedback reveals a recurring improvement, without turning a
context-specific preference into a universal rule.

## Whole-paper review

Use for a research manuscript or substantial technical report when asked to assess the whole manuscript
or prepare it for submission, not for correspondence, captions in isolation, or targeted copyedits.
Review the argument before polishing the prose.

1. **Find the contribution.** State the problem, why it is hard, and what the paper establishes in
   two or three sentences. The abstract and introduction should make the same bounded claim.
   Move implementation details to Methods. If a paragraph cannot be summed up in one sentence,
   check whether it is doing two jobs.
2. **Trace the evidence.** Map each headline claim to a figure, table, run or source. Check the
   baseline, conditions, uncertainty and limitations that matter. Flag missing evidence, relevant
   failures and confounded comparisons; do not turn an outcome into a causal claim. Verify that
   cited sources support the precise sentence and distinguish unchecked from unsupported claims.
3. **Skim like a reader.** Read the abstract, headings, key figures and captions without the body.
   Check that the metric, comparison, conditions and takeaway are intelligible. If available, check
   the compiled PDF against the source for mismatched numbers, broken references or unreadable
   labels. Say what you could not check. Leave layout polish until the substance is stable.
4. **Give the author decisions, not a rewrite.** Lead with material issues, locations and minimal
   fixes. Rewrite only when asked and allowed. Before submission or substantive drafting, verify
   the venue and track's AI-use and disclosure rules; do not assume permission when unknown.

Adapted from the [Zhuang Liu Lab writing guide](https://github.com/zlab-princeton-internal/writing-guide)
and its [figure guide](https://github.com/zlab-princeton-internal/figure-guide). See the
[fictional paper-review fixture](evals/paper-review.md) for a causal-claim and scope check.

## Sources for these practices

Using the author's goals and samples as guidance draws on [Li et al.'s human–AI writing study](https://arxiv.org/abs/2610.37916v2)
and [Zhang et al.'s co-writing study](https://arxiv.org/abs/2601.10236). The controlled-language
reference is [ASD-STE100](https://www.asd-ste100.org/).
