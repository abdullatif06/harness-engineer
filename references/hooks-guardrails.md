# Hooks and guardrails

Use this when a rule must always hold, you want something to run automatically, or the agent keeps breaking a rule that is already written in its instructions.

## The core idea

A prompt asks. A hook decides. The harness runs a hook at a fixed point in the agent's loop, whatever the model "feels like" doing, so it is the right place for rules that cannot be broken: protected files, required checks, blocked commands.

If you have rewritten the same instruction three times and the agent still breaks it, stop rewriting. Move it into a hook.

## How hooks work in Claude Code

Hooks are configured in a settings file (`.claude/settings.json` for the team, `.claude/settings.local.json` for you):

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/src-only.js" }
        ]
      }
    ]
  }
}
```

Shape: event name, then a list of entries, each with a `matcher` (which tools it applies to) and a list of handlers. Each handler needs `type` and, for a command hook, `command`.

- **Input:** the hook receives a JSON object on stdin. Common fields include `session_id`, `cwd`, `hook_event_name`. For `PreToolUse` it also has `tool_name` and `tool_input`. For Edit and Write, `tool_input.file_path` is an absolute path.
- **Exit codes:** `0` means success. `2` means **block**: for `PreToolUse` the tool call is stopped and stderr is fed back to the agent as the reason. By default, any other non-zero code is a non-blocking error: the call proceeds. To enforce something, exit `2`.
- **Fail closed where you can.** If your script crashes with an ordinary error code, the action goes through. Catch errors and exit `2` yourself, as the example does. Two cases still fail open: a missing interpreter (for example `node` not on PATH) and a hook timeout. Test both.
- **Use the project root, not `cwd`.** `cwd` changes if the agent runs `cd`. Resolve paths against `$CLAUDE_PROJECT_DIR`. On Windows, file paths can arrive with backslashes: compare them with `path.resolve`, not string matching.
- **Events** include `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`, `SubagentStop`, `PreCompact` and others. The full list changes between versions: read the current hooks documentation before relying on one.

A complete, tested example lives in [templates/hook-example.json](../templates/hook-example.json) and [templates/src-only-hook.js](../templates/src-only-hook.js). To use it, copy the script to `.claude/hooks/src-only.js` and merge the JSON into your settings file. It blocks any Edit or Write outside `src/`, and was run in a real session: a write to the project root was refused and the agent reported the block; a write to `src/` succeeded.

## Worked example

**Symptom:** the agent edits `config.yml` although CLAUDE.md says to touch only `src/`.
**Layer:** missing enforcement (a written rule was ignored).
**Change (one edit):** install the example hook above.
**Verify:** in a scratch project, ask the agent to create a file in the project root. Expect a block message and no file. Then ask for one under `src/` and expect success.

## Choosing the mechanism

| You want to... | Use |
|---|---|
| Allow or deny a tool or command by name or path pattern | A [permission rule](tools-permissions.md), simpler and no code |
| Check content, or apply logic a pattern can't express | A `PreToolUse` hook |
| Run a formatter or tests after edits | A `PostToolUse` hook |
| Stop the agent from finishing until something passes | A `Stop` hook |
| Guide behavior (style, approach) | Instructions, not a hook |

## Testing a hook (do all three)

1. **Unit test the script** by piping sample JSON to it and checking the exit code, for an allowed input, a blocked input, a path-escape trick like `src/../x`, and malformed input.
2. **Run it live.** Start a real session in a scratch project and ask the agent to do the forbidden thing. Confirm it is blocked and that the agent's reply mentions why.
3. **Check what it doesn't cover.** The matcher `Edit|Write` is an exact list of tool names. The example does not guard `NotebookEdit` (the script already reads `notebook_path`, so you can add it to the matcher) and does not stop a shell command from writing a file. List the gaps and decide if each matters.

## Symptom -> cause -> fix

| Symptom | Likely cause | Fix |
|---|---|---|
| Hook never runs | Wrong settings file or location, or the matcher doesn't match the tool name | Check the file path and matcher; test with a matcher of `*` |
| Hook runs but action still happens | Script exits with a non-2 error code or crashes | Exit `2` explicitly, and catch exceptions |
| Hook blocks everything, or guards the wrong folder | Path logic compares against the wrong base | Resolve paths against `$CLAUDE_PROJECT_DIR` before comparing |
| Agent keeps retrying a blocked action | The block message gives no direction | Say what is allowed: "Only under `src/`" |
| Agent works around the block via the shell | Hook only covers Edit and Write | Add a Bash rule or hook, or deny the shell route |

## Pitfalls

- A slow hook slows every tool call it matches. Keep them fast.
- Matching too broadly. Scope the matcher to the tools that matter.
- Trusting a hook you never ran for real.
