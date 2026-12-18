/**
 * Kiểm tra ranh giới phụ thuộc (REQ-GLB-01) theo 8 luật ở docs/specs/00-overview.md §5.3,
 * cộng luật cấm đọc giờ/ngẫu nhiên trong `core` và `logic` (§5.7 REQ-GLB-03, §11.7).
 *
 * Hàm thuần: nhận danh sách {path, content}, trả về danh sách vi phạm. Không đọc đĩa.
 * `path` tính từ gốc dự án, dùng dấu `/` (ví dụ `src/modules/wallets/logic/x.ts`).
 */

export type Violation = { file: string; rule: string; message: string };
export type SourceFile = { path: string; content: string };

type Area =
  | { kind: 'core' | 'shared' | 'infra' | 'config' | 'app' | 'testsupport' }
  | { kind: 'module'; name: string; layer: 'ui' | 'logic' | 'data' | 'types' | 'index' | 'other' };

export const RULES = {
  R1: 'R1 core chỉ import core',
  R2: 'R2 infra chỉ import core và infra',
  R3: 'R3 ui chỉ import logic/types cùng module, core, shared, module khác qua index',
  R4: 'R4 logic chỉ import data/types cùng module, core, module khác qua index; không ui/infra/React',
  R5: 'R5 data chỉ import types cùng module, core, infra; không logic/ui',
  R6: 'R6 không import sâu vào module khác',
  R7: 'R7 không có vòng phụ thuộc giữa các module',
  R8: 'R8 dùng bí danh @/ cho src/, không dùng đường dẫn tương đối vượt ranh giới',
  T1: 'T1 core/logic không gọi new Date(), Date.now(), Math.random()',
} as const;

const MODULE_NAMES_ANY = /^[a-z][a-z0-9-]*$/;

/** Phân loại một đường dẫn (không có đuôi, hoặc có) thuộc vùng nào. */
export function classify(path: string): Area | null {
  const p = path.replace(/\\/g, '/');
  if (p.startsWith('app/') || p === 'app') return { kind: 'app' };
  const m = /^src\/modules\/([^/]+)(?:\/(.*))?$/.exec(p);
  if (m) {
    const name = m[1];
    const rest = m[2] ?? '';
    const first = rest.split('/')[0];
    const base = first.replace(/\.(ts|tsx|js|jsx)$/, '');
    let layer: 'ui' | 'logic' | 'data' | 'types' | 'index' | 'other' = 'other';
    if (rest === '' || base === 'index') layer = 'index';
    else if (base === 'types') layer = 'types';
    else if (base === 'ui' || base === 'logic' || base === 'data') layer = base;
    return { kind: 'module', name, layer };
  }
  if (/^src\/test-support(?:\/|$)/.test(p)) return { kind: 'testsupport' };
  const s = /^src\/(core|shared|infra|config)(?:\/|$)/.exec(p);
  if (s) return { kind: s[1] as 'core' | 'shared' | 'infra' | 'config' };
  return null;
}

function normalize(parts: string[]): string | null {
  const out: string[] = [];
  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      if (out.length === 0) return null;
      out.pop();
    } else out.push(part);
  }
  return out.join('/');
}

type Resolved =
  | { external: true; spec: string }
  | { external: false; path: string; viaAlias: boolean; spec: string };

function resolveImport(fromPath: string, spec: string): Resolved {
  if (spec.startsWith('@/')) {
    return { external: false, path: 'src/' + spec.slice(2), viaAlias: true, spec };
  }
  if (spec.startsWith('.')) {
    const dir = fromPath.split('/').slice(0, -1);
    const full = normalize([...dir, ...spec.split('/')]);
    if (full === null) return { external: false, path: '../' + spec, viaAlias: false, spec };
    return { external: false, path: full, viaAlias: false, spec };
  }
  return { external: true, spec };
}

