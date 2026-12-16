/*
 * Experiment 1. How far does removing a feature reach?
 *
 * For every feature: copy the sources, delete the feature folder, delete its
 * two lines in src/app/registry.ts, and let the compiler find what broke.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const features = readdirSync(join(root, 'src/features'));
const rows = [];

for (const feature of features) {
  const copy = mkdtempSync(join(tmpdir(), 'moduboard-'));
  for (const item of ['src', 'tsconfig.json', 'package.json']) {
    cpSync(join(root, item), join(copy, item), { recursive: true });
  }
  symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'), 'junction');
  rmSync(join(copy, 'src/features', feature), { recursive: true });

  const registry = join(copy, 'src/app/registry.ts');
  const lines = readFileSync(registry, 'utf8').split('\n');
  const kept = lines.filter((line) => !line.includes(`${feature}Feature`));
  writeFileSync(registry, kept.join('\n'));

  let output = '';
  try {
    execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '-p', copy], {
      cwd: copy,
      encoding: 'utf8',
    });
  } catch (error) {
    output = error.stdout;
  }
  const broken = [...new Set([...output.matchAll(/^(\S+?)\(\d+,\d+\): error/gm)].map((match) => match[1]))];
  rows.push({
    feature,
    'registry lines removed': lines.length - kept.length,
    'other files broken': broken.length,
    where: broken.join(', ') || '-',
  });
  rmSync(copy, { recursive: true, force: true });
}

console.table(rows);
