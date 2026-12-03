---
title: How to Evaluate AI Agents When the Output Is Never the Same Twice
date: 2026-11-28
readTime: 7
tags: ai, agents, testing, quality
description: Non-deterministic systems need a different testing mindset. A practical guide to golden traces, assertions on behaviour, LLM judges and regression suites for AI agents.
---

# How to Evaluate AI Agents When the Output Is Never the Same Twice

Traditional tests assume that the same input gives the same output. An agent breaks that assumption: wording changes, tool order changes, and sometimes the path to the answer changes too. Teams respond in one of two bad ways. They either stop testing and rely on vibes, or they write brittle string comparisons that fail every other run.

There is a better middle ground.

## Test behaviour, not exact text

Decide what must be true about a good run, and assert that instead of comparing strings. For a support agent, that might be:
- It called the order lookup tool before answering
- It never called the refund tool without a confirmed order
- The final answer mentions the correct order status
- It finished in fewer than eight steps

Each of these can be checked with ordinary code against the **trace** of the run: the list of messages, tool calls and results.

## Build a golden set

Collect 30 to 100 realistic tasks, including the awkward ones: vague requests, missing information, hostile users and edge cases from real incidents. Store each one with the expectations above. This set is your regression suite, and every production failure you find should be added to it.

A small set you actually run beats a huge set you never do.

## Use an LLM as judge, carefully

Some qualities cannot be checked with code, such as tone, helpfulness or whether a summary is faithful. A second model can grade these against a clear rubric. To keep it trustworthy:
- Give the judge a **specific rubric** with a scoring scale, not "is this good?"
- Ask for a short reason before the score
- Spot-check the judge against human labels regularly
- Prefer pairwise comparison ("which of these two is better?") when comparing versions

Treat judge scores as a signal, never as ground truth.

## Handle the randomness

Run each case several times and track the **pass rate**, not a single pass or fail. A case that passes 9 times out of 10 is a different problem from one that passes 5 out of 10. Lower the temperature where you can, and set a threshold such as "no case may drop below 80 percent" so a change is blocked when quality slips.

## Measure the boring things too

Quality is not only correctness. Track cost per task, latency, number of tool calls and how often the agent needs a human. A new prompt that is 2 percent more accurate but triples the cost might be a regression.

## Put it in CI

Run the golden set on every change to the prompt, model or tools, and show the diff against the previous baseline. When evaluation becomes as routine as unit testing, you can change models and prompts with confidence rather than fear.

## Wrapping up

You cannot make an agent deterministic, but you can make its quality measurable. Assert on behaviour, keep a growing golden set, use judges with rubrics, and watch pass rates over time.
