// Put the site's own Organization + WebSite JSON-LD on every public HTML page, plus the
// article dates and the RSS link the head is missing.
// Idempotent: the block sits between two markers, any older site-level Organization/WebSite
// node is removed first so a page never carries two, and a page that is already correct is
// left untouched so re-running never rewrites files the generators just wrote.
// Run after every other generator (the workflow does) so nothing it writes is lost.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, ORG_ID, WEBSITE_ID, MARK_START, MARK_END, FEED_LINK, siteSchemaBlock } from './site-schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Directories that hold no public page, or pages that must keep their own head untouched.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'admin', 'worker', 'scripts', 'data', 'fonts', 'icons', 'owl']);
const SKIP_FILES = new Set();

async function* htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* htmlFiles(path.join(dir, entry.name));
    } else if (entry.isFile() && entry.name.endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      yield path.join(dir, entry.name);
    }
  }
}

const isSiteLevel = (node) => {
  if (!node || typeof node !== 'object') return false;
  const type = node['@type'];
  // A site has one WebSite node, so any WebSite node that points inside this site is the
  // site's own (the English and French home pages carry one under their own URL).
  if (type === 'WebSite') {
    return node['@id'] === WEBSITE_ID || (typeof node.url === 'string' && node.url.startsWith(SITE));
  }
  if (type !== 'Organization') return false;
  return node['@id'] === ORG_ID || node.url === SITE + '/' || node.url === SITE;
};

const script = (data) =>
  '<script type="application/ld+json">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>';

// Remove site-level Organization/WebSite nodes, keep everything else exactly as written.
function stripSiteNodes(html) {
  return html.replace(
    /<script([^>]*?)type="application\/ld\+json"([^>]*?)>([\s\S]*?)<\/script>/g,
    (full, before, after, body) => {
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        return full;
      }
      if (Array.isArray(data)) {
        const kept = data.filter((node) => !isSiteLevel(node));
        return kept.length ? script(kept) : '';
      }
      if (data && Array.isArray(data['@graph'])) {
        const graph = data['@graph'].filter((node) => !isSiteLevel(node));
        if (!graph.length) return '';
        return script({ ...data, '@graph': graph });
      }
      return isSiteLevel(data) ? '' : full;
    },
  );
}

// Dates already present in the page's JSON-LD, so the same dates can also be published as
// article:published_time / article:modified_time meta tags without a second source of truth.
function articleDates(html) {
  const found = { published: '', modified: '' };
  const re = /<script[^>]*?type="application\/ld\+json"[^>]*?>([\s\S]*?)<\/script>/g;
  let match;
  while ((match = re.exec(html))) {
    let data;
    try {
      data = JSON.parse(match[1]);
    } catch {
      continue;
    }
    const nodes = Array.isArray(data) ? data : data && Array.isArray(data['@graph']) ? data['@graph'] : [data];
    for (const node of nodes) {
      if (!node || !['Article', 'NewsArticle', 'JobPosting', 'BlogPosting'].includes(node['@type'])) continue;
      if (!found.published && node.datePublished) found.published = String(node.datePublished);
      if (!found.modified && node.dateModified) found.modified = String(node.dateModified);
    }
  }
  return found;
}

function ensureHeadExtras(html) {
  const headAt = html.indexOf('</head>');
  if (headAt === -1) return html;
  const dates = articleDates(html);
  let meta = '';
  if (dates.published && !/property="article:published_time"/.test(html)) {
    meta += '<meta property="article:published_time" content="' + dates.published + '">';
  }
  if (dates.modified && !/property="article:modified_time"/.test(html)) {
    meta += '<meta property="article:modified_time" content="' + dates.modified + '">';
  }
  if (!/rel="alternate"[^>]*type="application\/rss\+xml"/.test(html)) meta += FEED_LINK;
  return meta ? html.slice(0, headAt) + meta + html.slice(headAt) : html;
}

function inject(html, lang) {
  const block = siteSchemaBlock(lang);
  const startAt = html.indexOf(MARK_START);
  const endAt = startAt === -1 ? -1 : html.indexOf(MARK_END, startAt);
  const hasBlock = endAt !== -1;
  const blockOk = hasBlock && html.slice(startAt, endAt + MARK_END.length) === block;
  const withoutBlock = hasBlock ? html.slice(0, startAt) + html.slice(endAt + MARK_END.length) : html;
  const stripped = stripSiteNodes(withoutBlock);
  if (blockOk && stripped === withoutBlock) return ensureHeadExtras(html);
  const headAt = stripped.indexOf('</head>');
  if (headAt === -1) return null;
  return ensureHeadExtras(stripped.slice(0, headAt) + block + stripped.slice(headAt));
}

let scanned = 0;
let changed = 0;
for await (const file of htmlFiles(ROOT)) {
  const html = await readFile(file, 'utf8');
  if (!/<\/head>/i.test(html)) continue; // search-console verification stubs and other plain-text .html files
  scanned += 1;
  const rel = path.relative(ROOT, file).split(path.sep)[0];
  const next = inject(html, rel === 'en' ? 'en' : 'ar');
  if (next !== null && next !== html) {
    await writeFile(file, next);
    changed += 1;
  }
}
console.log('site schema: scanned ' + scanned + ' pages, updated ' + changed + '.');
