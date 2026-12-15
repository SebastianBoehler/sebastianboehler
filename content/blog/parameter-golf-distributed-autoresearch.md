---
title: "Parameter Golf and Distributed Autoresearch"
description: "Seven leaderboard entries came from an account Weco identifies as its agent Aiden. I’m more interested in what other competitors did with the code."
date: "2026-06-15"
tags: ["Agents", "Machine Learning", "Open Research"]
---

The part of OpenAI’s [Parameter Golf](https://github.com/openai/parameter-golf) that reminds me of decentralised finance is what happens the day after someone publishes a good idea.

You can read the code, change one part and try it yourself. Someone else can combine your change with a trick from a third person. In a private lab, a lot of that history would be scattered across notebooks, training logs and Slack threads. Here you can follow much of it through public pull requests.

The analogy only goes so far. OpenAI set the rules, ran the leaderboard and had people review submissions. What I care about is that independent teams could use each other’s work almost immediately, including work by a software agent.

## What counted as an improvement?

For a main-track record, the model weights and training code had to fit in a 16 MB artifact. Training had to finish in under ten minutes on eight H100 GPUs. The score measured how many bits the model needed per byte of FineWeb validation text. Lower was better. Scoring per byte also meant that two entrants could use different tokenizers and still compare results.

Those limits make for some interesting trade-offs. A change to the architecture might improve the model and leave too little room to store the weights. A quantization trick might buy that space back. A faster data loader could give both versions more training steps.

Now suppose you change the learning rate schedule and get a better score. What does the next person need from you?

[[visual:autoresearch-loop]]

OpenAI reports more than 1,000 participants and over 2,000 submissions. A lot of entries made small changes to previous high scorers. Useful ideas spread quickly. So did some invalid ones, which made reproduction and review particularly important.

## Where Aiden shows up

The plot follows the main-track table in the repository on 4 May 2026, at commit f5c0793. It includes the baseline and leaves out the unlimited-compute submissions. Move through the entries one at a time, especially on days when several people submitted.

[[visual:parameter-golf-frontier]]

The distinction between a listed entry and a new best matters here. The 24 March ternary quantization entry scored 1.1570 and didn’t take the lead. The last entry, dated 1 May, came in after the 30 April deadline under a grace policy. Towards the end, an improvement could be around a thousandth of a bit per byte.

Weco says [Aiden](https://www.weco.ai/blog/parameter-golf-aiden) ran for 22 days, got seven leaderboard records merged and received 435 citations to its pull requests from other contributors. It also reports an acceptance rate above the community average.

You can check the seven entries in the public repository under dexhunter or Dex Hunter, starting with Full GPTQ and XSA on 29 March and including work on CaseOps and SmearGate/LoRA-TTT in April. Weco supplies the link between that account and Aiden. The table alone can’t tell you how much of each change came from the agent, or what another competitor took from a cited pull request.

That last question is the one I’d spend more time on. If a human improves an agent’s patch and another agent uses that improvement a week later, who gets credit? You can count references. Working out which change made the later result possible takes more work.

## Searching over code

Weco’s open-source [AIDE ML](https://github.com/WecoAI/aideml) gives a useful way to think about the search. In the [AIDE paper](https://arxiv.org/html/2502.13138v1), each node in a tree is a version of a script. The agent can draft a new solution, debug a broken one or branch off a working version. Execution logs and benchmark scores help it decide which branch to try next.

Suppose I launch a sweep over learning rate and batch size. No combination of those two values is going to change how I account for the size of the tokenizer. An agent that can edit the scoring and training code can at least investigate that question. It can also try recurrence, change how weights are stored or add test-time training. Of course, it can just as easily introduce an accounting error that makes the score look better.

That’s where the surrounding system starts to matter more to me than the code generator. I’d want each run to have a parent, a diff, a fixed budget and a record of the environment. The scheduler needs to know what has already failed. A separate scorer needs to enforce the rules. Before anyone spends time reviewing a change, someone should be able to replay it from a clean checkout.

## What gets expensive when experiments get cheap?

Weco describes keeping most attempts local and publishing a selection. From the organiser’s side, OpenAI describes how coding agents made experiments more accessible and increased the work involved in checking submissions and assigning credit.

I’d watch three things in the next competition.

- **Reuse.** Can you trace a result back through the changes it depends on, including the ones that never held the top spot?
- **Overfitting.** After thousands of decisions based on the same validation score, how much of the gain survives a hidden test and an independent rerun?
- **Review time.** How much work does a reviewer have to do for each improvement that survives those checks?

Weco’s early-access pitch was to run Aiden inside a team’s own environment. I can see the appeal even when the data and code have to stay private. The next person in the lab can pick up a run, see what changed and branch from it. In that sense it feels quite close to continuous integration.

The bit I’d borrow from Parameter Golf is the pull request history. A leaderboard tells me who got there first. If I’m about to spend another ten minutes on eight H100s, I’d much rather know where to start.

## Sources

- [OpenAI: What Parameter Golf taught us](https://openai.com/index/what-parameter-golf-taught-us/)
- [OpenAI Parameter Golf repository](https://github.com/openai/parameter-golf)

- [Weco: Aiden in OpenAI Parameter Golf](https://www.weco.ai/blog/parameter-golf-aiden)
- [AIDE ML repository](https://github.com/WecoAI/aideml)
- [AIDE paper](https://arxiv.org/html/2502.13138v1)
- [AIDE project page](https://www.aide.ml/)
