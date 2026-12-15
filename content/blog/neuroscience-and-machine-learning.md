---
title: "Neuroscience and Machine Learning"
description: "Two inputs can make a neuron fire if they arrive close enough together. Change their timing and the spike disappears, even when both connections stay just as strong."
date: "2026-06-14"
tags: ["Machine Learning", "Neuroscience", "Brain-Inspired AI"]
visual: "neuro-inspired-learning"
---

Take two inputs to a neuron. Neither is strong enough to make it fire on its own. Together they might be. What would you change to make that happen more often?

If you’re coming from machine learning, you might turn up the weights. There’s another option. Get the signals to arrive closer together.

That second answer is why I like the comparison with neuroscience. A simple neural network diagram leaves out something that can decide the entire outcome of this experiment. It leaves out how long the arrows take.

## Two signals, four milliseconds apart

An artificial neuron in a basic feedforward network multiplies its inputs by weights, adds them up and applies a function. In a biological neuron, signals arrive at different locations on the dendrites and cell body. Their effects depend on what happened there a moment earlier.

We can already see why timing matters in a very simple model. Let the membrane voltage start at −70 millivolts. When it reaches −55 millivolts, the neuron fires and we reset it. Between inputs, the voltage drifts back towards rest with a time constant of 15 milliseconds. This is a leaky integrate-and-fire neuron.

Give it two inputs of 9 millivolts each. The first arrives at 10 milliseconds, the second at 14. By then the first contributes about 9 × exp(−4/15), or 6.9 millivolts. Together they add about 15.9 millivolts. Just enough.

Try it under **Synapse**. Then switch to **Myelin**, where the strengths stay fixed, and change how fast the second signal travels.

[[visual:neuro-inspired-learning]]

The numbers are illustrative. The model lets us separate three things that are much harder to prise apart in a living circuit. How large was the input? When did it arrive? If the outcome mattered, which connection should change next time?

## What a weight leaves out

A synapse is where one cell influences another. Long-term potentiation can increase the effectiveness of that connection. Long-term depression can decrease it. This is the comparison with an artificial weight that I’d keep. After learning, the same input can have a different effect on the next unit.

The analogy gets harder once you ask how to store that change. A weight in a network is a number. At a synapse, the receptors, cell types, location and recent activity all matter. Even the order in which the two cells fire can affect what changes.

Myelin wraps the axon, the long fibre that carries a spike away from the cell body. It helps signals travel quickly and reliably. Activity can influence myelination, and research on motor learning points to a role in coordinating when signals reach their targets.

In the example, both axons are 15 millimetres long and both cells fire at the same time. Signal A travels at 5 metres per second and arrives after 3 milliseconds. At 1 metre per second, B takes 15 milliseconds. By the time B arrives, most of A’s contribution has gone.

Speed B up to match A and the two arrive together. Keep increasing the speed and B starts arriving **before** A. What matters to the cell downstream is the gap. The speed control isolates that effect. It leaves out the biology of how a sheath develops.

## Which connection deserves credit?

Now put the two inputs a few seconds apart. Somewhere downstream an action succeeds, and a reward signal arrives. How could a synapse that was active earlier know that it should change?

Machine learning has a particularly good answer for a differentiable computation. Backpropagation applies the chain rule to calculate how sensitive the loss is to each weight. The optimizer uses those gradients to update the weights.

To implement ordinary backpropagation in a brain, the backward calculation would need access to the forward weights in transposed form. This is the weight transport problem. There’s also the question of how a circuit would convey a signed error of the right magnitude to each layer. Feedback in a brain can change the activity of the cells doing the computation itself. Feedback alignment and target propagation explore ways to relax some of these requirements. How biological circuits assign credit remains an open question.

One idea I find particularly interesting is a **three-factor learning rule**. Activity on either side of a synapse leaves a temporary mark, called an eligibility trace. It fades over hundreds of milliseconds to seconds. A third signal, such as a burst of dopamine, can turn a surviving trace into a longer-lasting change.

Go back to **Credit** in the figure. A is active at zero seconds, B at two seconds and C never becomes active. Move the reward to three seconds. With a one-second time constant, A has about 5% of its original trace left. B has about 37%. Without a trace, the model only counts activity within a 50-millisecond window, so neither gets credit at three seconds.

There’s an obvious problem. What if A caused the reward and B just happened to be active more recently? A trace gives the circuit a memory of recent activity. It can still reward the wrong connection.

## What does “brain-inspired” buy us?

Reinforcement learning has a similar problem when an agent takes a series of actions and only sees the outcome at the end. Some dopamine responses resemble a reward prediction error, the difference between what happened and what the agent expected. That’s a much more specific connection than saying that both brains and agents learn from rewards.

I’d want the same level of detail for other ideas we borrow.

- **Hebbian learning** uses the activity of connected units to decide how their connection changes. Neuromodulation can determine when to apply that change.
- **Spiking networks** let the timing of discrete events carry information. You can ask whether the result survives a change in conduction delay.
- **Replay and consolidation** revisit earlier experience. One question is whether that helps a system keep an old skill while it learns a new one.
- **Predictive coding** uses discrepancies between predictions and incoming signals at different levels. Recurrent connections let later activity influence earlier processing.

Even a familiar term like attention needs care. Transformer self-attention computes a weighted combination of values in a forward pass. Calling that operation attention tells you very little about feedback in a biological circuit.

For me the useful test is whether borrowing the idea changes the experiment I’d run. With those two inputs, I’d have started by varying the weights. Now I’d also freeze both weights and vary the delay.

## Sources

- [The synaptic plasticity and memory hypothesis](https://pmc.ncbi.nlm.nih.gov/articles/PMC3843897/)
- [Long-term potentiation: 50 years on](https://royalsocietypublishing.org/doi/10.1098/rstb.2023.0218)
- [Myelin plasticity: sculpting circuits in learning and memory](https://pmc.ncbi.nlm.nih.gov/articles/PMC8018611/)
- [Myelin plasticity and nervous system function](https://www.annualreviews.org/eprint/MTiTvMWWPAJv9SIZBCyZ/full/10.1146/annurev-neuro-080317-061853)
- [Motor learning requires myelination to reduce asynchrony and spontaneity in neural activity](https://pmc.ncbi.nlm.nih.gov/articles/PMC6899965/)
- [Understanding dopamine and reinforcement learning](https://www.pnas.org/doi/10.1073/pnas.1014269108)
- [Solving the Distal Reward Problem through Linkage of STDP and Dopamine Signaling](https://doi.org/10.1093/cercor/bhl152)
- [Neuromodulated Spike-Timing-Dependent Plasticity, and Theory of Three-Factor Learning Rules](https://doi.org/10.3389/fncir.2015.00085)
- [Backpropagation and the brain](https://pubmed.ncbi.nlm.nih.gov/32303713/)
- [The combination of Hebbian and predictive plasticity learns invariant object representations](https://www.nature.com/articles/s41593-023-01460-y)
- [Brain-inspired learning in artificial neural networks: a review](https://pubs.aip.org/aip/aml/article/2/2/021501/3291446/Brain-inspired-learning-in-artificial-neural)
