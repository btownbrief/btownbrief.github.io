// The rules for the everyone's-phones games. Pure: no screen, no network, no clock.
// One phone (the host) holds the room and runs act(); everyone else gets viewFor().
import { DOODLE, PEOPLE, LAUGHS, LIKELY, EVER, EVER_LOCAL, MENU, WORDS, WORD_NEWS, BACKTHEN, ANYTIME } from './decks.js';
import { TALL } from './tall.js';

export const MAX_PLAYERS = 10;
export const PARTY = {
  tall: { min: 3, rounds: 3 }, pair: { min: 4 }, clue: { min: 3 }, fries: { min: 3, rounds: 3 },  doodle: { min: 3 }, fib: { min: 3 }, laugh: { min: 3, rounds: 4 }, likely: { min: 3, rounds: 7 }, split: { min: 2, rounds: 6 },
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
    if (r.phase === 'lobby') r.g = null; else { r.gone = [...(r.gone || []), id]; if (r.kind === 'pair' && r.phase === 'guess' && r.g.items[r.g.round].who.includes(id)) { r.g.round--; nextRound(r); } if (r.kind === 'clue' && ['clues', 'say'].includes(r.phase) && (r.g.guesser === id || live(r).length < 2)) { r.g.round--; nextRound(r); } settle(r); return; } // half a match can't be guessed, so skip it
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
    g.rounds = 1 + Math.min(ps.length, 4); // pick, draw your own, then it travels. Short, so the reveal beats the food
    g.books = ps.map((id) => ({ owner: id, pages: [] }));
    g.ideas = Object.fromEntries(ps.map((id) => [id, shuffle(DOODLE, rnd).slice(0, 6)]));
    r.phase = 'make';
  } else if (kind === 'pair') { // everyone taps yes or no in secret; matches become the rounds
    g.items = []; g.crowd = []; g.act = 1; g.base = 0; g.rounds = 1; dealTaps(r, rnd);
  } else if (kind === 'clue') {
    g.rounds = Math.max(4, Math.min(7, ps.length)); g.solved = 0; g.been = []; g.tries = 0; r.phase = 'call';
  } else if (kind === 'tall') {
    g.items = deal(r, 'tall', TALL, spec.rounds, rnd); g.knew = []; r.phase = 'write';
  } else if (kind === 'fries') {
    g.total = 0; menu(r, rnd);
  } else if (kind === 'fib') { // everyone answers one question about themselves first; then one round per person
    const qs = deal(r, 'people', PEOPLE, ps.length * 3, rnd);
    g.ask = Object.fromEntries(ps.map((id, i) => [id, qs.slice(i * 3, i * 3 + 3).map((q) => q.replaceAll('{n}', pl(r, id).name))]));
    g.items = []; g.rounds = ps.length; r.phase = 'pick';
  } else if (kind === 'split') {
    const pool = [...(extra.stories || []), ...BACKTHEN, ...ANYTIME].filter((s) => s.split && s.a && s.b);
    const fresh = (extra.stories || []).filter((s) => s.split);
    const main = deal(r, 'news', fresh, Math.min(4, fresh.length), rnd);
    const rest = deal(r, 'talk', pool.filter((s) => !fresh.includes(s)), spec.rounds - main.length, rnd);
    g.items = shuffle([...main, ...rest], rnd); r.phase = 'answer';
  } else {
    const deck = { laugh: LAUGHS, likely: LIKELY }[kind];
    g.items = deal(r, kind, deck, spec.rounds, rnd);
    r.phase = kind === 'likely' ? 'vote' : 'write';
  }
  return true;
}

