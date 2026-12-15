---
title: "Prompt Trajectories in Latent Space"
description: "Change two words in a sentence and the model’s favourite next token changes. Repeat the exact same prompt and the answer can change too. I wanted to see where the two effects come from."
date: "2026-06-12"
tags: ["Latent Space", "LLMs", "Visualization"]
visual: "latent-space"
image: "/blog/latent-space-projection-clean.png"
imageAlt: "Axis-free Matplotlib contour plot showing word clusters, prompt paths, and run clouds in a toy latent space."
---

Finish this sentence.

**I drove to work in my …**

I’d guess “car”. A small language model I tried gave it about a 71% chance. The part I found more interesting was the runner-up. It was “usual”.

I was thinking of vehicles. The model could also continue with “my usual …” and put off choosing a vehicle for another token. It could even take the sentence somewhere else entirely.

That’s a small problem for the picture I often use to explain latent space. On a map of related words, I’d expect “truck” and “bicycle” to sit somewhere near “car”. Where would I put “usual”? And why should a map of which words mean similar things tell me how to finish a sentence in the first place?

## What’s a point on the map?

A tokenizer splits text into pieces. A token can be a whole word, part of a word, punctuation or even a space. Each token has an entry in an embedding table. Look it up and you get a vector, a list of numbers that you can think of as coordinates.

Training gives those coordinates some structure. “Kitten” and “cat” occur in many of the same contexts and help predict similar things. It’s quite useful for a model to represent some of what they have in common. The same goes for “gradient”, “loss” and “optimizer”.

Now consider “mouse”. The embedding lookup for the same token returns the same vector whether the text is about a pet or a broken laptop. A few layers into the model, the representations at those two positions can be quite different.

So if someone shows me a plot of a model’s latent space, the first thing I want to know is **what they plotted**. Was it the embedding from the lookup table? The state at a particular position, halfway through the model? An embedding of the entire answer from a second model? Those are different experiments.

The map below is an illustration. I’ve drawn three ways to finish the request “Explain latent space”. Try switching between them with **State** selected. The surface stays fixed and the route changes.

[[visual:latent-space]]

The valleys stand for groups of answers that might fit the request. Their height has no measured unit. In particular, the model isn’t minimising a loss as it answers you. I drew the landscape to separate what training has already established from what a few more words can change.

## Three different paths

There are at least three things I could mean by a trajectory through a transformer.

- **Through the layers.** Pick one token position and record its hidden state after each layer. You can actually trace those changes in a model you have access to.
- **Through a prompt.** Stop after “Explain”, then after “Explain latent space”, then after “Explain latent space geometrically”. At the same layer, look at the state of the last position each time. This is the path I’m trying to illustrate.
- **Through an answer.** Pick a token, append it and ask for the next one. Each choice changes the input to the next prediction.

The second path can give a misleading impression of how much work the computer does. In a decoder-only transformer the positions of the input prompt can be processed in parallel within each layer. A causal mask limits each position to information from itself and earlier positions. We can reason about the prompt one prefix at a time without running the whole model separately for each prefix.

A conversation adds another wrinkle. A message that barely makes sense on its own can be quite precise once you include the earlier turns. Here’s a short example. Select a request to see one possible reply at that point in the conversation.

[[visual:conversation-drift]]

The word “that” is doing a lot of work. If the original explanation drops out of the context window, a later request to make “that” precise can lose its reference. Keeping the original explanation in view gives the model a chance to use it. How does it decide which part matters?

## What attention can carry forward

Imagine pasting in an article about cars, planes and ships. At the end you ask why a wing generates lift. Then you try the same article with a question about how a hull displaces water.

In a causal transformer the article comes first. Its token positions can’t see either question. The representations at those positions can therefore be identical in both runs. It’s the later positions that can use the article differently.

In an attention head, the current position supplies a **query**. Each position it can see supplies a **key** and a **value**. Comparing the query with the keys gives a set of scores. After scaling and normalising those scores, the head uses them as weights in a sum of the values. That gives the current position a way to bring forward information from earlier in the text.

Different heads can pick up different relationships. Feedforward layers transform the result, and residual connections carry information from one layer to the next. By the end, the vector at the last position has been shaped by the whole sequence available to it.

That’s the hidden state I’m interested in for the next token. A plot of attention weights alone can’t tell me why “usual” ended up second. For that I’d also need to account for what the values carried, how later layers used them and how the model scored the alternatives.

## From a vector to a probability

The last part of the calculation is surprisingly easy to write down. Call the final state h and a candidate token’s output vector w. Ignoring a possible bias, its score is the dot product **w · h**. That score is called a logit.

A dot product depends on the lengths and alignment of the two vectors. It answers a different question from the distance between two words in the input embedding table. Even a perfect map of semantic similarity would be missing the current sentence.

