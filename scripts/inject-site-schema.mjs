// Put the site's own Organization + WebSite JSON-LD on every public HTML page.
// Idempotent: the block sits between two markers and is rewritten in place, and any older
// site-level Organization/WebSite node is removed first so a page never carries two.
// Run after every other generator (the workflow does) so nothing it writes is lost.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, ORG_ID, WEBSITE_ID, MARK_START, MARK_END, FEED_LINK, siteSchemaBlock } from './site-schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Directories that hold no public page, or pages that must keep their own head untouched.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'admin', 'worker', 'scripts', 'data', 'fonts', 'icons', 'owl']);

async function* htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* htmlFiles(path.join(dir, entry.name));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      yield path.join(dir, entry.name);
    }
  }
}

const isSiteLevel = (node) => {
  if (!node || typeof node !== 'object') return false;
  const type = node['@type'];
  if (type !== 'Organization' && type !== 'WebSite') return false;
  return node['@id'] === ORG_ID || node['@id'] === WEBSITE_ID || node.url === SITE + '/' || node.url === SITE;
};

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

function inject(html) {
  let out = html;
  const startAt = out.indexOf(MARK_START);
  if (startAt !== -1) {
    const endAt = out.indexOf(MARK_END, startAt);
    if (endAt !== -1) out = out.slice(0, startAt) + out.slice(endAt + MARK_END.length);
  }
  out = stripSiteNodes(out);
  const headAt = out.indexOf('</head>');
  if (headAt === -1) return null;
  const dates = articleDates(out);
  let meta = '';
  if (dates.published && !/property="article:published_time"/.test(out)) {
    meta += '<meta property="article:published_time" content="' + dates.published + '">';
  }
  if (dates.modified && !/property="article:modified_time"/.test(out)) {
    meta += '<meta property="article:modified_time" content="' + dates.modified + '">';
  }
  if (!/rel="alternate"[^>]*type="application\/rss\+xml"/.test(out)) {
    meta += FEED_LINK;
  }
  if (meta) out = out.slice(0, headAt) + meta + out.slice(headAt);
  const at = out.indexOf('</head>');
  return out.slice(0, at) + siteSchemaBlock() + out.slice(at);
}

let scanned = 0;
let changed = 0;
const failed = [];
for await (const file of htmlFiles(ROOT)) {
  const html = await readFile(file, 'utf8');
  scanned += 1;
  if (!/<\/head>/i.test(html)) {
    // Search-console verification files and other plain-text .html stubs have no head.
    continue;
  }
  const next = inject(html);
  if (next !== html) {
    await writeFile(file, next);
    changed += 1;
  }
}
console.log('site schema: scanned ' + scanned + ' pages, updated ' + changed + '.');
if (failed.length) {
  console.log('skipped (no </head>): ' + failed.join(', '));
  process.exitCode = 1;
}
