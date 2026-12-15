---
title: "XGBoost and the Map of Machine Learning Approaches"
description: "Fit a line, a tree, a forest and a boosted model to the same noisy points. Where does each one go wrong, and when should you stop adding trees?"
date: "2026-06-24"
tags: ["Machine Learning", "XGBoost", "Model Selection"]
---

Suppose you want to predict whether a customer will leave. You know how long they’ve had an account, how often they use it and when they last logged in.

A week without a login might worry you if the customer used to log in every day. For someone who checks once a month, a week tells you very little.

I like this example because you can already say something about the model you need. The effect of one feature depends on another. You can write that interaction down yourself or use a model that can discover it. That’s a good place to start thinking about XGBoost.

## What does one example look like?

Predicting whether a customer leaves is classification. Predicting how many days they’ll stay is regression. Deciding which ten customers to call first could be a ranking problem. Boosted trees can do all three.

There are other questions you could ask of the same data. Clustering might help you find groups of customers with similar habits. Dimensionality reduction might let you see structure in hundreds of usage measurements. If each call changes what happens next and you want to learn a sequence of decisions from rewards, you’ve moved towards reinforcement learning.

For now I’ll stick to supervised prediction. Try changing the input from a table to raw text, or make it a requirement that someone can inspect each decision. The suggestions are how I’d choose a first experiment, before seeing any scores.

[[visual:model-selection-map]]

Even the same underlying data can lead you to different starting points. You could hand a model the full sequence of login events. Or you could calculate a few columns first, like the average gap between visits and how far the latest gap is above that average. In the second version you’ve already done some of the work for the model.

## What a straight line can tell you

A linear model multiplies each feature by a coefficient and adds up the results, plus an intercept. In logistic regression that sum gives the log odds of the event. With just the original two usage features, each extra day away has the same effect on the log odds for a daily visitor as for a monthly one.

That’s a fairly strong assumption. It’s also easy to test. Add a feature that compares the current absence with the customer’s usual gap. If that closes most of the performance gap to a more complex model, you’ve learnt something useful about the problem.

I’d keep this baseline around. It trains quickly, the coefficients are easy to inspect and it gives you something concrete to beat.

## A tree can ask a follow-up question

A decision tree might first split customers by how often they usually visit. For daily visitors, it can ask whether the last login was more than seven days ago. In the other branch it can use a different threshold or ignore that feature altogether.

Each split partitions the examples. At the end of a branch, a leaf supplies the prediction. A small tree makes the interaction easy to see. It can also be surprisingly fragile. Change a few examples, get a different first split and every decision below it may change.

A random forest tackles that problem by training many trees. Each typically sees a bootstrap sample of the rows and a random subset of candidate features at each split. For regression you average predictions. For classification you can combine votes or class probabilities. The less correlated the trees’ mistakes are, the more averaging helps reduce variance.

Boosting uses the next tree for a different job. It asks what the trees you already have still get wrong.

## What does the next tree learn?

Say the target is 10 and the current prediction is 7. The residual is 3. If the new tree predicts a correction of 3 for that example and the learning rate is 0.2, the ensemble moves from 7 to 7.6. The next round sees a residual of 2.4.

That’s where the gradient comes in. For the loss **½(y − F(x))²**, the negative derivative with respect to the prediction F(x) is exactly y − F(x). A tree fitted to the residuals approximates a step downhill in prediction space. For a different loss, such as classification log loss, you work out the corresponding negative gradient. You’ll often see it called a pseudo-residual.

Try starting at zero rounds. The vertical lines show how far each training point is from the current prediction. Add a few trees and watch those gaps shrink. Then switch to **Error by round** and keep going past the best validation round.

[[visual:boosting-playground]]

The filled dots are 70 training observations. The hollow ones are 70 separate validation observations. I used a sine wave with a linear trend and a jump of 0.5 when x exceeds 6.5, then added Gaussian noise. All four models see the same sample until you ask for a new one. With only one feature, the forest gets its diversity from resampling rows.

The errors are root mean square errors, so a large miss matters more than a small one. Training and validation errors compare predictions with noisy observations. Inside and outside the training range I can also compare predictions with the underlying curve, because here we know what generated the data.

