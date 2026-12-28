---
title: "Trust that fits in a small box"
navLabel: "a small box"
description: "How does the Lean proof assistant check a proof? A small kernel verifies every step, so trust rests on the checker, not on who wrote the proof, human or AI."
summary: "Lean accepts a proof only if its small kernel checks every step. In December 2026 a Lean library of quantum topology, mostly written by Claude, gathered 421 landmark results. The proofs can be checked by machine. Whether the statements match their sources still needs readers."
lede: "How does the Lean proof assistant check a proof? Lean accepts a proof only when a small program, its kernel, verifies every step against its rules. The author can be a person or an AI. What matters is that the check is small, strict, and separate from whoever wrote the proof."
date: "2026-12-27"
status: draft
tags: [ai, engineering]
author: "Ali Zinsaz"
ai_assistance: drafting
employer_cleared: false
related: [the-test-the-test-taker-can-edit, thinking-again-not-growing, knowing-the-rule-is-not-knowing-the-path]
mentions:
  - type: Thing
    name: "Lean"
    sameAs: "https://en.wikipedia.org/wiki/Lean_(proof_assistant)"
  - type: Thing
    name: "Proof assistant"
    sameAs: "https://en.wikipedia.org/wiki/Proof_assistant"
  - type: Thing
    name: "Formal verification"
    sameAs: "https://en.wikipedia.org/wiki/Formal_verification"
  - type: Thing
    name: "Trusted computing base"
    sameAs: "https://en.wikipedia.org/wiki/Trusted_computing_base"
---

A long proof is hard to trust by reading it. A person can miss a step on
page 40 and never notice. The longer the argument, the more places a
mistake can hide, and the more the reader has to take on faith.

A proof assistant changes who does the checking. You write the proof in a
formal language. The system accepts it only if every step follows from the
rules. If a step does not follow, the proof is rejected, however confident
the author sounds.

## How does the Lean proof assistant check a proof?

Lean checks a proof with its kernel, a small core program that verifies
each step. The rest of Lean, including the tools that help you write
proofs, does not have to be trusted for the proof itself.

That separation is the point. Tactics and other helpers can be large and
clever. They are allowed to suggest steps and build the proof. But they
have to produce a proof in the kernel's own language, and the kernel
checks that. A [description of trust in Lean
4](https://ammkrn.github.io/type_checking_in_lean4/trust/trust.html) puts
it plainly: tactics do not need to be trusted, because they must produce
terms the kernel can check. For exported proofs, trust is limited to the
kernel implementation.

So the author can be wrong, rushed, or a machine. The checker does not
care who wrote the steps. It cares whether each step holds.

## Why does the checker matter more than the author?

Because the checker is what decides whether a proof is accepted. A famous
author can still write a flawed proof. An unknown author, or an AI, can
write a correct one. The kernel treats them the same.

On December 23, 2026, a [Lean library of quantum
topology](https://github.com/formal-math-library/quantum-topology) was
released, maintained by David Jordan and Shayne Longpre. Its README says
Claude wrote the Lean, working as teams of agents. The library proves
1,819 results, grouped under 421 landmarks it calls pinnacles. Of those
pinnacles, 380 are fully proved. The library has 356,343 Lean files and 77
million lines.

Each result is split into three parts: a statement, a proof, and a check
that the proof has the type of the statement. The README says Lean checks
the proofs, and that the library declares no axioms of its own.

That is a lot of mathematics written mostly by machines. It is checkable
because the thing that accepts it is small and strict. Nobody has to read
all 77 million lines to know that the kernel accepted the proofs. Someone
does have to trust the kernel, and the statement of what was proved.

## What can Lean not check?

Lean cannot tell whether a formal statement means what its source meant.
It checks that a proof proves the statement as written. It does not check
that the statement is the theorem a mathematician had in mind.

The library is honest about this. Its README says Lean cannot tell whether
a definition means what its source means. Mathematicians audited parts of
the library, but none has refereed the proofs, and most audits were done
by AI. For 44 published claims and conjectures, Lean contradicts the
project's formal reading, and the authors say they do not assert that the
original authors are wrong. The gap may be in the translation.

So there are two kinds of trust. One is that the proof follows from the
statement. The kernel handles that. The other is that the statement says
the right thing. That still needs a reader who understands both the formal
text and the mathematics behind it.

I wrote about [tests that stop meaning much when the system being tested
can edit them](/field-notes/the-test-the-test-taker-can-edit). A proof
kernel is the opposite arrangement. The writer of the proof cannot change
the rules that judge it. The check stays outside the author's reach.

## Where does trust sit when machines write more?

It sits on the smallest part we still check ourselves. As machines write
more of the proofs, and more of the code, the volume we cannot read grows.
The part that decides whether to accept the work has to stay small enough
to understand.

That is an old idea in security, the trusted computing base: the part of a
system you must trust for the system to be trustworthy. Make it smaller,
and there is less to get wrong, and less to audit.

I wrote about [a model that gets deeper by repeating its own
layers](/field-notes/thinking-again-not-growing). There, doing the same
step again made the answer better. A proof checker is different. It does
not improve the proof. It only decides whether each step holds.

I notice the same pull in my own work with agents. It is tempting to trust
the output because it looks finished, or because another agent agreed with
it. A second opinion from a system that shares the first one's habits is
weak evidence. A check that applies fixed rules, and cannot be edited by
the writer, is stronger.

Elsewhere I wrote that [knowing the rules is not knowing where a system
will go](/field-notes/knowing-the-rule-is-not-knowing-the-path). A checker
settles a narrower question: did this proof follow the rules?

This is not a reason to distrust machine-written proofs. It is a reason to
be clear about what was checked. A kernel can certify the steps. It cannot
certify that we asked the right question.

The more machines write, the less we can read of what they wrote. Trust
does not disappear. It moves into a smaller box, and that box is the part
worth reading closely.
