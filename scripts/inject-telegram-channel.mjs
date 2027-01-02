// Normalises the scholarships Telegram channel link: exactly one visible link per page.
// Job and scholarship pages get the block; every other page gets the footer link.
// Idempotent: existing channel markup is removed first, then the right one is added once.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CH = 'https://t.me/TeachGrantScholarships';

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

// Any block div we ever wrote, whatever mark it carried.
const BLOCK_RE = /<div (?:data-tg-tgch|data-tg-tgch-block)[^>]*>[\s\S]*?<\/div><\/div>|<div (?:data-tg-tgch|data-tg-tgch-block)[^>]*>[\s\S]*?<\/a><\/div>/g;
const FOOTER_LINK_RE = /\s*·\s*<a data-tg-tgch href="[^"]*"[^>]*>[^<]*<\/a>/g;

const files = await walk(ROOT);
let blocks = 0, footers = 0, removedBlocks = 0, removedLinks = 0;

for (const file of files) {
  let html = await readFile(file, 'utf8');
  const before = html;
  html = html.replace(BLOCK_RE, () => { removedBlocks += 1; return ''; });
  html = html.replace(FOOTER_LINK_RE, () => { removedLinks += 1; return ''; });

  const rel = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  const isEn = rel.startsWith('/en/');
  const isJob = /^\/(en\/)?job\//.test(rel);
  const isScholarship = /^\/(en\/)?scholarships?\//.test(rel) && !/^\/(en\/)?scholarships?\/$/.test(rel);

  if (isJob || isScholarship) {
    if (html.includes('</article>')) {
      const block = `<div data-tg-tgch-block style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:22px 0 6px;padding:14px 16px;border:1px solid #cfe3f7;border-radius:14px;background:linear-gradient(135deg,#e8f4fd,#eef6ff)">`
        + `<div><strong style="display:block;color:#102b46">${isEn ? 'Every new scholarship on Telegram' : 'كل منحة جديدة على تلجرام'}</strong>`
        + `<span style="color:#52657b;font-size:.9rem">${isEn ? 'The channel posts each scholarship as it is added, before the site page.' : 'القناة تنشر المنحة أول ما تُضاف، قبل صفحة الموقع.'}</span></div>`
        + `<a href="${CH}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;background:#229ed9;color:#fff;font-weight:900;border-radius:12px;padding:9px 16px;text-decoration:none">${isEn ? 'Open the channel' : 'افتح القناة'} ←</a></div>`;
      html = html.replace('</article>', block + '</article>');
      blocks += 1;
    }
  } else if (html.includes('</footer>')) {
    const label = isEn ? 'Scholarships channel on Telegram' : 'قناة المنح على تلجرام';
    const link = `<a data-tg-tgch href="${CH}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline;text-underline-offset:3px">${label}</a>`;
    const at = html.lastIndexOf('</footer>');
    const head = html.slice(0, at);
    const cut = Math.max(head.lastIndexOf('<p'), head.lastIndexOf('<div'));
    const insertAt = cut > head.length - 400 ? cut : at;
    html = html.slice(0, insertAt) + ' · ' + link + html.slice(insertAt);
    footers += 1;
  }

  if (html !== before) await writeFile(file, html, 'utf8');
}

console.log('pages', files.length, '| removed old blocks', removedBlocks, 'old footer links', removedLinks,
  '| added blocks', blocks, 'footer links', footers);
