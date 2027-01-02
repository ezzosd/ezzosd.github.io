// Cuts the paragraph a school repeats on every one of its adverts.
//
// When a school posts ten vacancies, the site's rewrite of each advert carries the same school
// paragraph ("the school takes about 3,854 pupils, its main site is in Bouskoura…"). On a page
// about one vacancy that paragraph is the largest block of text, and it is identical on all ten.
// Google indexes one of them and files the rest as duplicates. The site's thin-content pass cannot
// catch it: that pass discounts wording shared by 15% or more of all job pages, and ten pages out
// of 1,350 is far below that line, so the paragraph counts as original on every page.
//
// This module compares the adverts of one school with each other, finds the longest run of whole
// sentences that repeats, and drops that run from each page it appears on, leaving a one-line
// pointer to the school page, which carries the same facts once.
//
// Only runs of at least MIN_WORDS words are touched, so a shared closing date or a one-sentence
// line about the contract is left alone.

const MIN_WORDS = 35;

const sentences = (text) => String(text || '')
  .replace(/\s+/g, ' ')
  .trim()
  .split(/(?<=[.؟!])\s+/)
  .filter(Boolean);

const norm = (s) => s.replace(/[،,.؛:!؟\s]+$/g, '').replace(/\s+/g, ' ').trim();
const wordCount = (list) => list.join(' ').split(/\s+/).filter(Boolean).length;

// Longest run of consecutive sentences that two lists share, returned as the run itself.
function longestSharedRun(a, b) {
  const A = a.map(norm);
  const B = b.map(norm);
  let best = { start: 0, length: 0 };
  const prev = new Array(B.length + 1).fill(0);
  for (let i = 1; i <= A.length; i += 1) {
    let diagonal = 0;
    for (let k = 1; k <= B.length; k += 1) {
      const saved = prev[k];
      if (A[i - 1] && A[i - 1] === B[k - 1]) {
        prev[k] = diagonal + 1;
        if (prev[k] > best.length) best = { start: i - prev[k], length: prev[k] };
      } else {
        prev[k] = 0;
      }
      diagonal = saved;
    }
  }
  return best.length ? a.slice(best.start, best.start + best.length) : [];
}

// rows: the open job rows of one school. Returns Map(id -> { removed: string[], kept: string }).
export function sharedParagraphs(rows) {
  const out = new Map();
  if (!Array.isArray(rows) || rows.length < 2) return out;
  const parts = new Map(rows.map((row) => [String(row.id), sentences(row.description)]));
  for (const row of rows) {
    const mine = parts.get(String(row.id));
    let longest = [];
    for (const other of rows) {
      if (String(other.id) === String(row.id)) continue;
      const run = longestSharedRun(mine, parts.get(String(other.id)));
      if (wordCount(run) > wordCount(longest)) longest = run;
    }
    if (wordCount(longest) >= MIN_WORDS) out.set(String(row.id), { removed: longest });
  }
  return out;
}

// Drops the shared run from this advert's text. `kept` is what is left, `removed` is what went,
// so the caller can report the change instead of doing it silently.
export function trimShared(text, shared) {
  if (!shared || !shared.length) return { kept: text, removed: [] };
  const list = sentences(text);
  const sharedNorm = new Set(shared.map(norm));
  const kept = list.filter((s) => !sharedNorm.has(norm(s)));
  if (kept.length === list.length) return { kept: text, removed: [] };
  return { kept: kept.join(' '), removed: list.filter((s) => sharedNorm.has(norm(s))) };
}
