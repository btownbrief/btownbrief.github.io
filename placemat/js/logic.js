// The rules for the everyone's-phones games. Pure: no screen, no network, no clock.
// One phone (the host) holds the room and runs act(); everyone else gets viewFor().
import { DOODLE, FIBS, LAUGHS, LIKELY, BACKTHEN, ANYTIME } from './decks.js';

export const MAX_PLAYERS = 10;
export const PARTY = {
  doodle: { min: 3 }, fib: { min: 3, rounds: 5 }, laugh: { min: 3, rounds: 4 }, likely: { min: 3, rounds: 7 }, split: { min: 2, rounds: 6 },
};
const CRAYONS = 10;
export const shuffle = (a, rnd = Math.random) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const norm = (s) => clean(s, 200).toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N} ]/gu, '').replace(/^(a|an|the) /, '').replace(/\s+/g, ' ').trim();

export function cleanDrawing(d) {
  if (!Array.isArray(d)) return null;
  const out = []; let pts = 0;
  for (const s of d.slice(0, 400)) {
    if (!s || !Array.isArray(s.p)) continue;
    const p = s.p.slice(0, 2 * (5000 - pts)).map((n) => Math.max(0, Math.min(255, Math.round(Number(n)) || 0)));
    if (p.length % 2) p.pop();
    if (p.length < 2) continue;
    pts += p.length / 2;
    out.push({ c: Math.max(0, Math.min(5, s.c | 0)), w: s.w ? 1 : 0, p });
    if (pts >= 5000) break;
  }
  return out.length ? out : null;
}

export const newRoom = (code, hostId, name) => {
  const r = { code, host: hostId, players: [], phase: 'lobby', kind: null, g: null, n: 0, used: {} };
  join(r, hostId, name);
  return r;
};

export function join(r, id, name) {
  const old = r.players.find((p) => p.id === id);
  if (old) return true;
  if (r.players.length >= MAX_PLAYERS) return false;
  const base = clean(name, 12) || 'Guest'; let nm = base, k = 2;
  while (r.players.some((p) => p.name.toLowerCase() === nm.toLowerCase())) nm = `${base} ${k++}`;
  const taken = r.players.map((p) => p.c); let c = 0; while (taken.includes(c) && c < CRAYONS) c++;
  r.players.push({ id, name: nm, c, score: 0 });
  return true;
}

export function leave(r, id) {
  if (id === r.host) return;
  if (r.g && r.g.ps.includes(id)) {
    if (r.phase === 'lobby') r.g = null; else { r.gone = [...(r.gone || []), id]; settle(r); return; }
  }
  r.players = r.players.filter((p) => p.id !== id);
}

const deal = (r, key, list, n, rnd) => { // no repeats until the deck runs out
  let used = r.used[key] || [];
  let left = list.map((_, i) => i).filter((i) => !used.includes(i));
  if (left.length < n) { used = []; left = list.map((_, i) => i); }
  const pick = shuffle(left, rnd).slice(0, n);
  r.used[key] = [...used, ...pick];
  return pick.map((i) => list[i]);
};

export function start(r, kind, extra = {}, rnd = Math.random) {
  const spec = PARTY[kind];
  if (!spec || r.players.length < spec.min) return false;
  r.players.forEach((p) => { p.score = 0; });
  r.kind = kind; r.gone = []; r.n++;
  const ps = shuffle(r.players.map((p) => p.id), rnd);
  const g = r.g = { ps, round: 0, rounds: spec.rounds, in: {} };
  if (kind === 'doodle') {
    const n = Math.min(ps.length, 7); g.rounds = n % 2 ? n : n - 1; // always end on a guess
    g.books = ps.map((id) => ({ owner: id, pages: [] }));
    g.ideas = Object.fromEntries(ps.map((id) => [id, shuffle(DOODLE, rnd).slice(0, 6)]));
    r.phase = 'make';
  } else if (kind === 'split') {
    const pool = [...(extra.stories || []), ...BACKTHEN, ...ANYTIME].filter((s) => s.split && s.a && s.b);
    const fresh = (extra.stories || []).filter((s) => s.split);
    const main = deal(r, 'news', fresh, Math.min(4, fresh.length), rnd);
    const rest = deal(r, 'talk', pool.filter((s) => !fresh.includes(s)), spec.rounds - main.length, rnd);
    g.items = shuffle([...main, ...rest], rnd); r.phase = 'answer';
  } else {
    const deck = { fib: FIBS, laugh: LAUGHS, likely: LIKELY }[kind];
    g.items = deal(r, kind, deck, spec.rounds, rnd);
    r.phase = kind === 'likely' ? 'vote' : 'write';
  }
  return true;
}

