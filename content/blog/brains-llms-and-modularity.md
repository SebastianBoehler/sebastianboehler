---
title: "Why Brains and LLMs Both Become Modular"
description: "If you change the units a language model uses for arithmetic, what else breaks? A study of six dense models puts a number on the answer."
date: "2026-07-01"
tags: ["LLMs", "Neuroscience", "Mechanistic Interpretability", "MoE"]
---

A detective is trying to work out whether a witness is lying. You have to follow who said what, work out what the witness could have known and check whether someone could have made it across town in six minutes.

It’s one paragraph. You can get the grammar right and the physics completely wrong.

What I’d like to know is how much of the same machinery a language model uses for each part. If I interfere with the units it needs to reason about speed, will it also have trouble working out who knew what?

That’s why I found the preprint [Modular Cognitive Architecture Emerges in Large Language Models](https://pengrui-han.github.io/LLM_Modularity_Page/assets/paper.pdf) by Han, Andreas, Fedorenko and de Varda interesting. The authors do a version of that experiment. They find a much bigger effect when the two tasks belong to the same domain.

## Why compare a transformer with a brain?

In humans, some networks respond particularly strongly to language. Demanding formal tasks recruit parts of the multiple-demand network. Reasoning about other people’s beliefs involves regions associated with theory of mind. There’s also evidence for regions involved in intuitive physical reasoning. These networks communicate, and a problem like the detective story can draw on several at once.

It’s hard to tell from a brain alone why that organisation develops. Evolution, development, energy use and the physical cost of connecting cells all constrain the solution. A dense transformer trained to predict tokens has a very different set of constraints. Every token goes through the same stack of layers. Nobody had to set aside part of that stack for buoyancy or grammar.

If you still find a similar division of labour, it’s worth asking what computational problem both systems might be solving. First you need a definition of specialisation that you can actually test.

## Finding the units that matter

The authors start with 46 tasks. The four groups come from the neuroscience literature.

- **Language** includes agreement, anaphora, negative polarity, word categories and applying a morphological rule to a made-up word.
- **Formal reasoning** includes arithmetic, logic, code, sorting, sequences and equations.
- **Physical reasoning** includes buoyancy, elasticity, solubility, stability, temperature and motion.
- **Social reasoning** includes beliefs, goals, emotions, relationships and judgements about appropriate behaviour.

For each task they construct pairs of inputs. Change a grammatical cue or an operand and the correct continuation changes. They keep pairs where the model gets both versions right. Depending on the model, that leaves between 35 and 46 usable tasks.

Now take one hidden unit in a transformer’s feedforward network, also called the multilayer perceptron or MLP. How much does its activation change between the two inputs? And how sensitive is the model’s preference for the correct answer to a change in that activation?

Attribution patching combines those two pieces of information to estimate the unit’s contribution. For each task the authors keep the top 0.1% of positively attributed units across layers. Attention heads aren’t part of this selection.

They repeat the analysis on six instruction-tuned, open-weight models, ranging from 24 to 123 billion parameters. These are Mistral-Small-24B, Qwen2.5-32B, OLMo-2-32B, Llama-3.1-70B, Qwen2.5-72B and Mistral-Large-123B.

## What happens when you intervene?

One way to compare two tasks is to count the units they share and divide by the number of distinct units in either set. That’s the Jaccard index. The average was 12.9% within a domain and 3.0% across domains. All six models showed the same ordering. Within-domain averages ranged from 11.1 to 14.2%, compared with 2.3 to 3.5% across domains.

I find the next experiment much more convincing. Pick the units that matter for one task. While the model solves a second task, replace those units’ activations with the values they would have taken on the alternative input. This particular kind of ablation is called counterfactual activation patching. You can now measure the damage to the second task.

[[visual:modularity-bridge]]

On average, accuracy dropped by 25.9 percentage points within a domain and 2.5 points across domains. The ratio ranged from 6.1 to 12.3 across models. The score requires both members of a pair to be correct, so chance performance is 25%.

That average hides an important exception. For social reasoning the authors report p-values of 0.074 and 0.146 in their two tests. I wouldn’t claim the same strength of evidence for all four domains.

There’s also a useful distinction between **which units** and **which layers**. Many of the relevant units sit at similar depths in the middle and later layers. Different tasks use different subsets there. Some language units also appear earlier, consistent with a partial ordering where parsing comes first.

## Could you get the same result from the words alone?

Buoyancy questions mention materials. Questions about beliefs mention people. Maybe you could recover the four groups without looking inside a model at all.

The authors cluster tasks using four measures of text similarity. The adjusted Rand index measures how well those clusters agree with the proposed domains after accounting for chance. The text baselines score between 0.04 and 0.39. Clustering by unit overlap scores 0.78. The within-domain effect also survives their regression controls.

Two other checks help put the result in perspective.

- In GPT-2-small, which can do some of the language tasks but struggles with the reasoning tasks, most of the structure outside language disappears. Competence might matter here. With only 124 million parameters, GPT-2-small also differs enormously in size.
- On one model the authors vary the fraction of units they keep from 0.05% through 0.1%, 1% and 5%. The within-to-across ratio falls from about 5.4 to 1.4. The effect remains significant, but how modular the model looks depends a lot on where you draw the line.

These are results from a preprint. Some of the links between a particular task and a human brain network are hypotheses. The researchers measured language models in this experiment.

## Would a mixture of experts make this easier to see?

A mixture-of-experts model, or MoE, has a learned router that picks a subset of expert blocks for each token. This lets you add parameters without paying to use every one of them on every token.

It’s tempting to look for the physics expert. But an expert might specialise in punctuation, a language, a position in a sequence or the format of a particular data source. Load balancing also influences which tokens reach it. A routing log can tell you where tokens went. To establish what the expert contributed, I’d want an intervention like the one above.

The distinction I care about is that in the dense models, the researchers had to discover the groups of units after training. In an MoE you can point to the expert boundaries before training starts. Whether those boundaries end up matching anything like the four domains is an open question.

## My guess is interference

Go back to the witness. You need the timeline and the witness’s belief about that timeline in mind at the same time. They might contradict each other. Keeping those representations partly separate could help. During training it could also let the model improve at one task without undoing what it learnt on another.

The authors suggest interference as a possible explanation. Their experiment measures what happens when you change activations during inference. It doesn’t test whether separating computations protects a skill during training.

Two things make me cautious. The first is superposition. A network can represent many features using overlapping directions, and a single unit can respond to several unrelated features. Counting units gives you a coarse view of that structure. The second is the training data. People wrote the text these models learnt from. Some of the structure we recognise might already be in the corpus.

There’s a separate question about what persists between computations. In a [minimal model of a neuronal network](https://arxiv.org/abs/2607.14000), activity can go quiet while short-lived synaptic changes retain a state. How many fresh excitatory neurons that state can recruit strongly predicts whether activity returns. A transformer’s key-value cache comes to mind as a loose analogy for carrying information between tokens. That comparison is mine. The transformer’s weights stay fixed during ordinary inference.

I wrote about the lower-level comparison in [Neuroscience and Machine Learning](/blog/neuroscience-and-machine-learning). Here’s the experiment I’d like to see next. Train a model further on one domain, measure what happens to the others and check whether the original overlap predicts which skills get worse. That would get us closer to explaining why the separation emerged.

## Sources

- [Modular Cognitive Architecture Emerges in Large Language Models](https://pengrui-han.github.io/LLM_Modularity_Page/assets/paper.pdf)
- [Project page: LLM Modularity](https://pengrui-han.github.io/LLM_Modularity_Page/)
- [Code and data repository](https://github.com/Pengrui-Han/LLM_Modularity)
- [Functional specificity for high-level linguistic processing in the human brain](https://www.pnas.org/doi/10.1073/pnas.1112937108)
- [Broad domain generality in focal regions of frontal and parietal cortex](https://pmc.ncbi.nlm.nih.gov/articles/PMC3799302/)
- [Functional neuroanatomy of intuitive physical inference](https://www.pnas.org/doi/10.1073/pnas.1610344113)
- [People thinking about thinking people](https://web.mit.edu/bcs/nklab/media/pdfs/SaxeKanwisherNeuroImage03.pdf)
- [Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer](https://arxiv.org/abs/1701.06538)
- [Activity Regeneration from Silent States in Neuronal Networks with Transient Synaptic Memory](https://arxiv.org/abs/2607.14000)
