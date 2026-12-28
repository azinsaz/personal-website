---
title: "Searching by where it isn't"
navLabel: "where it isn't"
description: "How does an axion haloscope work? It tunes a cavity in a strong magnet and listens to one narrow band at a time. Most of the result maps where the axion isn't."
summary: "An axion haloscope tunes a microwave cavity inside a strong magnet and listens for one narrow band of frequencies at a time. Most bands hold only noise, and each quiet band rules out a range of axion masses. A Berkeley team used Claude to design a cheaper detector for lighter axions, but the search still moves one band at a time."
lede: "How does an axion haloscope work? It places a microwave cavity inside a strong magnet and tunes it to one narrow band of frequencies at a time, listening for the faint signal an axion would leave. Most bands are quiet. So most of the result is a map of where the axion isn't."
date: "2026-12-27"
status: draft
tags: [physics, cosmology]
author: "Ali Zinsaz"
ai_assistance: drafting
employer_cleared: false
related: [the-same-patch-of-sky, from-miracle-to-census, learning-your-shape-from-the-inside]
sims: [black-hole]
mentions:
  - type: Thing
    name: "Axion"
    sameAs: "https://en.wikipedia.org/wiki/Axion"
  - type: Thing
    name: "Axion Dark Matter Experiment"
    sameAs: "https://en.wikipedia.org/wiki/Axion_Dark_Matter_Experiment"
  - type: Thing
    name: "Dark matter"
    sameAs: "https://en.wikipedia.org/wiki/Dark_matter"
  - type: Person
    name: "Pierre Sikivie"
    sameAs: "https://en.wikipedia.org/wiki/Pierre_Sikivie"
---

The axion is a particle nobody has found. It was proposed in the late
1970s to solve a puzzle about the strong force, and it is also a leading
candidate for dark matter. If it exists and fills the galaxy, it passes
through the lab right now. It just barely interacts with anything.

Almost everything about how a light axion behaves depends on one unknown:
its mass. The mass sets a frequency. So the search is a search for a
pitch. You don't know the note, so you check one note at a time.

## How does an axion haloscope work?

An axion haloscope converts axions into photons inside a strong magnetic
field, then listens for those photons in a resonant cavity. The cavity
boosts the signal only near its own resonant frequency. So the experiment
tunes the cavity, listens, and moves on.

[Pierre Sikivie proposed this
method](https://en.wikipedia.org/wiki/Axion_Dark_Matter_Experiment) in
1983. The [Axion Dark Matter
Experiment](https://ar5iv.labs.arxiv.org/html/1910.08638), ADMX, uses it.
Its cavity is a copper-plated cylinder of 136 liters, sitting in a magnet
of about 7.6 tesla. Two copper tuning rods move inside the cavity and
change its resonant frequency in small steps.

When the cavity is tuned to the frequency of the photon an axion would
produce, the conversion is enhanced. The expected power is tiny, on the
order of 10 to the minus 23 watts. The whole setup is cooled to cut
thermal noise, and very quiet amplifiers read the signal.

Most steps find nothing but noise. That is not a failed run. A quiet band,
measured carefully enough, says that an axion of that mass and coupling
is not there, or is too faint to see. The published result is often an
exclusion: a range of masses where the axion has been ruled out, down to
some strength.

## What did AI change in the axion search?

It changed the cost and speed of designing a detector, not the physics of
the search. On December 22, 2026, the Berkeley physicist Ben Safdi wrote
on Anthropic's site about [using Claude to design the Cal Axion
experiment](https://www.anthropic.com/research/will-claude-discover-dark-matter).

His target is lighter axions than ADMX looks for. A cavity tuned to those
would have to be kilometers long. So his design uses a different detector:
a donut-shaped superconducting magnet, a superconducting pickup around it,
and a tunable circuit that scans one frequency at a time, "exactly like
the dial on a radio."

With Claude, his team built axionMultiPhysics, a simulation code
the team is making public, written from the physics, on top of the open-source MFEM library. It has
over 130,000 lines of C++ core code, plus Python, benchmark scripts and
documentation. They used it to optimize the detector layout and found a
design at roughly half the cost of the leading design in the literature.
Earlier designs were on the order of 100 million dollars. The detector
that would find or rule out these axions would cost about 50 million
dollars if the sensors reach their projected performance, and around 200
million with sensors already demonstrated.

A half-meter prototype, CAL-Pathfinder, is being built at Berkeley and
will first run in early 2027. Safdi says it will be the first axion
experiment to put an AI-generated design into real hardware.

The review mattered as much as the writing. The first version of the code
passed its tests and still had a sign error, and with iron added, some
quantities were off by factors of billions. Later, three solution methods
agreed with each other and were still 12 percent off, because they shared
the same mistake. Most of the effort went into adversarial review and
benchmarks against published results.

## What did AI not change?

It did not find an axion, and it did not remove the need to scan. Safdi
puts it in the title of his piece: Claude won't discover dark matter, but
it can help. A cheaper detector still has to be built, cooled, and tuned
through one band after another.

The prototype will listen near 120 megahertz. The axions that string
theory tends to predict sit much lower, around the AM radio range and
below. Reaching them needs the larger experiment, which is not yet funded.
A better design moves the search closer. It does not skip the listening.

I think about this when I look at my [black hole
simulation](/simulations/black-hole). It shows light bending around a
black hole, an object we know mostly by its effects. Dark matter is
like that too. We know it by what it does to galaxies, and we look for the
particle by the faint trace it might leave. I wrote about [learning a
galaxy's shape from the motion
inside it](/field-notes/learning-your-shape-from-the-inside). The axion
search is another case of looking for something by its small effects.

## Is ruling something out progress?

Yes. An exclusion narrows the range where the answer can hide. Each quiet
band removes one more place to look. Over years, the map of ruled-out
masses grows, and the remaining space gets smaller.

That feels unsatisfying, because nothing lights up. There is no discovery
headline for a band that held only noise. But a search that never rules
anything out is not really searching. It is only hoping.

I wrote about [returning to the same patch of
sky](/field-notes/the-same-patch-of-sky), where patience is what catches a
rare signal. And in [from miracle to
census](/field-notes/from-miracle-to-census), one detection proved a thing
could happen, while a long catalog showed how it behaves. An exclusion
list is a catalog of a quieter kind. The axion search is patient in a different way. It moves
slowly across frequencies, and it accepts that most stops will be empty.

The same habit helps outside physics. When I debug, the useful step is
often showing where the bug is not. Each ruled-out cause is small. The
list of what remains gets shorter, and that is how the cause is found.

A detector can run for months and hear nothing. The nothing is still a
result. It tells the next search where not to spend its time. Progress
here looks less like finding the note, and more like learning which notes
are silent.
