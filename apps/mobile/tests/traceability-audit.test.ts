import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const ROOT_DIR = resolve(__dirname, '..');
const REPO_ROOT = resolve(__dirname, '../../..');
const SPECS_DIR = resolve(REPO_ROOT, 'docs/specs');

function walkTestFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      out.push(...walkTestFiles(full));
    } else if (entry.name.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
}

/** Bỏ comment dòng và comment khối để chỉ đếm mã TC thực sự trong code test. */
function stripJsComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function expectedRange(prefix: string, start: number, end: number): string[] {
  const out: string[] = [];
  for (let i = start; i <= end; i++) {
    out.push(`${prefix}${String(i).padStart(2, '0')}`);
  }
  return out;
}

test('TRACE-01: 100% bao phủ mã TC-F06-01..97, TC-GLB-01..53, TC-SQL-01..08 và TC-FLOW-01..06 trong test tự động', () => {
  const testFiles = [
    ...walkTestFiles(resolve(ROOT_DIR, 'src')),
    ...walkTestFiles(resolve(ROOT_DIR, 'tests')),
  ];

  const coveredCodes = new Set<string>();
  const tcRe = /\bTC-(?:F\d\d|GLB|SQL|FLOW)-\d+\b/g;

  for (const file of testFiles) {
    const clean = stripJsComments(readFileSync(file, 'utf8'));
    for (const m of clean.matchAll(tcRe)) {
      coveredCodes.add(m[0]);
    }
  }

  const requiredGroups: { label: string; codes: string[] }[] = [
    { label: 'TC-F06', codes: expectedRange('TC-F06-', 1, 97) },
    { label: 'TC-GLB', codes: expectedRange('TC-GLB-', 1, 53) },
    { label: 'TC-SQL', codes: expectedRange('TC-SQL-', 1, 8) },
    { label: 'TC-FLOW', codes: expectedRange('TC-FLOW-', 1, 6) },
  ];

  for (const group of requiredGroups) {
    const missing = group.codes.filter((c) => !coveredCodes.has(c));
    assert.deepEqual(missing, [], `Thiếu mã ${group.label}: ${missing.join(', ')}`);
  }
});

test('TRACE-02: toàn bộ F01..F07 đủ 14 mục và docs/specs có 0 mã nhắc tới chưa định nghĩa (theo quy tắc trace.py)', () => {
  const rootMd = readdirSync(SPECS_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => join(SPECS_DIR, f));
  const featuresDir = join(SPECS_DIR, 'features');
  const featureMd = readdirSync(featuresDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => join(featuresDir, f));

  const allSpecFiles = [...rootMd, ...featureMd];
  const codeRe =
    /\b(DEC-\d+|PRP-\d+|OQ-\d+|REQ-[A-Z0-9]+(?:-[A-Z0-9]+)*-\d+|BR-F\d\d-\d+|AC-[A-Z0-9]+-\d+|TC-[A-Z0-9]+-\d+|SCR-\d+)\b/g;
  const rangeRe = /([A-Z]+-[A-Z0-9]+-)(\d+)\s*(?:\.\.|–)\s*(?:[A-Z]+-[A-Z0-9]+-)?(\d+)/g;

  const defined = new Set<string>();
  const referenced = new Map<string, string[]>();

  for (const file of allSpecFiles) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    const base = file.split(/[\\/]/).pop() ?? file;
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(codeRe)) {
        const list = referenced.get(m[1]) ?? [];
        list.push(`${base}:${idx + 1}`);
        referenced.set(m[1], list);
      }

      if (line.startsWith('|')) {
        const trimmed = line.trim().replace(/^\|+|\|+$/g, '');
        const first = (trimmed.split('|')[0] ?? '').trim();
        for (const m of first.matchAll(codeRe)) {
          defined.add(m[1]);
        }
        for (const m of first.matchAll(rangeRe)) {
          const pre = m[1];
          const a = m[2];
          const b = m[3];
          const w = a.length;
          for (let i = Number.parseInt(a, 10); i <= Number.parseInt(b, 10); i++) {
            defined.add(`${pre}${String(i).padStart(w, '0')}`);
          }
        }
      } else if (/^\s*(?:[-*]|\d+\.)?\s*\*\*(?:REQ|AC|TC|BR)-/.test(line)) {
        const parts = line.split('**');
        if (parts.length >= 3) {
          for (const m of parts[1].matchAll(codeRe)) {
            defined.add(m[1]);
          }
        }
      } else if (line.startsWith('#')) {
        for (const m of line.matchAll(codeRe)) {
          defined.add(m[1]);
        }
      }
    });
  }

  const undefinedCodes = [...referenced.keys()].filter((c) => !defined.has(c)).sort();
  assert.deepEqual(
    undefinedCodes,
    [],
    `Mã spec chưa định nghĩa: ${undefinedCodes.map((c) => `${c} (${referenced.get(c)?.[0]})`).join(', ')}`,
  );

  const f0xFiles = featureMd.filter((f) => /[\\/]F0[1-7][^\\/]*\.md$/.test(f));
  assert.equal(f0xFiles.length, 7);
  for (const file of f0xFiles) {
    const content = readFileSync(file, 'utf8');
    const present = new Set<number>();
    for (const m of content.matchAll(/^## (\d+)\./gm)) {
      present.add(Number.parseInt(m[1], 10));
    }
    const missingSections: number[] = [];
    for (let s = 1; s <= 14; s++) {
      if (!present.has(s)) missingSections.push(s);
    }
    assert.deepEqual(missingSections, [], `${file} thiếu mục: ${missingSections.join(', ')}`);
  }
});
