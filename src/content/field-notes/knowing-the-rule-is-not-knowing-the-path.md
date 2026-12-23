---
title: "Knowing the rule is not knowing the path"
navLabel: "knowing the rule"
description: "Why is the three-body problem so hard? A December 2026 MIT preprint shows predicting three gravitating bodies is PSPACE-hard, so the rule is not the path."
summary: "Two bodies follow a formula. Three bodies obey the same inverse-square law, yet a December 2026 MIT preprint shows that predicting their distances is PSPACE-hard. Knowing the rule is not knowing the path, and the only reliable way to find out where a plan goes is to run it and measure."
lede: "Why is the three-body problem so hard? Three masses obey one simple law of gravity, yet predicting their distances is PSPACE-hard, according to a December 2026 MIT preprint. The law tells you the force at each moment, not where the bodies will be. Knowing the rule is not knowing the path."
date: "2026-12-23"
status: published
tags: [physics, cosmology]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-23"
ai_assistance: drafting
employer_cleared: false
related: [cosmic-ocean, learning-your-shape-from-the-inside]
sims: [galaxies, lorenz]
mentions:
  - type: Thing
    name: "Three-body problem"
    sameAs: "https://en.wikipedia.org/wiki/Three-body_problem"
  - type: Thing
    name: "PSPACE"
    sameAs: "https://en.wikipedia.org/wiki/PSPACE"
  - type: Thing
    name: "Computational complexity theory"
    sameAs: "https://en.wikipedia.org/wiki/Computational_complexity_theory"
  - type: Thing
    name: "N-body simulation"
    sameAs: "https://en.wikipedia.org/wiki/N-body_simulation"
---

The three-body problem starts with a rule anyone can write down. Each body
pulls on the others, and the pull falls off with the square of the distance
between them. Two bodies under that rule follow neat curves, and Kepler's
laws describe them. Add one more body, and the problem changes character.

On December 14, 2026, Ilan Doron-Arad and Elchanan Mossel of MIT posted a
preprint on arXiv, ["The Three-Body Problem is Computationally
Hard"](https://arxiv.org/abs/2612.22767). Their result says that predicting
three-body motion is PSPACE-hard. That puts it among problems at least as
hard as NP-complete ones, and assumed to be much harder.

## Why is the three-body problem so hard?

It is hard because the law is simple, but the computation it asks for is
not. The rule tells you the force at every moment. It does not hand you a
shortcut to the answer later.

The paper asks a precise question. Given the masses, the starting positions
and velocities, and a target time, can you predict the distance between two
of the bodies? For two bodies, yes, and quickly. For three, the authors
show that no efficient algorithm can do it in general. The difficulty stays
even if you only want a very rough estimate, even if the motion stays in a
plane with no collisions, and even if the target time is fixed.

Their proof is a lovely idea. They arrange two lighter bodies orbiting a
heavier third one, so that the way they deflect each other carries out
logical operations. A question about logic gets translated into a question
about gravity. Solving the orbit then means solving the logic problem. The
authors say the proof of the main theorem was found using AI, and that the
result was formally verified in Lean.

I find that part striking. Gravity, the oldest force we wrote down, can be
made to compute.

## Does hard mean chaotic?

No. Hard and chaotic are related ideas, but they are not the same. Chaos is
about sensitivity. A tiny change at the start can grow into a very
different path later. My [Lorenz attractor
simulation](/simulations/lorenz) shows that: three simple equations,
nothing random, and still impossible to forecast far ahead.

The new result is about cost. It asks how much computation it takes to get
the answer, even in principle. The paper notes that small changes in the starting
conditions were already known to cause very different outcomes. What was open was whether some clever
method could still approximate the motion efficiently. The answer, under
the usual assumptions of complexity theory, is no.

My [galaxy collision simulation](/simulations/galaxies) runs the same
inverse-square law for many stars at once. It does not solve anything in
closed form. It steps the system forward, one small slice of time after
another, and lets the tails and bridges appear. That is close to what the
universe does.

## What does this mean for plans and architecture?

It means a clean design tells you the rules of the system, not where the
system will end up. I notice this in my own work as a builder. A clear
architecture document feels like understanding. A tidy strategy feels like
foresight. Both describe the forces. Neither computes the path.

In [Learning your shape from the
inside](/field-notes/learning-your-shape-from-the-inside), I wrote about
learning a system from the inside, by watching what we can see move. A
plan is different. It guesses at those motions before any of them happen.

Real systems have many more than three bodies. Users, teammates, markets,
old code and timing all pull on each other. If three bodies under one law
can already be this hard to predict, a plan with dozens of interacting
parts is not going to be settled on paper.

This is not an argument against planning. A plan is the starting
condition, and starting conditions matter. It is an argument against
mistaking the plan for the outcome. The document can be right about every
rule and still be wrong about where things go.

## How do you find out where it goes?

You run it. You put the smallest real version in front of the world, watch
what happens, and measure where it went. Then you adjust the starting
conditions and run it again.

That is also how we handle the three-body problem in practice. We don't
wait for a formula. We simulate, step by step, or we look through a
telescope and see what the bodies actually did. Nature never needed the
shortcut. It computes the trajectory by running it.

I used to read a finished plan as a kind of prediction. Now I read it as a
starting position. The rule was never the hard part. Knowing the rule is
not knowing the path.
