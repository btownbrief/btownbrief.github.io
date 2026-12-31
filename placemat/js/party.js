// Everybody's phones. The phone that starts the table runs the rules (logic.js)
// and tells the others what to show. Nothing is saved on a server.
import { $, esc, on, onLeave, screen, store, how, sheet, closeSheet, buzz, stayAwake, sleepOk, CRAYON } from './ui.js';
import * as G from './logic.js';
import { MULTI, byId } from './games.js';
import { drawing, pad, padHtml } from './draw.js';
import { connect, canConnect } from './net.js';
import { stories } from './news.js';
import { qrSvg } from './qr.js';
import { makePals } from './pals.js';
export { canConnect };

const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
const rnd = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
export const newCode = () => Array.from({ length: 4 }, () => LETTERS[rnd(LETTERS.length)]).join('');
const myId = () => { let i = store.get('id'); if (!i) { i = Array.from({ length: 10 }, () => rnd(36).toString(36)).join(''); store.set('id', i); } return i; };
const HOME = { name: 'Your table', bg: '#1f6fe0', how: ['Everybody points their camera at the square code, or types the four letters on the front page.', 'Pick a game together. The phone that started the table has the buttons.', 'Keep this phone awake. If it naps, the game waits and picks up again when you wake it.'] };

/* ---------- the host's side ---------- */
function hostTable(room, me, show, pretend) {
  let n = Date.now() % 1e6, sig = '', net = null; const seen = {}, last = {};
  const pals = pretend ? makePals(room, (id, v) => { G.submit(room, id, v); push(); }) : null;
  const isOn = (id) => id === me || pals?.ids.includes(id) || Date.now() - (seen[id] || 0) < 20000;
  const view = (id) => G.viewFor(room, id, isOn);
  const sigOf = () => JSON.stringify([room.n, room.phase, room.kind, room.g?.round, room.g?.book, room.g?.page, room.players.map((p) => p.id), room.gone]);
  const tell = (id) => net?.send({ t: 'view', to: id, n, view: view(id) });
  const stat = () => net?.send({ t: 'stat', n, p: room.players.map((p) => [p.id, room.g?.in[p.id] !== undefined, isOn(p.id)]) });
  const push = () => {
    n++; const s = sigOf(); if (!pretend) store.set('host', { at: Date.now(), room });
    if (s !== sig) { sig = s; room.players.forEach((p) => { if (p.id !== me) tell(p.id); }); pals?.think(); } else stat();
    show(view(me));
  };
  const onMsg = (m) => {
    if (!m || typeof m.from !== 'string' || m.from.length > 24) return; seen[m.from] = Date.now();
    const known = room.players.some((p) => p.id === m.from);
    if (m.t === 'hello') {
      if (!known) { if (!G.join(room, m.from, m.name)) return void net.send({ t: 'full', to: m.from }); push(); }
      else if ((room.gone || []).includes(m.from)) { room.gone = room.gone.filter((x) => x !== m.from); push(); }
      tell(m.from);
    } else if (m.t === 'bye' && known) { G.leave(room, m.from); push(); }
    else if (m.t === 'act' && known) {
      if (last[m.from]?.id === m.id) return void net.send({ t: 'ack', to: m.from, id: m.id, err: last[m.from].err });
      const err = m.key === view(m.from).key ? G.submit(room, m.from, m.v) : null;
      last[m.from] = { id: m.id, err }; net.send({ t: 'ack', to: m.from, id: m.id, err }); if (!err) push();
    }
  };
  let beat = null;
  if (!pretend) {
    net = connect(room.code, onMsg, (s) => { netState(s); if (s === 'on') { sig = ''; push(); } });
    beat = setInterval(() => { stat(); show(view(me)); }, 4000);
  }
  return {
    host: true, pretend, start: () => push(),
    submit: (key, v, cb) => { const err = key === view(me).key ? G.submit(room, me, v) : null; cb(err); if (!err) push(); },
    do: async (what, v) => {
      if (what === 'play') { const st = v === 'split' ? (await stories()).list : []; if (!G.start(room, v, { stories: st })) return; }
      if (what === 'next') G.next(room); if (what === 'force') G.force(room); if (what === 'lobby') G.lobby(room);
      push();
    },
    close: (forGood) => { clearInterval(beat); pals?.stop(); if (forGood && net) { net.send({ t: 'over' }); store.del('host'); setTimeout(() => net.close(), 400); } else net?.close(); },
  };
}