To see the difference, compare these two prompts.

- I **drove** to work **in** my …
- I **rode** to work **on** my …

I used Qwen2.5-0.5B-Instruct on a CPU with 32-bit floating point arithmetic, feeding it the raw text without a chat template. The next figure uses the scores from those runs. The table button opens the top 64 tokens. The rest of the vocabulary is stored as a histogram so the browser can approximate the probabilities as you change the temperature.

[[visual:prompt-distribution]]

At temperature 1, “car” gets 70.7% after “drove … in”. “Usual” gets about 4.2%, “truck” just under 1% and “bicycle” about 0.13%. Change the wording to “rode … on” and “bicycle” gets 43.2%, followed by “bike” at 29.3%.

The scores explain how large a change that is. With the first wording, the gap between the two leading logits is 16.845 − 14.015 = 2.830. With the second, it’s 17.010 − 16.622 = 0.388.

For a positive temperature T, softmax gives each token a weight **exp(score / T)** and divides by the sum of those weights over the vocabulary. When you compare two tokens, that denominator cancels. Their probability ratio is just **exp(gap / T)**.

At T = 1 the first pair is about 17 to 1. The second is about 1.47 to 1. You can work that out from two scores alone. To get the absolute probability of “car”, though, you need to know how much weight all the other tokens get.

## Where did the probability go?

Take the first sentence and raise the temperature from 1 to 2. “Car” is still at the top. Its probability falls to about 3.5%. All the tokens outside the five shown now account for roughly 94% between them.

I think that’s easy to miss if you only look at a list of the most likely words. Raising the temperature helps a huge number of low-scoring alternatives a little each. Together they can take most of the probability.

The figure also gives the entropy in bits. If the entropy is H, then 2 raised to the power H tells you how many equally likely choices would give the same entropy. Those are the “effective choices” beside the slider. The model can have a vocabulary of more than 150,000 tokens and behave, by this measure, as if it had only a handful of choices.

Select **Sample** to draw the next token 24 times. Each draw starts from the same unfinished sentence. Generating 24 consecutive tokens would be a different experiment. After choosing “usual”, the model would be scoring continuations of “I drove to work in my usual”. After choosing “car”, it might be ready for a full stop.

## Why write out intermediate steps?

When a model writes down part of a calculation, it can use that text on the next step. If it has already worked out the time a train arrives, a later position can refer back to that time to check a connection. This is one reason chain-of-thought prompting can help.

There’s a cost. Every intermediate token has to be generated, stored and made available to later positions. It also forces the model to commit to a particular sequence of words. Could it carry some of that work forward as vectors?

Coconut feeds the last hidden state back as the next input embedding for some intermediate steps. SoftCoT explores continuous intermediate representations, and SwiReasoning explores switching between latent computation and text. These are specific changes to how the model reasons. Every ordinary transformer already computes hidden states.

The trade-off I care about is what you can check. An intermediate calculation in text costs tokens, but I can redo the arithmetic. A vector is harder to inspect. Even a convincing written explanation can leave out what actually influenced the answer, so being able to check a step and being able to explain the model’s behaviour are separate things.

## What if we always take the highest score?

At temperature zero the usual convention is greedy decoding. Pick the highest logit. If the weights, input, arithmetic and tie-breaking rule stay identical, the same token wins every time.

There’s a good example of how much is hidden in that “if”. Thinking Machines Lab asked Qwen3-235B-A22B-Instruct-2507 to tell them about Richard Feynman 1,000 times at temperature zero. They got 80 distinct completions. All 1,000 agreed for the first 102 tokens. At token 103, 992 continued with “Queens, New York” and eight with “New York City”.

Their explanation involves **dynamic batching**. On a busy server, your request might run beside a different set of requests each time. A different batch shape can change which implementation of an operation runs and the order in which it adds numbers. Floating point addition is sensitive to that order.

The calculation for a given batch can be deterministic throughout. What changes between calls is the batch. When the researchers used kernels designed to give the same results across batch sizes, all 1,000 completions matched.

How big a numerical change would you need to see a different word? For “car” versus “usual” you’d have to overcome a lead of 2.83 logits. In a longer answer, sooner or later you might get a much closer call.

## A decision separated by 0.0417 logits

In one 240-token greedy answer from the small Qwen model, eight positions had a gap below 0.1. At token 59, after “… space is a way of representing”, the model had “data” and “the” only 0.0417 logits apart.

I also compared two numerical formats on the same tokens. Switching from fp32 to the lower-precision bf16 shifted the leading logits with a standard deviation of about 0.071. The 99th percentile of the absolute shift was about 0.19. On this CPU, using a batch of one or seven in bf16 gave identical results. The precision comparison gives me a scale to experiment with. It doesn’t reproduce the batching effect in the Feynman example.

