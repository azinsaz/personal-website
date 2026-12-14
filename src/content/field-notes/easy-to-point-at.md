---
title: "Easy to point at"
navLabel: "easy to point at"
description: "Post-training doesn't ask people to describe a good answer. It shows them two and asks which is better. Comparison is cheap, and taste may be built from it."
summary: "Post-training turns piles of pairwise choices into a score a model can climb. People are often quicker and steadier when they compare than when they rate, and taste may be a long history of those comparisons."
lede: "Post-training doesn't ask people to describe a good answer. It shows them two and asks which is better."
date: "2026-12-06"
status: published
tags: [ai, philosophy]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-14"
ai_assistance: drafting
employer_cleared: false
related: [weights-converging, joy-of-finding-out, the-test-the-test-taker-can-edit]
mentions:
  - type: Thing
    name: "Reinforcement learning from human feedback"
    sameAs: "https://en.wikipedia.org/wiki/Reinforcement_learning_from_human_feedback"
  - type: Thing
    name: "Bradley-Terry model"
    sameAs: "https://en.wikipedia.org/wiki/Bradley%E2%80%93Terry_model"
  - type: Thing
    name: "Elo rating system"
    sameAs: "https://en.wikipedia.org/wiki/Elo_rating_system"
  - type: Thing
    name: "Weber's law"
    sameAs: "https://en.wikipedia.org/wiki/Weber%E2%80%93Fechner_law"
---

A few days ago Philipp Schmid shared a small habit. Instead of telling his agent "make it better," he has it build a tiny app that shows outputs side by side. Then he votes and leaves comments. He uses it for visuals, docs, code, prompts and evals. He called it a bit of personal RLHF, the same preference voting used in post-training.

That stuck with me. I posted about it on X, and the thought kept going.

Post-training doesn't ask people to describe a good answer. It shows them two answers and asks which is better. Describing quality is slow and vague. Comparing is quick.

## A pile of "A beats B"

In the InstructGPT paper, labelers ranked several model answers to the same prompt, from best to worst. Each ranking breaks down into pairs. If A beats B and B beats C, that is three comparisons. The reward model trains on comparisons between two outputs.

But a model can't climb a pile of yes and no votes. It needs a single number. So the votes get turned into one.

The idea is old, and chess players know a version of it. Give every answer a hidden score. Assume the chance that A beats B depends only on the gap between their scores. Then find the scores that best explain all the votes. The one that wins most of its matchups ends up high. The one that usually loses ends up low. This is the Bradley-Terry model, and with a change of scale it is the Elo rating system.

Nobody had to say what good means. They only had to pick. The scores fall out of the picks, and the model learns to produce answers that score higher.

Chatbot Arena works the same way in public. You ask a question, two anonymous models answer, and you vote for the one you prefer. Enough votes, and the models line up by score.

## Why comparing works

People are often shaky at absolute ratings. Ask me to score an answer out of ten, and my seven might be your five. My scale can drift between morning and evening. Put two answers next to each other, and the choice is usually clearer.

Physics measured this long before anyone trained a language model. The difference threshold is the smallest difference between two stimuli that a person can reliably notice. Weber's law says that threshold grows with the size of the stimulus. It is easier to tell which of two weights is heavier than to say how heavy one weight is.

I want to be careful here. Comparing isn't always better. Each comparison carries less information than a score, and rating scales have their own strengths. But in crowdsourced judgment tasks, researchers have found that pairwise choices tend to be less noisy and faster to give than direct scores.

I see the same pattern outside the lab, though I hold it loosely. In hiring, "who was stronger in this round" often feels easier to answer than "rate this candidate from one to five." In product work, two designs side by side settle an argument faster than a written spec of what good looks like. Philipp's app is the same move applied to an agent.

## A long history of comparisons

This makes me wonder what taste is.

I can't write down what makes a good essay, a good plot, or a good line of code. If you asked me for the definition, I'd stall. But show me two drafts, and I'll point at one almost every time.

Maybe taste isn't a rule I carry around. Maybe it's the sum of every comparison I've made. Every paper I read next to a better one. Every plot I checked against the data. Every answer I preferred without being able to say why. Each choice left a small mark, and the marks added up.

If that's right, then post-training borrows something very old. It doesn't teach a model a definition of good. It collects a lot of pointing and turns it into a direction.

We can't define good. Yet we almost never fail to pick it.
