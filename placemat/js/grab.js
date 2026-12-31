// Grab and Go, the rules (after the card game Diamant). Fries pile up for everyone still in; the same thief twice takes the lot.
export const THIEF = [['🦝', 'raccoon'], ['🦆', 'duck'], ['🐿️', 'squirrel'], ['🐜', 'ants'], ['🐕', 'dog']];
export const RUNS = 5;
export function newRun(ids, rnd = Math.random) {
  const rest = [6, 6, 9, 9, 12, 12, 15, 15, 18, 18, ...[0, 1, 2, 3, 4].flatMap((t) => [-1 - t, -1 - t, -1 - t])];
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  return { deck: [6, ...rest], in: [...ids], hold: Object.fromEntries(ids.map((i) => [i, 0])), seen: [], card: null, over: false, bust: false };
}
export function flip(run) {
  if (run.over) return run; const c = run.deck.shift(); if (c === undefined) { run.over = true; return run; }
  run.card = c;
  if (c > 0) { const each = Math.floor(c * (Object.keys(run.hold).length > 6 ? 2 : 1) / run.in.length); run.in.forEach((i) => { run.hold[i] += each; }); run.each = each; }
  else if (run.seen.includes(-1 - c)) { run.bust = run.over = true; run.lost = [...run.in]; run.in.forEach((i) => { run.hold[i] = 0; }); }
  else run.seen.push(-1 - c);
  return run;
}
export function leaveRun(run, id, bank) { // out for good, with whatever you're holding
  if (run.over || !run.in.includes(id)) return false;
  run.in = run.in.filter((x) => x !== id); bank[id] = (bank[id] || 0) + run.hold[id]; if (!run.in.length) run.over = true; return true;
}
