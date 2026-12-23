// Removes every trace of the Adsterra ad network from the site's HTML.
//
// Owner decision, 23 Dec 2026: Adsterra goes completely, including its name in the privacy policy.
// Google AdSense, ads.txt and the consent banner stay. /tg-ads.js was the Adsterra loader; it is
// deleted, and this pass removes its script tag, the inline Adsterra units, the ad boxes that only
// existed to hold those units, and the CSS that styled them.
//
// Idempotent: runs on every build after the generators, so a regenerated page cannot bring the
// network back.
//
// Usage: node scripts/strip-adsterra.mjs [--dry]

import { readFile, writeFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

// Anything that names the network or one of its loader hosts/keys.
const MARKERS = /adsterra|bauval\.org|atOptions|highperformanceformat|profitableratecpm|abscloud|TGAD|tg-visitor-ad|tg-ad-|tg_ad_|84072b8f|46faab19|76d1317c|78266c48/i;
// Elements that existed only to hold an Adsterra unit.
const AD_ATTR = /(?:id|class)="[^"]*(?:tg-visitor-ad|tg-ad-top|teachgrant-desktop-ad|teachgrant-side-ad|teachgrant-ad-slot|tg-page-ad|tg-mid-ad|tg-300x250-slot|tg-native-ad-slot|tg-ad-panel|tg-ad-toggle|tg-ad-close|tg-ad-content|tg-ad-slot)[^"]*"/;
const BALANCED = new Set(['div', 'aside', 'section', 'button', 'span']);

async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

// Removes one element and everything inside it, counting the same tag so nested boxes go with it.
function removeElement(html, start) {
  const open = /^<([a-z]+)/i.exec(html.slice(start));
  if (!open) return start;
  const tag = open[1].toLowerCase();
  if (!BALANCED.has(tag)) {
    const gt = html.indexOf('>', start);
    return gt < 0 ? start : gt + 1;
  }
  const re = new RegExp('<(/?)' + tag + '\\b', 'gi');
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[1] === '/') {
      depth -= 1;
      if (depth === 0) {
        const gt = html.indexOf('>', m.index);
        return gt < 0 ? html.length : gt + 1;
      }
    } else depth += 1;
  }
  return start;
}

function stripAdElements(html) {
  let out = html, removed = 0;
  for (let guard = 0; guard < 50; guard += 1) {
    // Find the next opening tag of a known tag whose attributes name an ad box.
    const re = /<(div|aside|section|button|span)\b[^>]*>/gi;
    let hit = null, m;
    while ((m = re.exec(out))) {
      if (AD_ATTR.test(m[0])) { hit = m.index; break; }
    }
    if (hit === null) break;
    const end = removeElement(out, hit);
    if (end <= hit) break;
    out = out.slice(0, hit) + out.slice(end);
    removed += 1;
  }
  return { html: out, removed };
}

function stripInlineScripts(html) {
  let removed = 0;
  const out = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (whole, attrs, body) => {
    if (/type=["']application\/(?:ld\+json|json)["']/i.test(attrs)) return whole;
    if (/src=["'][^"']*(?:tg-ads\.js|bauval)[^"']*["']/i.test(attrs)) { removed += 1; return ''; }
    if (MARKERS.test(body)) { removed += 1; return ''; }
    return whole;
  });
  return { html: out, removed };
}

function stripCss(html) {
  let removed = 0;
  const SEL = 'tg-visitor-ad|tg-ad-top|tg-ad-middle|tg-ad-bottom|tg-ad-side-tall|tg-ad-side-short|teachgrant-desktop-ad|teachgrant-side-ad|teachgrant-ad-slot|tg-page-ad|tg-mid-ad|tg-300x250-slot|tg-native-ad-slot|tg-ad-panel|tg-ad-toggle|tg-ad-close|tg-ad-content|tg-ad-slot|tg-ad-inline';
  // Whole rule blocks only, matched across the document: a page's CSS can sit on one line, so a
  // line filter would take the stylesheet with it, and the ad rules are not always inside a <style>.
  const rule = new RegExp('(?:^|[{}>])\\s*[^{}]*?(?:' + SEL + ')[^{}]*\\{[^{}]*\\}', 'gi');
  const out = html.replace(rule, (m) => { removed += 1; const lead = m[0]; return (lead === '}' || lead === '{') ? lead : ''; })
    .replace(/\/\*[^*]*adsterra[^*]*\*\//gi, () => { removed += 1; return ''; });
  return { html: out, removed };
}

const files = await walk(ROOT);
let changed = 0, scripts = 0, elements = 0, cssLines = 0;
for (const file of files) {
  const html = await readFile(file, 'utf8');
  if (!/adsterra|bauval|atOptions|TGAD|tg-ads\.js|tg-visitor-ad|tg-page-ad|teachgrant-desktop-ad|teachgrant-side-ad|tg-ad-|tg-mid-ad|tg-300x250-slot|tg-native-ad-slot|84072b8f|46faab19|76d1317c|78266c48/i.test(html)) continue;
  let next = html;
  // Two adjacent rules share the brace the matcher uses as a boundary, so one pass can leave the
  // second behind; repeat until the page stops changing.
  for (let pass = 0; pass < 4; pass += 1) {
    const before = next;
    const s = stripInlineScripts(next); next = s.html; scripts += s.removed;
    const e = stripAdElements(next); next = e.html; elements += e.removed;
    const c = stripCss(next); next = c.html; cssLines += c.removed;
    if (next === before) break;
  }
  // A leftover blank line where a unit used to sit.
  next = next.replace(/\n{3,}/g, '\n\n');
  if (next !== html) { changed += 1; if (!DRY) await writeFile(file, next, 'utf8'); }
}
console.log('Adsterra stripped: ' + changed + ' of ' + files.length + ' pages (scripts removed: ' +
  scripts + ', ad boxes removed: ' + elements + ', CSS lines removed: ' + cssLines + ').');
