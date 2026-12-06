# Tools and permissions

Use this when the agent picks the wrong tool, misuses a tool, asks for permission too often, or can do something it shouldn't.

## Principles

1. **Fewer, sharper tools.** Every tool's description is read on every turn. Overlapping tools make the agent guess. Remove a tool before adding a second one that does almost the same thing.
2. **Describe when to use it and when not to.** A tool description is a mini-prompt. "Search issues by keyword. Use for finding existing reports; don't use to create or edit" prevents the most common misuse.
3. **Least privilege.** Give the agent what the task needs and nothing else. Read-only by default; writes where they are needed.
4. **Allow the safe and frequent; deny the dangerous; ask for the rest.** Permission prompts that fire constantly teach people to click "yes" without reading, which is worse than no prompt.
5. **Deny wins.** In settings, rules are checked deny, then ask, then allow, and the first match applies. A specific allow does not override a broader deny.

## Permission rules (Claude Code)

Rules live under `permissions` in a settings file: `allow`, `ask`, `deny`.

```json
{
  "permissions": {
    "allow": ["Bash(npm run lint)", "Bash(npm run test *)"],
    "deny":  ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

- A trailing ` *` (with the space) matches the command with any arguments, and the bare command too.
- File rules use gitignore-style paths. `//path` is absolute; `/path` is relative to the settings source (the primary working directory, for project settings); `./path` is relative to the current directory. So `Edit(/src/**)` means the project's `src`.
- `Read(./.env)` is relative to the current directory, so it can miss after a `cd`. `Read(/.env)` or `Read(**/.env*)` is steadier.
- Settings files merge, with this precedence: managed, then command line, then `.claude/settings.local.json`, then `.claude/settings.json`, then `~/.claude/settings.json`. List entries such as `allow` combine across files.

Permission rules say *what* is allowed. They don't inspect *content*. For checks like "only edit under `src/`" with custom logic, use a [hook](hooks-guardrails.md).

## Worked example

**Symptom:** the agent asks for permission to run `npm test` ten times a session.
**Cause:** no allow rule.
**Change (one edit):** add `"Bash(npm run test *)"` to `permissions.allow` in `.claude/settings.json`.
**Verify:** fresh session, run the tests twice, confirm no prompt. Also confirm a command you did *not* allow still prompts.

## Symptom -> cause -> fix

| Symptom | Likely cause | Fix |
|---|---|---|
| Picks the wrong tool | Two tools overlap, or descriptions are vague | Merge or remove one; rewrite descriptions with "use for / don't use for" |
| Calls a tool with bad arguments | Parameter names or formats unclear | Add an example value to the parameter description |
| Constant permission prompts | Safe commands not in `allow` | Add narrow allow rules for the exact commands |
| Did something it shouldn't | Broad allow rule or no deny rule | Add a deny rule; deny beats allow |
| Allow rule has no effect | A matching deny or ask rule comes first | Check all settings files for a match |
| Reads secrets | `.env` and similar files not denied | Add `Read(...)` deny rules and, for stronger guarantees, a hook |

## Pitfalls

- Very broad allows (`Bash(*)`) to stop prompts. It removes the safety net along with the noise.
- Assuming a prompt instruction ("don't read `.env`") equals a permission. It doesn't; use a deny rule.
- Forgetting that a project's `settings.json` is shared. Personal preferences go in `settings.local.json`.
