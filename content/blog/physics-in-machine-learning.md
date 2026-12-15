---
title: "How Physics Shows Up in Machine Learning"
description: "A noisy optimizer and a spring with missing measurements show two different ways to use physics. One helps explain training. The other changes what the model learns."
date: "2026-06-12"
tags: ["Machine Learning", "Physics", "PIML"]
visual: "physics-informed"
---

Imagine watching a spring oscillate for three and a half seconds. The sensor cuts out. Can you draw the next six and a half?

You could fit a curve through the measurements. If the readings are noisy, quite a few curves will do. Some keep oscillating, some flatten out and some go wildly off scale as soon as the measurements stop. If you know how the spring moves, you have a reason to prefer one curve over another.

That’s one way physics enters machine learning. There’s another that I think is just as interesting. Even if the data has nothing to do with a spring, the training process itself can look like a physical system.

## Why the weights keep moving

Take a regression problem with two weights. That’s small enough to draw the entire loss surface as a contour map. Pick a point and calculate the gradient using every training example. You now know which direction decreases the loss most quickly for a sufficiently small step.

Stochastic gradient descent, or SGD, estimates that direction from a batch of examples. Early on, most batches agree roughly on which way to go. Near the minimum, the average gradient gets small. The individual examples can still disagree quite strongly.

The figure runs the same problem 40 times, changing which examples land in each batch. Choose **Close up** and move the batch size from 4 to 256. At 256 each update uses the entire dataset.

[[visual:training-dynamics]]

In the full-batch run, all the paths coincide. With small batches and a constant learning rate, you can end up with a little cloud of final positions. The whole dataset is as well fitted as it can be at the minimum, but any particular batch might still pull you away from it.

That’s the part that reminds me of heat. The average gradient gives you a drift. The disagreement between examples keeps shaking the parameters around. For small steps and batches well below the dataset size, the scale of the stationary covariance depends roughly on the learning rate divided by the batch size. Halve both and you can get a similar spread, provided you give the optimizer enough steps to settle.

## How far can you push the analogy?

The cloud usually stretches more in one direction than another. You can describe that with an approximation near a quadratic minimum. Without momentum, in the small-step limit, the stationary covariance S approximately solves

**HS + SH = (η/B)C**

H describes the curvature of the loss. C describes how the gradients of individual examples vary at the optimum. The learning rate η sets the step size and B counts the examples per batch. The left side describes how the slope pulls the parameters back. The right side describes the noise driving them away.

The figure goes step by step, so its prediction also includes how far the average run still has to travel. It accounts for sampling without replacement. The dashed ellipse shows two standard deviations along the predicted principal axes. The calculation assumes the noise looks like it does at the minimum. With large steps and very small batches, that approximation can be poor.

Try a cosine schedule. As the learning rate falls, the updates get smaller. Now add momentum. It carries part of each update into the next one, which can increase the spread even when the path looks smoother. The figure drops the prediction here because the calculation assumes zero momentum.

Switch to **Loss** to see how much that motion costs. In this convex example there’s only one minimum. Noise can keep us above it. Whether SGD noise helps a deep network find flatter regions that generalise better is a different empirical question. This experiment can’t settle it.

## Back to the missing measurements

To predict the spring’s motion, I need to know where it is and how fast it’s moving. The same displacement could describe a spring moving left or right. Together, displacement and velocity give us a state. A differential equation tells us how that state changes.

For the simulated spring I used

**u″ + 0.4u′ + 4u = 0**

Here u is displacement, u′ is velocity and u″ is acceleration. The 0.4 controls damping and the 4 sets the stiffness for a unit mass. The spring starts at displacement 1 with zero velocity.

We can use the equation even after the sensor stops. Take a candidate curve, plug it into the left side and measure how far the result is from zero. Do that at 120 points over all ten seconds. The mean squared discrepancy gives us a penalty for violating the equation.

The fit minimises the mean squared error at the sensors plus **λ times the equation penalty**, with a small fixed regularisation term. At λ = 0 the equation has no influence. Increase it and watch what happens in the shaded region. Then tell the model the spring is 50% stiffer than it really is.

[[visual:physics-informed]]

The blue and orange curves use the same noisy observations and the same 36 Gaussian basis functions. Only the cost of violating the law changes. I used a linear combination of those functions so we can solve for the weights directly. That way a poor fit is easier to interpret. We don’t have to wonder whether a neural network needed another thousand training steps.

The error shown below the plot is the root mean square difference from the true motion beyond 3.5 seconds. In **Error vs weight**, follow the three curves as λ grows. A wrong law can still beat a very bad extrapolation. Try 24 sensors with zero noise and see what you give up by insisting on the wrong equation.

