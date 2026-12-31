// Everybody's phones. The phone that starts the table runs the rules (logic.js)
// and tells the others what to show. Nothing is saved on a server.
import { $, esc, on, onLeave, screen, store, how, sheet, closeSheet, buzz, stayAwake, sleepOk, CRAYON } from './ui.js';
import * as G from './logic.js';
import { EVERY, byId } from './games.js';
import { drawing, pad, padHtml } from './draw.js';
import { connect, canConnect } from './net.js';
import { stories } from './news.js';
import { qrSvg } from './qr.js';
import { FOOD } from './decks.js';
import { makePals } from './pals.js';
export { canConnect };

const COLLECTS = ['clues', 'mine', 'order', 'tap', 'guess', 'pick', 'make', 'write', 'vote', 'answer'];
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
export const newCode = () => Array.from({ length: 4 }, () => LETTERS[rnd(LETTERS.length)]).join('');
const myId = () => { let i = store.get('id'); if (!i) { i = Array.from({ length: 10 }, () => rnd(36).toString(36)).join(''); store.set('id', i); } return i; };
const HOME = { name: 'Your table', bg: '#1f6fe0', how: ['Everybody points their camera at the square code, or types the four letters on the front page.', 'Pick a game together. The phone that started the table has the buttons.', 'If that phone falls asleep, another one takes over in a few seconds. Nobody loses their place.'] };

/* ---------- the host's side ---------- */
// If the host's phone falls asleep, another phone takes over. Every phone keeps a spare copy of the table for that (the "save").
// room.ep counts the takeovers. When two phones both think they're the host, the higher count wins, so a phone that wakes up late steps down.
const PART = 50000;
const outranks = (m, h, ep) => m.ep > ep || (m.ep === ep && m.h < h);
function hostTable(room, me, show, pretend, stepDown) {
  room.ep ||= 1; room.host = me;
  let n = Date.now() % 1e6, sig = '', saved = '', sv = Date.now(), pack = '', net = null, done = false; const seen = {}, last = {};
  const fresh = () => room.players.forEach((p) => { seen[p.id] = Date.now(); }); fresh();
  const say = (m) => net?.send({ ...m, h: me, ep: room.ep });
  if (pretend) room.practice = true;
  const pals = pretend ? makePals(room, (id, v) => { G.submit(room, id, v); push(); }) : null;
  const isOn = (id) => id === me || pals?.ids.includes(id) || Date.now() - (seen[id] || 0) < 20000;
  const view = (id) => G.viewFor(room, id, isOn);
  const base = () => [room.n, room.phase, room.kind, room.g?.round, room.g?.tries, room.g?.guesser, room.players.map((p) => p.id), room.gone];
  const sigOf = () => JSON.stringify([base(), room.g?.book, room.g?.page]);
  const tell = (id) => say({ t: 'view', to: id, n, view: view(id) });
  const stat = () => say({ t: 'stat', n, sv, pg: room.phase === 'show' ? [room.g.book, room.g.page] : 0, p: room.players.map((p) => [p.id, G.isDone(room, p.id), isOn(p.id)]) });
  const save = (to) => { const of = Math.ceil(pack.length / PART); for (let i = 0; i < of; i++) say({ t: 'save', id: sv, i, of, s: pack.slice(i * PART, (i + 1) * PART), ...(to ? { to } : {}) }); };
  const at = () => { const v = view(me); return `${v.key}|${v.page ?? ''}`; };
  const cast = () => {
    n++; const s = sigOf(); if (!pretend) store.set('host', { at: Date.now(), room });
    if (s === sig) return stat(); sig = s;
    if (net && saved !== JSON.stringify(base())) { saved = JSON.stringify(base()); sv++; pack = JSON.stringify(room); save(); }
    room.players.forEach((p) => { if (p.id !== me) tell(p.id); }); stat(); pals?.think();
  };
  const push = () => { if (done) return; cast(); show(view(me)); };
  const onMsg = (m) => {
    if (!m || done) return;
    if (m.h) { if (m.h !== me && Number.isFinite(m.ep)) { if (outranks(m, me, room.ep)) { done = true; stepDown(); } else if (m.t === 'stat' || m.t === 'view') stat(); } return; }
    if (typeof m.from !== 'string' || m.from.length > 24) return; seen[m.from] = Date.now();
    const known = room.players.some((p) => p.id === m.from);
    if (m.t === 'hello') {
      if (!known) { if (!G.join(room, m.from, m.name)) return void say({ t: 'full', to: m.from }); push(); }
      else if ((room.gone || []).includes(m.from)) { room.gone = room.gone.filter((x) => x !== m.from); push(); }
      tell(m.from);
    } else if (m.t === 'need' && known) save(m.from);
    else if (m.t === 'bye' && known) { G.leave(room, m.from); push(); }
    else if (m.t === 'next' && known) { if (m.at === at()) { G.next(room); push(); } }
    else if (m.t === 'act' && known) {
      if (last[m.from]?.id === m.id) return void say({ t: 'ack', to: m.from, id: m.id, err: last[m.from].err });
      const err = m.key === view(m.from).key ? G.submit(room, m.from, m.v) : null;
      last[m.from] = { id: m.id, err }; say({ t: 'ack', to: m.from, id: m.id, err }); if (!err) push();
    }
  };
  // Don't let one missing phone hold up the table: once most people are in, give the rest a little longer, then go.
  let since = 0, waitKey = '';
  const nudge = () => {
    const v = view(me), ps = v.players.filter((p) => !p.sits), left = ps.filter((p) => !p.done), key = v.key + left.length;
    if (!COLLECTS.includes(v.phase) || !left.length || ps.length - left.length < Math.ceil(ps.length * .6)) { since = 0; return; }
    if (key !== waitKey) { waitKey = key; since = Date.now(); return; }
    if (Date.now() - since > (left.every((p) => !p.on) ? 8000 : v.phase === 'make' ? 50000 : 35000)) { since = 0; G.force(room); push(); }
  };
  let beat = null, tick = Date.now();
  if (!pretend) {
    net = connect(room.code, onMsg, (s) => { if (done) return; netState(s); if (s === 'on') { sig = saved = ''; push(); } });
    beat = setInterval(() => {
      const gap = Date.now() - tick; tick = Date.now(); if (gap > 8000) { fresh(); since = 0; waitKey = ''; return; } // we just woke up, so don't blame anyone for being quiet
      stat(); show(view(me)); nudge();
    }, 4000);
  }
  const heir = () => room.players.find((p) => p.id !== me && !(room.gone || []).includes(p.id) && isOn(p.id));
  return {
    host: true, pretend, start: () => push(), heir: () => !pretend && !!heir(),
    submit: (key, v, cb) => { const err = key === view(me).key ? G.submit(room, me, v) : null; if (!err) say({ t: 'mine', from: me, key, v }); cb(err); if (!err) push(); },
    do: async (what, v, from) => {
      if (what === 'next' && from !== at()) return;
      if (what === 'play') { const st = v === 'split' ? (await stories()).list : []; if (!G.start(room, v, { stories: st })) return; }
      if (what === 'next') G.next(room); if (what === 'force') G.force(room); if (what === 'lobby') G.lobby(room); if (what === 'wrap') G.wrap(room);
      push();
    },
    close: (how) => {
      clearInterval(beat); pals?.stop(); if (!net) return; if (!how) { done = true; return net.close(); }
      const to = how === 'hand' && heir(); if (to) { room.host = to.id; G.leave(room, me); cast(); say({ t: 'yours', to: to.id }); } else say({ t: 'over' });
      done = true; store.del('host'); setTimeout(() => net.close(), 400);
    },
  };
}

