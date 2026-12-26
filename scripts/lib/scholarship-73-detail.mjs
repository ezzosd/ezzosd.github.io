import { readFile } from 'node:fs/promises';

// #73 is deliberately hidden from the open-only public API until the scholarship
// window opens. Keep its approved detail pages buildable from its previously
// public record only, without changing list eligibility or any other scholarship.
export async function scholarship73Detail(rows, today) {
  if (rows.some(({ id }) => Number(id) === 73) || today > '2027-02-24') return [];
  const row = JSON.parse(await readFile(new URL('../../data/scholarship-73-detail.json', import.meta.url), 'utf8'));
  if (row.id !== 73 || row.deadline !== '2027-02-24' || row.status !== 'upcoming') throw new Error('Invalid #73 detail fallback');
  return [row];
}

// #57 (World Bank JJ/WBGSP) is hidden from the public API while its 2027 windows have not opened.
// Keep its approved detail page buildable from the stored record, listing both windows, without
// putting it into the open-now lists or the public snapshot.
export async function scholarship57Detail(rows, today) {
  if (rows.some(({ id }) => Number(id) === 57) || today > '2027-05-21') return [];
  const row = JSON.parse(await readFile(new URL('../../data/scholarship-57-detail.json', import.meta.url), 'utf8'));
  if (row.id !== 57 || row.deadline !== '2027-05-21' || row.status !== 'upcoming') throw new Error('Invalid #57 detail fallback');
  return [row];
}

// #222 (Tongji / Youth of Excellence Scheme of China) opens on 1 January 2027, so it must not read
// "open now" before then. Keep its approved detail page buildable from the stored record while the
// database row stays out of the open-only public lists.
export async function scholarship222Detail(rows, today) {
  if (rows.some(({ id }) => Number(id) === 222) || today > '2027-03-01') return [];
  const row = JSON.parse(await readFile(new URL('../../data/scholarship-222-detail.json', import.meta.url), 'utf8'));
  if (row.id !== 222 || row.deadline !== '2027-03-01' || row.status !== 'upcoming') throw new Error('Invalid #222 detail fallback');
  return [row];
}

// Any upcoming opportunity whose official 2027 calendar is not published yet: the stored record keeps
// its approved detail page buildable while the database row stays out of the open-only public lists.
export async function upcomingDetail(rows, today, id) {
  const n = Number(id);
  if (rows.some(({ id: x }) => Number(x) === n)) return [];
  const row = JSON.parse(await readFile(new URL('../../data/scholarship-' + n + '-detail.json', import.meta.url), 'utf8'));
  if (Number(row.id) !== n || row.status !== 'upcoming') throw new Error('Invalid #' + n + ' detail fallback');
  return [row];
}
