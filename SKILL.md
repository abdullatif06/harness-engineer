---
name: harness-engineer
description: Use when building, tuning or debugging the scaffolding around an agent: CLAUDE.md or system prompts, tools and permissions, guardrails that restrict what an agent can do, hooks, memory, subagents, evals. Also use when an agent repeats mistakes, forgets context, ignores instructions, edits things it should not, over-spends tokens or behaves differently from run to run.
---

# Harness Engineer

The **harness** is everything around the model that shapes what an agent does: instructions, tools, permissions, memory, hooks, subagents, and the checks that tell you whether it worked. When an agent misbehaves, the model is rarely the first thing to change. The harness usually is.

## The core loop

Never skip a step. Never change two things at once.

1. **Diagnose.** Name the failure in one sentence ("it edits files outside `src/`"). Find *where* it lives: instructions, tools, context, memory, enforcement, or a real model limit. Use [failure-diagnosis](references/failure-diagnosis.md) if the cause is not obvious.
2. **Change one thing.** The smallest edit that could fix it. One edit means you know what caused any change in behavior.
3. **Verify with a real run.** Re-run the task that failed, plus at least one that used to pass. A self-report ("I've fixed it") is not evidence. See [verification-evals](references/verification-evals.md).
4. **Keep or revert.** If it did not fix the failure, revert it. Don't pile on a second change to rescue the first.

## Rules that always apply

- **Enforce, don't ask.** If a rule must never be broken, put it in a hook or a permission, not a sentence in a prompt. Prompts are requests; the harness is a guarantee.
- **Short beats long.** Every line of instruction competes for attention with every other line. Delete before you add.
- **Write the test first.** Define what "fixed" looks like (the failing task, the pass condition) before changing anything.
- **Verify claims about the tooling.** Hook formats, settings keys and file locations change between versions. Check the current docs; don't write them from memory.
- **Every failure becomes a regression case.** Add it to the task set so it can't quietly come back.

## Where to look: routing table

Before you advise, open the one file that matches the problem and follow it. Open only that file, not all of them.

| The problem is about... | Open |
|---|---|
| CLAUDE.md, system prompts, what the agent is told, instructions being ignored or too long | [instructions-context](references/instructions-context.md) |
| Which tools exist, how they're described, what's allowed or denied, permission prompts | [tools-permissions](references/tools-permissions.md) |
| What persists between sessions, repeated corrections, stale or wrong remembered facts | [memory-state](references/memory-state.md) |
| A rule that must always hold, automatic checks, blocking or auto-running something | [hooks-guardrails](references/hooks-guardrails.md) |
| Delegating work, cost of spawning agents, parallel work, context getting bloated | [subagents-routing](references/subagents-routing.md) |
| Proving a change helped, comparing two setups, building a task set | [verification-evals](references/verification-evals.md) |
| Not sure where the fault is, or the same error keeps coming back | [failure-diagnosis](references/failure-diagnosis.md) |

Starting points: [CLAUDE.md skeleton](templates/CLAUDE.md.skeleton), [hook example](templates/hook-example.json), [eval checklist](templates/eval-checklist.md).

## How to report a harness change

When you finish, say, in this order:

1. **Failure:** the one-sentence symptom.
2. **Cause:** where it lived, and the evidence.
3. **Change:** the single edit (file and line).
4. **Verification:** what you re-ran and what it showed, including the old passing task.
5. **Not done:** anything you left alone on purpose.
