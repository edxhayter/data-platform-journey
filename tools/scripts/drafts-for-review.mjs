// Writes reference/research/drafts-for-review.md: every deep dive's text with word counts,
// grouped under the first question that unlocks each capability.
// Run: npm run drafts
import { readFileSync, writeFileSync } from 'node:fs';
import { wordCount } from '../../site/js/content-check.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url)));
const { questions } = read('site/content/questions.json');
const { capabilities } = read('site/content/capabilities.json');

const unlockedBy = (capability) =>
  questions.find((q) => q.answers.some((a) => a.tags.some((t) => capability.tags.includes(t))));

const out = [
  '# Deep-dive drafts for review',
  '',
  "Every capability's text as it appears in the deep dive, grouped by the first question that unlocks it. Generated from `content/capabilities.json` by `npm run drafts`: edit the JSON (or mark up this file and copy the changes across), then run it again.",
  '',
  'Limits: summary 60 words, platform write-up 40, note 30. The numbers in brackets are the current word counts.',
  '',
];

let n = 0;
for (const question of questions) {
  const group = capabilities.filter((c) => unlockedBy(c) === question);
  if (group.length === 0) continue;
  out.push(`## ${question.prompt}`, '');
  for (const c of group) {
    n += 1;
    out.push(`### ${n}. ${c.name}`, '', `**Summary** (${wordCount(c.summary)}/60)`, '', c.summary, '');
    for (const [key, label] of [['snowflake', 'Snowflake'], ['databricks', 'Databricks']]) {
      const e = c[key];
      if (!e) {
        out.push(`**${label}:** no direct equivalent`, '');
        continue;
      }
      out.push(`**${label}: ${e.products.join(', ')}** (${wordCount(e.summary)}/40)`, '', e.summary, '');
      if (e.note) out.push(`*Note* (${wordCount(e.note)}/30)`, '', e.note, '');
      out.push(`Links: ${e.links.map((l) => `[${l.label}](${l.url})`).join(' · ')}`, '');
    }
    out.push('---', '');
  }
}

writeFileSync(new URL('../../reference/research/drafts-for-review.md', import.meta.url), out.join('\n'));
console.log(`Wrote reference/research/drafts-for-review.md (${n} capabilities).`);
