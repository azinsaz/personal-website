---
title: "Thinking again, not growing"
navLabel: "thinking again"
description: "A looped transformer runs its middle layers three times with the same weights. It gets deeper by another pass, not by adding parts."
summary: "Inkling 2 Mini Base has 24 layers, and its middle 12 run three times with shared weights. The same idea shows up in Newton's method, in second drafts, and in the agent scaffolding that keeps getting deleted. Revisiting beats expanding more often than we admit."
lede: "The model has 24 layers. Its middle 12 run three times, with the same weights each time. It gets deeper by taking another pass, not by adding parts."
date: "2026-12-14"
status: published
tags: [ai]
author: "Ali Zinsaz"
reviewed_by: "Ali Zinsaz"
reviewed_at: "2026-12-14"
ai_assistance: drafting
employer_cleared: false
related: [weights-converging, rocks-that-think, joy-of-finding-out]
mentions:
  - type: Thing
    name: "Looped transformer"
    sameAs: "https://en.wikipedia.org/wiki/Transformer_(deep_learning)"
  - type: Thing
    name: "Newton's method"
    sameAs: "https://en.wikipedia.org/wiki/Newton%27s_method"
  - type: Thing
    name: "Large language model"
    sameAs: "https://en.wikipedia.org/wiki/Large_language_model"
---

On December 11, Thinking Machines Lab released an open base model called Inkling 2 Mini Base. What caught my eye was the design. It has 24 layers. The middle 12 run three times, and each pass uses the same weights. That makes 48 layer applications per token from 24 layers of weights.

The model doesn't get deeper by stacking more layers. It gets deeper by going back through the ones it already has.

## Same parts, more passes

In a normal transformer, each layer has its own weights. A token passes through layer after layer, and each one changes it a little. More depth usually means more layers, and more layers means more weights to store.

A looped transformer takes a different route. The first few layers run once. Then the middle block runs, and its output goes back in as the input to the same block again. After the third pass, the last few layers finish the job. The weights in the middle never change between passes. What changes is what they receive.

Each pass also receives a learned mix of what the previous pass produced, so it builds on earlier work.

The numbers show the trade. With a single pass through the middle, about 3.4 billion parameters are active per token. Each extra pass adds about one billion. Three passes bring it to 5.4 billion active, out of 26.4 billion in total. The extra passes cost compute. They don't cost new parts.

## Why doing it again can help

Why would running the same function again improve anything? Because the second time, it starts from a better place.

Newton's method is the clearest example I know. You want the point where a curve crosses zero. You start with a guess. You follow the slope of the curve at that guess to a new point, usually closer to the answer. Then you apply the same rule again, starting from the new point. The rule never changes. The guess gets better. After a few rounds, a rough guess can get very close.

It's worth being careful here. A looped layer is not Newton's method, and nobody has shown that the passes work exactly this way. But the shape is similar. A step that refines its input can be repeated, and each repeat works on something a little closer to right.

Writers know this too. A second draft doesn't need a new author. It needs the same judgment, applied to a page that already exists. You read what you wrote, notice what is off, and fix it. The page improves because it was looked at again.

## What we keep building around models

I keep seeing a version of this in the code we wrap around agents.

On December 7, Philipp Schmid's talk "I deleted 90% of my harness (And It Got Better)" went up. He cut a coding agent from 16 tools and 12,400 tokens of instructions and tool definitions down to one bash tool and 574 tokens. He compared four harnesses across about 350 tasks. Their scores came out close together, and the simpler setups were often cheaper. His point was that every time we get a more intelligent model, half the scaffolding we built is no longer needed.

Much of that scaffolding made up for what the model couldn't do yet. Once the model could, the extra parts mostly added cost. The gain came from a better model doing the work more directly, not from piling more structure on top.

I notice the same pull in my own work. When something isn't good enough, my first instinct is to add. Another tool, another step, another check. Adding feels like progress, because you can point at the new thing.

Going back over the same work is harder to notice. Nothing new appears. You just look again, with what you already have.

## Looking twice

I don't want to overclaim this. Bigger models still matter, and looping isn't free. Raschka measured it on his own machine: each extra pass added about 6 milliseconds per token. More thinking takes more time.

But the design is a useful reminder. Depth doesn't have to mean more parts. Sometimes it means the same parts, used again, on a better starting point.

We usually assume a better answer needs a bigger mind. The bigger mind might just be the one that looks twice.