/* ---------- everyone else's side ---------- */
function guestTable(code, me, name, show, fail, takeOver, looking = () => {}) {
  let view = null, n = -1, heard = Date.now(), act = null, seq = Date.now(), began = Date.now(), over = false, boss = { h: '', ep: 0 }, have = 0, spare = null, parts = {}, acts = [], tick = Date.now();
  const hello = () => net.send({ t: 'hello', from: me, name });
  const mine = () => { // our copy, plus everything people sent in since it was made
    const room = JSON.parse(spare); if (room.phase === 'show' && view?.phase === 'show') { room.g.book = view.book; room.g.page = view.page; }
    for (const a of acts) if (room.players.some((p) => p.id === a.from) && a.key === G.viewFor(room, a.from).key) G.submit(room, a.from, a.v);
    room.host = me; room.ep = Math.max(boss.ep, room.ep || 1) + 1; return room;
  };
  const take = () => { if (over || !spare) return; over = true; clearInterval(t); document.removeEventListener('visibilitychange', woke); net.close(); takeOver(mine()); };
  const net = connect(code, (m) => {
    if (!m || over) return;
    if ((m.t === 'act' || m.t === 'mine') && typeof m.from === 'string') { acts = acts.filter((a) => a.from !== m.from || a.key !== m.key); acts.push({ from: m.from, key: m.key, v: m.v }); if (acts.length > 24) acts.shift(); if (m.t === 'act') return; }
    if (!m.h || !Number.isFinite(m.ep)) return;
    if (m.h !== boss.h || m.ep !== boss.ep) { if (boss.h && !outranks(m, boss.h, boss.ep)) return; boss = { h: m.h, ep: m.ep }; }
    heard = Date.now();
    if (m.to && m.to !== me) return;
    if (m.t === 'view') { n = m.n; view = m.view; netState('on'); if (act && act.key !== view.key) act = null; show(view); }
    else if (m.t === 'stat') {
      if (!view) return; netState('on'); for (const [id, d, o] of m.p) { const p = view.players.find((x) => x.id === id); if (p) { p.done = d; p.on = o; } }
      if (m.n !== n) { const jump = m.n - n; n = m.n; if (jump !== 1 && jump !== 0) hello(); } if (m.sv !== have) net.send({ t: 'need', from: me }); show(view);
    } else if (m.t === 'save') { if (parts.id !== m.id) parts = { id: m.id, got: [] }; parts.got[m.i] = m.s; if (parts.got.filter((x) => x !== undefined).length === m.of) { spare = parts.got.join(''); have = m.id; parts = {}; } }
    else if (m.t === 'yours') take();
    else if (m.t === 'ack' && act?.id === m.id) { const a = act; act = null; if (!m.err) view.done = true; a.cb(m.err); show(view); }
    else if (m.t === 'full') { over = true; fail('That table is full. Ten is the most.'); }
    else if (m.t === 'over') { over = true; store.del('seat'); fail('The table was closed. Thanks for playing!'); }
  }, (s) => { if (over) return; netState(s); if (s === 'on') { heard = Math.max(heard, Date.now() - 6000); hello(); } });
  const woke = () => { if (document.visibilityState === 'visible') { heard = Date.now(); hello(); } }; document.addEventListener('visibilitychange', woke);
  const turn = () => { const r = JSON.parse(spare), l = r.players.filter((p) => p.id !== boss.h && !(r.gone || []).includes(p.id)); return Math.max(0, l.findIndex((p) => p.id === me)); }; // so two phones don't jump in at once
  let k = 0;
  const t = setInterval(() => {
    if (over) return; k++; const now = Date.now(); if (now - tick > 7000) heard = now; tick = now; // we were the one asleep
    if (act) { net.send(act.msg); if (++act.n === 3) net.probe(() => {}); } // three tries and no answer? it may be our own connection
    if (!view) { hello(); if (now - began > 10000) looking(); if (now - began > 90000) { over = true; fail(`We couldn't find table ${code}. Check the letters, and make sure the phone that started it is awake.`); } return; }
    const quiet = now - heard; if (quiet > 9000) netState('asleep');
    if (spare && quiet > 11000 + turn() * 5000 && document.visibilityState === 'visible') net.probe((ok) => { if (ok && Date.now() - heard > 11000) take(); });
    else if (k % 3 === 0) hello();
  }, 2500);
  return {
    host: false, start() {}, heir: () => false,
    submit: (key, v, cb) => { const id = ++seq; act = { id, key, cb, n: 0, msg: { t: 'act', from: me, id, key, v } }; acts.push({ from: me, key, v }); net.send(act.msg); },
    do(what, v, from) { if (what === 'next') net.send({ t: 'next', from: me, at: from }); },
    close: (how) => { over = true; clearInterval(t); document.removeEventListener('visibilitychange', woke); if (how) { net.send({ t: 'bye', from: me }); store.del('seat'); } setTimeout(() => net.close(), how ? 300 : 0); },
  };
}

let netEl = 'on';
function netState(s) {
  netEl = s; let b = $('#net'); const msg = { off: 'Reconnecting…', asleep: 'A phone fell asleep. Hang on, another one is taking over…' }[s];
  if (!msg) return b?.remove(); if (!$('.play')) return;
  if (!b) { b = document.createElement('p'); b.id = 'net'; b.className = 'err'; b.setAttribute('role', 'status'); $('.bar')?.after(b); } b.textContent = msg;
}