// Did Anybody Get Fries?: as many dishes as people. Menus 2 and 3 give everyone a secret dish or two they won't eat,
// chosen so there is always at least one way to feed the table.
function menu(r, rnd) {
  const g = r.g, ps = g.ps.filter((id) => !(r.gone || []).includes(id));
  g.dishes = deal(r, 'menu', MENU, ps.length, rnd); g.tries = 1; g.last = null; g.log = [];
  const seat = shuffle(ps.map((_, i) => i), rnd), no = Math.min(g.round, ps.length - 2);
  g.seat = Object.fromEntries(ps.map((id, i) => [id, seat[i]])); // one way that feeds everybody
  g.hate = Object.fromEntries(ps.map((id, i) => [id, shuffle(g.dishes.map((_, d) => d).filter((d) => d !== seat[i]), rnd).slice(0, no)]));
  r.phase = 'order';
}
function dealTaps(r, rnd) {
  const g = r.g, n = live(r).length, few = (a, b, c) => (n < 5 ? a : n < 6 ? b : c); g.in = {}; // bigger tables match sooner, so they tap less
  g.taps = shuffle([...deal(r, 'ever', EVER, g.tries ? 8 : few(12, 9, 7), rnd), ...deal(r, 'local', EVER_LOCAL, g.tries ? 2 : few(4, 3, 3), rnd)], rnd); r.phase = 'tap';
}
// Only 2 or 3 matching people make a round. If just one person said yes, nobody is ever told.
function findPairs(r, got, rnd) {
  const g = r.g, seen = {}, pool = [];
  const ids = Object.keys(got);
  for (const [i, it] of g.taps.entries()) {
    const yes = ids.filter((id) => got[id][i]);
    if (yes.length > 1 && (yes.length === 2 || (yes.length === 3 && ids.length > 4))) pool.push({ ...it, who: yes });
    else if (yes.length > 2 && (g.act === 2 || yes.length === ids.length)) g.crowd.push({ t: it.t, n: yes.length, all: yes.length === live(r).length, by: it.by });
  }
  if (g.act !== 2) for (const [x, a] of ids.entries()) for (const b of ids.slice(x + 1)) { const k = a + '|' + b, n = g.taps.filter((_, i) => got[a][i] && got[b][i]).length; if (n) (g.same ??= {})[k] = (g.same[k] || g.same[b + '|' + a] || 0) + n; }
  const rest = shuffle(pool, rnd);
  while (rest.length && g.items.length < g.base + (g.act === 2 ? 5 : 4)) { // spread it around: new faces first, then real pairs, then local ones
    const cost = (x) => x.who.reduce((n, id) => n + (seen[id] || 0) * 2, 0) + (x.who.length - 2) + (x.loc ? 0 : .5);
    rest.sort((a, b) => cost(a) - cost(b)); const x = rest.shift(); x.who.forEach((id) => { seen[id] = (seen[id] || 0) + 1; }); g.items.push(x);
  }
}
const live = (r) => r.g.ps.filter((id) => !(r.gone || []).includes(id));
const pl = (r, id) => r.players.find((p) => p.id === id);
const COLLECT = ['clues', 'mine', 'order', 'tap', 'guess', 'pick', 'make', 'write', 'vote', 'answer'];
const bookFor = (g, id) => g.books[(g.ps.indexOf(id) + Math.max(0, g.round - 1)) % g.ps.length];
const optOf = (g, i) => g.opts[i];
const subject = (r) => (r.kind === 'fib' && r.phase !== 'pick' ? r.g?.items[r.g.round]?.by : null);
const tidy = (t) => { const s = t.replace(/[.!\s]+$/, '') || t; return s[0].toUpperCase() + s.slice(1); }; // so typing style doesn't give anyone away
// The person a Fib is about already knows the truth, so they don't vote.
export const isDone = (r, id) => !!r.g && (r.g.in[id] !== undefined || (r.phase === 'vote' && (subject(r) === id || !!g_knew(r, id))));

