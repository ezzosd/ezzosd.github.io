// Adds the scholarships Telegram channel to every page footer, and a small block on
// scholarship pages. Idempotent: a page that already carries the channel is left alone.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CH = 'https://t.me/TeachGrantScholarships';
const MARK = 'data-tg-tgch';
const BLOCK = 'data-tg-tgch-block';

async function walk(dir, out = []) {
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'fonts' || e.name === 'shots') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = await walk(ROOT);
let footerAdded = 0, blockAdded = 0, skipped = 0;

for (const file of files) {
  let html = await readFile(file, 'utf8');
  const hasFooter = html.includes(MARK);
  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const isEn = rel.startsWith('/en/');
  const isJob = /^\/(en\/)?job\//.test(rel);
  const isScholarship = /^\/(en\/)?scholarships?\//.test(rel) && !/^\/(en\/)?scholarships?\/$/.test(rel);
  const label = isEn ? 'Scholarships channel on Telegram' : 'قناة المنح على تلجرام';

  const footerLink = `<a ${MARK} href="${CH}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${label}</a>`;

  if (!hasFooter && html.includes('</footer>')) {
    const at = html.lastIndexOf('</footer>');
    // Keep the link inside the footer's last text run, before any trailing block element.
    const head = html.slice(0, at);
    const cut = Math.max(head.lastIndexOf('<p'), head.lastIndexOf('<div'));
    const insertAt = cut > head.length - 400 ? cut : at;
    html = html.slice(0, insertAt) + ' · ' + footerLink + html.slice(insertAt);
    footerAdded += 1;
  }

  if ((isScholarship || isJob) && !html.includes(BLOCK)) {
    const block = `<div ${BLOCK} style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:22px 0 6px;padding:14px 16px;border:1px solid #cfe3f7;border-radius:14px;background:linear-gradient(135deg,#e8f4fd,#eef6ff)">`
      + `<div><strong style="display:block;color:#102b46">${isEn ? 'Every new scholarship on Telegram' : 'كل منحة جديدة على تلجرام'}</strong>`
      + `<span style="color:#52657b;font-size:.9rem">${isEn ? 'The channel posts each scholarship as it is added, before the site page.' : 'القناة تنشر المنحة أول ما تُضاف، قبل صفحة الموقع.'}</span></div>`
      + `<a href="${CH}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;background:#229ed9;color:#fff;font-weight:900;border-radius:12px;padding:9px 16px;text-decoration:none">${isEn ? 'Open the channel' : 'افتح القناة'} ←</a></div>`;
    if (html.includes('</article>')) {
      html = html.replace('</article>', block + '</article>');
      blockAdded += 1;
    }
  }

  await writeFile(file, html, 'utf8');
}

console.log('pages', files.length, 'footer link added', footerAdded, 'scholarship block added', blockAdded, 'already done', skipped);
