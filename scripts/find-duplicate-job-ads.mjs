// Reports schools whose open adverts share most of their wording.
//
// Google indexes one of a set of near-identical pages and leaves the rest "crawled - currently not
// indexed". The site's own thin-content pass cannot see this: it discounts text shared by 15% or
// more of all job pages, and a school's five adverts are far below that share, so their shared
// paragraphs count as original on every one of them. This script looks inside each school instead
// and prints the groups worth rewriting.
//
// Usage:  node scripts/find-duplicate-job-ads.mjs [--threshold 0.85] [--min 3]

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? Number(process.argv[i + 1]) : fallback;
};
const THRESHOLD = arg('--threshold', 0.85);
const MIN_GROUP = arg('--min', 3);

const snapshot = JSON.parse(await readFile(path.join(ROOT, 'data', 'jobs.json'), 'utf8'));
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
const words = (text) => new Set(String(text || '')
  .replace(/[^\p{L}\p{N}\s]/gu, ' ')
  .split(/\s+/)
  .filter((w) => w.length > 2));
const jaccard = (a, b) => {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared += 1;
  return shared / (a.size + b.size - shared || 1);
};

const open = (snapshot.rows || []).filter((j) => {
  const d = String(j.deadline || '').slice(0, 10);
  return !d || d >= today;
});
const bySchool = new Map();
for (const job of open) {
  const key = job.school || job.company || '';
  if (!key) continue;
  if (!bySchool.has(key)) bySchool.set(key, []);
  bySchool.get(key).push(job);
}

const groups = [];
for (const [school, list] of bySchool) {
  if (list.length < MIN_GROUP) continue;
  const bags = list.map((j) => ({ job: j, bag: words([j.title, j.description, j.requirements].join(' ')) }));
  const pairs = [];
  for (let i = 0; i < bags.length; i += 1) {
    for (let k = i + 1; k < bags.length; k += 1) {
      const score = jaccard(bags[i].bag, bags[k].bag);
      if (score >= THRESHOLD) pairs.push([bags[i].job.id, bags[k].job.id, Number(score.toFixed(2))]);
    }
  }
  if (pairs.length) groups.push({ school, jobs: list.length, pairs, sample: list[0].company || school });
}
groups.sort((a, b) => b.pairs.length - a.pairs.length);
const flagged = new Set();
for (const g of groups) for (const [a, b] of g.pairs) { flagged.add(String(a)); flagged.add(String(b)); }

console.log('Open jobs: ' + open.length + ', schools with ' + MIN_GROUP + '+ open adverts: ' +
  [...bySchool.values()].filter((l) => l.length >= MIN_GROUP).length);
console.log('Schools with near-identical adverts (Jaccard >= ' + THRESHOLD + '): ' + groups.length);
console.log('Adverts caught in at least one such pair: ' + flagged.size + ' (' +
  Math.round((flagged.size / open.length) * 100) + '% of open jobs)');
for (const g of groups.slice(0, 12)) {
  console.log('  ' + g.sample.slice(0, 46) + ' — ' + g.jobs + ' adverts, ' + g.pairs.length + ' similar pairs, e.g. ' +
    g.pairs.slice(0, 3).map((p) => p[0] + '/' + p[1] + ' ' + p[2]).join(', '));
}
