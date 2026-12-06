const path = require('path');
let raw = '';
process.stdin.on('data', c => raw += c);
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw);
    const srcDir = path.resolve(input.cwd, 'src');
    const rel = path.relative(srcDir, path.resolve(input.cwd, input.tool_input.file_path));
    if (rel === '' || rel.split(path.sep)[0] === '..' || path.isAbsolute(rel)) {
      console.error('Blocked: Edit/Write is allowed only under src/');
      process.exit(2);
    }
    process.exit(0);
  } catch (e) {
    console.error('Hook input parse failed: ' + e.message);
    process.exit(2); // fail closed
  }
});