/** Bỏ chú thích để không bắt nhầm import/`new Date(` nằm trong chú thích. Giữ nguyên số dòng. */
export function stripComments(src: string, blankStrings = false): string {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') {
      while (i < n && src[i] !== '\n') i++;
    } else if (c === '/' && d === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') out += '\n';
        i++;
      }
      i += 2;
    } else if (c === '"' || c === "'" || c === '`') {
      const q = c;
      out += c;
      i++;
      while (i < n && src[i] !== q) {
        if (src[i] === '\\') {
          out += blankStrings ? ' ' : src[i];
          i++;
        }
        out += blankStrings && src[i] !== '\n' ? ' ' : (src[i] ?? '');
        i++;
      }
      out += q;
      i++;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

const IMPORT_PATTERNS = [
  /\b(?:import|export)\s+(?:type\s+)?[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g,
  /\bimport\s*['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];

export function extractImports(src: string): string[] {
  const clean = stripComments(src);
  const found = new Set<string>();
  for (const re of IMPORT_PATTERNS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(clean)) !== null) found.add(m[1]);
  }
  return [...found];
}

const UI_PACKAGES = /^(react|react-native|react-dom|expo-router|react-native-[^/]+|@react-navigation\/.+)(\/|$)/;

function isTestFile(path: string): boolean {
  return /\.test\.(ts|tsx)$/.test(path);
}

const BANNED_CALLS: { re: RegExp; label: string }[] = [
  { re: /\bnew\s+Date\s*\(/, label: 'new Date(' },
  { re: /\bDate\.now\s*\(/, label: 'Date.now(' },
  { re: /\bMath\.random\s*\(/, label: 'Math.random(' },
];

function checkImport(file: string, from: Area, r: Resolved, out: Violation[]): void {
  const push = (rule: string, message: string) => out.push({ file, rule, message });

  if (r.external) {
    if (r.spec.startsWith('node:')) {
      if (isTestFile(file)) return; // test dùng node:test, node:assert
      if (from.kind === 'core' || (from.kind === 'module' && from.layer === 'logic')) {
        push(from.kind === 'core' ? RULES.R1 : RULES.R4, `import '${r.spec}' (I/O của Node) không được dùng ở đây`);
      }
      return;
    }
    if (from.kind === 'core') {
      push(RULES.R1, `core không import thư viện ngoài: '${r.spec}'`);
    } else if (from.kind === 'module' && from.layer === 'logic' && UI_PACKAGES.test(r.spec)) {
      push(RULES.R4, `logic không import React/giao diện: '${r.spec}'`);
    } else if (from.kind === 'module' && from.layer === 'data' && UI_PACKAGES.test(r.spec)) {
      push(RULES.R5, `data không import React/giao diện: '${r.spec}'`);
    }
    return;
  }

  // R8: đường dẫn tương đối chỉ hợp lệ khi không vượt ranh giới vùng của chính file.
  const to = classify(r.path);
  if (to === null) {
    if (r.viaAlias) push(RULES.R8, `'${r.spec}' không nằm trong vùng đã biết (core, shared, infra, config, modules)`);
    else if (r.path.startsWith('../')) push(RULES.R8, `'${r.spec}' trỏ ra ngoài dự án`);
    return;
  }

  const sameArea =
    to.kind === from.kind && (to.kind !== 'module' || (from.kind === 'module' && to.name === from.name));

  if (!r.viaAlias && !sameArea) {
    push(RULES.R8, `import tương đối '${r.spec}' vượt ranh giới; dùng '@/…'`);
  }
  if (!r.viaAlias && sameArea && from.kind === 'module' && to.kind === 'module') {
    // Trong cùng module, tương đối được phép nhưng vẫn phải tuân luật tầng bên dưới.
  }

  // REQ-TST-05: test-support chỉ được test import; test-support tự do import mã thật.
  if (to.kind === 'testsupport') {
    if (from.kind !== 'testsupport' && !isTestFile(file)) {
      push('REQ-TST-05', `mã chạy thật không được import test-support: '${r.spec}'`);
    }
    return;
  }
  if (from.kind === 'testsupport') return;

  // R6: import sâu vào module khác
  if (to.kind === 'module' && !(from.kind === 'module' && from.name === to.name)) {
    const isIndex = r.path === `src/modules/${to.name}` || r.path === `src/modules/${to.name}/index`;
    // Cổng giao diện `@/modules/<tên>/ui` (ui/index.ts): tách khỏi index để test Node không nạp react-native.
    // Chỉ `app/` và `ui` của module khác được dùng (ghi nhận là chỗ lệch spec ở báo cáo).
    const isUiEntry =
      (r.path === `src/modules/${to.name}/ui` || r.path === `src/modules/${to.name}/ui/index`) &&
      (from.kind === 'app' || from.kind === 'config' || (from.kind === 'module' && from.layer === 'ui'));
    if (!isIndex && !isUiEntry) {
      push(RULES.R6, `import sâu vào module '${to.name}': '${r.spec}' (dùng '@/modules/${to.name}')`);
      return;
    }
  }

  switch (from.kind) {
    case 'core':
      if (to.kind !== 'core') push(RULES.R1, `core import ${describe(to)}: '${r.spec}'`);
      break;
    case 'infra':
      if (to.kind !== 'core' && to.kind !== 'infra') push(RULES.R2, `infra import ${describe(to)}: '${r.spec}'`);
      break;
    case 'shared':
      if (to.kind !== 'core' && to.kind !== 'shared') {
        push('shared (đề xuất, spec im lặng)', `shared chỉ nên import core và shared, đang import ${describe(to)}: '${r.spec}'`);
      }
      break;
    case 'config':
      // PRP-10: chỗ ghép được import infra và index của mọi module.
      break;
    case 'app':
      if (to.kind === 'infra') push('app (đề xuất)', `app/ không import infra trực tiếp (qua chỗ ghép/config): '${r.spec}'`);
      break;
    case 'module':
      checkModuleImport(file, from, to, r, out);
      break;
  }
}

function describe(a: Area): string {
  return a.kind === 'module' ? `module '${a.name}' (${a.layer})` : a.kind;
}

function checkModuleImport(
  file: string,
  from: Extract<Area, { kind: 'module' }>,
  to: Area,
  r: Extract<Resolved, { external: false }>,
  out: Violation[],
): void {
  const push = (rule: string, message: string) => out.push({ file, rule, message });
  const sameModule = to.kind === 'module' && to.name === from.name;
  const otherModuleIndex = to.kind === 'module' && !sameModule; // R6 đã loại import sâu ở trên
  const toLayer = to.kind === 'module' ? to.layer : null;

  switch (from.layer) {
    case 'ui':
      if (to.kind === 'core' || to.kind === 'shared' || otherModuleIndex) return;
      if (sameModule && (toLayer === 'logic' || toLayer === 'types' || toLayer === 'ui')) return;
      push(RULES.R3, `ui import ${describe(to)}: '${r.spec}'`);
      return;
    case 'logic':
      if (to.kind === 'core' || otherModuleIndex) return;
      if (sameModule && (toLayer === 'data' || toLayer === 'types' || toLayer === 'logic')) return;
      push(RULES.R4, `logic import ${describe(to)}: '${r.spec}'`);
      return;
    case 'data':
      if (to.kind === 'core' || to.kind === 'infra') return;
      if (sameModule && (toLayer === 'types' || toLayer === 'data')) return;
      push(RULES.R5, `data import ${describe(to)}: '${r.spec}'`);
      return;
    case 'types':
      // Spec không nêu riêng. Đề xuất: types chỉ phụ thuộc core, types cùng module, index module khác.
      if (to.kind === 'core' || otherModuleIndex) return;
      if (sameModule && toLayer === 'types') return;
      push('types (đề xuất, spec im lặng)', `types.ts import ${describe(to)}: '${r.spec}'`);
      return;
    case 'index':
      // PRP-10 (chờ duyệt): index.ts của module được import các tầng nội bộ của chính module đó.
      if (to.kind === 'core' || otherModuleIndex || sameModule) return;
      push('index (PRP-10)', `index.ts import ${describe(to)}: '${r.spec}'`);
      return;
    case 'other':
      push('module', `tệp '${file}' nằm ngoài các tầng ui/logic/data/types/index của module '${from.name}'`);
      return;
  }
}

/** Phát hiện vòng giữa các module (R7) từ đồ thị cạnh A → B. */
export function findModuleCycles(edges: Map<string, Set<string>>): string[][] {
  const cycles: string[][] = [];
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];
  const seen = new Set<string>();
  const visit = (n: string) => {
    state.set(n, 1);
    stack.push(n);
    for (const next of edges.get(n) ?? []) {
      const st = state.get(next) ?? 0;
      if (st === 0) visit(next);
      else if (st === 1) {
        const cyc = [...stack.slice(stack.indexOf(next)), next];
        const key = [...cyc.slice(0, -1)].sort().join('>');
        if (!seen.has(key)) {
          seen.add(key);
          cycles.push(cyc);
        }
      }
    }
    stack.pop();
    state.set(n, 2);
  };
  for (const n of [...edges.keys()].sort()) if ((state.get(n) ?? 0) === 0) visit(n);
  return cycles;
}

export function checkSources(files: SourceFile[]): Violation[] {
  const out: Violation[] = [];
  const edges = new Map<string, Set<string>>();

  for (const f of files) {
    const path = f.path.replace(/\\/g, '/');
    const from = classify(path);
    if (from === null) continue;

    if (from.kind === 'module' && !MODULE_NAMES_ANY.test(from.name)) {
      out.push({ file: path, rule: 'module', message: `tên module không hợp lệ: '${from.name}'` });
    }

    for (const spec of extractImports(f.content)) {
      const r = resolveImport(path, spec);
      checkImport(path, from, r, out);
      if (!r.external && from.kind === 'module') {
        const to = classify(r.path);
        if (to && to.kind === 'module' && to.name !== from.name) {
          if (!edges.has(from.name)) edges.set(from.name, new Set());
          edges.get(from.name)!.add(to.name);
        }
      }
    }

    // T1: cấm đọc giờ hệ thống / ngẫu nhiên trong core và logic (tệp test được miễn).
    const inScope = from.kind === 'core' || (from.kind === 'module' && from.layer === 'logic');
    if (inScope && !isTestFile(path)) {
      const lines = stripComments(f.content, true).split('\n');
      lines.forEach((line, idx) => {
        for (const b of BANNED_CALLS) {
          if (b.re.test(line)) {
            out.push({ file: `${path}:${idx + 1}`, rule: RULES.T1, message: `không dùng ${b.label}; dùng Clock/IdGenerator được tiêm vào` });
          }
        }
      });
    }
  }

  for (const cyc of findModuleCycles(edges)) {
    out.push({ file: 'src/modules', rule: RULES.R7, message: `vòng phụ thuộc: ${cyc.join(' → ')}` });
  }
  return out;
}
