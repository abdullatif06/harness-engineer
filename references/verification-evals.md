# Verification and evals

Use this when you need to prove a harness change helped, compare two setups, or build a set of tasks to test against.

## Principles

1. **Define "fixed" before you change anything.** Write down the failing task and the exact pass condition. Without this, any outcome looks like success.
2. **Test with real runs.** Run the agent on the task. Do not accept "I've fixed it" or a read-through of the diff as evidence.
3. **One change at a time.** Two edits at once tell you nothing about which one worked.
4. **Check what used to pass.** A fix that breaks an older behavior is a regression. Always re-run at least one previously passing task.
5. **Use a fresh session.** The session that watched the old setup has already absorbed it. Test in a new one.
6. **Repeat when results vary.** Models are not deterministic. If a task passes once, run it a few more times before you trust it. For a rule that must always hold, one pass is weak evidence: enforce it with a [hook](hooks-guardrails.md).
7. **Every failure joins the set.** When you find a new failure, add it as a task. The set grows from real mistakes, not guesses.

## Build a task set

Start with 5 to 10 tasks. Each one has:

| Field | Example |
|---|---|
| Name | `rename-function` |
| Prompt | the exact text you give the agent |
| Start state | a clean checkout, or a fixture folder |
| Pass condition | something you can check mechanically: a test passes, a file exists, a command output contains X, a path was *not* touched |
| Why it's here | the real failure that created it |

Prefer pass conditions a script can check. When you must judge by eye, write the criteria down first.

Use the [eval checklist](../templates/eval-checklist.md) as a template.

## Comparing two setups (A/B)

1. Freeze the task set.
2. Run setup A on every task, N times each. Record pass/fail.
3. Change exactly one thing to get setup B. Run the same tasks the same number of times.
4. Compare pass rates and look at the failures, not only the totals. Read a sample of transcripts.
5. Keep B only if it beats A on the target failure and does not lose elsewhere. Otherwise revert.

## Worked example

**Change under test:** adding a "run `make test` before finishing" line to CLAUDE.md.
**Task set:** 6 tasks that each need a code change; pass condition: `make test` appears in the transcript before the final message, and tests pass.
**Illustrative result.** **Before:** 2/6 ran the tests. **After:** 6/6 ran them, 5/6 passed. The 6th failure was a real bug in the task, so the change is kept. The task that failed is recorded as a new regression case.

## Symptom -> cause -> fix

| Symptom | Likely cause | Fix |
|---|---|---|
| "It works now" but the failure comes back | Tested once, or in the same session | Re-run in fresh sessions, several times |
| Improvement on one task, regression on another | No old tasks re-run | Run the full set after each change |
| Can't tell which edit helped | Several changes at once | Revert; apply one at a time |
| Pass condition is arguable | Judged by feel | Write a mechanical check, or fixed criteria |
| Results differ run to run | Natural variation | More runs; compare rates |
| Set passes but real use fails | Tasks don't match real work | Add tasks taken from real transcripts |

## Pitfalls

- Letting the agent grade its own work without a mechanical check.
- Tuning the harness to the task set until it only works on those tasks. Add new tasks regularly.
- Skipping the baseline. You can't measure improvement without a "before".
