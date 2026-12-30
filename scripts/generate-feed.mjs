// Write /feed.xml: the newest open jobs and scholarships as RSS 2.0.
// A feed gives answer engines and readers a machine-readable freshness signal that a
// static sitemap cannot carry.

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readTable } from './lib/source.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://teachgrant.tech';
const MAX_ITEMS = 40;

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });

// Listings come from the repo snapshot, not the database (see scripts/sync-source-data.mjs).
async function rows(table) {
  return readTable(table);
}

const esc = (value) =>
  String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const isOpen = (row) => {
  const deadline = row.deadline ? String(row.deadline).slice(0, 10) : '';
  return !deadline || deadline >= today;
};

function item(row, kind) {
  const id = String(row.id);
  const link = SITE + '/' + (kind === 'job' ? 'job' : 'scholarship') + '/' + encodeURIComponent(id) + '/';
  const who = row.company && row.company !== 'الجهة المانحة غير محددة' ? String(row.company) : '';
  const where = row.location && row.location !== 'غير محددة' ? String(row.location) : '';
  const bits = [who, where].filter(Boolean).join(' - ');
  const deadline = row.deadline ? String(row.deadline).slice(0, 10) : '';
  const description = [
    bits,
    deadline ? 'آخر موعد للتقديم: ' + deadline : '',
    kind === 'job' ? 'وظيفة تعليمية' : 'منحة دراسية',
  ]
    .filter(Boolean)
    .join(' | ');
  const published = row.created_at ? new Date(row.created_at) : new Date();
  return [
    '    <item>',
    '      <title>' + esc(row.title) + '</title>',
    '      <link>' + esc(link) + '</link>',
    '      <guid isPermaLink="true">' + esc(link) + '</guid>',
    '      <description>' + esc(description) + '</description>',
    '      <pubDate>' + published.toUTCString() + '</pubDate>',
    '      <category>' + (kind === 'job' ? 'وظائف' : 'منح دراسية') + '</category>',
    '    </item>',
  ].join('\n');
}

const [jobs, scholarships] = await Promise.all([rows('jobs'), rows('scholarships')]);
const merged = [
  ...jobs.filter(isOpen).map((row) => ({ row, kind: 'job' })),
  ...scholarships.filter(isOpen).map((row) => ({ row, kind: 'scholarship' })),
]
  .sort((a, b) => String(b.row.created_at || '').localeCompare(String(a.row.created_at || '')))
  .slice(0, MAX_ITEMS);

// The build clock, not the newest item: a feed whose lastBuildDate sat two days behind the
// site read as stale to every reader and answer engine that checks it.
const lastBuild = new Date().toUTCString();
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
  '  <channel>',
  '    <title>TeachGrant - أحدث الوظائف والمنح</title>',
  '    <link>' + SITE + '/</link>',
  '    <description>أحدث الوظائف التعليمية والمنح الدراسية المفتوحة على تيتش جرانت.</description>',
  '    <language>ar</language>',
  ...(lastBuild ? ['    <lastBuildDate>' + lastBuild + '</lastBuildDate>'] : []),
  '    <atom:link href="' + SITE + '/feed.xml" rel="self" type="application/rss+xml"/>',
  ...merged.map(({ row, kind }) => item(row, kind)),
  '  </channel>',
  '</rss>',
  '',
].join('\n');

await writeFile(path.join(ROOT, 'feed.xml'), xml);
console.log('feed.xml: ' + merged.length + ' items');
