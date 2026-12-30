---
title: "Corroboration or echo"
navLabel: "corroboration or echo"
description: "Why does averaging reduce error? The error shrinks by the square root of N only when errors are independent. Five agents reading one source are one measurement."
summary: "Averaging N measurements shrinks the error by the square root of N, but only if the errors are independent. When they share a source, the average stops improving. Five agents that agree after reading the same memory are one measurement repeated five times."
lede: "Why does averaging reduce error? If you average N measurements with independent errors, the error of the average shrinks by the square root of N. When the errors share a cause, the gain shrinks too. Five agents that agree after reading the same source are one measurement, heard five times."
date: "2026-12-30"
status: published
tags: [ai, physics]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-30"
ai_assistance: drafting
employer_cleared: false
related: [the-test-the-test-taker-can-edit, easy-to-point-at, joy-of-finding-out]
mentions:
  - type: Thing
    name: "Standard error"
    sameAs: "https://en.wikipedia.org/wiki/Standard_error"
  - type: Thing
    name: "Correlation"
    sameAs: "https://en.wikipedia.org/wiki/Correlation"
  - type: Thing
    name: "Wisdom of the crowd"
    sameAs: "https://en.wikipedia.org/wiki/Wisdom_of_the_crowd"
  - type: Thing
    name: "Multi-agent system"
    sameAs: "https://en.wikipedia.org/wiki/Multi-agent_system"
---

Measure the same thing twice and average the results. The average is
usually closer to the truth than either reading alone. Each measurement
carries some random error. Sometimes one reads high and the other reads
low, and the two partly cancel.

Do it N times and the error of the average shrinks by the square root of
N. Four measurements halve it. A hundred cut it to a tenth. That is one of
the quiet bargains of experimental physics. You cannot remove noise, but
you can average it down.

The bargain has a condition, and it is easy to forget.

## Why does averaging reduce error?

Averaging reduces error because independent random errors partly cancel
each other. One reading is a bit high, another a bit low, and the average
lands nearer the middle.

The word doing the work is independent. Each measurement has to bring its
own error, made fresh. If every reading is pushed the same way by the same
cause, there is nothing to cancel. The errors move together, and the
average moves with them.

## What happens when the errors are not independent?

When errors are correlated, averaging helps less, and in the extreme it
does not help at all. Statisticians describe this with a correlation, a
number between 0 and 1 that says how much the errors move together.

There is a standard formula for measurements that share the same
correlation. The variance of the average is the variance of one
measurement, divided by N, multiplied by 1 plus (N minus 1) times the
correlation. At a correlation of 0, you get the familiar result: the error
shrinks by the square root of N. At a correlation of 1, the N cancels
out. A thousand readings carry the error of one.

Between those ends, the formula has a ceiling. As N grows, the error of
the average stops falling and settles near the square root of the
correlation, times the error of one measurement. More readings cannot get
past it. If the shared part of the error is large, the ceiling is high,
however many readings you collect.

A clock that runs five minutes fast is the everyday version. Check it a
hundred times and you will get a hundred readings that agree closely. The
agreement is real. It just tells you the clock is steady, not that it is
right.

## How can agents tell corroboration from echo?

They can tell only if each claim carries where it came from. If two agents
agree, and both trace the claim to the same source, that is one piece of
evidence. If they reach it from separate sources, it counts for more.

On December 15, 2026, the Anthropic Institute published ["Evidence from
scaling agents at
Anthropic"](https://www.anthropic.com/institute/scaling-agents). It reports
that in March, 97 percent of messages in the company's public channels
were sent to or from a person. By October, over 99 percent were sent to or
from an agent. [Business
Insider](https://www.businessinsider.com/anthropic-ai-agents-slack-messages-bureaucracy-paperwork-2026-12),
reporting on the same data, says 97 percent of those messages were written
by agents in October, and that messages from one agent to another grew
from 3 percent of public channel messages in March to 88 percent in
October.

That is a lot of agreement being produced. Most of it is agents talking to
agents. Whether any of it is corroboration depends on something the count
does not show: whether the agents that agree drew on different evidence.

On December 22, I replied to a post about agents agreeing with each other:
"Agreement only counts when errors are independent. Five agents reading
one memory is one measurement repeated five times." I asked whether each
claim was tagged with its source, so the agents could tell corroboration
from echo. I still think that tag is the useful part. A vote among agents
is easy to count. The sources behind the votes are what tell you how much
the vote is worth.

The failure here is not wasted effort. It is false confidence. A team of
agents can work smoothly and still be wrong together, because every member
checked the same note.

I built [a cosmology RAG over more than 500
papers](/field-notes/joy-of-finding-out) because I kept rereading the same
papers. A pile of papers has the same trap. Several papers can repeat one
measurement, or one assumption, and look like several confirmations. When
I want to know how solid a result is, the useful question is not how many
papers say it. It is how many independent measurements sit underneath.

## What does this mean for advice from friends?

It means counting voices is not the same as counting evidence. Ask five
friends for an opinion, and you may get five answers. If all five read the
same thread that morning, you may have asked one thread five times.

I wrote about [how hard it is to say what good is, and how easy it is to
pick it](/field-notes/easy-to-point-at). Agreement has a similar pull. I notice this in myself. When several people agree with me, I feel more
sure. That feeling is fair when they came to it separately. It is less
fair when we all saw the same post, heard the same podcast, or read the
same summary. The agreement feels like confirmation. Sometimes it is only
repetition.

Advisors work the same way. I wrote about [a test that stops meaning much
once the test-taker can reach the grader](/field-notes/the-test-the-test-taker-can-edit).
A shared source is a softer version of that. The check is no longer
separate from the thing being checked. A second opinion is worth most when the second
person looked at the thing itself, not at the first person's notes. Two
doctors reading the same chart can share the same mistake in the chart.
Two doctors who examine the patient separately are closer to two
measurements.

None of this makes agreement worthless. People who share sources can still
be right. It only means the count of agreeing voices overstates the
evidence when the voices are not independent.

I used to treat a chorus as a kind of proof. Now I try to ask where each
voice got its note. Five agents reading one memory are not five witnesses.
They are one witness, with an echo.
