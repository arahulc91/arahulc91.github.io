---
title: Agent Memory Patterns: Short-Term, Long-Term and Vector Memory
date: 2026-11-24
readTime: 6
tags: ai, agents, memory, architecture
description: A comparison of the main memory patterns for AI agents, when each one earns its complexity, and how to avoid common mistakes.
---

# Agent Memory Patterns: Short-Term, Long-Term and Vector Memory

A language model remembers nothing between calls. Everything it "knows" about your conversation is whatever you put back into the prompt. Memory in an agent is therefore really a question of **what to put back in the context window, and when**.

## 1. Short-term memory: the conversation buffer

The simplest pattern is to keep the recent messages and send them every time.

- **Good for:** single sessions, chat assistants, short tasks
- **Problem:** the window fills up, costs grow and old details get lost or distract the model

Common fixes are a sliding window (keep the last N messages) or **summarisation**, where older turns are compressed into a short summary that stays in context.

## 2. Working memory: scratchpad and state

For multi-step tasks, the agent needs to track its plan, intermediate results and decisions. Store this as structured state, such as a task list or a JSON object, rather than relying on the model to re-read the whole transcript.

- **Good for:** long-running workflows, tool-heavy agents
- **Tip:** structured state is easier to inspect, test and resume after a crash

## 3. Long-term memory: facts and preferences

Some information should survive across sessions: a user's preferred language, their project conventions, decisions made last week. Store these as small, explicit records in a normal database, and load the relevant ones at the start of a session.

- **Good for:** personalisation and continuity
- **Tip:** store **facts**, not transcripts, and record where each fact came from so it can be corrected or deleted

## 4. Vector memory: retrieval by meaning

When there is too much information to fit in the prompt, such as documents, past tickets or code, embed it and retrieve the most relevant pieces by semantic similarity for each question.

- **Good for:** large knowledge bases, search over unstructured text
- **Problems:** retrieval can miss the right chunk, return near-duplicates or surface outdated content

Combine similarity search with metadata filters (date, owner, type) and keyword search. Pure vector search is rarely enough.

## Choosing the right one

Ask these in order:
1. Does it fit in the context window? Then just include it.
2. Is it state for the current task? Use structured working memory.
3. Is it a durable fact about the user or project? Use long-term records.
4. Is it a large body of text? Use retrieval.

Most agents need only the first three. Add vector search when you can show that the simpler options fail.

## Common mistakes

- **Remembering too much.** Irrelevant context lowers answer quality as well as raising cost.
- **No way to forget.** Stale or wrong memories become permanent bugs. Provide edit and delete.
- **Storing sensitive data casually.** Memory is a data store, so apply the same privacy rules.
- **Skipping evaluation.** Test whether the memory actually improves outcomes.

## Wrapping up

Memory is context management. Start with the simplest pattern that works, make stored memory inspectable, and add complexity only where measurements justify it.