/* ---------- screens ---------- */
const list = (a) => (a.length < 3 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
const BEARDS = [
  ['#ff8fc0', [[60, 34, 46], [150, 30, 50], [240, 34, 46], [78, 100, 50], [150, 104, 58], [222, 100, 50], [104, 164, 44], [196, 164, 44], [150, 216, 44], [105, 66, 36], [195, 66, 36], [150, 160, 36]]],
  ['#ffffff', [[56, 30, 40], [150, 26, 50], [244, 30, 40], [90, 86, 48], [210, 86, 48], [150, 96, 54], [122, 150, 42], [178, 150, 42], [150, 204, 36], [156, 250, 24], [166, 280, 13], [120, 56, 36], [180, 56, 36], [150, 126, 34]]],
  ['#f57a1f', [[50, 34, 44], [150, 30, 50], [250, 34, 44], [66, 104, 44], [150, 96, 54], [234, 104, 44], [70, 172, 32], [230, 172, 32], [70, 224, 25], [230, 224, 25], [70, 264, 17], [230, 264, 17], [104, 62, 36], [196, 62, 36]]],
];
const beard = (n) => { const [c, a] = BEARDS[n % 3], dots = (r, f) => a.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q + r}" fill="${f}"/>`).join(''); return `<svg viewBox="0 0 300 296" aria-label="A big silly beard" role="img">${dots(5, '#1d2140')}${dots(0, c)}${a.filter((o) => o[2] !== 36 && o[2] !== 34).map(([x, y, q]) => `<path d="M${x - q * .4} ${y + q * .3}q${q * .4} ${q * .4} ${q * .8} 0" fill="none" stroke="#1d2140" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>`).join('')}</svg>`; };
const gap = (q, a) => { const [x, y] = q.split('___'); return `${esc(x)}${a ? `<mark>${esc(a)}</mark>` : '<i class="gap" role="img" aria-label="blank"></i>'}${esc(y)}`; };
const STARTS = ['I always', 'I secretly', 'I still can\'t', 'As a kid, I', 'I pretend to', 'I\'m scared of'];
export function table({ code, name, start, resume, pretend }) {
  const me = myId(); let T, rk = '', V = null, P = null, pick = {}, wantLeave = false; netEl = 'on';
  store.set('me', name);
  onLeave(() => { P?.done(); sleepOk(); T.close(wantLeave); });
  stayAwake();
  const nm = (id) => esc((V.players.find((p) => p.id === id) || V.left?.find((p) => p.id === id))?.name || 'Someone');
  const col = (id) => CRAYON[V.players.find((p) => p.id === id)?.c || 0];
  const tag = (id) => `<span class="chip"><i style="--c:${col(id)}"></i>${nm(id)}</span>`;
  const isHost = () => T.host;
  const hostBtn = (label, act, cls = 'y') => (isHost() || act === 'next' ? `<button class="btn ${cls}" data-do="${act}">${label}</button>` : `<p class="lead ctr">${nm(V.host)} has the next button.</p>`);
  const who = () => V.players.filter((p) => !p.sits).map((p) => `<span class="chip ${p.done ? '' : 'wait'} ${p.on ? '' : 'off'}"><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}${p.done ? ' ✓' : ''}</span>`).join('');
  const waiting = () => (V.kind === 'tall' && V.knew ? `<div class="mid ctr"><h2>That's the real answer!</h2><p class="lead">Shh. You sit out this vote. Watch them squirm.</p><div class="chips" id="who">${who()}</div></div>${isHost() ? '<button class="btn o" data-do="force">Skip whoever\'s not done</button>' : ''}` : V.phase === 'clues' && V.mine ? `<div class="mid ctr"><h2>Eyes up! They're writing your clues.</h2><p class="lead">No peeking at anybody's phone.</p><div class="chips" id="who">${who()}</div></div>` : `<div class="mid ctr"><h2>${V.playing ? (V.about === V.me && V.phase === 'vote' ? 'Keep a straight face' : 'Sent!') : 'You\'re in the next one'}</h2><p class="lead">${V.playing ? (V.about === V.me && V.phase === 'vote' ? 'They\'re hunting for your real answer.' : 'Almost there. We won\'t wait forever.') : 'A game is already going. Hang tight.'}</p><div class="chips" id="who">${who()}</div></div>${isHost() && (V.phase !== 'tap' || V.players.filter((p) => p.done).length > 1) ? '<button class="btn o" data-do="force">Skip whoever\'s not done</button>' : ''}`);
  const scores = () => `<div class="score">${V.players.filter((p) => !p.sits).sort((a, b) => b.score - a.score).map((p) => `<div><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}<em>${p.score}</em></div>`).join('')}</div>`;
  const sharp = () => { const best = Math.max(...V.players.map((p) => p.score)), w = V.players.filter((p) => p.score === best); return best > 1 && w.length < 3 ? `<p class="lead"><b>${list(w.map((p) => esc(p.name)))}</b> read the table best, with ${best} right guesses${w.length > 1 ? ' each' : ''}.</p>` : ''; };
  const rd = () => `${V.act === 2 ? "Your own ones: " : "Round "}${V.round + 1} of ${V.rounds}`;
  const write = (label, max, btn = 'Send it') => `<form data-do="send" class="stack"><textarea class="field" id="tx" name="v" rows="3" maxlength="${max}" aria-label="${label}" placeholder="${label}" enterkeyhint="send"></textarea><p class="err" id="er" role="alert" hidden></p><button class="btn y" id="sd">${btn}</button></form>`;

  const body = {
    lobby() {
      const url = `${location.origin}${location.pathname}${location.search}#${V.code}`;
      const menu = EVERY.map((g) => { const min = G.PARTY[g.id].min, no = V.players.length < min; return `<button class="opt" data-do="play" data-v="${g.id}" ${no ? 'disabled' : ''}>${g.name}<small>${no ? `Needs ${min} people` : esc(g.line)}</small></button>`; }).join('');
      return `${pretend ? '<h2>Practice table</h2><p class="lead">Three pretend friends are playing along so you can see how each game goes.</p>' : `<div class="ctr stack"><p class="lead">Point your camera here, or type the letters</p><div class="qr">${qrSvg(url, { margin: 3 })}</div><p class="code">${V.code}</p></div>`}
        <div class="chips">${V.players.map((p) => `<span class="chip ${p.on ? '' : 'off'}"><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}</span>`).join('')}</div>
        ${isHost() ? `<h3>${V.players.length < 2 ? 'Once people are in, pick a game' : 'What are we playing?'}</h3><div class="stack">${menu}</div>` : `<div class="mid ctr"><h2>You're in!</h2><p class="lead">${nm(V.host)} is picking a game.</p></div>`}`;
    },
    make() {
      const last = !V.draw && V.from; const title = `<p class="lead">${rd()}</p>`;
      if (!V.from) return `${title}<h2>Pick one. You're drawing it.</h2><div class="stack">${V.ideas.slice(0, 3).map((x, i) => `<button class="opt" data-do="idea" data-v="${i}">${esc(x)}</button>`).join('')}</div><p class="lead">Or make up your own.</p>${write('A moose at a job interview', 90)}`;
      if (V.draw) return `<p class="lead">Draw this. No words!</p><p class="say">${esc(V.from.v)}</p>${padHtml()}<p class="err" id="er" role="alert" hidden></p><button class="btn" id="sd" data-do="senddraw">Done drawing</button>`;
      return `<h2>${V.from.blank ? `${esc(V.from.name)} didn't get to draw. What was it?` : 'What on earth is this?'}</h2>${V.from.blank ? '<p class="lead">Make something up. The next person has to draw it.</p>' : drawing(V.from.v)}${write('Your best guess', 90, last ? 'Send my guess' : 'Send it')}`;
    },
    show() {
      const p = V.pages.at(-1), prev = V.pages.at(-2);
      const one = (x, i) => `<div class="page pop"><small>${nm(x.by)} ${x.kind === 'draw' ? 'drew' : i ? 'guessed' : 'wrote'}</small>${x.kind === 'draw' ? (x.v ? drawing(x.v) : '<p class="say">(Ran out of time. Imagine a masterpiece.)</p>') : `<p class="say">${esc(x.v)}</p>`}</div>`;
      return `<h2>${nm(V.owner)}'s book</h2>${prev ? one(prev, V.page - 1) : ''}${one(p, V.page)}${V.last ? `<p class="paper lead pop"><span>All because ${nm(V.owner)} drew <b>${esc(V.pages[0].v)}</b>.</span></p>` : ''}<div class="mid"></div>${hostBtn(V.last ? (V.book < V.books - 1 ? 'Next book' : 'That\'s all of them') : 'Turn the page', 'next', '')}`;
    },
tap() {
      pick = { a: [], q: V.taps.map((_, i) => i).filter((i) => !V.own[i]) };
      const top = V.act === 2 ? 'Somebody here wrote each of these. Is it you too?' : V.again ? 'You\'re a hard bunch to match. A few more!' : 'Tap fast and be honest. If you\'re the only yes, nobody ever finds out.';
      return `<p class="lead" id="tn"></p><p class="lead">${top}</p><div class="mid"><h2>${V.act === 2 ? 'Same here?' : 'Have you ever…'}</h2><p class="say" id="tq"></p></div><div class="two"><button class="btn w big2" data-do="tap" data-v="0">${V.act === 2 ? 'Not me' : 'Nope'}</button><button class="btn y big2" data-do="tap" data-v="1">${V.act === 2 ? 'Same!' : 'Yes'}</button></div><button class="btn o" data-do="untap" id="ub">Back one</button><p class="err" id="er" role="alert" hidden></p>`;
    },
    mine() {
      return `<h2>Now it's your turn. Is it just you?</h2><p class="lead">Write one small true thing about you that somebody else here might secretly share.</p><div class="chips">${STARTS.map((t, i) => `<button class="chip" data-do="starts" data-v="${i}">${esc(t)}…</button>`).join('')}</div>${write('I wave at dogs, not their owners', 70, 'Send it in, no name on it')}<p class="lead">Everyone reads it, but nobody finds out it was you unless somebody matches.</p><button class="btn o" data-do="skip">Skip me</button>`;
    },
    hands() {
      if (V.kind === 'tall') return `<p class="lead">Somebody made these up</p><h2 class="tale">${gap(V.q)}</h2><div class="stack">${V.opts.sort((x, y) => x.votes.length - y.votes.length).map((o, i) => `<div class="opt pop" style="animation-delay:${Math.min(i, 6) * .5}s">${esc(o.text)}<small>${list(o.by.map(nm))} wrote it. ${o.votes.length ? `Fooled ${list(o.votes.map(nm))}!` : 'Fooled nobody.'}</small></div>`).join('')}</div><div class="mid"></div>${hostBtn('So what really happened?', 'next')}`;
      return `<div class="mid ctr" id="pre"><h2>Hold your phone under your chin, screen facing out</h2><p class="lead">Then look around the table. ${V.count === 2 ? 'Two' : 'Three'} of you are about to grow a beard.</p><p class="count" id="cd3" aria-live="assertive">5</p></div><div id="hu" class="face" hidden>${V.mine ? `${beard(V.round || 0)}<p class="count">It's me!</p>` : '<p class="count">Not me!</p><p class="lead">Look up. Who\'s got a beard?</p>'}</div><div id="hb" class="hb" hidden>${hostBtn('Who saw it coming?', 'next')}</div>`;
    },
    order() {
      const prev = V.last ? Object.entries(V.last) : [];
      return `<p class="lead">Menu ${V.round + 1} of ${V.rounds}, try ${V.tries}</p><h2>${V.tries > 1 ? 'Try again. Still no talking!' : 'Get one of everything. No talking!'}</h2><p class="lead">${V.tries > 1 ? (V.tries > 3 ? 'The kitchen crossed a few more things off for you.' : 'Here\'s who got what last time.') : V.hate.length ? 'Something here you won\'t eat. Nobody else knows.' : 'You each order one dish, in secret.'}</p><div class="stack">${V.dishes.map((d, i) => { const by = prev.filter(([, x]) => x === i).map(([id]) => nm(id)); return `<button class="opt" data-do="order" data-v="${i}" ${V.hate.includes(i) ? 'disabled' : ''}>${esc(d)}${V.hate.includes(i) ? '<small>You won\'t eat this</small>' : ''}${V.last ? `<small>${by.length ? by.join(', ') : 'Nobody got this'}</small>` : ''}</button>`; }).join('')}</div><p class="err" id="er" role="alert" hidden></p>`;
    },
    call() {
      return `<p class="lead">Word ${V.round + 1} of ${V.rounds}${V.round ? `. You've got ${V.solved} so far` : ''}</p><h2>Who wants to guess this one?</h2><p class="lead">Everybody else secretly writes a one-word clue. If two clues match, they both vanish.</p><div class="mid"></div><button class="btn y big2" data-do="mv" data-v="me">${V.been ? 'I\'ll guess again' : 'I\'ll guess'}</button><button class="link" data-do="mv" data-v="any">Pick somebody for us</button>`;
    },
    clues() {
      const f = (i) => `<input class="field" id="c${i}" maxlength="24" placeholder="${V.each > 1 ? (i ? 'Another, if you want' : 'One word') : 'One word'}" autocomplete="off" autocapitalize="none" autocorrect="off" enterkeyhint="${i + 1 < V.each ? 'next' : 'send'}" aria-label="Clue ${i + 1}">`;
      return `<p class="lead">Get ${nm(V.guesser)} to say</p><p class="big pop">${esc(V.word)}</p><p class="lead">${V.each > 1 ? 'Give one or two clues, one word each.' : 'Give one word.'} Too obvious and somebody else writes it too, and both vanish. Keep your screen away from ${nm(V.guesser)}.</p><form class="stack" data-do="sendclue">${Array.from({ length: V.each }, (_, i) => f(i)).join('')}<p class="err" id="er" role="alert" hidden></p><button class="btn y" id="sd">Send it</button></form><div class="two"><button class="link" data-do="noclue">No clue from me</button>${V.swap ? '<button class="link" data-do="mv" data-v="swap">Different word</button>' : ''}</div>`;
    },
    say() {
      const c = `<div class="clueset">${V.keep.map((t) => `<b class="pop">${esc(t)}</b>`).join('')}</div>`, gone = V.mine ? V.lost : V.lost.length;
      const g = gone ? `<p class="lead">${gone === 1 ? 'One clue got written twice, so it\'s gone.' : `${gone} clues got written more than once, so they're gone.`}</p>` : '';
      return V.mine ? `<h2>Here are your clues. What's the word?</h2>${c}${g}<p class="paper lead"><span><b>Say it out loud.</b> You get one guess, so take your time.</span></p>` : `<p class="lead">${nm(V.guesser)} is guessing. Keep a straight face.</p><p class="big">${esc(V.word)}</p>${c}${g}<div class="mid"></div><div class="two"><button class="btn w big2" data-do="mv" data-v="no">Nope</button><button class="btn y big2" data-do="mv" data-v="yes">Got it!</button></div>`;
    },
    guess() {
      const left = V.count - (V.mine ? 1 : 0); pick = { ids: [], left }; const n = V.count === 2 ? 'Two' : 'Three';
      return `<p class="lead">${rd()}</p><h2>${V.act === 2 ? `${n} people here said “${esc(V.t)}.”` : `${n} people here have ${esc(V.t)}.`}</h2><div id="talk" class="stack"><p class="paper lead"><span>${V.mine ? `<b>Shh, it's you${left > 1 ? ' and two others' : ' and somebody else'}.</b> Ask around like everybody else. If they ask you, you're allowed to lie.` : `<b>It isn't you.</b> Ask anybody one question about it, out loud. They're allowed to lie.`}</span></p><button class="btn y" data-do="asked" id="rg" hidden>Ready to guess</button></div><div id="names" class="stack" hidden><p class="lead">${V.mine ? (left > 1 ? 'Who are the other two?' : 'Who\'s the other?') : `So who is it? Pick ${left === 2 ? 'two' : 'three'}.`}</p><div class="${V.players.length > 5 ? 'grid2' : 'stack'}">${V.players.filter((p) => !p.sits && p.id !== V.me).map((p) => `<button class="opt" data-do="who" data-v="${p.id}" aria-pressed="false">${esc(p.name)}</button>`).join('')}</div><p class="err" id="er" role="alert" hidden></p><button class="btn y" id="sd" data-do="lockwho">Lock it in</button></div>`;
    },
    pick() {
      pick = { q: null };
      return `<h2>Pick one about you</h2><p class="lead">Answer it for real. Choose one they won't already know. It stays secret until your turn.</p><div class="stack">${V.ask.map((q, i) => `<button class="opt" data-do="ask" data-v="${i}" aria-pressed="false">${esc(q)}</button>`).join('')}</div>${write('Your real answer, a few words', 50, 'Keep it secret')}`;
    },
    write() {
      if (V.kind === 'tall') return `<p class="lead">${rd()}. This really happened</p><h2 class="tale">${gap(V.q)}</h2><p class="lead">Make up the missing piece. Something people might believe.</p>${write('A few words', 40, 'Slip it in')}<div class="two"><button class="link" data-do="skip">I've got nothing</button>${V.swap ? '<button class="link" data-do="mv" data-v="swap">Different story</button>' : ''}</div>`;
      if (V.kind === 'fib' && V.about === V.me) return `<p class="lead">${rd()}. This one's about you</p><h2>${esc(V.q)}</h2><p class="lead">They're all making up your answer right now. Add a fake of your own to throw them off.</p>${write('A fake that sounds like you', 50, 'Sneak it in')}<button class="btn o" data-do="skip">I've got nothing</button>`;
      if (V.kind === 'fib') return `<p class="lead">${rd()}</p><h2>${esc(V.q)}</h2><p class="lead">Only ${nm(V.about)} knows. Make up an answer that sounds like them.</p>${write('Your fake answer', 50, 'Tell the lie')}`;
      return `<p class="lead">${rd()}</p><h2>${esc(V.q)}</h2>${write('Make them laugh', 90)}`;
    },
    vote() {
      const er = '<p class="err" id="er" role="alert" hidden></p>';
      if (V.kind === 'likely') return `<p class="lead">${rd()}. Who here is most likely to</p><h2>${esc(V.q)}?</h2><div class="stack">${V.players.filter((p) => !p.sits).map((p) => `<button class="opt" data-do="vote" data-v="${p.id}">${esc(p.name)}${p.id === V.me ? ' (you)' : ''}</button>`).join('')}</div>${er}`;
      if (V.kind === 'tall') return `<p class="lead">One of these is true. Which one?</p><h2 class="tale">${gap(V.q)}</h2><div class="stack">${V.opts.map((o, i) => `<button class="opt" data-do="vote" data-v="${i}" ${o.mine ? 'disabled' : ''}>${esc(o.text)}${o.mine ? '<small>Yours</small>' : ''}</button>`).join('')}</div>${er}`;
      return `<p class="lead">${V.kind === 'fib' ? `Which one did ${nm(V.about)} really write?` : 'Which is the funniest?'}</p><h2>${esc(V.q)}</h2><div class="stack">${V.opts.map((o, i) => `<button class="opt" data-do="vote" data-v="${i}" ${o.mine ? 'disabled' : ''}>${esc(o.text)}${o.mine ? '<small>Yours</small>' : ''}</button>`).join('')}</div>${er}`;
    },
    answer() {
      const n = V.players.filter((p) => !p.sits).length; pick = { side: null, guess: Math.round(n / 2), n };
      return `<p class="lead">${rd()}</p>${V.q.fact ? `<p class="paper lead">${esc(V.q.fact)}</p>` : ''}<h2>${esc(V.q.split)}</h2><div class="two"><button class="opt truth" data-do="side" data-v="a" aria-pressed="false">${esc(V.q.a)}</button><button class="opt" data-do="side" data-v="b" aria-pressed="false">${esc(V.q.b)}</button></div>
        <p class="lead ctr">Out of ${n} of you, how many will say "${esc(V.q.a)}"?</p><div class="step"><button data-do="less" aria-label="Fewer">−</button><b id="gs" aria-live="polite">${pick.guess}</b><button data-do="more" aria-label="More">+</button></div><p class="err" id="er" role="alert" hidden></p><button class="btn y" id="sd" data-do="lock">Lock it in</button>`;
    },
    result() {
      const foot = `<div class="mid"></div>${hostBtn(V.round < V.rounds - 1 ? 'Next round' : 'Final scores', 'next')}`;
      if (V.kind === 'clue') {
        const none = !V.keep?.length;
        return `<p class="lead">${none ? (V.lost.length ? 'You all think alike. Every clue vanished!' : 'Nobody had a clue.') : V.ok ? `${nm(V.guesser)} got it!` : 'So close. The word was'}</p><p class="big pop">${esc(V.word)}</p>${V.lost.length ? `<p class="lead"><b>Great minds.</b> These vanished:</p><div class="clueset">${V.lost.map((x) => `<s>${esc(x.t)}<small>×${x.n}</small></s>`).join('')}</div>` : ''}${none ? '' : `<p class="lead">These got through:</p><div class="clueset">${V.keep.map((t) => `<b>${esc(t)}</b>`).join('')}</div><p class="lead">Who wrote the weird one? Explain yourself.</p>`}${V.news ? `<p class="paper lead"><span><b>True story.</b> ${esc(V.news)}</span></p>` : ''}<div class="mid"></div>${hostBtn(V.round < V.rounds - 1 ? 'Next word' : 'How did we do?', 'next')}`;
      }
      if (V.kind === 'fries') {
        const got = V.dishes.map((d, i) => ({ d, by: Object.entries(V.last).filter(([, x]) => x === i).map(([id]) => nm(id)) })), miss = got.filter((x) => !x.by.length), most = got.slice().sort((a, b) => b.by.length - a.by.length)[0];
        const head = V.won ? (V.tries === 1 ? 'First try?! Are you all related?' : `Everybody eats! It took ${V.tries} tries.`) : `${most.by.length} order${most.by.length === 1 ? '' : 's'} of ${esc(most.d.toLowerCase())}. Nobody got ${esc(miss[0]?.d.toLowerCase() || 'it right')}.`;
        const more = !V.won && V.tries < V.max && !V.short;
        return `<h2 class="pop">${head}</h2><div class="stack">${got.map((x) => `<div class="opt ${x.by.length === 1 ? 'truth' : ''}">${esc(x.d)}<small>${x.by.length ? x.by.join(', ') : 'Nobody!'}</small></div>`).join('')}</div><div class="mid"></div>${V.won ? `<p class="paper lead"><b>While you wait.</b> ${FOOD[(V.round * 5 + V.dishes.join('').length) % FOOD.length]}</p>` : ''}${hostBtn(more ? 'Send it back, try again' : V.round < V.rounds - 1 ? 'Next menu, a little harder' : 'How did we do?', 'next')}`;
      }
      if (V.kind === 'pair') {
        const { who, votes } = V.res, right = V.players.filter((p) => votes[p.id]?.every((x) => who.includes(x)));
        const second = V.by ? who.filter((x) => !V.by.includes(x)) : [];
        return `<p class="lead">${V.act === 2 ? `“${esc(V.t)}”` : `They have both ${esc(V.t)}`}</p><p class="big pop">${list(who.map(nm))}!</p><p class="paper lead pop"><b>${who.includes(V.me) ? 'That\'s you. ' : ''}${V.act === 2 ? (second.length ? `${V.by.map(nm).join(' and ')} wrote it. ${list(second.map(nm))} said same here.` : 'You wrote the same thing!') : V.ask ? esc(V.ask) : 'What happened?'}</b> ${V.act === 2 ? 'Explain yourselves.' : 'Compare stories. No rush.'}</p><p class="lead">${right.length ? `${list(right.map((p) => esc(p.name)))} saw it coming.` : (who.includes(V.me) ? 'You fooled everybody.' : 'They fooled everybody.')}</p>${foot.replace('Next round', 'Next one').replace('Final scores', V.act === 1 ? 'Now write your own' : 'What we have in common')}`.replace('have both', who.length > 2 ? 'have all' : 'have both');
      }
      if (V.kind === 'likely') {
        const t = V.res.tally, top = V.players.filter((p) => t[p.id]).sort((a, b) => t[b.id] - t[a.id]);
        return `<p class="lead">Most likely to ${esc(V.q)}</p><p class="big pop">${V.res.win.map(nm).join(' and ') || 'Nobody'}</p><div class="score">${top.map((p) => `<div><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}<em>${t[p.id]} vote${t[p.id] === 1 ? '' : 's'}</em></div>`).join('')}</div><p class="lead">${V.res.win.length === 1 ? `${nm(V.res.win[0])}, care to explain?` : ''}</p>${foot}`;
      }
      if (V.kind === 'split') {
        const { a, b, pts } = V.res, n = a.length + b.length || 1;
        return `<h2>${esc(V.q.split)}</h2><div class="bars" role="img" aria-label="${a.length} to ${b.length}">${a.length ? `<span style="flex:${a.length}">${a.length}</span>` : ''}${b.length ? `<span style="flex:${b.length};background:#fff;color:var(--ink)">${b.length}</span>` : ''}</div>
          <div class="two"><div class="stack" style="align-content:start"><b>${esc(V.q.a)}</b><div class="chips">${a.map(tag).join('') || 'Nobody'}</div></div><div class="stack" style="align-content:start"><b>${esc(V.q.b)}</b><div class="chips">${b.map(tag).join('') || 'Nobody'}</div></div></div>
          <p class="paper lead pop">${esc(V.q.ask)}</p>${pts[V.me] !== undefined ? `<p class="lead">Your guess got you ${pts[V.me]} point${pts[V.me] === 1 ? '' : 's'}.</p>` : ''}${foot}`;
      }
      if (V.kind === 'tall') {
        const t = V.opts.find((o) => o.truth), bit = V.opts.some((o) => o.votes.length);
        return `<p class="lead">${!bit ? 'Not enough fakes to vote on, so here it is.' : t.votes.length ? `${list(t.votes.map(nm))} found it.` : 'Nobody believed it, but it\'s true.'}${V.who.length ? ` ${list(V.who.map(nm))} already knew.` : ''}</p><h2 class="tale pop">${gap(V.q, V.a)}</h2><p class="paper lead"><span>${esc(V.r)}</span></p><p class="lead"><b>Now talk.</b> ${esc(V.ask)}</p><p class="told">From <a href="${esc(V.u)}" target="_blank" rel="noopener">${esc(V.s)}</a></p>${foot.replace('Next round', 'Next story')}`;
      }
      const os = V.opts.slice().sort((x, y) => (V.kind === 'fib' ? x.truth - y.truth : 0) || y.votes.length - x.votes.length).filter((o) => o.truth || o.by.length || o.votes.length);
      return `<h2>${esc(V.q)}</h2><div class="stack">${os.map((o) => `<div class="opt ${o.truth || (V.kind === 'laugh' && o === os[0] && o.votes.length) ? 'truth' : ''}">${esc(o.text)}<small>${o.truth ? 'The truth' : `by ${o.by.map(nm).join(' and ')}`}${o.votes.length ? `. ${V.kind === 'fib' ? (o.truth ? 'Found by' : 'Fooled') : `${o.votes.length} vote${o.votes.length === 1 ? '' : 's'} from`} ${o.votes.map(nm).join(', ')}` : ''}</small></div>`).join('')}</div>${V.kind === 'fib' ? `<p class="paper lead pop">${V.about === V.me ? 'Go on, tell them the story.' : `${nm(V.about)}, there has to be a story there.`}</p>` : ''}${foot}`;
    },
    final() {
      if (V.kind === 'clue') return `<div class="mid ctr"><p class="lead">Together you got</p><p class="count pop">${V.solved}</p><h2>out of ${V.rounds}. ${['The clues were the fun part.', 'The clues were the fun part.', 'Respectable!', 'Same brain, different bodies.'][Math.min(3, Math.floor(V.solved / V.rounds * 4))]}</h2></div>${isHost() ? '<button class="btn y" data-do="replay">More words</button>' : ''}${hostBtn('Pick another game', 'lobby', 'o')}`;
      if (V.kind === 'fries') { const fed = V.scoreList.filter(Boolean).length; return `<div class="mid ctr"><p class="count pop">${V.total}</p><h2>${V.total === 1 ? 'try' : 'tries'} to feed this table ${fed === 1 ? 'once' : `${fed} times`}</h2><p class="lead">${fed < 3 ? `You all went hungry ${fed === 2 ? 'once' : fed === 1 ? 'twice' : 'every time'}. Talk about whose fault it was.` : V.total <= 6 ? 'You can read each other\'s minds.' : 'Three would be perfect. Talk about whose fault it was.'}</p></div>${isHost() ? '<button class="btn y" data-do="replay">Beat that</button>' : ''}${hostBtn('Pick another game', 'lobby', 'o')}`; }
      if (V.kind === 'pair') {
        const line = (f) => (f.own ? `“${esc(f.t)}”` : `have ${esc(f.t)}`), none = !V.found.length && !V.crowd.length;
        return `<h2>${none ? 'Not one match. Honestly impressive.' : 'What this table has in common'}</h2>${V.twins ? `<p class="paper lead pop"><span><b>Most alike: ${list(V.twins.who.map(nm))}.</b> You both said yes to ${V.twins.n} of the same things.</span></p>` : ''}${sharp()}<div class="stack">${V.found.slice().reverse().map((f) => `<div class="opt">${list(f.who.map(nm))}<small>${line(f)}</small></div>`).join('')}${V.crowd.slice(-4).map((c) => `<div class="opt truth">${c.all ? 'Every one of you' : `${c.n} of you`}<small>${line(c)}</small></div>`).join('')}</div>${V.lonely ? `<p class="paper lead"><span>Just between us: “${esc(V.lonely)}” was only you. We'll never tell.</span></p>` : ''}<div class="mid"></div>${isHost() ? '<button class="btn y" data-do="replay">Go again, all new ones</button>' : ''}${hostBtn('Pick another game', 'lobby', 'o')}`;
      }
      if (V.kind === 'doodle') return `<h2>How did we get here?</h2><div class="stack">${V.trips.map((t) => `<div class="opt"><small>${esc(t.from)}</small>${t.to ? `became “${esc(t.to)}”` : 'Nobody got to guess'}</div>`).join('')}</div><p class="lead">Point at the best one on three.</p><div class="mid"></div>${isHost() ? '<button class="btn y" data-do="replay">Draw some more</button>' : ''}${hostBtn('Pick another game', 'lobby', 'o')}`;
      if (V.kind === 'tall') {
        const top = Math.max(...V.players.map((p) => p.score)), w = V.players.filter((p) => p.score === top && !p.sits);
        return `<h2>${top ? `${list(w.map((p) => esc(p.name)))} ${w.length > 1 ? 'tie' : 'wins'}!` : 'Nobody fooled anybody.'}</h2>${scores()}<p class="lead"><b>And these are all true:</b></p><div class="stack">${V.told.map((x) => `<div class="opt"><span>${gap(x.q, x.a)}</span><small><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.s)}</a></small></div>`).join('')}</div><div class="mid"></div>${isHost() ? '<button class="btn y" data-do="replay">Three more stories</button>' : ''}${hostBtn('Pick another game', 'lobby', 'o')}`;
      }
      const best = Math.max(...V.players.map((p) => p.score)), w = V.players.filter((p) => p.score === best && !p.sits);
      return `<div class="ctr stack"><p class="lead">${w.length > 1 ? 'It\'s a tie!' : 'The winner is'}</p><p class="big pop">${w.map((p) => esc(p.name)).join(' and ')}</p><p class="lead">Loser gets the ketchup.</p></div>${scores()}<div class="mid"></div>${hostBtn('Pick another game', 'lobby')}`;
    },
  };

  const drawTap = () => { const i = pick.a.length; $('#tq').textContent = V.act === 2 ? V.taps[pick.q[i]] : V.taps[pick.q[i]] + '?'; $('#tn').textContent = `${i + 1} of ${pick.q.length}`; $('#ub').disabled = !i; };
  const send = (v) => {
    const b = $('#sd'); if (b) b.disabled = true;
    T.submit(V.key, v, (err) => { if (err) { const e = $('#er'); if (e) { e.textContent = err; e.hidden = false; } if (b) b.disabled = false; buzz([40, 40, 40]); } else { buzz(30); P?.done(); P = null; } });
  };
  function show(v) {
    if (over) return; V = v; const collect = COLLECTS.includes(v.phase);
    const wait = collect && (v.done || !v.playing);
    const k = [v.key, v.page ?? '', wait, collect && !wait ? '' : T?.host, wait && v.phase === 'tap' ? v.players.filter((p) => p.done).length > 1 : '', v.phase === 'lobby' ? JSON.stringify(v.players.map((p) => [p.id, p.on])) : ''].join('|');
    if (k === rk) { const w = $('#who'); if (w) w.innerHTML = who(); return; }
    rk = k; shown = Date.now(); P?.done(); P = null;
    const g = v.kind ? byId(v.kind) : HOME, y = v.phase === 'lobby' ? scrollY : 0;
    closeSheet(); screen(g, wait ? waiting() : body[v.phase]()); scrollTo(0, y); netState(netEl);
    if (!isHost() && v.playing && collect && v.kind && !store.get('knows-' + v.kind)) { store.set('knows-' + v.kind, 1); how(g); } // the host saw the rules before starting; show everyone else once
    if (!wait && v.phase === 'tap') { const t = store.get('taps'); if (t?.k === v.key && t.q?.length === pick.q.length && t.a.length < t.q.length) pick = { ...pick, a: t.a, q: t.q }; drawTap(); }
    if (v.phase === 'guess' && !wait) setTimeout(() => { const b = $('#rg'); if (b && V.key === v.key) b.hidden = false; }, store.get('hurry') ? 0 : 7000); // time to talk before anybody can guess
    if (v.phase === 'hands') { let c = 5; const t0 = Date.now(); const go = () => { const e = $('#cd3'); if (!e || V.key !== v.key) return; c = Math.max(0, 5 - Math.floor((Date.now() - t0 + 60) / 900)); if (c) { e.textContent = c; buzz(40); setTimeout(go, 900); } else { $('#pre').hidden = true; $('#hu').hidden = false; setTimeout(() => { const x = $('#hb'); if (x) x.hidden = false; }, 2200); if (v.mine) { document.querySelector('.play').style.setProperty('--g', '#ffc61a'); document.querySelector('.play').style.setProperty('--on', '#1d2140'); } buzz(v.mine ? [200, 80, 200] : 80); } }; setTimeout(go, 900); }
    if (!wait && v.phase === 'make' && v.draw) P = pad(`pm-${v.code}-${v.key}`);
    on(acts);
  }
  const acts = {
    quit: () => sheet(`<h2>${T.heir() ? 'Heading out?' : isHost() ? 'Close the table?' : 'Leave the table?'}</h2>${isHost() && V?.wrap ? '<button class="btn y" data-do="wrap">Food\'s here! Skip to the good part</button>' : ''}${isHost() && V?.kind ? '<button class="btn y" data-do="lob">Stop this game, keep the table</button>' : ''}${T.heir() ? '<button class="btn" data-do="hand">I\'m leaving. They keep playing</button>' : ''}<button class="btn" data-do="bye">${isHost() ? 'Close it for everybody' : 'Leave'}</button><button class="btn o" data-do="close">Never mind</button>`, { hand: () => { wantLeave = 'hand'; location.hash = ''; }, bye: () => { wantLeave = true; location.hash = ''; }, wrap: () => { closeSheet(); T.do('wrap'); }, lob: () => { closeSheet(); T.do('lobby'); } }),
    how: () => how(V?.kind ? byId(V.kind) : HOME),
    play: (id) => { const g = byId(id); sheet(`<h2>${g.name}</h2><ol>${g.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><button class="btn y" data-do="ok">Start</button><button class="btn o" data-do="close">Back</button>`, { ok: () => { closeSheet(); T.do('play', id); } }); },
    next: () => { if (Date.now() - shown > 450) T.do('next', null, `${V.key}|${V.page ?? ''}`); }, // a double tap shouldn't skip a page
    lobby: () => T.do('lobby'), force: () => T.do('force'),
    idea: (i) => send(V.ideas[+i]), mv: (x) => send(x), noclue: () => send([]),
    sendclue: () => { const a = [0, 1].map((i) => $('#c' + i)?.value.trim()).filter(Boolean); if (!a.length) { const e = $('#er'); e.textContent = 'Write a word, or tap "No clue from me".'; e.hidden = false; return; } send(a); },
    tap: (x) => { if (pick.a.length >= pick.q.length) return; pick.a.push(+x); store.set('taps', { k: V.key, a: pick.a, q: pick.q }); buzz(15); if (pick.a.length === pick.q.length) { const all = V.taps.map(() => 0); pick.q.forEach((q, i) => { all[q] = pick.a[i]; }); send(all); } else drawTap(); },
    starts: (i) => { const t = $('#tx'); t.value = STARTS[+i] + ' '; t.focus(); },
    order: (i, b) => { document.querySelectorAll('[data-do=order]').forEach((x) => { x.disabled = true; }); b.setAttribute('aria-pressed', 'true'); send(+i); },
    untap: () => { pick.a.pop(); drawTap(); },
    who: (id) => { const a = pick.ids, i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else { if (a.length >= pick.left) a.shift(); a.push(id); } document.querySelectorAll('[data-do=who]').forEach((b) => b.setAttribute('aria-pressed', a.includes(b.dataset.v))); },
    asked: () => { $('#talk').hidden = true; $('#names').hidden = false; },
    lockwho: () => send(V.mine ? [V.me, ...pick.ids] : pick.ids.slice()), replay: () => T.do('play', V.kind),
    ask: (i) => { pick.q = +i; document.querySelectorAll('[data-do=ask]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === i)); $('#tx').focus(); },
    skip: () => send(''), send: (f) => send(V.phase === 'pick' ? { q: pick.q, v: String(f.get('v')) } : String(f.get('v'))), senddraw: () => send(P.get()),
    vote: (v2, b) => { if (b.closest('.stack').dataset.busy) return; b.closest('.stack').dataset.busy = 1; b.setAttribute('aria-pressed', 'true'); send(V.kind === 'likely' ? v2 : +v2); setTimeout(() => { if (b.isConnected && !$('#er')?.hidden) delete b.closest('.stack').dataset.busy; }, 300); },
    side: (s) => { pick.side = s; document.querySelectorAll('[data-do=side]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === s)); },
    less: () => { pick.guess = Math.max(0, pick.guess - 1); $('#gs').textContent = pick.guess; }, more: () => { pick.guess = Math.min(pick.n, pick.guess + 1); $('#gs').textContent = pick.guess; },
    lock: () => { if (!pick.side) { const e = $('#er'); e.textContent = 'Pick a side first.'; e.hidden = false; return; } send({ side: pick.side, guess: pick.guess }); },
  };
  let over = false, shown = 0;
  const fail = (msg) => { over = true; screen(HOME, `<div class="mid ctr"><h2>${esc(msg)}</h2></div><button class="btn y" data-do="quit">Back to the games</button>`); on({ quit: () => { location.hash = ''; }, how: () => how(HOME) }); };
  screen(HOME, '<div class="mid ctr"><h2>Finding your table…</h2><p class="lead" id="lk" hidden>Can\'t find it yet. Check the four letters, and make sure somebody at the table still has it open.</p></div>'); on(acts);
  const lead = (room) => { store.del('seat'); T = hostTable(room, me, show, pretend, () => { T.close(false); store.del('host'); follow(); }); T.start(); };
  const follow = () => { store.set('seat', { at: Date.now(), code, name }); T = guestTable(code, me, name, show, fail, lead, () => { const e = $('#lk'); if (e) e.hidden = false; }); };
  if (start || resume) lead(resume || G.newRoom(code, me, name)); else follow();
}
