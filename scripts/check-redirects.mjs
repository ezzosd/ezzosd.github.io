// Pre-deploy guard for data/redirects.json.
//
// Why this exists: on 18 Dec 2026 a single merge run retargeted 97 forwarding pages at one job
// page, and an earlier run merged Key Stage 1 into Key Stage 2. Both only surfaced after the
// deploy. This compares the map a run is about to commit with data/redirects.approved.json and
// stops the workflow (no commit, no deploy) when the change is not a small, sane addition.
//
// Rules:
//   1. Every entry in the approved baseline keeps its target, unless that target is no longer a
//      live listing (page missing, a forwarding page, or the "no longer available" page). Such a
//      forced retarget or drop is allowed but still counts against the budget.
//   2. A new entry is allowed only when its target is a live listing page.
//   3. No chains (a -> b while b -> c), and no target collects more than MAX_PER_TARGET forwarding
//      entries. The baseline already carries eight shared targets (one with three entries), so a flat
//      "never share" rule would block every real second or third duplicate merge; the cap stops the
//      collapse shape (97 entries at one page) without that.
//   4. The sensitive pairs below must stay exactly as they are.
//   5. At most MAX_CHANGES entries may be added, retargeted or removed in one run.
//
// To approve a deliberate change, a person reviews the diff and commits the new map as the
// baseline:  cp data/redirects.json data/redirects.approved.json
// The workflow never updates the baseline itself, so a bad run cannot approve its own damage.
import { readFile, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CANDIDATE_PATH = path.join(ROOT, 'data', 'redirects.json');
const APPROVED_PATH = path.join(ROOT, 'data', 'redirects.approved.json');

// A scheduled run changes 1-6 entries (history: 1, 1, 3 and 6 per run). The largest legitimate
// batch, a hand-made content merge on 12 Dec 2026, changed 26. The 18 Dec damage changed 97.
const MAX_CHANGES = 30;

// A survivor page can honestly collect a couple of duplicate stubs; the 18 Dec run sent 97 there.
// The map as reviewed on 21 Dec already has targets with two and three entries.
const MAX_PER_TARGET = 3;

const SECTIONS = [
  { key: 'jobs', dir: 'job' },
  { key: 'scholarships', dir: 'scholarship' },
];

// Pages that must never be merged away, checked by exact target: 413 and 412 are the two Key Stage
// ads at Dubai British School Jumeira (a real vacancy was lost when they collapsed into one), and
// 196 is a scholarship that forwards to 204.
const REQUIRED = [
  { section: 'jobs', from: '927', to: '413', why: 'Key Stage 1 (Year 1-2), Dubai British School Jumeira, Aug 2027' },
  { section: 'jobs', from: '928', to: '412', why: 'Key Stage 2 (Year 3-6), Dubai British School Jumeira, Aug 2027' },
  { section: 'scholarships', from: '196', to: '204', why: 'merged scholarship forwards to 204' },
];

const errors = [];
const warnings = [];

async function loadJson(file, label) {
  let raw;
  try { raw = await readFile(file, 'utf8'); } catch {
    errors.push(`${label} is missing (${path.relative(ROOT, file)}). The guard needs it; if this is the first run, commit the reviewed map as the baseline.`);
    return null;
  }
  try { return JSON.parse(raw); } catch (e) {
    errors.push(`${label} is not valid JSON: ${e.message}`);
    return null;
  }
}

// live   - a real listing page
// stub   - a forwarding page (data-tg-merged or a meta refresh)
// gone   - the "no longer available" page (the advert was pulled or the row deleted)
// missing- no page at all
async function pageState(dir, id) {
  const file = path.join(ROOT, dir, String(id), 'index.html');
  let html;
  try { html = await readFile(file, 'utf8'); } catch { return { state: 'missing' }; }
  if (html.includes('data-tg-merged') || /http-equiv="refresh"/i.test(html)) return { state: 'stub', html };
  const title = (/<title>([\s\S]*?)<\/title>/.exec(html) || [])[1] || '';
  // Job pages say «هذا الإعلان لم يعد متاحًا», scholarship pages «هذه المنحة لم تعد متاحة».
  if (title.includes('لم يعد متاحًا') || title.includes('لم تعد متاحة')) return { state: 'gone', html };
  if (title.includes('مدمجة في منحة أخرى') || title.includes('مدمجة في إعلان آخر')) return { state: 'stub', html };
  const expired = html.includes('انتهى التقديم');
  return { state: 'live', expired, html };
}

function sectionMap(obj, key) {
  const m = obj && obj[key];
  if (!m || typeof m !== 'object' || Array.isArray(m)) return {};
  const out = {};
  for (const [from, to] of Object.entries(m)) out[String(from).trim()] = String(to).trim();
  return out;
}

function targetOwners(map) {
  const owners = new Map();
  for (const [from, to] of Object.entries(map)) {
    if (!owners.has(to)) owners.set(to, []);
    owners.get(to).push(from);
  }
  for (const list of owners.values()) list.sort((a, b) => Number(a) - Number(b));
  return owners;
}

const candidate = await loadJson(CANDIDATE_PATH, 'data/redirects.json');
const approved = await loadJson(APPROVED_PATH, 'data/redirects.approved.json');

if (candidate && approved) {
  // 4) the sensitive pairs, before anything else, so a collapse is reported plainly
  for (const req of REQUIRED) {
    const map = sectionMap(candidate, req.section);
    if (map[req.from] !== req.to) {
      errors.push(`sensitive pair broken: ${req.section} ${req.from} -> ${map[req.from] || '(missing)'}, expected ${req.from} -> ${req.to} (${req.why})`);
    }
  }

  for (const section of SECTIONS) {
    const cand = sectionMap(candidate, section.key);
    const appr = sectionMap(approved, section.key);
    const candOwners = targetOwners(cand);
    const apprOwners = targetOwners(appr);
    const added = [], retargeted = [], removed = [], forced = [];

    // 1+2) every target in the map must be a live listing page
    for (const [from, to] of Object.entries(cand)) {
      if (from === to) { errors.push(`${section.key} ${from} points at itself`); continue; }
      // A path target (a school page, for example) is not a listing id: check the page exists on
      // disk instead of looking for job/<id>/index.html.
      if (/^\//.test(to)) {
        let exists = true;
        try { await readFile(path.join(ROOT, to.replace(/^\//, ''), 'index.html'), 'utf8'); } catch { exists = false; }
        // School pages are written later in the same build, so a path target that is not on disk
        // yet is a warning here, not a failure.
        if (!exists) warnings.push(`${section.key} ${from} -> ${to}: target page not on disk yet (written later in this build)`);
        continue;
      }
      const st = await pageState(section.dir, to);
      if (st.state !== 'live') {
        errors.push(`${section.key} ${from} -> ${to}: target is ${st.state === 'stub' ? 'a forwarding page' : st.state === 'gone' ? 'the "no longer available" page' : 'not a page that exists'}`);
      } else if (st.expired) {
        warnings.push(`${section.key} ${from} -> ${to}: target shows «انتهى التقديم» (still a real listing page)`);
      }
    }

    // 3) no chains
    for (const [from, to] of Object.entries(cand)) {
      if (cand[to] !== undefined) {
        errors.push(`chain: ${section.key} ${from} -> ${to} while ${to} -> ${cand[to]}`);
      }
    }

    // 3) no target collects more forwarders than a real duplicate group would
    for (const [target, owners] of candOwners) {
      const before = apprOwners.get(target) || [];
      const cap = Math.max(MAX_PER_TARGET, before.length);
      if (owners.length > cap) {
        const newOwners = owners.filter((o) => !before.includes(o));
        errors.push(`shared target: ${section.key} ${target} would be the target of ${owners.length} entries (${owners.join(', ')}), limit ${cap}; new: ${newOwners.join(', ')}`);
      }
    }

    // 5) the diff against the baseline
    for (const [from, to] of Object.entries(cand)) {
      if (appr[from] === undefined) { added.push(`${from} -> ${to}`); continue; }
      if (appr[from] === to) continue;
      const old = await pageState(section.dir, appr[from]);
      if (old.state === 'live') {
        errors.push(`retargeted: ${section.key} ${from} was ${appr[from]} (still live) and is now ${to}`);
      } else {
        forced.push(`${from}: ${appr[from]} (${old.state}) -> ${to}`);
      }
      retargeted.push(`${from}: ${appr[from]} -> ${to}`);
    }
    for (const [from, to] of Object.entries(appr)) {
      if (cand[from] !== undefined) continue;
      const old = await pageState(section.dir, to);
      if (old.state === 'live') {
        errors.push(`removed: ${section.key} ${from} -> ${to} dropped while ${to} is still a live listing`);
      } else {
        forced.push(`${from}: dropped, ${to} is ${old.state}`);
      }
      removed.push(`${from} -> ${to}`);
    }

    const changed = added.length + retargeted.length + removed.length;
    if (changed > MAX_CHANGES) {
      errors.push(`too many changes: ${changed} entries changed in this run (${added.length} added, ${retargeted.length} retargeted, ${removed.length} removed); the limit is ${MAX_CHANGES}`);
    }

    console.log(`[${section.key}] ${Object.keys(cand).length} entries | ${added.length} added, ${retargeted.length} retargeted, ${removed.length} removed`);
    for (const line of added) console.log(`  + ${line}`);
    for (const line of retargeted) console.log(`  ~ ${line}`);
    for (const line of removed) console.log(`  - ${line}`);
    for (const line of forced) console.log(`  (forced by a dead target) ${line}`);
  }
}

for (const w of warnings) console.log(`WARN  ${w}`);

if (errors.length) {
  console.error(`\nredirect guard: FAILED with ${errors.length} problem(s). Nothing was committed or deployed.`);
  for (const e of errors) console.error(`  x ${e}`);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY,
      `## Redirect guard: failed\n\nNothing was committed or deployed.\n\n` +
      errors.map((e) => `- ${e}`).join('\n') + '\n');
  }
  process.exit(1);
}

console.log('redirect guard: OK');
if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, '## Redirect guard: passed\n\n');
}
