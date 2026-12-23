#!/usr/bin/env node
// Runs the content check on site/content/questions.json and site/content/capabilities.json.
// Prints every problem and exits with status 1 if there is at least one.
// Usage: npm run check  (or: node tools/scripts/check-content.mjs [content-dir])
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkContent } from '../../site/js/content-check.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const contentDir = path.resolve(process.argv[2] ?? path.join(root, 'site', 'content'));

async function readJson(file) {
  const full = path.join(contentDir, file);
  try {
    return JSON.parse(await readFile(full, 'utf8'));
  } catch (err) {
    throw new Error(`Could not read ${path.relative(process.cwd(), full)}: ${err.message}`);
  }
}

let problems;
try {
  const [q, c] = await Promise.all([readJson('questions.json'), readJson('capabilities.json')]);
  problems = checkContent({ questions: q.questions, capabilities: c.capabilities });
} catch (err) {
  problems = [err.message];
}

if (problems.length) {
  console.error(`Content check found ${problems.length} problem${problems.length === 1 ? '' : 's'}:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('Content check passed.');
