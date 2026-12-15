---
title: "Context Engineering for Agents"
description: "A failing parser test is a good way to see which instructions an agent needs, which files it should open and what it can leave alone."
date: "2026-06-14"
tags: ["Agents", "Context Engineering", "Skills"]
visual: "context-engineering"
---

“Fix the failing parser test in this repository.”

What would you want the model to see next? I’d want the failing assertion, the input that produced it and probably a few lines of the parser. Most of that information doesn’t exist in the conversation yet. The agent has to go and get it.

That’s what makes context engineering interesting to me. You can spend a lot of time getting the first prompt right. A few seconds later, the most useful thing in the context window might be a line of output from a test runner.

## What goes in before the first command?

The software around the model, often called the harness, decides which instructions to include, which tools to expose and what comes back after a tool call. It can give the model a whole debugging manual up front, or tell it where to find one.

I’d start with the rules that apply to every task, the user’s request and a short index of what’s available. In a repository, an AGENTS.md file is a useful place to explain how to run tests, which files are generated and what to do about unrelated edits from another thread.

Try switching from debugging to plotting a CSV. The list of available sources stays the same.

[[visual:context-engineering]]

Why bother if everything fits? In “Lost in the Middle”, models often did worse at finding relevant information when it appeared in the middle of a long input. Chroma’s 2025 evaluation of 18 models also found that performance could degrade with input length, even on simple tasks. The size of the effect depends on the model and the task. A context window tells you how much text fits. It tells you very little about how reliably the model will use a particular line.

## When to open a skill

Suppose the parser runs in the browser and only fails when you paste text into a form. Now I’d like the agent to know how to reproduce the bug in a browser. Five minutes earlier, I had no reason to think that would matter.

A skill can package instructions, examples, scripts and a way to verify the result. Anthropic calls its approach to loading these pieces progressive disclosure. The name and description appear first. The agent can open the full instructions when the task matches, then read a particular reference or run a bundled script as needed.

There’s a small design problem here. If the description just says “frontend”, how does the agent know the skill covers clipboard events? A good description names the situations in which the skill would change what the agent does. That lets you leave out pages of detail without making the skill impossible to find.

## What I’d trust a memory to tell me

A debugging skill explains how to investigate the failure. A memory might say the same test broke after the last dependency update. That gives the agent a specific place to look in the diff.

I’d treat those two pieces of information differently. A note that the site deploys from master might have been accurate when someone wrote it. If the branch matters today, check the current deployment configuration. A note that another thread was editing the parser yesterday is a reason to inspect the working tree before touching it.

Memory can also contain private details. If the task is to plot a CSV, there’s little reason to retrieve a month of project history in the first place.

## What comes back from a tool call?

Imagine the test runner prints several thousand lines. Returning only “failed” loses the evidence. Returning the entire log makes the agent search for the same assertion again on the next turn.

For this bug I’d keep the command, the failing test name, the expected and actual values, and the relevant stack frames. I’d leave the full log somewhere the agent can inspect if the first explanation falls apart.

Then I’d want to see a small sequence of decisions.

- Reproduce the failure on the current checkout. If it passes, check what differed in the original run.
- Open the test and the parser together. Establish which behaviour the caller expects before changing either file.
- Make the smallest change that explains the difference. Run the failing case again, then the related tests.
- Inspect the diff. Report what ran and which behaviour still hasn’t been checked.

The next piece of context depends on the last observation. A browser screenshot might now be useful. A citation guide probably still isn’t.

## How much of the history should survive?

ReAct describes a model alternating between reasoning, acting and observing the result. Toolformer asks how a model can learn when an API call helps. Voyager saves code it can reuse after trying it in an environment. Generative Agents uses memory, reflection and planning to keep behaviour coherent over time.

They’re answering different questions, but they all have to decide what to carry forward. For a long coding session, I’d keep a short record of the original request, the current hypothesis, the evidence against previous guesses and the last command that reproduced the problem. An independent investigation can run in a separate context and return the finding and a pointer to the evidence.

When the conversation gets compressed, the difference between “the parser drops a newline” and “we suspect the parser drops a newline” matters quite a bit. Lose one word and the next round of debugging starts with an assumption presented as a result.

In [Prompt Trajectories in Latent Space](/blog/latent-space) I look at how changing the input changes the model’s hidden states and next-token scores. Here the engineering decision comes one step earlier. Of everything the agent could read, which piece of evidence would actually change its next move?

## Sources

- [Effective context engineering for AI agents (Anthropic)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Equipping agents for the real world with Agent Skills (Anthropic)](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)
- [Context Rot: How Increasing Input Tokens Impacts LLM Performance (Chroma)](https://www.trychroma.com/research/context-rot)
- [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629)
- [Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761)
- [Voyager: An Open-Ended Embodied Agent with Large Language Models](https://arxiv.org/abs/2305.16291)
- [Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442)
