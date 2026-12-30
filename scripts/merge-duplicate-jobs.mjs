// Consolidates job pages that repeat the same school + role, and turns the "merged into another
// ad" stubs into redirects. No page is deleted: every old URL keeps a small page that sends the
// visitor (and a crawler following the canonical) to the one page that carries the content.
// Idempotent: a page that is already a redirect is left alone.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JOBS = path.join(ROOT, 'job');
const STUB_MARK = 'data-tg-merged';
const MERGED_H1 = 'مدمجة في إعلان آخر';
// The text on every forwarding page. Plain Arabic: it is a document title, shown in the browser tab.
const STUB_LABEL = 'تم دمج هذا الإعلان في إعلان آخر. جارٍ تحويلك إلى صفحة التفاصيل.';
const STUB_TITLE = STUB_LABEL + ' | تيتش جرانت';

function words(html) {
  const m = /<main[\s\S]*?<\/main>/.exec(html) || /<article[\s\S]*?<\/article>/.exec(html);
  const body = (m ? m[0] : html).replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
  return (body.match(/[\u0600-\u06FF]+|[A-Za-z]+|\d+/g) || []).length;
}
function h1(html) { const m = /<h1>([\s\S]*?)<\/h1>/.exec(html); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; }
function schoolHref(html) { const m = /href="(\/school\/[^"]+\/)"/.exec(html); return m ? m[1] : ''; }
function jobHrefs(html) { return [...html.matchAll(/href="(\/job\/\d+\/)"/g)].map(m => m[1]); }
// The advert's own application link. Two adverts with different links are different offers even
// when the school and the title match: Mission laïque française publishes the same post twice, once
// "Offre de détachement réservée aux personnels titulaires" for tenured French civil servants and
// once as an open recruitment, and merging those hid one route from the people it was meant for.
function applyHref(html) {
  const m = /<a class="apply" href="([^"]+)"/.exec(html) || /href="(https?:\/\/[^"]+)"/.exec(html);
  return m ? m[1].trim().replace(/\/$/, '') : '';
}
// A page that quotes the détachement line is that route and must never be merged with the open one.
function isDetachement(html) { return /Offre de d[ée]tachement r[ée]serv[ée]e aux personnels titulaires/i.test(html); }

function redirectPage(target, label) {
  return '<!doctype html><html lang="ar" dir="rtl" ' + STUB_MARK + '="1"><head><meta charset="utf-8">' +
    '<title>' + label + (label === STUB_LABEL ? ' | تيتش جرانت' : '') + '</title>' +
    '<link rel="canonical" href="https://teachgrant.tech' + target + '">' +
    '<meta name="robots" content="noindex,follow">' +
    '<meta http-equiv="refresh" content="0;url=' + target + '">' +
    '<script>location.replace(' + JSON.stringify(target) + ');</script>' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '</head><body style="font:16px/1.8 Cairo,system-ui,sans-serif;padding:40px;text-align:center;color:#102B46">' +
    '<p>' + label + '</p><p><a href="' + target + '">افتح الصفحة الجديدة</a></p>' +
    '</body></html>\n';
}

const dirs = (await readdir(JOBS, { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);
const pages = new Map();
for (const id of dirs) {
  const file = path.join(JOBS, id, 'index.html');
  let html; try { html = await readFile(file, 'utf8'); } catch { continue; }
  pages.set(id, { file, html, stub: html.includes(STUB_MARK), merged: h1(html).includes(MERGED_H1) });
}

// data/redirects.json may send a merged advert to a path on this site (a school page) instead of
// another advert. That choice is deliberate, so the stub pass below must keep it rather than
// falling back to the /jobs/ hub.
const EARLY_REDIRECTS = await readFile(path.join(ROOT, 'data', 'redirects.json'), 'utf8')
  .then((raw) => JSON.parse(raw)).catch(() => ({}));
const MAPPED_PATH_TARGETS = new Map(Object.entries(EARLY_REDIRECTS.jobs || {})
  .map(([from, to]) => [String(from).trim(), String(to).trim()])
  .filter(([, to]) => to.startsWith('/')));

// A listing whose advert is gone renders as the "no longer available" page (canonical /jobs/).
function isGonePage(html) { return /<title>هذا الإعلان لم يعد متاحًا/.test(html); }

// 1) the "merged into another ad" stubs: follow the page they point at, then land on that job's school page.
// A page that already forwards to a live listing (the one data/redirects.json chose) is left as it is:
// the visitor should land on the surviving ad, not on the school's page of everything.
function liveTargetOf(html) {
  const m = /<link rel="canonical" href="https:\/\/teachgrant\.tech\/job\/(\d+)\/"/.exec(html);
  if (!m) return '';
  const t = pages.get(m[1]);
  return t && !t.merged && !t.stub ? m[1] : '';
}
let stubWrites = 0;
for (const [id, p] of pages) {
  if (!p.merged || p.stub) continue;
  const live = liveTargetOf(p.html);
  if (live) {
    // Already forwards to a surviving listing: keep that target, and mark the page as a stub so the
    // duplicate pass below cannot group all of these "merged" pages together and collapse them.
    await writeFile(p.file, redirectPage('/job/' + live + '/', STUB_LABEL));
    p.stub = true; stubWrites++;
    continue;
  }
  let target = jobHrefs(p.html)[0] || '';
  for (let hop = 0; hop < 3 && target; hop++) {
    const t = pages.get(target.replace(/\D/g, ''));
    if (!t || !t.merged) break;
    target = jobHrefs(t.html).find(h => h !== target) || '';
  }
  const tPage = target ? pages.get(target.replace(/\D/g, '')) : null;
  const school = tPage ? schoolHref(tPage.html) : '';
  const dest = MAPPED_PATH_TARGETS.get(String(id)) || school || target || '/jobs/';
  await writeFile(p.file, redirectPage(dest, STUB_LABEL));
  p.stub = true; stubWrites++;
}

// 2) duplicate school + role pairs: keep the fullest page, redirect the rest to it
const groups = new Map();
for (const [id, p] of pages) {
  if (p.stub) continue;
  // A closed listing renders the shared "no longer available" page. Those pages are not duplicates
  // of each other, and grouping them would forward one dead page to another.
  if (isGonePage(p.html)) continue;
  const title = h1(p.html);
  if (!title) continue;
  const parts = title.split('–');
  // The whole title, not just the part before the first dash: "معلم صف المرحلة الابتدائية" is shared by
  // Key Stage 1 and Key Stage 2 ads, and merging those deleted a real vacancy.
  const role = title.trim().toLowerCase();
  const school = schoolHref(p.html) || (parts.length > 1 ? parts[parts.length - 1].trim().toLowerCase() : title.toLowerCase());
  // Same school and same title is not enough: the application link has to match too, and the two
  // MLF routes (détachement against open recruitment) are never the same advert.
  const key = school + '||' + role + '||' + applyHref(p.html) + '||' + (isDetachement(p.html) ? 'detachement' : 'open');
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push({ id, words: words(p.html) });
}
let dupWrites = 0, groupsTouched = 0;
for (const [, list] of groups) {
  if (list.length < 2) continue;
  list.sort((a, b) => b.words - a.words || Number(a.id) - Number(b.id));
  const keep = list[0];
  groupsTouched++;
  for (const item of list.slice(1)) {
    const p = pages.get(item.id);
    if (p.stub || MAPPED_PATH_TARGETS.has(String(item.id))) continue;
    await writeFile(p.file, redirectPage('/job/' + keep.id + '/', 'نفس الإعلان موجود في صفحة واحدة — بنحوّلك عليها.'));
    p.stub = true; dupWrites++;
  }
}
// 3) Repair the forwarding pages that already exist: one wording everywhere, and never forward to a
//    page that is missing, is itself a forwarding page, or has become the "no longer available" one.
//    A dead target lands on the jobs hub, which always exists.
let stubRepairs = 0;
for (const [id, p] of pages) {
  if (!p.stub) continue;
  // A stub that data/redirects.json sends to a page on this site keeps that destination; the
  // repair below only knows how to check job pages and would otherwise send it to the hub.
  const mappedPath = MAPPED_PATH_TARGETS.get(String(id));
  if (mappedPath) {
    const html = redirectPage(mappedPath, STUB_LABEL);
    if (html !== p.html) { await writeFile(p.file, html); p.html = html; stubRepairs++; }
    continue;
  }
  const target = (/<link rel="canonical" href="https:\/\/teachgrant\.tech(\/job\/\d+\/|\/jobs\/)"/.exec(p.html) || [])[1] || '';
  const targetId = (target.match(/\/job\/(\d+)\//) || [])[1] || '';
  const targetPage = targetId ? pages.get(targetId) : null;
  const live = Boolean(targetPage) && !targetPage.stub && !isGonePage(targetPage.html);
  const dest = live ? '/job/' + targetId + '/' : '/jobs/';
  const html = redirectPage(dest, STUB_LABEL);
  if (html !== p.html) { await writeFile(p.file, html); p.html = html; stubRepairs++; }
}

// Persist job-to-job merges so snapshots and the sitemap never link to redirect stubs.
const redirectsPath = path.join(ROOT, 'data', 'redirects.json');
const redirects = await readFile(redirectsPath, 'utf8').then((raw) => JSON.parse(raw)).catch(() => ({}));
redirects.jobs = redirects.jobs || {};
let redirectsAdded = 0;
for (const id of dirs) {
  const file = path.join(JOBS, id, 'index.html');
  let html; try { html = await readFile(file, 'utf8'); } catch { continue; }
  if (!html.includes(STUB_MARK)) continue;
  const target = (html.match(/<link rel="canonical" href="https:\/\/teachgrant\.tech\/job\/(\d+)\/"/i) || [])[1];
  if (target && target !== id && redirects.jobs[id] !== target) {
    redirects.jobs[id] = target;
    redirectsAdded++;
  }
}
// An entry whose survivor is gone (deleted row, or the listing closed on our side) is dropped: a
// forwarder must never be generated towards a page that does not exist.
let redirectsDropped = 0;
for (const [from, to] of Object.entries(redirects.jobs)) {
  // A path target (a school page) is not a job page: the redirect guard checks it instead.
  if (/^\//.test(String(to).trim())) continue;
  const target = pages.get(String(to).trim());
  if (!target || target.stub || isGonePage(target.html)) { delete redirects.jobs[from]; redirectsDropped++; }
}
// Scholarships follow the same rule. The loop above only knows job pages, so scholarship targets are
// read here: an entry whose target is missing, a merged stub or the "no longer available" page is
// dropped too. Two such entries (38 -> 15, 55 -> 143) sat in the map pointing at 404s on 21 Dec 2026.
let scholarshipDropped = 0;
if (redirects.scholarships) {
  for (const [from, to] of Object.entries(redirects.scholarships)) {
    let html = '';
    try { html = await readFile(path.join(ROOT, 'scholarship', String(to).trim(), 'index.html'), 'utf8'); } catch { html = ''; }
    const usable = html && !/http-equiv="refresh"/i.test(html) &&
      !html.includes('لم تعد متاحة') && !html.includes('مدمجة في منحة أخرى');
    if (!usable) { delete redirects.scholarships[from]; scholarshipDropped++; }
  }
}
if (redirectsAdded || redirectsDropped || scholarshipDropped) await writeFile(redirectsPath, JSON.stringify(redirects, null, 2) + '\n', 'utf8');
console.log('merge-duplicate-jobs: ' + stubWrites + ' merged stubs redirected, ' + dupWrites +
  ' duplicates redirected across ' + groupsTouched + ' groups; ' + redirectsAdded + ' redirect map entries saved, ' +
  redirectsDropped + ' dead job entries and ' + scholarshipDropped + ' dead scholarship entries dropped, ' +
  stubRepairs + ' forwarding pages repaired.');
