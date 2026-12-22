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
