---
title: "One version of the truth"
navLabel: "one version of the truth"
description: "Replicas of the same record can disagree, and a source of truth is a decision, not a database. Building for landlords meant deciding which record wins."
summary: "Distributed systems have a familiar problem: copies of the same record that disagree, and no rule for which is right. I thought building for landlords meant adding tools. Mostly it meant deciding which record wins, with the owner still making the call."
lede: "I thought building for landlords meant adding tools. Mostly it meant deciding which record wins."
date: "2026-11-29"
status: published
tags: [engineering]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-14"
ai_assistance: drafting
employer_cleared: false
related: [game-theory-os, joy-of-finding-out]
mentions:
  - type: Thing
    name: "replication"
    sameAs: "https://en.wikipedia.org/wiki/Replication_(computing)"
  - type: Thing
    name: "single source of truth"
    sameAs: "https://en.wikipedia.org/wiki/Single_source_of_truth"
  - type: Thing
    name: "eventual consistency"
    sameAs: "https://en.wikipedia.org/wiki/Eventual_consistency"
---

A distributed system keeps more than one copy of the same record. It does this
on purpose. If one machine goes down, another still has the data. Those copies
are called replicas. For a while, you can make them look like a single thing.

Then two writes land in different places. Or one update arrives late. Suddenly
you have three versions of the same record, and nothing in the machinery tells
you which one is right. The copies do not vote. There is no physical law that
picks a winner. Eventual consistency only means the copies are supposed to
agree later. It does not tell you what they should agree on.

A source of truth is the name we give to that missing decision. It is not a
switch you flip in a database. It is a rule you write down: when the copies
disagree, this one wins, and this is who is allowed to say so. Last-write-wins
is a rule. A primary replica is a rule. "The lease is authoritative for the
rent" is a rule. The protocol is just a way of making the rule hold when
something fails.

I used to think the job at Propilot was adding tools for landlords. It wasn't.
The real mess was disagreement. The lease said one thing, the payment another,
the unit list a third. Those were replicas too, just informal ones: a PDF, a
bank line, a spreadsheet. A landlord already runs a distributed system, whether
they use the word or not. Each copy is updated on its own schedule, by a
different person, for a different reason. Of course they drift. The person in
the middle is the one doing the merge.

## They don't want another dashboard

The people I have in mind are self-managing landlords with roughly 3 to 20
units, and small property managers. That kind of operation is too big for a
spreadsheet, too small for enterprise property-management software. The usual
choice looks like this. You can keep the records in your head. Or you can hand 8
to 12% of the rent to a property manager, and trust someone else
to do the merge.

People don't want a new dashboard. They want one version of the truth, and
they're right to. A fourth copy does not help. Another login that has to be
checked against the other three is just more reconciliation, now with a nicer
layout.

I thought I could ship my way out of that with more tools. More tools for
leases, more tools for units, more lists of things to do. The lists multiplied.
The disagreement stayed.

The work that actually mattered was narrower. For each kind of fact, decide
which record wins. The lease wins for the terms of the tenancy. The unit list
wins for what is being rented. The to-dos win for what still needs to happen,
once the owner has approved them. And the owner still makes the call. A source
of truth that quietly overwrites the owner's judgment is just another copy,
with more confidence.

What it needs is a place where the lease, the unit and the to-dos can be made to
agree, and where a conflict is visible instead of buried.

## The hard part was the agreement

I kept reaching for features because features feel like progress. A new tool is
easy to point at. A decision about truth is quieter. You only notice it when it
is missing, when two screens disagree and nobody can say which one to trust.

Distributed systems taught me to treat that moment as the work, not as
something to paper over. If you do not choose a rule, you still have one. It is
just unofficial, and it lives in whoever is tired enough to reconcile the
copies by hand.

You can add tools forever. The copies will still disagree until someone decides
which record wins, and the owner is still the one who should decide.

[This is what we're building at Propilot.](https://propilot.tech/?utm_source=alizinsaz&utm_medium=essay&utm_campaign=one-version-of-truth)
