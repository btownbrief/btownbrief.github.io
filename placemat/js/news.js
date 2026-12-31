import { BACKTHEN, ANYTIME } from './decks.js';
const DAY = 864e5;
const at = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const fresh = (list, now = new Date()) => list.filter((s) => now - at(s.added) < 43 * DAY && (!s.until || now < +at(s.until) + DAY));
let got = null;
export async function stories() {
  if (got) return got;
  try { const r = await fetch('data/news.json', { cache: 'no-cache' }); if (!r.ok) throw 0; const j = await r.json(); got = { list: fresh(j.stories), updated: j.updated }; } catch { return { list: [], updated: null }; }
  return got;
}
export const DECKS = (news) => [{ id: 'now', name: 'Around town', list: news }, { id: 'then', name: 'Back then', list: BACKTHEN }, { id: 'any', name: 'Anything', list: ANYTIME }].filter((d) => d.list.length);