// Returns null when accepted, or a short reason the player can read.
export function submit(r, id, v, rnd = Math.random) {
  const g = r.g;
  if (r.kind === 'clue' && r.phase === 'clues' && v === 'swap' && Object.keys(g.in).length > 1) return 'Too late, somebody already started on this one.';
  if (r.kind === 'clue' && g && live(r).includes(id) && clueMove(r, id, v, rnd)) return null;
  if (r.kind === 'tall' && r.phase === 'write' && v === 'swap' && live(r).includes(id)) { if (Object.keys(g.in).length) return 'Too late, somebody already started on this one.'; g.items[g.round] = deal(r, 'tall', TALL, 1, rnd)[0]; g.tries = (g.tries || 0) + 1; return null; }
  if (!g || !COLLECT.includes(r.phase) || !g.ps.includes(id)) return 'Not right now.';
  if (g.in[id] !== undefined) return null;
  if (r.phase === 'clues') {
    const a = (Array.isArray(v) ? v : []).slice(0, cluesEach(r)).map((t) => clean(t, 24)).filter(Boolean);
    if (a.some((t) => /\s/.test(t))) return 'Just one word.'; if (a.some((t) => same(t) === same(g.word))) return 'You can\'t use the word itself.'; g.in[id] = a; // an empty list means "no clue from me"
  } else if (r.phase === 'mine') g.in[id] = clean(v, 70).replace(/[.!\s]+$/, ''); // empty means "skip me"
  else if (r.phase === 'order') {
    if (!Number.isInteger(v) || !g.dishes[v]) return 'Pick something.'; if (g.hate[id]?.includes(v)) return 'You won\'t eat that.'; g.in[id] = v;
  } else if (r.phase === 'tap') {
    if (!Array.isArray(v) || v.length !== g.taps.length) return 'Finish them all first.'; g.in[id] = v.map((x, i) => x === 1 || !!g.taps[i].by?.includes(id));
  } else if (r.phase === 'guess') {
    const it = g.items[g.round], a = [...new Set(Array.isArray(v) ? v : [])].filter((x) => live(r).includes(x)), mine = it.who.includes(id);
    if (mine && !a.includes(id)) return 'You\'re one of them, remember?'; const more = it.who.length - a.length;
    if (more) return more > 0 ? `Pick ${more} more ${more === 1 ? 'person' : 'people'}.` : 'That\'s too many people.';
    g.in[id] = a;
  } else if (r.phase === 'pick') {
    const t = clean(v?.v, 50); if (!Number.isInteger(v?.q) || !g.ask[id][v.q]) return 'Pick a question first.'; if (!t) return 'Write your answer first.';
    g.in[id] = { q: v.q, v: tidy(t) };
  } else if (r.phase === 'make') {
    if (g.round % 2) { const d = cleanDrawing(v); if (!d) return 'Draw something first.'; g.in[id] = d; }
    else { const t = clean(v, 90); if (!t) return 'Write something first.'; g.in[id] = t; }
  } else if (r.phase === 'write' && r.kind === 'tall') { // knows the real answer? Say so, and sit out the vote. Asking for another would give it away.
    const t = plain(v); if (t && isTrue(g.items[g.round], t)) { g.knew.push(id); g.in[id] = ''; } else g.in[id] = t;
  } else if (r.phase === 'write') {
    const t = clean(v, r.kind === 'fib' ? 50 : 90), about = subject(r) === id;
    if (!t && !about) return 'Write something first.';
    if (r.kind === 'fib' && t && norm(g.items[g.round].a) === norm(t)) return about ? 'That\'s your real one. Make up a fake.' : 'Whoa, that\'s the real answer! Make up a fake one.';
    g.in[id] = r.kind === 'fib' && t ? tidy(t) : t;
  } else if (r.phase === 'vote' && r.kind === 'likely') {
    if (!live(r).includes(v)) return 'Pick someone.'; g.in[id] = v;
  } else if (r.phase === 'vote') {
    if (subject(r) === id || g_knew(r, id)) return 'You already know this one.';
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

/* Too Good to Be True: fakes and the truth all look alike, so nobody's typing style gives them away. */
const plain = (t) => clean(t, 40).toLowerCase().replace(/[.!?\s]+$/, '');
const key2 = (t) => norm(t).replace(/s$/, '');
const isTrue = (it, t) => [it.a, ...it.ok].some((x) => key2(x) === key2(t));
const g_knew = (r, id) => r.kind === 'tall' && r.g?.knew.includes(id);
/* One Clue: somebody volunteers to guess, everyone else writes one word, matching clues vanish. */
const same = (t) => { const k = String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''); return k.length > 3 ? k.replace(/s$/, '') : k; };
const cluesEach = (r) => (live(r).length < 7 ? 2 : 1);
const news = (w) => WORD_NEWS.find((n) => n.w === w && new Date().toISOString().slice(0, 10) <= n.until);
function clueWord(r, rnd) { // once a game, a word with something from the local news behind it, if there's one this table hasn't had
  const had = (r.used.words ??= []); let list = WORDS.filter((x) => (x.c || !r.practice) && !had.includes(x.w)); if (!list.length) { had.length = 0; list = WORDS.filter((x) => x.c || !r.practice); }
  const n = r.g.round === 1 ? list.filter((x) => news(x.w)) : list.filter((x) => !news(x.w)), w = shuffle(n.length ? n : list, rnd)[0].w; had.push(w); return w;
}
function clueMove(r, id, v, rnd) { // true when it was one of this game's own moves
  const g = r.g;
  if (r.phase === 'call') {
    const l = live(r), left = l.filter((x) => !g.been.includes(x)); if (v !== 'me' && v !== 'any') return false;
    g.guesser = v === 'me' ? id : shuffle(left.length ? left : l, rnd)[0]; g.been.push(g.guesser); g.word = clueWord(r, rnd); g.in = { [g.guesser]: [] }; g.keep = g.lost = null; r.phase = 'clues'; return true;
  }
  if (r.phase === 'clues' && v === 'swap' && id !== g.guesser) { if (Object.keys(g.in).length === 1) { g.word = clueWord(r, rnd); g.tries++; } return true; }
  if (r.phase === 'say' && (v === 'yes' || v === 'no') && id !== g.guesser) { g.ok = v === 'yes'; if (g.ok) g.solved++; r.phase = 'result'; return true; }
  return false;
}

export function settle(r, rnd = Math.random) {
  if (r.g && COLLECT.includes(r.phase) && live(r).every((id) => isDone(r, id))) close(r, rnd);
}

// Host taps "Go on without them".
export function force(r, rnd = Math.random) { if (r.g && COLLECT.includes(r.phase) && !(r.phase === 'pick' && !Object.keys(r.g.in).length) && !(r.phase === 'tap' && Object.keys(r.g.in).length < 2)) close(r, rnd); }

// "Food's here": jump to the payoff with whatever the table has made so far.
export const canWrap = (r) => !!r.g && ((r.phase === 'make' && r.g.round >= 2) || (r.kind !== 'doodle' && r.g.round > 0 && !['final', 'pick'].includes(r.phase) && r.kind !== 'clue' && !(r.phase === 'tap' && r.g.act === 1)) || (r.kind !== 'doodle' && r.phase === 'result'));
export function wrap(r) {
  if (!canWrap(r)) return; const g = r.g; g.in = {};
  if (r.kind === 'fries' && r.phase === 'result' && g.won) (g.score ??= []).push(g.tries);
  if (r.phase === 'make') { r.phase = 'show'; g.book = 0; g.page = 0; } else r.phase = 'final';
}

function close(r, rnd) {
  const g = r.g, got = g.in; g.in = {};
  if (r.phase === 'order') {
    g.last = got; g.total++; const n = new Set(Object.values(got)).size;
    g.won = live(r).length <= g.dishes.length && n === g.dishes.length; g.log.push(n); r.phase = 'result'; return;
  }
  if (r.phase === 'clues') { // clues that match wipe each other out
    const all = Object.entries(got).filter(([id]) => id !== g.guesser).flatMap(([, a]) => a), n = {}; all.forEach((t) => { n[same(t)] = (n[same(t)] || 0) + 1; });
    g.keep = shuffle(all.filter((t) => n[same(t)] === 1), rnd); const seen = {}; g.lost = all.filter((t) => n[same(t)] > 1 && !seen[same(t)] && (seen[same(t)] = 1)).map((t) => ({ t, n: n[same(t)] }));
    g.ok = null; r.phase = g.keep.length ? 'say' : 'result'; return;
  }
  if (r.phase === 'mine') { // act 2: the table's own lines, mixed up, with nobody's name on them
    const map = new Map();
    for (const [id, t] of Object.entries(got)) if (t) { const k = norm(t); if (map.has(k)) map.get(k).by.push(id); else map.set(k, { t, by: [id] }); }
    g.mine = got; g.act = 2; g.base = g.items.length; g.taps = shuffle([...map.values()], rnd);
    if (!g.taps.length) { r.phase = 'final'; return; }
    r.phase = 'tap';
    for (const id of live(r)) if (g.taps.every((x) => x.by.includes(id))) g.in[id] = g.taps.map(() => true);
    return settle(r, rnd);
  }
  if (r.phase === 'tap') {
    findPairs(r, got, rnd); g.tries = (g.tries || 0) + 1;
    if (g.act === 2) { g.rounds = g.items.length; g.round = g.base - 1; g.act2 = true; return nextRound(r); }
    if (g.items.length < 2 && g.tries < 2) return dealTaps(r, rnd); // nobody matched much, so ask some more
    g.items.sort((a, b) => b.who.length - a.who.length); // pairs land harder, so they come last
    g.rounds = g.items.length; r.phase = g.rounds ? 'guess' : 'mine'; return;
  }
  if (r.phase === 'guess') {
    const who = g.items[g.round].who;
    for (const [id, a] of Object.entries(got)) pl(r, id).score += a.filter((x) => x !== id && who.includes(x)).length;
    g.res = { who, votes: got }; r.phase = 'hands'; return;
  }
  if (r.phase === 'pick') {
    g.items = shuffle(g.ps.filter((id) => got[id]).map((id) => ({ by: id, q: g.ask[id][got[id].q], a: got[id].v })), rnd);
    g.rounds = g.items.length; r.phase = 'write'; return;
  }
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
    for (const id of g.ps) if (got[id]) put(got[id], id);
    if (r.kind === 'fib') {
      put(g.items[g.round].a).truth = true;
    }
    if (r.kind === 'tall') {
      put(plain(g.items[g.round].a)).truth = true; g.opts = shuffle([...map.values()], rnd); r.phase = 'vote';
      if (live(r).some((id) => !g_knew(r, id) && g.opts.filter((o) => !o.by.includes(id)).length < 2) || live(r).every((id) => g_knew(r, id))) { g.opts.forEach((o) => { o.votes = []; }); r.phase = 'result'; } // too few to choose from, so just tell the story
      return;
    }
    if (map.size < 2) { nextRound(r); return; } // nothing to vote on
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
    if (r.kind === 'tall') { r.phase = 'hands'; return; } // own up to the fakes first, then the truth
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
  const g = r.g; g.round++;
  while (r.kind === 'pair' && g.round < g.rounds && !g.items[g.round].who.every((id) => live(r).includes(id))) g.round++;
  while (r.kind === 'fib' && g.round < g.rounds && !live(r).includes(g.items[g.round].by)) g.round++; // they went home
  g.opts = null; g.res = null; g.in = {}; if (g.knew) g.knew = [];
  if (g.round >= g.rounds) r.phase = r.kind === 'pair' && g.act === 1 ? 'mine' : 'final';
  else r.phase = { likely: 'vote', split: 'answer', pair: 'guess', clue: 'call' }[r.kind] || 'write';
}

// Host's "Next" button. In Doodle Telephone it turns the page.
export function next(r) {
  const g = r.g; if (!g) return;
  if (r.phase === 'show') {
    if (g.page < g.books[g.book].pages.length - 1) g.page++;
    else if (g.book < g.books.length - 1) { g.book++; g.page = 0; }
    else r.phase = 'final';
  } else if (r.phase === 'hands') r.phase = 'result';
  else if (r.phase === 'result' && r.kind === 'fries') {
    if (!g.won && g.tries < triesFor(g) && live(r).length === g.dishes.length) {
      if (++g.tries > 3) for (const id of live(r)) { // stuck? quietly narrow it down, never crossing out the way that works
        const off = g.dishes.map((_, d) => d).filter((d) => d !== g.seat[id] && !g.hate[id].includes(d)); if (off.length > 1) g.hate[id].push(off[Math.floor(Math.random() * off.length)]);
      }
      r.phase = 'order'; return;
    }
    (g.score ??= []).push(g.won ? g.tries : 0); g.round++;
    if (g.round >= g.rounds || live(r).length < 3) r.phase = 'final'; else menu(r, Math.random);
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
    key: [r.n, r.phase, g ? g.round : 0, g ? g.book ?? g.tries ?? '' : '', g?.act ?? ''].join(':'),
    players: r.players.filter((p) => !(r.gone || []).includes(p.id)).map((p) => ({ id: p.id, name: p.name, c: p.c, score: p.score, on: on(p.id), done: isDone(r, p.id), sits: !!g && !g.ps.includes(p.id) })),
  };
  if (!g) return v;
  v.left = r.players.filter((p) => (r.gone || []).includes(p.id)).map((p) => ({ id: p.id, name: p.name }));
  v.round = g.round; v.rounds = g.rounds; v.done = isDone(r, id); v.wrap = canWrap(r);
  if (r.phase === 'pick' && playing) v.ask = g.ask[id];
  if (r.kind === 'fries') {
    Object.assign(v, { dishes: g.dishes, tries: g.tries, max: triesFor(g), hate: g.hate[id] || [], won: !!g.won, total: g.total, scoreList: g.score || [], short: live(r).length < g.dishes.length });
    if (r.phase !== 'final') v.last = g.last; return v; // last = what everyone ordered on the try before
  }
  if (r.kind === 'clue') {
    const me = g.guesser === id && ['clues', 'say'].includes(r.phase); v.guesser = g.guesser; v.solved = g.solved; v.been = g.been.includes(id);
    if (r.phase === 'call' || r.phase === 'final') return v;
    v.mine = g.guesser === id; if (!me) v.word = g.word; // the guesser's phone never gets the word early
    if (r.phase === 'clues') { v.each = cluesEach(r); v.swap = Object.keys(g.in).length === 1; } else { v.keep = g.keep; v.lost = me ? g.lost.length : g.lost; v.ok = g.ok; if (r.phase === 'result') v.news = news(g.word)?.t; }
    return v;
  }
  if (r.kind === 'pair') {
    v.act = g.act; v.round = g.round - g.base; v.rounds = g.rounds - g.base;
    if (r.phase === 'mine') return v;
    if (r.phase === 'tap') { v.taps = g.taps.map((x) => x.t); v.own = g.taps.map((x) => !!x.by?.includes(id)); v.again = !!g.tries; return v; }
    if (r.phase === 'final') {
      v.found = g.items.slice(0, g.round).map(({ t, who, by }) => ({ t, who, own: !!by })); v.crowd = g.crowd.map(({ t, n, all, by }) => ({ t, n, all, own: !!by }));
      const mine = g.act2 && g.mine[id]; if (mine && ![...g.items, ...g.crowd].some((x) => x.by?.includes(id))) v.lonely = mine; // only ever sent to the person who wrote it
      const top = Object.entries(g.same || {}).filter(([k]) => k.split('|').every((x) => live(r).includes(x))).sort((a, b) => b[1] - a[1]); if (top[0]?.[1] > 2 && top[1]?.[1] !== top[0][1]) v.twins = { who: top[0][0].split('|'), n: top[0][1] }; // just how many, never which ones
      return v;
    }
    const it = g.items[g.round]; v.t = it.t; v.count = it.who.length; v.mine = it.who.includes(id);
    if (r.phase === 'result') { v.ask = it.ask || ''; v.res = g.res; v.by = it.by || null; }
    return v;
  }
  if (r.phase === 'make' && playing) {
    if (g.round === 0) v.ideas = g.ideas[id];
    else { const p = bookFor(g, id).pages[g.round - 1]; v.from = { name: pl(r, p.by)?.name || 'Someone', kind: p.kind, v: p.v, blank: p.kind === 'draw' && !p.v }; }
    v.draw = g.round % 2 === 1;
  }
  if (r.kind === 'doodle' && r.phase === 'final') v.trips = g.books.map((b) => { const w = b.pages.filter((p) => p.kind === 'text'); return { owner: b.owner, from: w[0]?.v, to: w.length > 1 ? w.at(-1).v : '' }; });
  if (r.phase === 'show') { const b = g.books[g.book]; v.book = g.book; v.books = g.books.length; v.page = g.page; v.owner = b.owner; v.pages = b.pages.slice(0, g.page + 1); v.last = g.page === b.pages.length - 1; }
  if (g.items && g.round < g.rounds) {
    const it = g.items[g.round];
    if (r.kind === 'tall') { const all = r.phase === 'result'; v.q = it.q; v.knew = g_knew(r, id); v.swap = !Object.keys(g.in).length; if (all) Object.assign(v, { a: it.a, r: it.r, ask: it.ask, s: it.s, u: it.u, who: g.knew }); }
    else if (r.kind === 'fib') { v.q = it?.q; v.about = it?.by; }
    else if (r.kind === 'split') v.q = { fact: it.fact || '', split: it.split, a: it.a, b: it.b, ask: r.phase === 'result' ? it.ask : '' };
    else v.q = it;
  }
  if (r.kind === 'tall' && r.phase === 'final') v.told = g.items.slice(0, g.round).map(({ q, a, s, u }) => ({ q, a, s, u }));
  if (r.phase === 'hands' && g.opts) v.opts = g.opts.filter((o) => !o.truth).map((o) => ({ text: o.text, by: o.by, votes: o.votes }));
  if (r.phase === 'vote' && g.opts) v.opts = g.opts.map((o) => ({ text: o.text, mine: o.by.includes(id) }));
  if (r.phase === 'result') { if (g.opts) v.opts = g.opts.map((o) => ({ text: o.text, by: o.by, truth: o.truth, votes: o.votes })); v.res = g.res; }
  return v;
}
// bigger tables need more goes at a menu
const triesFor = (g) => (g.dishes.length > 6 ? 8 : 6);
