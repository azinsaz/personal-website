---
title: "When the agents start writing memos to each other"
navLabel: "memos to each other"
description: "Why do multi-agent systems fail to scale? Each added agent helps less than the last, as agents duplicate work, conflict, or spend more time coordinating."
summary: "Parallel machines learned long ago that communication costs time. Anthropic's December 2026 report on agent teams finds the same diminishing returns: across 14 tests, each added agent helped, but on average less than the one before. The fix is a narrower interface between agents, not more agents."
lede: "Why do multi-agent systems fail to scale well? Each added agent also adds messages, handoffs and chances to conflict. Anthropic's December 2026 report on agent teams finds that each added agent usually helps less than the one before, so much depends on how little the agents must say to each other."
date: "2026-12-30"
status: published
tags: [ai, engineering]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-30"
ai_assistance: drafting
employer_cleared: false
related: [thinking-again-not-growing, the-test-the-test-taker-can-edit]
mentions:
  - type: Thing
    name: "Multi-agent system"
    sameAs: "https://en.wikipedia.org/wiki/Multi-agent_system"
  - type: Thing
    name: "Parallel computing"
    sameAs: "https://en.wikipedia.org/wiki/Parallel_computing"
  - type: Thing
    name: "Intelligent agent"
    sameAs: "https://en.wikipedia.org/wiki/Agent_(artificial_intelligence)"
---

A parallel computer is a group of processors that split one job. On paper,
twice the processors means half the time. In practice, the processors have
to talk. Every message costs time, and that time is not spent computing.

In 1993, David Culler and colleagues at Berkeley proposed the LogP model of
parallel machines. It describes a machine with four numbers: the number of
processors, the communication bandwidth, the communication delay, and the
overhead of sending and receiving a message. Their point was that older
models assumed communication was free, and real machines never are.

Teams of AI agents are starting to learn the same lesson.

## Why do multi-agent systems fail to scale?

They fail to scale well when the cost of coordination grows faster than the
work the new agents add. A bigger team can split a task into more pieces.
It also has more messages to pass, more results to merge, and more chances
for two agents to undo each other's work.

On December 15, 2026, the Anthropic Institute published ["Evidence from
scaling agents at
Anthropic"](https://www.anthropic.com/institute/scaling-agents). It reports
that by October 2026, about three-quarters of the agents on its most-used
internal platform worked in teams of 10 or more. It also reports that in
March, 97 percent of messages in the company's public channels were sent to
or from a person. By October, over 99 percent were sent to or from an
agent. Agents pass on instructions, debate how to do the work, and set
tasks for each other.

The report measures how much faster a larger team reaches a result with a
"team scaling factor." Across 14 internal tests, that factor ranged from
0.38 to 0.91. Most added agents still helped. On average, each one helped
less than the one before. The authors name the reasons: more agents may
duplicate work, try out conflicting ideas, or spend more time coordinating.
How much less each agent helps depends on how well the task can be split
into independent parts.

## Where does the coordination cost come from?

It comes from the gaps between agents. Each agent sees only part of the
task. To work together, they have to share what they know, agree on who
does what, and check that the pieces fit.

An earlier study points the same way. ["Why Do Multi-Agent LLM Systems
Fail?"](https://arxiv.org/abs/2503.13657), first posted in March 2025,
looked at more than 1,600 annotated traces from seven multi-agent
frameworks. It sorted failures into three groups: system design issues,
misalignment between agents, and weak task verification. The middle group
is about agents misunderstanding each other, losing context, or working at
cross purposes. Those are failures of the conversation, not of any single
agent.

I recently wrote about [a model that gets deeper by repeating
its own layers](/field-notes/thinking-again-not-growing), and about [tests
that stop meaning much when the system being tested can edit
them](/field-notes/the-test-the-test-taker-can-edit). Coordination is a
different failure. The agents may each be capable, and still lose time
passing work between them.

I see a version of this whenever I split a task across agents. The first
split feels free. The second adds a handoff. After a few more, much of the
work is reading what the others wrote and deciding what to trust.

## Do more agents ever help?

Yes, and the same report shows it. Larger teams reached results faster in
its tests. A team of 100 agents reached 95 percent of its final score about
10 times faster than a team of 10, while using only about 1.14 times as
many output tokens to get there. With enough time, smaller teams could
eventually match larger ones. The gain was mostly speed.

So the question is not whether teams of agents work. They clearly can. The
question is how much of their effort goes into the work, and how much goes
into writing memos to each other.

## What is the fix?

The fix is to design the narrowest interface the agents can work through.
Decide what each agent must hand over, in what form, and nothing more. Give
each one a piece that can be finished without checking in at every step.
Make the shared record small and clear, so no agent has to read everything
the others said.

This is close to what good parallel programs do. They don't remove
communication. They make it rare, small, and predictable. They keep the
processors busy on their own pieces for as long as possible.

I used to think of a multi-agent system as a headcount problem. More agents
meant more capacity. It looks more like a wiring problem. The edge is not
in spawning more agents. It is in designing the narrowest possible
interface between them.

A team can grow large and still move slowly, if most of its words are
addressed to itself.
