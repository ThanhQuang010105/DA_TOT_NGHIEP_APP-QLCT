/**
 * Quét `app/**` và `src/modules/<m>/ui/**` (hoặc danh sách đường dẫn truyền qua CLI)
 * để phát hiện mã màu hex / rgb / rgba / hsl / hsla viết cứng thay vì dùng token
 * từ `src/shared/theme.ts` hoặc `src/core/palette.ts`.
 *
 * Cách chạy:
 *   npx tsx scripts/check-ui-tokens.ts
 *   npx tsx scripts/check-ui-tokens.ts app/(tabs)/transactions.tsx src/modules/wallets/ui
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { stripComments } from './boundaries';

export interface ColorViolation {
  file: string;
  line: number;
  literal: string;
  snippet: string;
}

const ROOT = resolve(__dirname, '..');
const EXT = /\.(ts|tsx|js|jsx)$/;
const TEST_EXT = /\.test\.(ts|tsx|js|jsx)$/;
const IGNORED_FILES = new Set(['src/shared/theme.ts', 'src/core/palette.ts']);

const STRING_TOKEN_RE = /(['"`])((?:\\.|(?!\1)[^\\\r\n])*)\1/g;
const RAW_COLOR_RE = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\brgba?\s*\([^)]*\)|\bhsla?\s*\([^)]*\)/g;

function normalizeRel(fullPath: string): string {
  return relative(ROOT, fullPath).replace(/\\/g, '/');
}

function collectFiles(targetPath: string, out: string[]): void {
  if (!existsSync(targetPath)) return;
  const st = statSync(targetPath);
  if (st.isFile()) {
    const rel = normalizeRel(targetPath);
    if (EXT.test(rel) && !TEST_EXT.test(rel) && !IGNORED_FILES.has(rel)) {
      out.push(targetPath);
    }
    return;
  }
  for (const name of readdirSync(targetPath)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    collectFiles(join(targetPath, name), out);
  }
}

function defaultTargets(): string[] {
  const dirs: string[] = [join(ROOT, 'app'), join(ROOT, 'src', 'shared', 'ui')];
  const modulesDir = join(ROOT, 'src', 'modules');
  if (existsSync(modulesDir)) {
    for (const mod of readdirSync(modulesDir)) {
      const uiDir = join(modulesDir, mod, 'ui');
      if (existsSync(uiDir) && statSync(uiDir).isDirectory()) {
        dirs.push(uiDir);
      }
    }
  }
  return dirs;
}

export function scanContentForRawColors(relPath: string, content: string): ColorViolation[] {
  if (IGNORED_FILES.has(relPath)) return [];
  const violations: ColorViolation[] = [];
  const cleanLines = stripComments(content, false).split('\n');
  const rawLines = content.split('\n');

  cleanLines.forEach((line, idx) => {
    STRING_TOKEN_RE.lastIndex = 0;
    let strMatch: RegExpExecArray | null;
    while ((strMatch = STRING_TOKEN_RE.exec(line)) !== null) {
      const body = strMatch[2];
      // Bỏ qua testID / route động kiểu `color-${c}` hoặc `#${tag}`
      if (body.startsWith('color-') || body.startsWith('#${')) continue;
      RAW_COLOR_RE.lastIndex = 0;
      let colorMatch: RegExpExecArray | null;
      while ((colorMatch = RAW_COLOR_RE.exec(body)) !== null) {
        violations.push({
          file: relPath,
          line: idx + 1,
          literal: colorMatch[0],
          snippet: (rawLines[idx] ?? line).trim(),
        });
      }
    }
  });

  return violations;
}

function main(): void {
  const cliArgs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const targets = cliArgs.length > 0 ? cliArgs.map((p) => resolve(process.cwd(), p)) : defaultTargets();
  const files: string[] = [];
  for (const t of targets) collectFiles(t, files);

  const uniqueFiles = [...new Set(files)].sort();
  const allViolations: ColorViolation[] = [];

  for (const full of uniqueFiles) {
    const rel = normalizeRel(full);
    const src = readFileSync(full, 'utf8');
    allViolations.push(...scanContentForRawColors(rel, src));
  }

  if (allViolations.length > 0) {
    console.error(
      `check-ui-tokens: phát hiện ${allViolations.length} mã màu hardcode trên ${uniqueFiles.length} tệp đã quét (dùng colors/toneColor từ @/shared/theme hoặc COLOR_PALETTE từ @/core/palette):\n`,
    );
    for (const v of allViolations) {
      console.error(`  ${v.file}:${v.line} -> ${v.literal}\n    ${v.snippet}`);
    }
    process.exit(1);
  }

  console.log(`check-ui-tokens: OK (${uniqueFiles.length} tệp không có mã màu hardcode)`);
}

if (require.main === module) {
  main();
}
