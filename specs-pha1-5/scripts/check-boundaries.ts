import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { checkSources, type SourceFile } from './boundaries';

const root = resolve(__dirname, '..');
const SCAN = ['src', 'app'];
const EXT = /\.(ts|tsx|js|jsx)$/;

function walk(dir: string, acc: SourceFile[]): void {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (EXT.test(name)) {
      acc.push({ path: relative(root, full).replace(/\\/g, '/'), content: readFileSync(full, 'utf8') });
    }
  }
}

const files: SourceFile[] = [];
for (const d of SCAN) walk(join(root, d), files);

const violations = checkSources(files);
if (violations.length > 0) {
  console.error(`check-boundaries: ${violations.length} vi phạm\n`);
  for (const v of violations) console.error(`  ${v.file}\n    [${v.rule}] ${v.message}`);
  process.exit(1);
}
console.log(`check-boundaries: OK (${files.length} tệp)`);
