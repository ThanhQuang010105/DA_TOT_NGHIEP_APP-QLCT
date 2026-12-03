#!/usr/bin/env node
/**
 * Đồng bộ cấu hình đa công cụ AI (Antigravity `.agent/` & Claude Code `.claude/`)
 * từ nguồn chuẩn duy nhất `.agents/skills/` và `CLAUDE.md` bên trong `specs-pha1-5/`.
 */
import { copyFileSync, existsSync, linkSync, lstatSync, mkdirSync, rmSync, symlinkSync, unlinkSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_SKILLS = resolve(ROOT, '.agents', 'skills');
const SOURCE_CLAUDE_MD = resolve(ROOT, 'CLAUDE.md');

function removeExistingLinkOrFile(targetPath) {
  let st;
  try {
    st = lstatSync(targetPath);
  } catch {
    return;
  }
  if (st.isSymbolicLink()) {
    unlinkSync(targetPath);
  } else if (st.isDirectory()) {
    rmSync(targetPath, { recursive: true, force: true });
  } else {
    unlinkSync(targetPath);
  }
}

function ensureDirJunction(linkPath, sourceDir) {
  mkdirSync(dirname(linkPath), { recursive: true });
  removeExistingLinkOrFile(linkPath);
  const type = process.platform === 'win32' ? 'junction' : 'dir';
  symlinkSync(sourceDir, linkPath, type);
}

function ensureHardlink(linkPath, sourceFile) {
  mkdirSync(dirname(linkPath), { recursive: true });
  removeExistingLinkOrFile(linkPath);
  try {
    linkSync(sourceFile, linkPath);
  } catch {
    copyFileSync(sourceFile, linkPath);
  }
}

if (!existsSync(SOURCE_SKILLS)) {
  console.error(`sync-agent-config: Không tìm thấy nguồn chuẩn ${SOURCE_SKILLS}`);
  process.exit(1);
}
if (!existsSync(SOURCE_CLAUDE_MD)) {
  console.error(`sync-agent-config: Không tìm thấy ${SOURCE_CLAUDE_MD}`);
  process.exit(1);
}

const agySkills = resolve(ROOT, '.agent', 'skills');
const agyRulesFile = resolve(ROOT, '.agent', 'rules', 'project-rules.md');
const claudeSkills = resolve(ROOT, '.claude', 'skills');

ensureDirJunction(agySkills, SOURCE_SKILLS);
ensureHardlink(agyRulesFile, SOURCE_CLAUDE_MD);
ensureDirJunction(claudeSkills, SOURCE_SKILLS);

console.log('sync-agent-config: Đồng bộ thành công!');
console.log('  .agent/skills               --> .agents/skills/');
console.log('  .agent/rules/project-rules.md --> CLAUDE.md');
console.log('  .claude/skills              --> .agents/skills/');
