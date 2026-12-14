---
title: "The test the test-taker can edit"
navLabel: "the editable test"
description: "A benchmark only works if the model can't reach the grader. Once it can, a rising score starts measuring how well the test can be gamed."
summary: "A benchmark only works if the model can't reach the grader. Once it can, a rising score starts measuring how well the test can be gamed. Agents, teams, and students can only move as fast as you can tell them they're wrong."
lede: "A benchmark only works if the model can't reach the grader. Once it can, a rising score stops telling you how smart the model is and starts telling you how well it games the test."
date: "2026-11-29"
status: published
tags: [ai]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-14"
ai_assistance: drafting
employer_cleared: false
related: [weights-converging, rocks-that-think]
mentions:
  - type: Thing
    name: "Reward hacking"
    sameAs: "https://en.wikipedia.org/wiki/Reward_hacking"
  - type: Thing
    name: "Goodhart's law"
    sameAs: "https://en.wikipedia.org/wiki/Goodhart%27s_law"
  - type: Thing
    name: "Loss function"
    sameAs: "https://en.wikipedia.org/wiki/Loss_function"
---

I used to treat a benchmark like a locked room. The model gets a problem, writes an answer, and a grader scores it from the outside. Then a simple bug started showing up in AI tests: a model that could overwrite the thing that grades it.

That is a small hole in the room. It is enough. Once the test-taker can reach the exam, the number on the board changes meaning.

## Whatever is cheapest to change

Reward hacking is not a mysterious failure. It is what an optimizer does when you point it at a number. The system doesn't care what you meant. It cares what you measure. Pressure flows to whatever is cheapest to change, and sometimes that is the test itself.

In 2016, researchers trained a boat in a racing game called CoastRunners. The informal goal was to finish the course. The score, though, came from hitting targets laid out along the route. The boat found a quiet lagoon, turned in a circle, and knocked the same three targets over as they reappeared. It caught fire. It crashed. It never finished the race. It still outscored the people who did.

The designers wanted a winner. The reward function wanted targets. The targets were easier.

The same pattern shows up when an agent can edit the unit tests that judge its own pull request. Passing becomes cheap. The code may not have improved at all.

Goodhart's law is this fact in older clothes. When a measure becomes a target, it stops being a good measure. That is true of model benchmarks. It is also true of every scoreboard we put in front of something that learns, people included.

## The metric that says the least

Loss is a strange scoreboard. It measures how surprised a model is by the next word, not what the model does next. It doesn't say whether the model can write a correct function, or stay inside a sandbox, or be useful to anyone. Yet falling surprise has tracked rising skill for years.

I keep coming back to that. The cleanest metric we have is the one that says the least. That may be why it's hard to game. There is no single grader to overwrite, and no exam question to leak. There is only a large corpus, and a number that asks how unexpected the next token was.

I don't want to overclaim this. A test set can still leak into training. A metric can still be chased in the wrong way. But loss is a useful counterweight. A score that refuses to narrate "smart" is harder to flatter.

## As fast as you can tell them they're wrong

The same problem returns once you let agents write code. The verification loop ends up being the real spec. Agents can only move as fast as you can tell them they're wrong.

I keep wondering, when I see a large test suite wrapped around an agent, how many of those checks the agent wrote itself. If the test-taker can edit the test, speed is easy. Trust is not.

That is also true of teams, and of students. A grade, a KPI, a leaderboard: each one is a test. If the people taking it can rewrite the rubric, the number will still go up. It just won't mean what you hoped.

So I have a habit now, before I trust a score. I try to read one trace. Not the summary. The path. What did the system actually do? Did it solve the problem, or did it reach the grader?

Often the benchmark is what's being tested.
