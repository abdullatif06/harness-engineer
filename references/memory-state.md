# Memory and state

Use this when the agent forgets across sessions, you keep repeating the same correction, or something it "remembers" is wrong.

## What persists in Claude Code

| Mechanism | Who writes it | Loaded |
|---|---|---|
| `CLAUDE.md` (user, project, local) | You | At session start (subfolder files on demand) |
| Auto memory: `~/.claude/projects/<project>/memory/`, indexed by `MEMORY.md` | The agent | The first 200 lines or 25KB of the index at session start |
| Skills | You | The description always; the body when triggered |

`/memory` lists the loaded memory files, opens them for editing, and toggles auto memory. `/context` shows what actually loaded. Auto memory can be turned off with `autoMemoryEnabled: false` in settings.

## Principles

1. **Save what the code can't tell you.** Preferences, decisions and their reasons, things that went wrong, where outside resources live. Don't save file layouts, function names, or anything `git log` already records.
2. **One fact per entry, with the why.** "Prefers real-DB integration tests: mocks hid a broken migration last quarter." The reason lets the agent judge edge cases.
3. **Earn promotion by recurrence.** A fact heard once is a candidate. A fact that shows up across sessions on different days is worth a permanent line. One confident statement in one session is not.
4. **Memory goes stale.** A remembered file path or flag may no longer exist. Treat a memory as a lead to verify, not a fact to trust.
5. **A human adopts what becomes shared.** Anything written into a committed file (a team CLAUDE.md) should be reviewed by a person first. Auto-written memory is personal until promoted.
6. **Delete wrong memories.** A wrong entry is worse than a missing one, because the agent acts on it confidently.

## Worked example

**Symptom:** you've told the agent three times this month to use `pnpm`, not `npm`.
**Cause:** the correction lived only in conversation, so it was lost each time.
**Change (one edit):** add `Package manager: pnpm. npm will break the lockfile.` under Commands in the project CLAUDE.md.
**Verify:** new session, ask it to install a dependency, and check the command. Add it to the regression set so a later edit can't undo it.

## Symptom -> cause -> fix

| Symptom | Likely cause | Fix |
|---|---|---|
| Re-learns the same thing every session | Never written down | Add a line at the right level (user, project) |
| Acts on an outdated fact | Stale memory entry | Find it via `/memory`, then fix or delete it |
| Memory index is huge and ignored | Index past the load limit | Merge or prune entries; keep the index to one line each |
| Personal habits leak into the team's file | Wrote to the shared CLAUDE.md | Move to `CLAUDE.local.md` or the user file |
| A subagent doesn't know what the main session learned | Subagents don't inherit conversation or auto memory | Put the fact in CLAUDE.md or in the subagent's brief |

## Pitfalls

- Treating chat as memory. When a session ends, only files persist.
- Saving every correction. Most are one-offs. Wait for recurrence.
- Letting the index become a dump of facts. The index points to entries; it doesn't contain them.
