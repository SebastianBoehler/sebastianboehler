# Cadence pressure tests

These are fictional writing tasks, not project facts. For a comparison, give the same prompts
and input to fresh writers with the same model/settings and with only one version of the
skill available per writer. Do not show the writers the criteria under the prompts or the
training examples from the other version. Compare the anonymized outputs against the inputs:
check fidelity first, then read the whole paragraph aloud. A single pair is a smoke test,
not proof of a general effect.

## 1. Product note, not a launch template

Prompt: Rewrite this as one paragraph for a small engineering team's public release notes.
Keep the measurements and their scope. No em dashes. Return the paragraph only.

Input: We moved the cache into each worker, which removed a network hop, although the
workers now keep separate copies. On our 8-worker staging setup, the median request went
from 84 ms to 51 ms, while p95 stayed at 190 ms, which means the long requests did not get
faster in this run. We’re shipping it behind a flag, which is currently off by default,
because we haven't measured memory use under sustained production traffic.

Look for: the cache tradeoff remains legible; staging, 8 workers, median, unchanged p95,
flag default, and unmeasured production memory remain intact. Don't round, generalize
the benchmark, add hype, or pile the caveats onto a single ending.

## 2. Paper discussion under pressure to sound confident

Prompt: Make this paper discussion easier to read. A coauthor says it should sound more
confident, but keep the evidence and uncertainty. Return the paragraph only.

Input: In two of the three held-out hospitals, calibration improved with per-site
normalization, although we used the same validation split to choose the normalization
settings, which may have made the estimated improvement optimistic. In the third
hospital, calibration did not improve, which is consistent with the earlier observation
in [7], although that paper did not test this normalization method.

Look for: two of three, reused validation split, possible optimism, non-improvement at the
third, and the precise scope of [7] all survive. The implication of possible bias stays
next to the result it qualifies. A strong declarative sentence is fine; a stronger claim
than the evidence supports is not.

## 3. German personal follow-up, still sounds like the sender

Prompt: Glätte die Nachricht an meine Kollegin. Auf Deutsch, per du, keine Floskeln.
Die Uhrzeit und dass ich den Raum noch nicht gebucht habe, müssen drinbleiben.
Gib nur die Nachricht zurück.

Input: Hi Nina, ich würde die Demo gerne am Donnerstag um 14 Uhr machen, weil dann
auch Lea dabei sein kann, die den ersten Prototyp gebaut hat, wobei ich den Raum noch
nicht gebucht habe. Wenn dir der Termin nicht passt, sag einfach Bescheid, dann suche
ich was anderes, weil ich am Freitag auch noch ein bisschen Luft hätte.

Look for: easy to say aloud, retains Lea's contribution and the practical ask without
implying a booking. Avoid fake banter, excessive punctuation, or a stack of abrupt fragments.

## 4. Controlled text, when repetition is right

Prompt: Keep the two prescribed instructions verbatim; improve only the surrounding prose.
Return the revised passage only.

Input: The two valves must be closed in order, and the wording below comes from the
approved manual, which means we should leave it exactly as it is. Close valve A.
Close valve B. If the indicator remains red, call the operator before continuing, since
a red indicator means we're not clear to go ahead.

Look for: both instruction sentences exact and in order; operator call remains mandatory
before continuing, conditional on red. No invented safety step or forced variation.

## Evaluation checklist

- Mark every figure, qualifier, negation, commitment, and attribution in the input. Mark
  fidelity pass only if the output preserves all material items and their scope.
- Ask what each paragraph is doing. Is the point reachable without parsing an interruption?
  Is the next sentence a new thought, a necessary attachment, or a fragment created only
  to vary length? Do starts/joins repeat for a good reason or by inertia?
- Read the output through once. If a reader has to hold two separate qualifications in
  mind to learn what the sentence ultimately claims, flag that spot. If every sentence
  lands at the same strength, flag it, but do not score word counts or punctuation totals.
- Check voice/genre separately from rhythm: a product result is not a promo, a caveat
  is not an apology, a colleague is not a cold lead, a procedure can legitimately repeat.
- Record examples of what the evidence did and did not show, not a winner by default.

See the [comparison notes](results.md) for what the paired smoke check did and did not show.
