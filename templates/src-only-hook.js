// Blocks Edit/Write outside <project>/src. Install: copy to .claude/hooks/src-only.js
const path = require('path');
let raw = '';
process.stdin.on('data', c => raw += c);
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw);
    // Base on the project root, not cwd: cwd changes if the agent runs `cd`.
    const root = process.env.CLAUDE_PROJECT_DIR || input.cwd;
    const target = input.tool_input.file_path || input.tool_input.notebook_path;
    const rel = path.relative(path.resolve(root, 'src'), path.resolve(root, target));
    if (rel === '' || rel.split(path.sep)[0] === '..' || path.isAbsolute(rel)) {
      console.error('Blocked: Edit/Write is allowed only under src/');
      process.exit(2);
    }
    process.exit(0);
  } catch (e) {
    console.error('Hook input parse failed: ' + e.message);
    process.exit(2); // fail closed on errors we can catch
  }
});
