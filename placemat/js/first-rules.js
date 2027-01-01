export const ROUNDS = 5;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function dates(s) {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(s); if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3], days = mo && new Date(Date.UTC(y, mo, 0)).getUTCDate();
  if (mo && (mo > 12 || d > days) || m[2] === '00' || m[3] === '00') return null;
  return { y, mo, d, lo: y * 10000 + (mo || 1) * 100 + (d || 1), hi: y * 10000 + (mo || 12) * 100 + (d || days || 31) };
}
export function friendly(s, fine = false) {
  const p = dates(s); if (!p) return s;
  return fine && p.mo ? `${MONTHS[p.mo - 1]}${p.d ? ' ' + p.d + ',' : ''} ${p.y}` : String(p.y);
}
export function pairDates(pair) {
  const a = dates(pair.a.d), b = dates(pair.b.d);
  // Use finer dates only when the known dates put the pair under two years apart.
  const fine = !!(a && b && Math.max(a.hi, b.hi) < Math.min(a.lo, b.lo) + 20000);
  return { a: friendly(pair.a.d, fine), b: friendly(pair.b.d, fine) };
}
export function available(list, today, played = []) {
  const ids = new Set(played);
  return list.filter((p) => { if (ids.has(p.id) || p.until && (!dates(p.until) || p.until < today)) return false; ids.add(p.id); return true; });
}
export const order = (rnd = Math.random) => rnd() < .5 ? ['a', 'b'] : ['b', 'a'];
export const points = (n) => n === ROUNDS ? 2 : n > 0 && n < ROUNDS ? 1 : 0;
export function resume(saved, list, today) {
  if (!saved || !Array.isArray(saved.ids) || saved.ids.length > ROUNDS || new Set(saved.ids).size !== saved.ids.length || !['a', 'b'].includes(saved.top) || !['read', 'count', 'point', 'show', 'done'].includes(saved.phase)) return null;
  if (saved.ids.some((id) => !list.some((p) => p.id === id))) return null;
  if (saved.phase !== 'done' && (!saved.ids.length || !available(list, today).some((p) => p.id === saved.ids.at(-1)))) return null;
  return { ids: [...saved.ids], top: saved.top, phase: saved.phase === 'count' ? 'read' : saved.phase };
}
