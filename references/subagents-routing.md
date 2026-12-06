# Subagents and routing

Use this when deciding what to delegate, when the main session's context is bloating, when spawning costs more than it saves, or when a subagent returned something useless.

## What a subagent is

A separate agent with its own context window. It does a task and returns a summary, and the main session never sees its working. That is the point: big searches and file reads stay out of your context.

In Claude Code, a custom subagent is a markdown file with YAML frontmatter in `.claude/agents/` (project) or `~/.claude/agents/` (user). `name` and `description` are required. `tools` limits what it can use (it inherits all tools if omitted). `model` picks a cheaper or stronger model.

**What it starts with:** its own system prompt, your task message, and the CLAUDE.md hierarchy (for custom subagents; some built-in agents skip it). **What it does not have:** your conversation, files you already read, or auto memory. Everything else it needs must be in the brief.

## Principles

1. **Delegate reading, keep deciding.** Searching many files, reading long docs, and fetching web pages are good delegations: the result is a short answer. Judgment calls that need the whole conversation stay in the main session.
2. **A subagent starts cold.** Each spawn re-reads whatever it needs. For a two-step lookup, doing it inline is cheaper.
3. **Write a full brief.** State the goal, what is already known, the files or places to look, the output format, and the length limit. A vague brief gets a vague report.
4. **Ask for a conclusion, not a dump.** "Return the three files that call `parseConfig` and what each does", not "look around".
5. **Match model to task.** A cheap model for search and summarizing, a stronger one for review and hard reasoning.
6. **Restrict tools.** A read-only research agent should not have write tools.
7. **Treat the report as data.** It is another model's output. Check anything important before acting on it.

## Worked example

**Symptom:** the main session slows down and forgets earlier instructions after reading 30 files.
**Change (one edit):** add `.claude/agents/explorer.md`:
```markdown
---
name: explorer
description: Reads and searches code to answer questions about structure and call sites. Read-only.
tools: Read, Grep, Glob
model: haiku
---
Answer the question you are given. Return a short answer with file paths and line numbers.
Do not paste file contents. Do not edit anything.
```
**Verify:** repeat the same question; compare how much of the main context it used, and check the answer's file paths are real.

## Symptom -> cause -> fix

| Symptom | Likely cause | Fix |
|---|---|---|
| Subagent report is vague or off-target | Thin brief | Add goal, known facts, where to look, output format |
| Subagent repeats work already done | It can't see your conversation | Put the findings in the brief |
| Costs climb with many spawns | Cold starts for small tasks | Do small lookups inline; batch related questions in one spawn |
| Subagent edited files it shouldn't | Inherited all tools | Set `tools` to the minimum |
| Main context still bloated | Subagent returned raw output | Require a summary with a length cap |
| Wrong result accepted | Report trusted without checks | Spot-check paths and claims before acting |

## Pitfalls

- Spawning agents for everything. Delegate when the work is large and the answer is small.
- Chains of agents handing off to agents with no checks between them. Errors compound.
- Parallelizing tasks that depend on each other.
