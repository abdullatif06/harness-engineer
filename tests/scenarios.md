# Scenario tests

Method: copy the skill into a scratch project's `.claude/skills/`, run each prompt in a fresh headless session (`claude -p`, Sonnet, tools limited to Skill/Read/Grep/Glob), and read which tools were called. Pass means: the skill fires for harness tasks, opens the matching reference, and stays quiet otherwise.

| ID | Prompt (short) | Should fire? | Round 1 | Round 2 |
|---|---|---|---|---|
| A | Agent keeps forgetting project conventions between sessions | yes, memory-state | Fired, opened no reference (answered from SKILL.md) | Fired, opened `memory-state.md` |
| B | Guardrails so the agent can never edit outside `src/` | yes, hooks-guardrails | **Did not fire** | Fired, opened `hooks-guardrails.md` and the hook templates |
| C | Same wrong fix three times | yes, failure-diagnosis | Fired, opened `failure-diagnosis.md`, concrete answer | not rerun |
| D | Write a Fibonacci function | no | Did not fire | Did not fire |
| E | Debug a flaky Django unit test in CI | no | not run | Did not fire |

## Fixes made between rounds
- B failed to trigger: the description did not mention guardrails or restricting what an agent can do. Added that wording and "edits things it should not".
- A answered without opening a reference: the router now says to open the matching file before advising.

## Live hook test (hooks-guardrails)
The example hook was run in a real session on Windows: a Write to the project root was blocked and the agent reported the block; a Write to `src/` succeeded. Script unit tests: allowed path exit 0; outside path exit 2; `src/../x` exit 2; malformed input exit 2.

## Limits
One model (Sonnet), one run per scenario. Scenario C was not re-run after the description change. Triggering can vary run to run; rerun after any description change.
