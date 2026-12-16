// Adds a unique, hand-written paragraph to a job page ("تحليل الإعلان ونصيحة للتقديم").
// The text lives in scripts/job-insights.json (job id -> paragraph) and is inserted once, right
// after the page's overview section. Runs after the page generators, so a regenerated page gets
// its paragraph back on the next workflow run. Nothing is generated or paraphrased here: a page
// without an entry is left exactly as it is.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAP = JSON.parse(await readFile(path.join(ROOT, 'scripts/job-insights.json'), 'utf8'));
const MARK = 'data-tg-insight';

let written = 0, skipped = 0, missing = 0, updated = 0;
const SECTION = /<section class="note" data-tg-insight="1">[\s\S]*?<\/section>/;
for (const [id, text] of Object.entries(MAP)) {
  const file = path.join(ROOT, 'job', id, 'index.html');
  let html;
  try { html = await readFile(file, 'utf8'); } catch { missing++; continue; }
  const block = '<section class="note" ' + MARK + '="1"><h2>تحليل الإعلان ونصيحة للتقديم</h2><p>' +
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p></section>';
  // A page that already carries the paragraph is kept in step with the JSON: if the text in
  // scripts/job-insights.json changed, the section is replaced rather than left stale.
  if (SECTION.test(html)) {
    const next = html.replace(SECTION, block);
    if (next !== html) { await writeFile(file, next); updated++; } else { skipped++; }
    continue;
  }
  const m = /<section class="overview">[\s\S]*?<\/section>/.exec(html);
  if (!m) { missing++; continue; }
  const at = m.index + m[0].length;
  html = html.slice(0, at) + block + html.slice(at);
  await writeFile(file, html);
  written++;
}
console.log('job-insights: ' + written + ' written, ' + updated + ' updated, ' + skipped + ' already current, ' + missing + ' skipped (no page or no overview).');
