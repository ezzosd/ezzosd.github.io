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
