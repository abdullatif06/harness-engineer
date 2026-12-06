<p align="center"><img src="assets/social-preview.png" alt="harness-engineer: a Claude skill for the scaffolding around an agent" width="720"></p>

# harness-engineer

A Claude skill for building, tuning and debugging the **harness**: everything around the model that decides how an agent behaves. That means instructions (CLAUDE.md, system prompts), tools and permissions, memory, hooks, subagents and evals.

It gives Claude one method: **diagnose where the fault is, change one thing, verify with a real run, keep or revert.** Seven short reference files cover each area and load only when needed.

## Install

Copy this folder to `~/.claude/skills/harness-engineer/` (or `.claude/skills/harness-engineer/` in a project). Claude loads it when your request is about the scaffolding around an agent.

## Example prompts

- "My agent keeps forgetting the project's conventions. Fix the harness."
- "Set up guardrails so the agent never edits files outside `src/`."
- "The agent repeats the same wrong fix. Work out why."

## Layout

```
SKILL.md                    core loop + routing table
references/                 one file per area (loaded on demand)
  instructions-context.md   tools-permissions.md   memory-state.md
  hooks-guardrails.md       subagents-routing.md
  verification-evals.md     failure-diagnosis.md
templates/                  CLAUDE.md.skeleton, hook-example.json, src-only-hook.js, eval-checklist.md
tests/scenarios.md          scenarios used to test the skill, with results
```

## License

MIT
