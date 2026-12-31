import assert from 'node:assert/strict';
import * as G from '../js/logic.js';
import * as D from '../js/decks.js';
import fs from 'node:fs';
const mk = (n) => { const r = G.newRoom('TEST', 'p0', 'Pat'); for (let i = 1; i < n; i++) G.join(r, 'p' + i, 'Pat'); return r; };
const news = JSON.parse(fs.readFileSync(new URL('../data/news.json', import.meta.url))).stories;
const dr = [{ c: 1, w: 0, p: [1, 2, 3, 400] }];
assert.equal(new Set(mk(5).players.map((p) => p.name)).size, 5);
for (let n = 2; n <= 10; n++) for (const kind of Object.keys(G.PARTY)) {
  const r = mk(n), ok = G.start(r, kind, { stories: news });
  assert.equal(ok, n >= G.PARTY[kind].min); if (!ok) continue;
  let guard = 0, forced = false;
  while (r.phase !== 'final' && guard++ < 500) {
    const ph = r.phase;
    for (const p of r.players) JSON.stringify(G.viewFor(r, p.id));
    if (['show', 'result'].includes(ph)) { G.next(r); continue; }
    if (guard === 4 && !forced) { forced = true; G.force(r); continue; }
    const key = G.viewFor(r, 'p0').key;
    for (const p of r.players) {
      if (G.viewFor(r, p.id).key !== key) break;
      const v = G.viewFor(r, p.id); let val;
      if (ph === 'make') { val = v.draw ? dr : 'hello ' + p.id; if (v.from) assert.equal(v.from.kind, v.draw ? 'text' : 'draw'); }
      if (ph === 'write') { val = 'lie ' + p.id; if (kind === 'fib') { assert.match(G.submit(r, p.id, D.FIBS.find((f) => f.q === v.q).a), /real answer/); assert(!JSON.stringify(v).includes('truth')); } }
      if (ph === 'vote') val = kind === 'likely' ? 'p1' : v.opts.findIndex((o) => !o.mine);
      if (ph === 'answer') val = { side: p.id === 'p0' ? 'a' : 'b', guess: 1 };
      assert.equal(G.submit(r, p.id, val), null);
    }
    assert.notEqual(G.viewFor(r, 'p0').key, key);
  }
  assert.equal(r.phase, 'final', kind + n);
  if (kind === 'doodle') for (const b of r.g.books) { assert.equal(b.pages.at(-1).kind, 'text'); assert.equal(new Set(b.pages.map((p) => p.by)).size, b.pages.length); assert.equal(b.pages[0].by, b.owner); }
  if (kind === 'split' && !forced) assert.equal(r.players[0].score, 12);
  G.lobby(r); assert.equal(r.phase, 'lobby');
}
// someone leaves mid-round: the round still finishes
{ const r = mk(4); G.start(r, 'fib'); G.submit(r, 'p0', 'x'); G.submit(r, 'p1', 'y'); G.submit(r, 'p2', 'z'); assert.equal(r.phase, 'write'); G.leave(r, 'p3'); assert.equal(r.phase, 'vote'); }
// content sanity
for (const p of D.PRESIDENTS) assert.equal(p.clues.length, 5, p.who);
for (const f of D.FIBS) assert(f.q.includes('____') && f.d.length === 2);
for (const s of news) assert(s.fact && s.ask && s.split && s.a && s.b && s.url.startsWith('https://') && /^\d{4}-\d\d-\d\d$/.test(s.added));
console.log('ok', D.PRESIDENTS.length, D.FIBS.length, D.HOT.length, news.length);