Physics-informed neural networks use a similar loss, often with partial differential equations. There the data and equation terms can be hard to balance during training. Even if you find a good minimum, you’ve only penalised violations where you checked. And of course you can be very good at solving the wrong equation.

## What can we build into the model?

For an ideal pendulum without friction, I’d worry if a model got the next few positions right but gradually added energy on every swing. A small error per step can turn into a completely different motion after a few hundred swings.

A Hamiltonian neural network learns a function H(q, p) of position and momentum. It derives the motion from that function. Along the continuous flow, the learned H stays constant by construction. Two sources of error remain. The model might have learnt the wrong energy function, and the numerical solver can introduce drift as it steps through time. For the damped spring above, conserving mechanical energy would itself be a mistake.

Symmetry gives us another way to narrow the possibilities. Rotate a molecule and its energy should stay the same. A predicted force should rotate with the molecule. The first property is invariance, the second equivariance. Convolutions use the translation structure of images. Group-equivariant networks extend that idea to transformations such as rotations and reflections.

## Where does the simulator fit?

A simulator can supply training data when measurements are scarce. If it’s too slow to use on every step, you can train a faster approximation and check its rollouts against the original. Sometimes the useful thing to learn is just the discrepancy between the simulator and the real system.

In reinforcement learning, the distinction I’d make is between the physics the agent experiences and the physics it gets to use. A simulated robot experiences gravity whatever its policy knows about it. Give the policy a dynamics model for planning, put torque limits on the actions, or reward stability, and you’ve changed the learning problem. DeepMimic uses reference motions to show the agent what successful movement looks like.

Each choice rules out some behaviour or makes it less attractive. I’d still want to check what happens when friction, delays or contact dynamics differ on the real machine.

## When is the landscape just a picture?

A neural ordinary differential equation learns a derivative and uses a solver to advance a hidden state. Diffusion models can describe generation as a path from noise towards data. In a Hopfield network, the dynamics can settle into a stored pattern at a local energy minimum. The states that converge there form its basin of attraction. Energy-based models more generally learn to assign lower energy to compatible configurations.

I also use a landscape to explain [Prompt Trajectories in Latent Space](/blog/latent-space). There it’s an illustration. Adding a token changes the context for the next prediction. The model’s weights stay fixed during ordinary generation.

There is one exact mathematical connection. Softmax has the form of a Boltzmann distribution, **p(token) ∝ exp(−E/T)**. Set E to the negative of a token’s score and T to the positive sampling temperature. Lower T and the highest-scoring tokens take more of the probability. That equation describes a distribution over the next token. It doesn’t imply the model rolls downhill through the conversation.

The spring gives me a quick way to tell these uses of physics apart. If I remove the equation from the loss, the fitted curve changes. If I stop calling SGD noise heat, every update stays exactly the same.

## Sources

- [Physics-informed machine learning](https://www.nature.com/articles/s42254-021-00314-5)
- [Physics Informed Deep Learning (Part I)](https://arxiv.org/abs/1711.10561)
- [Stochastic Gradient Descent as Approximate Bayesian Inference](https://arxiv.org/abs/1704.04289)
- [A Bayesian Perspective on Generalization and Stochastic Gradient Descent](https://arxiv.org/abs/1710.06451)
- [On the Generalization Benefit of Noise in Stochastic Gradient Descent](https://proceedings.mlr.press/v119/smith20a/smith20a.pdf)
- [Neural Ordinary Differential Equations](https://arxiv.org/abs/1806.07366)
- [Hamiltonian Neural Networks](https://arxiv.org/abs/1906.01563)
- [Neural networks and physical systems with emergent collective computational abilities](https://pmc.ncbi.nlm.nih.gov/articles/PMC346238/)
- [A Tutorial on Energy-Based Learning](https://yann.lecun.com/exdb/publis/pdf/lecun-06.pdf)
- [DeepMimic: Example-Guided Deep Reinforcement Learning of Physics-Based Character Skills](https://arxiv.org/abs/1804.02717)
- [A Survey on Physics Informed Reinforcement Learning](https://arxiv.org/abs/2309.01909)
- [Group Equivariant Convolutional Networks](https://arxiv.org/abs/1602.07576)
- [Geometric Deep Learning: Grids, Groups, Graphs, Geodesics, and Gauges](https://arxiv.org/abs/2104.13478)
- [Representation Learning: A Review and New Perspectives](https://arxiv.org/abs/1206.5538)