/* ---------- everyone else's side ---------- */
function guestTable(code, me, name, show, fail) {
  let view = null, n = -1, heard = 0, act = null, seq = Date.now(), began = Date.now(), over = false;
  const hello = () => net.send({ t: 'hello', from: me, name });
  const net = connect(code, (m) => {
    if (!m || over) return;
    if (m.to && m.to !== me) return;
    if (m.t === 'view') { heard = Date.now(); n = m.n; view = m.view; netState('on'); if (act && act.key !== view.key) act = null; show(view); }
    else if (m.t === 'stat') { heard = Date.now(); if (!view) return; netState('on'); for (const [id, d, o] of m.p) { const p = view.players.find((x) => x.id === id); if (p) { p.done = d; p.on = o; } } if (m.n !== n) { const jump = m.n - n; n = m.n; if (jump !== 1) hello(); } show(view); }
    else if (m.t === 'ack' && act?.id === m.id) { const a = act; act = null; if (!m.err) view.done = true; a.cb(m.err); show(view); }
    else if (m.t === 'full') { over = true; fail('That table is full. Ten is the most.'); }
    else if (m.t === 'over') { over = true; store.del('seat'); fail('The table was closed. Thanks for playing!'); }
  }, (s) => { netState(s); if (s === 'on') hello(); });
  let k = 0;
  const t = setInterval(() => {
    if (over) return; k++;
    if (act) net.send(act.msg);
    if (!view) { hello(); if (Date.now() - began > 12000) { over = true; fail(`We couldn't find table ${code}. Check the letters, and make sure the phone that started it is awake.`); } return; }
    if (Date.now() - heard > 11000) netState('asleep');
    if (k % 3 === 0) hello();
  }, 2500);
  return {
    host: false, start() {},
    submit: (key, v, cb) => { const id = ++seq; act = { id, key, cb, msg: { t: 'act', from: me, id, key, v } }; net.send(act.msg); },
    do() {}, close: (forGood) => { over = true; clearInterval(t); if (forGood) { net.send({ t: 'bye', from: me }); store.del('seat'); } setTimeout(() => net.close(), 300); },
  };
}

let netEl = 'on';
function netState(s) {
  netEl = s; let b = $('#net'); const msg = { off: 'Reconnecting…', asleep: 'Waiting for the phone that started the table. Is it asleep?' }[s];
  if (!msg) return b?.remove(); if (!$('.play')) return;
  if (!b) { b = document.createElement('p'); b.id = 'net'; b.className = 'err'; b.setAttribute('role', 'status'); $('.bar')?.after(b); } b.textContent = msg;
}

