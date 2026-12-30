// One source for every number the site prints about itself.
//
// Before this, three places counted the same thing three ways: the Arabic home and /jobs/ counted
// every open row (1,349), the English hub counted the English pages that exist (1,281) and the
// sitemap counted the pages that are actually indexable (1,347). A visitor moving from the home
// page to /jobs/ to a country hub could see three different totals for the same set of adverts.
//
// The rule now: a number on a page is the count of adverts that have an indexable page in the same
// range — the same set sitemap-jobs.xml lists, because both read the pages' own robots tag. The
// Arabic and English totals may differ, and that difference is real: a job with no English page is
// not in the English count, and the page says so instead of borrowing the Arabic number.

import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { isoCountry } from './country-iso.mjs';
import { readTable } from './source.mjs';

// The country hubs the site publishes, by ISO code. Egypt has a hub but no HUB_COUNTRY entry in the
// page generator, so it is listed here rather than being silently left out of the count.
export const SLUG_BY_ISO = {
  AE: 'uae', QA: 'qatar', SA: 'saudi-arabia', KW: 'kuwait', OM: 'oman',
  BH: 'bahrain', JO: 'jordan', EG: 'egypt', TN: 'tunisia', MA: 'morocco',
};

async function indexable(dir) {
  const out = new Set();
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const entry of entries) {
    if (!entry.isDirectory() || !/^\d+$/.test(entry.name)) continue;
    let html;
    try { html = await readFile(path.join(dir, entry.name, 'index.html'), 'utf8'); } catch { continue; }
    if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)) continue;
    // A forwarding stub answers 200 with a redirect notice and no advert of its own. It is not a
    // page a visitor can read, so it never counts, whatever its robots tag currently says.
    if (/This (?:page|listing) has moved/.test(html)) continue;
    out.add(entry.name);
  }
  return out;
}

// The listings the site counts and offers: an open advert whose page is indexable and that has not
// been merged into another one. Both the printed numbers and the files the hubs read in the browser
// come from this one set, so the heading, the counter and "عرض المزيد" cannot disagree.
export async function openIndexableJobIds(ROOT, knownArIds = null) {
  const [arIds, rows] = await Promise.all([
    knownArIds || indexable(path.join(ROOT, 'job')),
    // readTable merges data/jobs-extra.json, the hand-added adverts that never reach the database
    // snapshot. Reading data/jobs.json here directly dropped their pages from every printed number.
    readTable('jobs').catch(() => []),
  ]);
  const merged = JSON.parse(await readFile(path.join(ROOT, 'data', 'redirects.json'), 'utf8').catch(() => '{}'));
  const mergedJobs = new Set(Object.keys((merged && merged.jobs) || {}).map(String));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  const openIds = new Set(rows
    .filter((row) => !mergedJobs.has(String(row.id)))
    .filter((row) => {
      const deadline = String(row.deadline || '').slice(0, 10);
      return !deadline || deadline >= today;
    })
    .map((row) => String(row.id)));
  return new Set([...arIds].filter((id) => openIds.has(id)));
}

export async function computeCounts(ROOT) {
  const [arIds, enIds, scholarshipIds] = await Promise.all([
    indexable(path.join(ROOT, 'job')),
    indexable(path.join(ROOT, 'en', 'job')),
    indexable(path.join(ROOT, 'scholarship')),
  ]);
  const countedJobIds = await openIndexableJobIds(ROOT, arIds);

  // Country comes from the listing's own place text, through the same resolver the pages use, so a
  // country hub's number cannot drift from the adverts that hub actually shows.
  const rows = await readTable('jobs').catch(() => []);

  // A page can outlive its advert: a closed listing keeps its page and drops out of the lists. The
  // sitemap counts open adverts with an indexable page, so the counters use the same rule rather
  // than counting every folder that happens to be indexable (the two agree on 28 Dec 2026, and this
  // keeps them agreeing when a deadline passes).
  const merged = JSON.parse(await readFile(path.join(ROOT, 'data', 'redirects.json'), 'utf8').catch(() => '{}'));
  const mergedJobs = new Set(Object.keys((merged && merged.jobs) || {}).map(String));
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
  const openIds = new Set(rows
    .filter((row) => !mergedJobs.has(String(row.id)))
    .filter((row) => {
      const deadline = String(row.deadline || '').slice(0, 10);
      return !deadline || deadline >= today;
    })
    .map((row) => String(row.id)));
  const countryById = new Map();
  for (const row of rows) {
    const iso = isoCountry(row.location || row.country || '');
    const slug = SLUG_BY_ISO[iso];
    if (slug) countryById.set(String(row.id), slug);
  }

  const arByCountry = {};
  const enByCountry = {};
  let arTotal = 0;
  let enTotal = 0;
  for (const id of countedJobIds) {
    arTotal += 1;
    const slug = countryById.get(id);
    if (slug) arByCountry[slug] = (arByCountry[slug] || 0) + 1;
  }
  for (const id of enIds) {
    if (!openIds.has(id)) continue;
    enTotal += 1;
    const slug = countryById.get(id);
    if (slug) enByCountry[slug] = (enByCountry[slug] || 0) + 1;
  }

  return {
    ar: { total: arTotal, byCountry: arByCountry },
    en: { total: enTotal, byCountry: enByCountry },
    scholarships: scholarshipIds.size,
  };
}

// "1,349" everywhere, and Arabic's own plural for the noun that follows it.
export const formatCount = (n) => Number(n).toLocaleString('en-US');

export function arJobsWord(n) {
  if (n === 0) return 'لا وظائف مفتوحة';
  if (n === 1) return 'وظيفة واحدة';
  if (n === 2) return 'وظيفتان';
  if (n <= 10) return n + ' وظائف';
  return formatCount(n) + ' وظيفة';
}

export function enJobsWord(n) {
  return n === 1 ? '1 open post' : formatCount(n) + ' open posts';
}