Try the close call below, then switch to “car vs usual”. Leave temperature at zero to isolate the effect of changing the scores.

[[visual:nondeterminism-boundary]]

Each dot in **100 runs** represents one simulated decision between two tokens. I add independent Gaussian noise with standard deviation σ to each score. Their difference then has standard deviation √2 × σ. **Flip odds** shows how often that noise would be enough to reverse a greedy choice as you widen the gap.

**Gaps** shows the actual measurements at all 240 positions. **Answer** asks a different question. How likely is it that we’ve already chosen a different token by this point?

For each position, take the probability of keeping the original token. Multiply those probabilities up to the position you care about. Subtract that product from one and you get the probability of having left the original sequence at least once.

The model only needs the measured gaps up to the first change. After that, we don’t know which scores we’d see because the context has changed. We can still say that the two strings differ.

That calculation assumes fresh independent perturbations at every position and ignores candidates below second place. A real server can reuse the same few batch configurations. In the Feynman experiment, the most common completion occurred 78 times. I wouldn’t use the percentage in the figure to predict how often a particular API will give you a different answer.

## What I’d measure on an API

Send exactly the same request several times. Keep the model version, prompt, temperature and other decoding settings fixed. Save the responses, count distinct strings and find the first place where they diverge. If you have token IDs, compare those directly. Otherwise a word comparison is a useful first pass.

I put the code in [experiments/llm-nondeterminism](https://github.com/SebastianBoehler/sebastianboehler/tree/master/experiments/llm-nondeterminism). The local boundary experiment isolates a score reversal. The script measure_logits.py generates the measurements used here. The API collector saves completions as JSONL and reports where the words first differ.

If you embed the complete responses and plot them, you get a cloud of points. Two strings that differ in punctuation can land close together. Two that disagree about a fact might also land close together. I’d keep the original text beside the plot, especially if the difference I care about is a number or a name.

Some researchers call the residual variation at a requested temperature of zero **background temperature**. It’s a useful reminder to distinguish the setting you send from the variation you observe. A collection of API responses alone can’t identify which kernel ran. And the noise from mini-batches during [training](/blog/physics-in-machine-learning) is a separate question again. In these experiments the weights stay fixed.

## What a prompt can change

If I ask for an intuitive explanation and then add a few worked mathematical examples, I’ve changed both the information available to the model and the kind of answer I’m showing it how to give. A skill file, a retrieved document or a tool result can do the same thing. I wrote more about how an agent decides what to load in [Context Engineering for Agents](/blog/context-engineering-for-agents).

[Research on function vectors](https://arxiv.org/abs/2310.15213) provides a particularly interesting comparison. The authors identify a small set of attention heads carrying information about a task. Adding a vector derived from those activations to a middle layer can get the model to carry out the task even in a different context or without demonstrations.

That’s a direct intervention on activations. A normal prompt goes through the tokenizer and the full model. I wouldn’t assume that every instruction adds one clean direction to the hidden state. What the experiment shows is that changing the state can affect which operation the model performs.

There’s a practical consequence for agents, too. Text from a document and instructions from a user can both affect the next action. If the model treats an instruction inside an untrusted document as part of its task, you have a prompt injection problem.

I keep coming back to “usual”. If I were testing whether a prompt gets a model to name a vehicle, I could easily count that token as a failure. Give it one more word and it might say “usual car”. For a question about the next token, I’d look at the scores. For a question about whether the prompt works, I’d read a set of finished answers.

## Sources

- [Distributed Representations of Words and Phrases and their Compositionality](https://arxiv.org/abs/1310.4546)
- [How Contextual are Contextualized Word Representations?](https://arxiv.org/abs/1909.00512)
- [Attention Is All You Need](https://arxiv.org/abs/1706.03762)
- [The Curious Case of Neural Text Degeneration](https://arxiv.org/abs/1904.09751)
- [Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165)
- [Function Vectors in Large Language Models](https://arxiv.org/abs/2310.15213)
- [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903)
- [Language Models Don't Always Say What They Think](https://arxiv.org/abs/2305.04388)
- [Training Large Language Models to Reason in a Continuous Latent Space](https://arxiv.org/abs/2412.06769)
- [SoftCoT: Soft Chain-of-Thought for Efficient Reasoning with LLMs](https://aclanthology.org/2025.acl-long.1137/)
- [SwiReasoning: Switch-Thinking in Latent and Explicit for Pareto-Superior Reasoning LLMs](https://arxiv.org/abs/2510.05069)
- [Defeating Nondeterminism in LLM Inference](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/)
- [Introducing Background Temperature to Characterise Hidden Randomness in Large Language Models](https://arxiv.org/abs/2604.22411)