/* ---------- screens ---------- */
export function table({ code, name, start, resume, pretend }) {
  const me = myId(); let T, rk = '', V = null, P = null, pick = {}, wantLeave = false; netEl = 'on';
  store.set('me', name);
  onLeave(() => { P?.done(); sleepOk(); T.close(wantLeave); });
  stayAwake();
  const nm = (id) => esc(V.players.find((p) => p.id === id)?.name || 'Someone');
  const col = (id) => CRAYON[V.players.find((p) => p.id === id)?.c || 0];
  const tag = (id) => `<span class="chip"><i style="--c:${col(id)}"></i>${nm(id)}</span>`;
  const isHost = () => T.host;
  const hostBtn = (label, act, cls = 'y') => (isHost() ? `<button class="btn ${cls}" data-do="${act}">${label}</button>` : `<p class="lead ctr">${nm(V.host)} has the next button.</p>`);
  const who = () => V.players.filter((p) => !p.sits).map((p) => `<span class="chip ${p.done ? '' : 'wait'} ${p.on ? '' : 'off'}"><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}${p.done ? ' ✓' : ''}</span>`).join('');
  const waiting = () => `<div class="mid ctr"><h2>${V.playing ? 'Sent!' : 'You\'re in the next one'}</h2><p class="lead">${V.playing ? 'Waiting on the slowpokes.' : 'A game is already going. Hang tight.'}</p><div class="chips" id="who">${who()}</div></div>${isHost() ? '<button class="btn o" data-do="force">Go on without them</button>' : ''}`;
  const scores = () => `<div class="score">${V.players.filter((p) => !p.sits).sort((a, b) => b.score - a.score).map((p) => `<div><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}<em>${p.score}</em></div>`).join('')}</div>`;
  const rd = () => `Round ${V.round + 1} of ${V.rounds}`;
  const write = (label, max, btn = 'Send it') => `<form data-do="send" class="stack"><textarea class="field" id="tx" name="v" rows="3" maxlength="${max}" aria-label="${label}" placeholder="${label}" enterkeyhint="send"></textarea><p class="err" id="er" role="alert" hidden></p><button class="btn y" id="sd">${btn}</button></form>`;

  const body = {
    lobby() {
      const url = `${location.origin}${location.pathname}${location.search}#${V.code}`;
      const list = MULTI.map((g) => { const min = G.PARTY[g.id].min, no = V.players.length < min; return `<button class="opt" data-do="play" data-v="${g.id}" ${no ? 'disabled' : ''}>${g.name}<small>${no ? `Needs ${min} people` : esc(g.line)}</small></button>`; }).join('');
      return `${pretend ? '<h2>Practice table</h2><p class="lead">Three pretend friends are playing along so you can see how each game goes.</p>' : `<div class="ctr stack"><p class="lead">Point your camera here, or type the letters</p><div class="qr">${qrSvg(url, { margin: 3 })}</div><p class="code">${V.code}</p></div>`}
        <div class="chips">${V.players.map((p) => `<span class="chip ${p.on ? '' : 'off'}"><i style="--c:${CRAYON[p.c]}"></i>${esc(p.name)}</span>`).join('')}</div>
        ${isHost() ? `<h3>${V.players.length < 2 ? 'Once people are in, pick a game' : 'What are we playing?'}</h3><div class="stack">${list}</div>` : `<div class="mid ctr"><h2>You're in!</h2><p class="lead">${nm(V.host)} is picking a game.</p></div>`}`;
    },
    make() {
      const last = !V.draw && V.from; const title = `<p class="lead">${rd()}</p>`;
      if (!V.from) return `${title}<h2>Write something fun to draw</h2>${write('A moose at a job interview', 90)}<p class="lead">Stuck? Borrow one.</p><div class="stack">${V.ideas.slice(0, 3).map((x, i) => `<button class="opt" data-do="idea" data-v="${i}">${esc(x)}</button>`).join('')}</div>`;
      if (V.draw) return `<p class="lead">Draw this. No words!</p><p class="say">${esc(V.from.v)}</p>${padHtml()}<p class="err" id="er" role="alert" hidden></p><button class="btn" id="sd" data-do="senddraw">Done drawing</button>`;
      return `<h2>What on earth is this?</h2>${drawing(V.from.v)}${write('Your best guess', 90, last ? 'Send my guess' : 'Send it')}`;
    },
    show() {
      const p = V.pages.at(-1), prev = V.pages.at(-2);
      const one = (x, i) => `<div class="page pop"><small>${nm(x.by)} ${x.kind === 'draw' ? 'drew' : i ? 'guessed' : 'wrote'}</small>${x.kind === 'draw' ? (x.v ? drawing(x.v) : '<p class="say">(Ran out of time. Imagine a masterpiece.)</p>') : `<p class="say">${esc(x.v)}</p>`}</div>`;
      return `<h2>${nm(V.owner)}'s book</h2>${prev ? one(prev, V.page - 1) : ''}${one(p, V.page)}${V.last ? `<p class="lead">It started as: ${esc(V.pages[0].v)}</p>` : ''}<div class="mid"></div>${hostBtn(V.last ? (V.book < V.books - 1 ? 'Next book' : 'That\'s all of them') : 'Turn the page', 'next', '')}`;
    },
    write() {
      if (V.kind === 'fib') return `<p class="lead">${rd()}</p><h2>${esc(V.q)}</h2><p class="lead">Make up an answer people will believe.</p>${write('Your fake answer', 50, 'Tell the lie')}`;
      return `<p class="lead">${rd()}</p><h2>${esc(V.q)}</h2>${write('Make them laugh', 90)}`;
    },
    vote() {
      const er = '<p class="err" id="er" role="alert" hidden></p>';
      if (V.kind === 'likely') return `<p class="lead">${rd()}. Who here is most likely to</p><h2>${esc(V.q)}?</h2><div class="stack">${V.players.filter((p) => !p.sits).map((p) => `<button class="opt" data-do="vote" data-v="${p.id}">${esc(p.name)}${p.id === V.me ? ' (you)' : ''}</button>`).join('')}</div>${er}`;
      return `<p class="lead">${V.kind === 'fib' ? 'Which one is true?' : 'Which is the funniest?'}</p><h2>${esc(V.q)}</h2><div class="stack">${V.opts.map((o, i) => `<button class="opt" data-do="vote" data-v="${i}" ${o.mine ? 'disabled' : ''}>${esc(o.text)}${o.mine ? '<small>Yours</small>' : ''}</button>`).join('')}</div>${er}`;
    },
    answer() {
      const n = V.players.filter((p) => !p.sits).length; pick = { side: null, guess: Math.round(n / 2), n };
      return `<p class="lead">${rd()}</p>${V.q.fact ? `<p class="paper lead">${esc(V.q.fact)}</p>` : ''}<h2>${esc(V.q.split)}</h2><div class="two"><button class="opt truth" data-do="side" data-v="a" aria-pressed="false">${esc(V.q.a)}</button><button class="opt" data-do="side" data-v="b" aria-pressed="false">${esc(V.q.b)}</button></div>
        <p class="lead ctr">Out of ${n} of you, how many will say "${esc(V.q.a)}"?</p><div class="step"><button data-do="less" aria-label="Fewer">−</button><b id="gs" aria-live="polite">${pick.guess}</b><button data-do="more" aria-label="More">+</button></div><p class="err" id="er" role="alert" hidden></p><button class="btn y" id="sd" data-do="lock">Lock it in</button>`;
    },
    result() {
      const foot = `<div class="mid"></div>${hostBtn(V.round < V.rounds - 1 ? 'Next round' : 'Final scores', 'next')}`;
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
      const os = V.opts.slice().sort((x, y) => (V.kind === 'fib' ? x.truth - y.truth : 0) || y.votes.length - x.votes.length).filter((o) => o.truth || o.by.length || o.votes.length);
      return `<h2>${V.kind === 'fib' ? esc(V.q.replace('____', V.opts.find((o) => o.truth).text)) : esc(V.q)}</h2><div class="stack">${os.map((o) => `<div class="opt ${o.truth || (V.kind === 'laugh' && o === os[0] && o.votes.length) ? 'truth' : ''}">${esc(o.text)}<small>${o.truth ? 'The truth' : o.by.length ? `by ${o.by.map(nm).join(' and ')}` : 'We made that one up'}${o.votes.length ? `. ${V.kind === 'fib' ? (o.truth ? 'Found by' : 'Fooled') : `${o.votes.length} vote${o.votes.length === 1 ? '' : 's'} from`} ${o.votes.map(nm).join(', ')}` : ''}</small></div>`).join('')}</div>${foot}`;
    },
    final() {
      if (V.kind === 'doodle') return `<div class="mid ctr"><h2>Frame the good ones.</h2><p class="lead">No points in this one. You all know who can't draw.</p></div>${hostBtn('Pick another game', 'lobby', '')}`;
      const best = Math.max(...V.players.map((p) => p.score)), w = V.players.filter((p) => p.score === best && !p.sits);
      return `<div class="ctr stack"><p class="lead">${w.length > 1 ? 'It\'s a tie!' : 'The winner is'}</p><p class="big pop">${w.map((p) => esc(p.name)).join(' and ')}</p><p class="lead">Loser gets the ketchup.</p></div>${scores()}<div class="mid"></div>${hostBtn('Pick another game', 'lobby')}`;
    },
  };

  const send = (v) => {
    const b = $('#sd'); if (b) b.disabled = true;
    T.submit(V.key, v, (err) => { if (err) { const e = $('#er'); if (e) { e.textContent = err; e.hidden = false; } if (b) b.disabled = false; buzz([40, 40, 40]); } else { buzz(30); P?.done(); P = null; } });
  };
  function show(v) {
    if (over) return; V = v; const collect = ['make', 'write', 'vote', 'answer'].includes(v.phase);
    const wait = collect && (v.done || !v.playing);
    const k = [v.key, v.page ?? '', wait, v.phase === 'lobby' ? JSON.stringify(v.players.map((p) => [p.id, p.on])) : ''].join('|');
    if (k === rk) { const w = $('#who'); if (w) w.innerHTML = who(); return; }
    rk = k; P?.done(); P = null;
    const g = v.kind ? byId(v.kind) : HOME, y = v.phase === 'lobby' ? scrollY : 0;
    closeSheet(); screen(g, wait ? waiting() : body[v.phase]()); scrollTo(0, y); netState(netEl);
    if (!wait && v.phase === 'make' && v.draw) P = pad(`pm-${v.code}-${v.key}`);
    on(acts);
  }
  const acts = {
    quit: () => sheet(`<h2>${isHost() ? 'Close the table?' : 'Leave the table?'}</h2>${isHost() && V?.kind ? '<button class="btn y" data-do="lob">Stop this game, keep the table</button>' : ''}<button class="btn" data-do="bye">${isHost() ? 'Close it for everybody' : 'Leave'}</button><button class="btn o" data-do="close">Never mind</button>`, { bye: () => { wantLeave = true; location.hash = ''; }, lob: () => { closeSheet(); T.do('lobby'); } }),
    how: () => how(V?.kind ? byId(V.kind) : HOME),
    play: (id) => { const g = byId(id); sheet(`<h2>${g.name}</h2><ol>${g.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><button class="btn y" data-do="ok">Start</button><button class="btn o" data-do="close">Back</button>`, { ok: () => { closeSheet(); T.do('play', id); } }); },
    next: () => T.do('next'), lobby: () => T.do('lobby'), force: () => T.do('force'),
    idea: (i) => { $('#tx').value = V.ideas[+i]; $('#tx').focus(); },
    send: (f) => send(String(f.get('v'))), senddraw: () => send(P.get()),
    vote: (v2, b) => { if (b.closest('.stack').dataset.busy) return; b.closest('.stack').dataset.busy = 1; b.setAttribute('aria-pressed', 'true'); send(V.kind === 'likely' ? v2 : +v2); setTimeout(() => { if (b.isConnected && !$('#er')?.hidden) delete b.closest('.stack').dataset.busy; }, 300); },
    side: (s) => { pick.side = s; document.querySelectorAll('[data-do=side]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === s)); },
    less: () => { pick.guess = Math.max(0, pick.guess - 1); $('#gs').textContent = pick.guess; }, more: () => { pick.guess = Math.min(pick.n, pick.guess + 1); $('#gs').textContent = pick.guess; },
    lock: () => { if (!pick.side) { const e = $('#er'); e.textContent = 'Pick a side first.'; e.hidden = false; return; } send({ side: pick.side, guess: pick.guess }); },
  };
  let over = false;
  const fail = (msg) => { over = true; screen(HOME, `<div class="mid ctr"><h2>${esc(msg)}</h2></div><button class="btn y" data-do="quit">Back to the games</button>`); on({ quit: () => { location.hash = ''; }, how: () => how(HOME) }); };
  screen(HOME, '<div class="mid ctr"><h2>Finding your table…</h2></div>'); on(acts);
  if (start || resume) { const room = resume || G.newRoom(code, me, name); T = hostTable(room, me, show, pretend); T.start(); } else { store.set('seat', { at: Date.now(), code, name }); T = guestTable(code, me, name, show, fail); }
}
