// Where people sit, and who the spinner picks. No screen code in here, so it can be tested.
// Angles are degrees clockwise from the top of the phone. The person is always chosen first, then the arrow is sent to them,
// so odd seating (three on one side, one on the other) never changes anybody's chances.
export const norm = (d) => ((d % 360) + 360) % 360;
export const apart = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, 360 - d); };
export function roomiest(seats) { // the middle of the biggest gap, for the "add a person" button
  if (!seats.length) return 180;
  const s = seats.map((x) => norm(x.a)).sort((a, b) => a - b); let best = 0, at = 0;
  s.forEach((a, i) => { const gap = i < s.length - 1 ? s[i + 1] - a : s[0] + 360 - a; if (gap > best) { best = gap; at = a + gap / 2; } });
  return norm(at);
}
// how: 'any' (everyone, every time), 'turns' (nobody twice until everyone's been), 'next' (clockwise)
export function choose(seats, how = 'any', st = {}, rnd = Math.random, not = []) {
  const all = seats.filter((s) => !not.includes(s.id)); if (!all.length) return null;
  const any = (l) => l[Math.floor(rnd() * l.length)];
  if (how === 'next') {
    const last = seats.find((s) => s.id === st.last) ?? (st.lastA !== undefined ? { a: st.lastA } : null); if (!last) return any(all);
    return all.filter((s) => s.id !== st.last).sort((x, y) => norm(x.a - last.a) - norm(y.a - last.a))[0] || all[0];
  }
  if (how === 'turns') {
    const left = all.filter((s) => !(st.done || []).includes(s.id)), next = left.length > 1 ? left.filter((s) => s.id !== st.last) : left; if (next.length) return any(next);
    const fresh = all.filter((s) => s.id !== st.last); return any(fresh.length ? fresh : all);
  }
  return any(all);
}
export function noted(seats, st, s) { // remember who's been, starting over once everyone has
  const done = [...(st.done || []).filter((id) => seats.some((x) => x.id === id)), s.id]; const everyone = seats.every((x) => done.includes(x.id));
  return { ...st, last: s.id, lastA: s.a, done: st.done?.includes(s.id) || everyone ? (everyone && !st.done?.includes(s.id) ? [] : [s.id]) : done };
}
// Where the arrow stops: on the person, a little off centre so it feels real, never nearer to a neighbour.
export function landing(seats, s, rnd = Math.random) {
  const gap = Math.min(60, ...seats.filter((x) => x.id !== s.id).map((x) => apart(x.a, s.a)));
  return norm(s.a + (rnd() * 2 - 1) * Math.min(9, gap * .25));
}
export const turnTo = (from, to, spins = 5) => from + spins * 360 + norm(to - from);