Two things are worth trying.

- Increase depth and noise. The model can get closer to the training points as it gets worse on new ones. Look for the round where the validation curve starts to turn.
- Look beyond x = 10. Every tree sends all larger values to its rightmost leaf. Add or average as many of those trees as you like and the prediction stays flat out there. The linear model keeps going. Whether that helps depends on what the real curve does next.

## What XGBoost adds

The small example uses squared-error gradient boosting with regularised leaf values. XGBoost, short for extreme gradient boosting, goes further. Chen and Guestrin describe how to use both the slope and curvature of the loss to score potential splits and set leaf values.

For a leaf, add up the first derivatives to get G and the second derivatives to get H. With an L2 penalty λ, the optimal correction under the quadratic approximation is **−G / (H + λ)**. For our squared loss, H is the number of examples in the leaf.

That makes the penalty quite intuitive. Set λ to 3. A leaf with three observations gets half its unregularised correction. A leaf with twenty keeps about 87%. The small leaf has less evidence, so the same penalty changes its prediction much more.

You can also penalise adding leaves, cap the depth, sample rows and columns, or shrink each tree’s contribution with the learning rate. Early stopping uses validation performance to decide when to stop adding trees.

A lot of what made XGBoost useful was systems work. It can learn which branch to take when a value is missing. The original paper describes a weighted quantile sketch for finding approximate split candidates and a column layout designed to use the CPU cache efficiently. Searching for splits can use parallel hardware even though successive boosting rounds depend on one another. Those are things the one-dimensional example leaves out.

## Would I still start with trees?

For a table of measurements and engineered features, yes. Grinsztajn, Oyallon and Varoquaux compared models on 45 medium-sized datasets, with up to about 10,000 training examples. They point to three challenges for the neural networks they tested. Those models tended to learn smoother functions, suffered more from irrelevant features and had difficulty exploiting the particular orientation of the columns.

Think about rotating the two axes in the login example. A split on “days since last visit” suddenly requires a combination of both rotated coordinates. The original feature names carry information about where a useful boundary might be.

I’d be careful about turning a 2022 benchmark into a permanent rule. TabPFN v2 and TabICL are pretrained models for tables. On some small and medium datasets they’ve matched or beaten tuned boosted trees without a separate training run for each dataset. TabArena reports especially strong results for foundation models on small tables. Trees remain competitive on larger ones and when cost and latency matter.

For raw images, long text or audio, I’d usually try a network that can learn a representation. If I already have useful embeddings or summary features, I can put those in a table and compare again.

## The split I’d check first

Go back to the customer who hasn’t logged in for a week. Pick the day you’d make the prediction. Can you calculate every feature using only information available on that day? Did you accidentally include the cancellation request, or calculate the customer’s usual login frequency using the following month?

I’d settle that before tuning anything. Then I’d keep the split fixed, compare a constant predictor, a regularised linear model, a forest and a boosted model, and choose a metric that matches the decision. If the team can only make ten calls, I want to know who appears in the top ten. If someone uses the probabilities to plan staffing, I’d check calibration too.

After choosing the model on validation data, I’d test it once on a separate period. A small gain has to be worth the extra latency, maintenance and monitoring. If the simple feature about the customer’s usual routine does most of the work, I’d be quite happy to find that out.

## References

- [XGBoost: A Scalable Tree Boosting System](https://arxiv.org/abs/1603.02754)
- [XGBoost documentation](https://xgboost.readthedocs.io/)
- [Why do tree-based models still outperform deep learning on typical tabular data?](https://arxiv.org/abs/2207.08815)
- [Accurate predictions on small data with a tabular foundation model](https://pmc.ncbi.nlm.nih.gov/articles/PMC11711098/)
- [TabArena: A Living Benchmark for Machine Learning on Tabular Data](https://arxiv.org/abs/2506.16791)
- [Introduction to Boosted Trees](https://xgboost.readthedocs.io/en/stable/tutorials/model.html)
- [scikit-learn supervised learning guide](https://scikit-learn.org/stable/supervised_learning.html)
- [scikit-learn estimator selection guide](https://scikit-learn.org/stable/machine_learning_map.html)