const live = (r) => r.g.ps.filter((id) => !(r.gone || []).includes(id));
const pl = (r, id) => r.players.find((p) => p.id === id);
const COLLECT = ['make', 'write', 'vote', 'answer'];
const bookFor = (g, id) => g.books[(g.ps.indexOf(id) + g.round) % g.ps.length];
const optOf = (g, i) => g.opts[i];

// Returns null when accepted, or a short reason the player can read.
export function submit(r, id, v, rnd = Math.random) {
  const g = r.g;
  if (!g || !COLLECT.includes(r.phase) || !g.ps.includes(id)) return 'Not right now.';
  if (g.in[id] !== undefined) return null;
  if (r.phase === 'make') {
    if (g.round % 2) { const d = cleanDrawing(v); if (!d) return 'Draw something first.'; g.in[id] = d; }
    else { const t = clean(v, 90); if (!t) return 'Write something first.'; g.in[id] = t; }
  } else if (r.phase === 'write') {
    const t = clean(v, r.kind === 'fib' ? 50 : 90); if (!t) return 'Write something first.';
    if (r.kind === 'fib') { const it = g.items[g.round]; if ([it.a, ...it.ok].some((x) => norm(x) === norm(t))) return 'Whoa, that\'s the real answer! Make up a fake one.'; }
    g.in[id] = t;
  } else if (r.phase === 'vote' && r.kind === 'likely') {
    if (!live(r).includes(v)) return 'Pick someone.'; g.in[id] = v;
  } else if (r.phase === 'vote') {
    const o = optOf(g, v); if (!Number.isInteger(v) || !o) return 'Pick one.';
    if (o.by.includes(id)) return 'That one\'s yours. Pick another.'; g.in[id] = v;
  } else if (r.phase === 'answer') {
    const n = live(r).length;
    if (!v || !['a', 'b'].includes(v.side) || !Number.isInteger(v.guess) || v.guess < 0 || v.guess > n) return 'Pick a side and a number.';
    g.in[id] = { side: v.side, guess: v.guess };
  }
  settle(r, rnd);
  return null;
}

export function settle(r, rnd = Math.random) {
  if (r.g && COLLECT.includes(r.phase) && live(r).every((id) => r.g.in[id] !== undefined)) close(r, rnd);
}

// Host taps "Go on without them".
export function force(r, rnd = Math.random) { if (r.g && COLLECT.includes(r.phase)) close(r, rnd); }

function close(r, rnd) {
  const g = r.g, got = g.in; g.in = {};
  if (r.phase === 'make') {
    for (const id of g.ps) {
      const draw = g.round % 2 === 1, b = bookFor(g, id);
      const fall = draw ? null : (g.round === 0 ? g.ideas[id][0] : 'No idea, honestly');
      b.pages.push({ by: id, kind: draw ? 'draw' : 'text', v: got[id] ?? fall, skipped: got[id] === undefined });
    }
    g.round++;
    if (g.round >= g.rounds) { r.phase = 'show'; g.book = 0; g.page = 0; }
    return;
  }
  if (r.phase === 'write') {
    const map = new Map();
    const put = (text, by) => { const k = norm(text) || text; if (!map.has(k)) map.set(k, { text, by: [], truth: false }); if (by) map.get(k).by.push(by); return map.get(k); };
    for (const id of g.ps) if (got[id] !== undefined) put(got[id], id);
    if (r.kind === 'fib') {
      const it = g.items[g.round]; put(it.a).truth = true;
      for (const d of it.d) if (map.size < 4) put(d);
    } else if (map.size < 2) { nextRound(r); return; } // nothing to vote on
    g.opts = shuffle([...map.values()], rnd); r.phase = 'vote';
    return;
  }
  if (r.phase === 'vote' && r.kind === 'likely') {
    const tally = {}; Object.values(got).forEach((v) => { tally[v] = (tally[v] || 0) + 1; });
    const top = Math.max(0, ...Object.values(tally));
    const win = Object.keys(tally).filter((k) => tally[k] === top);
    for (const [id, v] of Object.entries(got)) if (win.includes(v)) pl(r, id).score++;
    g.res = { tally, win, votes: got };
  } else if (r.phase === 'vote') {
    g.opts.forEach((o) => { o.votes = []; });
    for (const [id, i] of Object.entries(got)) {
      const o = g.opts[i]; o.votes.push(id);
      if (o.truth) pl(r, id).score += 2;
      o.by.forEach((b) => { if (pl(r, b)) pl(r, b).score++; });
    }
  } else if (r.phase === 'answer') {
    const a = Object.entries(got).filter(([, v]) => v.side === 'a').map(([id]) => id);
    const b = Object.entries(got).filter(([, v]) => v.side === 'b').map(([id]) => id);
    const pts = {};
    for (const [id, v] of Object.entries(got)) { const off = Math.abs(v.guess - a.length); pts[id] = off === 0 ? 2 : off === 1 ? 1 : 0; pl(r, id).score += pts[id]; }
    g.res = { a, b, pts };
  }
  r.phase = 'result';
}

