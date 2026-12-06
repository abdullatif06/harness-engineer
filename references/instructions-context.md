# Instructions and context

Use this when the agent ignores instructions, behaves differently from what its CLAUDE.md or prompt says, or the instructions have grown too long to trust.

## Principles

1. **Instructions are context, not enforcement.** The agent reads them and usually follows them. "Usually" is the gap. For anything that must always hold, use a [hook](hooks-guardrails.md) or a permission rule.
2. **Keep each instruction file short.** Target under 200 lines for a CLAUDE.md. Long files get skimmed, and importing another file with `@path` does not reduce what gets loaded.
3. **State what is non-obvious.** Don't tell the agent what it can read from the code (file layout, language). Tell it what it can't: the command that actually runs the tests, the convention that looks like a bug, the thing that broke last time.
4. **Be checkable.** "Run `npm test` before finishing" can be verified. "Write good code" can't, so it changes nothing.
5. **Give the reason.** "Don't edit `generated/`: it is overwritten on every build" lets the agent handle cases you didn't list.
6. **Put each thing at the right level.** Personal preferences go in `~/.claude/CLAUDE.md`. Team rules go in the project's `CLAUDE.md`. Rules for one folder go in that folder's `CLAUDE.md`, which loads on demand. A whole procedure that is only sometimes needed belongs in a skill, not in CLAUDE.md.

## Worked example

**Symptom:** the agent keeps running `pytest` and ignores the project's `make test`.

Before (buried on line 140 of a 300-line file):
```
- we use make for most things
```
After (one change, near the top, with the reason):
```
## Commands
- Test: `make test`. Do not call pytest directly; the Makefile sets the env vars the suite needs.
```
**Verify:** start a fresh session, ask "run the tests", and check the command used. Also re-run one older task to confirm nothing else shifted.

## Symptom -> cause -> fix

| Symptom | Likely cause | Fix |
|---|---|---|
| Ignores a rule sometimes | Rule is buried or competes with many others | Move it up, cut neighbors, and if it must never break, add a hook |
| Ignores a rule always | Rule is vague or contradicts another | Make it concrete and search for the contradiction |
| Follows rules at first, drifts late in a long session | Early context pushed out or diluted | Shorten the session, split work, restate key rules in the task |
| Behaves differently in subfolders | A nested CLAUDE.md loaded and conflicts | Check which nested files loaded (they load on demand, so look for a `Loaded` line or log with an `InstructionsLoaded` hook) and reconcile |
| Instructions never take effect | File in the wrong location, or not loaded | Check the path and confirm it appears in the loaded memory files |
| Too many tokens at session start | Oversized instruction files or imports | Trim; move rarely-needed procedures into skills |

## Pitfalls

- Adding a new rule every time something goes wrong. Within a few months the file contradicts itself. Replace or merge rules; don't only append.
- Shouting (ALWAYS, NEVER, CRITICAL) in place of a reason or a hook. It doesn't make the rule more reliable.
- Describing the whole codebase. The agent can read it.
- Testing a change in the same session that has already seen the old instructions. Use a fresh session.

Starting point: [templates/CLAUDE.md.skeleton](../templates/CLAUDE.md.skeleton).
