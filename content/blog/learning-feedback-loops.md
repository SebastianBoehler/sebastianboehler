---
title: "Learning Is a Feedback Loop"
description: "Two groups read the same passage. The group that remembers more after five minutes loses its lead two days later. What would you change about how you study?"
date: "2026-06-14"
tags: ["Learning", "Neuroplasticity", "Study Systems"]
visual: "learning-feedback"
---

There’s a point in a proof where I think it’s very easy to fool yourself. You read a line, look at the next one and think, sure, that follows. Now cover the next line. Could you have written it?

Those are two quite different things to ask of your memory. And depending on when you check, you can come away with opposite conclusions about how to study.

## Five minutes or a week?

In an experiment by Henry Roediger and Jeffrey Karpicke, students read a short passage. One group read it again. The other tried to write down as much as they could remember, without seeing the answers. Later, both groups took a recall test.

If you were designing a study app and measured success five minutes later, you’d pick rereading. Try changing the delay.

[[visual:testing-effect]]

The difference at a week was 14 percentage points. That’s especially interesting because the students who practised recalling the passage never got feedback on that attempt. Trying to retrieve the material changed what they could retrieve later.

The numbers are the share of ideas recalled from a passage, with 30 students per condition in the first experiment. I wouldn’t take 14 points as a prediction for a maths exam. But I would be quite suspicious of a study method evaluated only at the end of the session.

## Where did the proof go wrong?

Say you’re trying to show that a continuous function has a maximum. You draw a curve on an interval, point at the highest point and stop. Someone tells you that you forgot an assumption. Which one?

Try the function f(x) = x on the open interval (0, 1). Pick any point. Halfway between that point and 1 you’ll find a larger value. The function is continuous and bounded, yet it never reaches a maximum. Now put the endpoints back in. What changed?

That’s the part of Socratic questioning I find useful. A small counterexample tells you exactly where to look. You can go back to the theorem, find the requirement that the interval be closed and bounded, and try to see where the proof uses it.

Hattie and Timperley distinguish feedback on the task, the process and how you check your own work. “You forgot an assumption” helps with this answer. “Try removing one assumption at a time and look for a counterexample” gives you a way to check the next proof yourself. Praise tells you very little about either.

The evidence for retrieval practice is stronger than the evidence for this particular tutoring style. Dunlosky and colleagues rate two related techniques, explaining a step to yourself and asking why a fact is true, as moderately useful. I’d use the questions to find the first mistake, then have the student redo that part.

## When would you try again?

If you can repeat the proof immediately, the last few lines may still be in working memory. Leave it for a while and you have to reconstruct them. Leave it too long and you might have no idea where to start.

In a study with more than 1,350 participants, Cepeda and colleagues found that the best gap between study sessions grew with the time until the test. As a fraction of that time, it actually shrank. The gap was roughly 20 to 40% for a test a week away and 5 to 10% for a test a year away.

Here’s how I’d put those decisions together for one proof. Change one choice and see what you’d learn about your own understanding.

[[visual:learning-feedback]]

You can do the same thing in biology by drawing a pathway from memory. Compare it with the original, then ask what would happen if one enzyme stopped working. In programming, start with a blank file, run the test and work out which assumption about the API the failing assertion contradicts. Come back later and implement it again.

## What changed in the brain?

Neuroplasticity covers changes in connections, structure and activity in the nervous system. The tricky part is connecting an observation at that level to a particular study technique. Roediger and Karpicke counted ideas on a page. Their experiment can’t tell us which synapses changed.

Draganski and colleagues did look at the brain. They reported small structural changes in regions involved in visual motion after adults learnt to juggle. The changes receded when practice stopped. Thomas and Baker (2013) also point out how study design and statistical choices can produce apparent structural effects in training studies.

I go into that distinction in [Neuroscience and Machine Learning](/blog/neuroscience-and-machine-learning). For studying, there’s a more immediate problem. You can get very good at repeating a mistake. That’s why I’d want a way to check what I’m practising.

## What I’d ask an AI tutor

“Ask me for the assumptions of the theorem. Wait for my answer. If I miss one, give me a function that breaks my version. Let me work out why. Then ask me to prove it for a different interval.”

The interesting test comes when you take the tutor away. In a field experiment with about 1,000 high-school maths students, Bastani and colleagues found that students with a plain GPT-4 interface performed 48% better during practice, then 17% worse on an exam without it, compared with the control group. A tutor designed to give hints and guide the student through the problem removed that observed penalty.

So if I want to know whether the tutor helped, I’d close the chat, wait a few days and hand the student a blank page.

## Sources

- [Test-enhanced learning: taking memory tests improves long-term retention](https://doi.org/10.1111/j.1467-9280.2006.01693.x)
- [Improving Students' Learning With Effective Learning Techniques](https://doi.org/10.1177/1529100612453266)
- [The Power of Feedback](https://doi.org/10.3102/003465430298487)
- [Spacing Effects in Learning: A Temporal Ridgeline of Optimal Retention](https://doi.org/10.1111/j.1467-9280.2008.02209.x)
- [Generative AI without guardrails can harm learning: Evidence from high school mathematics](https://doi.org/10.1073/pnas.2422633122)
- [Neuroplasticity - NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/NBK557811/)
- [Neuroplasticity: changes in grey matter induced by training](https://doi.org/10.1038/427311a)
