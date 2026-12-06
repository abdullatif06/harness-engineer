# Failure diagnosis

Use this when an agent misbehaves and you don't know where the fault is, or when the same failure keeps coming back after you've "fixed" it.

## Step 1: describe the failure exactly

One sentence, observable: "It edited `config.yml` when told to only touch `src/`." Not "it's being weird". If you can't reproduce it, you can't fix it: find the smallest prompt that triggers it.

## Step 2: find the layer

Work down the list and stop at the first yes.

1. **Did the agent have the information?** Check the transcript. If the fact was never in its context (missing instruction, file never read, memory not loaded), the fault is **context**. See [instructions-context](instructions-context.md) and [memory-state](memory-state.md).
2. **Was the information there but unclear or contradicted?** Vague or conflicting instructions are an **instruction** fault. Same references.
3. **Did it have the right tool, and was it described well?** Wrong tool picked, or a tool missing, is a **tools** fault. See [tools-permissions](tools-permissions.md).
4. **Was the action something that must never happen?** If a prompt can't be trusted for this, the fault is **missing enforcement**. See [hooks-guardrails](hooks-guardrails.md).
5. **Was the task too big for one context?** Long sessions that degrade are a **context-size** fault. See [subagents-routing](subagents-routing.md).
6. **Does it fail even with clear instructions, the right tools and a short task?** Only now suspect a **model limit**. Try a stronger model on the same task. If that also fails, simplify or split the task.

## Step 3: confirm before you change

Make a prediction: "If the cause is X, then doing Y will fix it." Make the one change. Run the original failing task. If it didn't fix it, your diagnosis was wrong: revert, and go back to Step 2. Don't stack changes.

## Same error twice

If the same failure appears a second time:
- Your last fix did not address the cause. Revert it so the evidence is clean.
- Read the transcript of the failing run line by line. Find the exact turn where it went wrong.
- Ask what the agent saw at that turn.
- After two failed attempts on the same check, stop and write down what you know and what you've ruled out. A fresh look or a second opinion is cheaper than a third guess.

## Worked example

**Symptom:** "The agent keeps using `pytest` instead of `make test`."
**Layer check:** was the information there? The transcript shows `make test` only in a note on line 140 of a long CLAUDE.md, so the layer is instructions (buried).
**Prediction:** if it is buried, moving it to a short Commands section will fix it.
**Change (one edit):** move the line to the top, with the reason.
**Verify:** new session, "run the tests", check the command. Re-run one task that used to pass. Add the case to the regression set.

## Common symptoms: first thing to check

| Symptom | Check first |
|---|---|
| Ignores a written rule | Is it a rule that must never break? Then it needs a hook. Otherwise: is it buried, vague, or contradicted? |
| Forgets earlier instructions in a long session | Session length. Split the work or use subagents |
| Repeats the same wrong fix | The transcript: is it seeing the failing output at all? |
| Uses the wrong tool | Tool descriptions and overlap |
| Constant permission prompts | Allow rules for the safe, frequent commands |
| Works one day, fails the next | Variation: run it several times. Then check what changed in the harness |
| Does too much or too little | Is the task's scope stated? Is there an explicit "done" condition? |
| Claims success, but it isn't | No real verification step. Add a check the agent must run |
| Slow and expensive | Context size, tool output volume, number of subagent spawns |
| Behaves differently in different folders | Nested CLAUDE.md or settings files |

## Pitfalls

- Fixing the symptom in the prompt ("don't do X") when the cause is that the agent never saw the right information.
- Blaming the model first. It's usually the cheapest thing to blame and the last thing to be at fault.
- Changing the model, the prompt and the tools in one go.