function nextRound(r) {
  const g = r.g; g.round++; g.opts = null; g.res = null; g.in = {};
  if (g.round >= g.rounds) r.phase = 'final';
  else r.phase = { likely: 'vote', split: 'answer' }[r.kind] || 'write';
}

// Host's "Next" button. In Doodle Telephone it turns the page.
export function next(r) {
  const g = r.g; if (!g) return;
  if (r.phase === 'show') {
    if (g.page < g.books[g.book].pages.length - 1) g.page++;
    else if (g.book < g.books.length - 1) { g.book++; g.page = 0; }
    else r.phase = 'final';
  } else if (r.phase === 'result') nextRound(r);
}

export function lobby(r) {
  const gone = r.gone || [];
  r.players = r.players.filter((p) => p.id === r.host || !gone.includes(p.id));
  r.phase = 'lobby'; r.kind = null; r.g = null; r.gone = [];
}

// What one phone is allowed to know right now.
export function viewFor(r, id, on = () => true) {
  const g = r.g, playing = !!g && g.ps.includes(id) && !(r.gone || []).includes(id);
  const v = {
    code: r.code, phase: r.phase, kind: r.kind, me: id, host: r.host, playing,
    key: [r.n, r.phase, g ? g.round : 0, g ? g.book ?? '' : ''].join(':'),
    players: r.players.filter((p) => !(r.gone || []).includes(p.id)).map((p) => ({ id: p.id, name: p.name, c: p.c, score: p.score, on: on(p.id), done: !!g && g.in[p.id] !== undefined, sits: !!g && !g.ps.includes(p.id) })),
  };
  if (!g) return v;
  v.round = g.round; v.rounds = g.rounds; v.done = g.in[id] !== undefined;
  if (r.phase === 'make' && playing) {
    if (g.round === 0) v.ideas = g.ideas[id];
    else { const p = bookFor(g, id).pages[g.round - 1]; v.from = { name: pl(r, p.by)?.name || 'Someone', kind: p.kind, v: p.v }; }
    v.draw = g.round % 2 === 1;
  }
  if (r.phase === 'show') { const b = g.books[g.book]; v.book = g.book; v.books = g.books.length; v.page = g.page; v.owner = b.owner; v.pages = b.pages.slice(0, g.page + 1); v.last = g.page === b.pages.length - 1; }
  if (g.items && g.round < g.rounds) {
    const it = g.items[g.round];
    if (r.kind === 'fib') v.q = it.q;
    else if (r.kind === 'split') v.q = { fact: it.fact || '', split: it.split, a: it.a, b: it.b, ask: r.phase === 'result' ? it.ask : '' };
    else v.q = it;
  }
  if (r.phase === 'vote' && g.opts) v.opts = g.opts.map((o) => ({ text: o.text, mine: o.by.includes(id) }));
  if (r.phase === 'result') { if (g.opts) v.opts = g.opts.map((o) => ({ text: o.text, by: o.by, truth: o.truth, votes: o.votes })); v.res = g.res; }
  return v;
}
