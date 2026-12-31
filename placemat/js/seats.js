// The table map: tap where everybody's sitting, then spin. Games borrow it with pickSomebody().
import { $, esc, on, onLeave, screen, sheet, closeSheet, store, how, buzz, draw, stayAwake, sleepOk, CRAYON } from './ui.js';
import * as D from './decks.js';
import { byId } from './games.js';
import * as S from './spin.js';
import * as F from './grab.js';

const COLOR = ['Red', 'Blue', 'Green', 'Orange', 'Purple', 'Pink', 'Teal', 'Brown', 'Gold', 'Navy'], MAX = 10;
const load = () => { const t = store.get('table-map', null); return t && Array.isArray(t.seats) ? t : { seats: [], st: {}, how: 'turns' }; };
let T = load(), arrow = 0;
const save = () => store.set('table-map', T);
export const label = (s) => s.n || COLOR[s.c];
export const seats = () => T.seats;
export const seatNames = () => T.seats.map((s) => s.n).filter(Boolean);
const by = (id) => T.seats.find((s) => s.id === id);
const pos = (a, r = 40) => { const t = (a - 90) * Math.PI / 180; return `left:${(50 + r * Math.cos(t)).toFixed(2)}%;top:${(50 + r * Math.sin(t)).toFixed(2)}%`; };
const scored = () => T.seats.some((s) => s.s);

const mapHtml = (hub = 'Spin', lit = []) => `<div class="tmap" id="tm"><div class="top2"></div><div class="arw" id="ar" style="transform:rotate(${arrow}deg)"><svg viewBox="15 15 70 70" aria-hidden="true"><path d="M50 12L62 34H55V66H45V34H38z" fill="#ffc61a" stroke="#1d2140" stroke-width="2.600" stroke-linejoin="round"/></svg></div>${hub ? `<button class="hub" data-do="spin" ${T.seats.length < 2 ? 'disabled' : ''}>${hub}</button>` : '<span class="hub"></span>'}${T.seats.map((s) => `<button class="dot${lit.includes(s.id) ? ' lit' : ''}" data-id="${s.id}" style="${pos(s.a)};--c:${CRAYON[s.c]}" aria-label="${esc(label(s))}${s.s ? `, ${s.s} points` : ''}">${s.n ? esc(s.n.slice(0, 6)) : ''}${scored() ? `<em>${s.s || 0}</em>` : ''}</button>`).join('')}</div>`;

const add = (a) => {
  if (T.seats.length >= MAX) return;
  const c = CRAYON.findIndex((_, i) => !T.seats.some((s) => s.c === i));
  T.seats.push({ id: 's' + Date.now().toString(36) + c, n: '', c, a: S.norm(a), s: 0 }); save(); buzz(20);
};
// Tap a gap to add somebody. Drag a dot to move it. Drag anywhere else to turn the whole map when the phone's been moved.
function wire(redraw, edit, tap) {
  const person = (id) => (tap ? tap(id) : openPerson(id, redraw));
  const m = $('#tm'); if (!m) return; let d = null;
  const at = (e) => { const r = m.getBoundingClientRect(); return S.norm(Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI); };
  m.onpointerdown = (e) => { if (e.target.closest('.hub')) return; const id = e.target.closest('.dot')?.dataset.id; d = { id, a: at(e), x: e.clientX, y: e.clientY, was: T.seats.map((s) => s.a), arr: arrow, moved: false }; try { m.setPointerCapture(e.pointerId); } catch { /* old browser */ } };
  m.onpointermove = (e) => {
    if (!d) return; if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; d.moved = true;
    const by = at(e) - d.a; T.seats.forEach((s, i) => { if (!d.id || s.id === d.id) s.a = S.norm(d.was[i] + by); });
    if (!d.id) { arrow = d.arr + by; $('#ar').style.transform = `rotate(${arrow}deg)`; }
    m.querySelectorAll('.dot').forEach((el) => { const s = T.seats.find((x) => x.id === el.dataset.id), [l, t] = pos(s.a).split(';'); el.style.left = l.slice(5); el.style.top = t.slice(4); });
  };
  m.onpointerup = (e) => { const was = d; d = null; if (!was) return; if (was.moved) return save(); if (was.id) return person(was.id); if (edit) { add(at(e)); redraw(); } };
  m.onpointercancel = () => { d = null; save(); };
  m.querySelectorAll('.dot').forEach((el) => { el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); person(el.dataset.id); } }; });
}
function openPerson(id, redraw) {
  const s = by(id); if (!s) return;
  const keep = () => { const i = $('#pn'); if (i) s.n = i.value.trim().slice(0, 12); save(); };
  const done = () => { keep(); closeSheet(); redraw(); };
  sheet(`<h2><i class="blob" style="--c:${CRAYON[s.c]}"></i>${s.n ? esc(s.n) : 'Who\'s this?'}</h2><input class="field" id="pn" maxlength="12" placeholder="Name, if you like" value="${esc(s.n)}" autocomplete="off" autocapitalize="words" aria-label="Name"><p><b>Score</b></p><div class="step"><button data-do="less" aria-label="Take a point away">−</button><b id="ps" aria-live="polite">${s.s || 0}</b><button data-do="more" aria-label="Give a point">+</button></div><button class="btn y" data-do="close">Done</button><button class="btn o" data-do="gone">Take them off the map</button>`, {
    less: () => { s.s = Math.max(0, (s.s || 0) - 1); $('#ps').textContent = s.s; }, more: () => { s.s = (s.s || 0) + 1; $('#ps').textContent = s.s; },
    gone: () => { T.seats = T.seats.filter((x) => x.id !== id); save(); closeSheet(); redraw(); }, close: done,
  });
  $('#pn').onkeydown = (e) => { if (e.key === 'Enter') done(); };
}

let timer = null, going = false;
function send(s, then) { // the person is already chosen; this is just the show
  going = true; const el = $('#ar'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, from = arrow, ms = calm ? 300 : 2100;
  arrow = S.turnTo(arrow, S.landing(T.seats, s), calm ? 0 : 4);
  el.style.transform = `rotate(${arrow}deg)`; el.animate?.([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${arrow}deg)` }], { duration: ms, easing: 'cubic-bezier(.12,.62,.12,1)' });
  buzz(calm ? 30 : [15, 70, 15, 90, 15, 130, 15, 190, 15, 260]);
  timer = setTimeout(() => { going = false; arrow = S.norm(arrow); buzz([60, 50, 160]); T.st = S.noted(T.seats, T.st, s); save(); then(s); }, ms + 80);
}
const tidy = () => { clearTimeout(timer); going = false; };

function setup(g, a, next) {
  const show = () => {
    const n = T.seats.length;
    screen(g, `<h2>${n ? 'Tap where everybody\'s sitting' : 'Put the phone in the middle. Tap where you\'re sitting.'}</h2><p class="lead">${n < 2 ? 'One dot for each person.' : 'Tap a dot to add a name. Drag it to move it.'}</p>${mapHtml(null)}<div class="mid"></div><button class="btn y" data-do="done" ${n < 2 ? 'disabled' : ''}>${n < 2 ? (n ? 'Add one more' : 'Add at least two') : `That's all ${n} of us`}</button><button class="btn o" data-do="more" ${n >= MAX ? 'disabled' : ''}>Add a person</button>${n > 2 ? '<button class="link" data-do="clear">Clear the table</button>' : ''}`);
    on({ ...a, done: next, more: () => { add(S.roomiest(T.seats)); show(); }, clear: () => { T = { seats: [], st: {}, how: T.how }; arrow = 0; save(); show(); } });
    wire(show, true);
  };
  show();
}

// Other games call this: point at one or more real people, then carry on.
export function pickSomebody(g, a, { count = 1, title, say, go = 'Carry on', only = null }, then) {
  onLeave(tidy); const need = Math.max(2, count);
  const start = () => {
    const got = [];
    const show = () => {
      const all = got.length === count, names = got.map((s) => esc(label(s)));
      screen(g, `<h2 class="${all ? 'pop' : ''}">${all ? say(names) : title}</h2>${mapHtml(null, got.map((s) => s.id))}<div class="mid"></div>${all ? `<button class="btn y" data-do="go">${go}</button>` : ''}<button class="link" data-do="fix">Somebody's in the wrong spot</button>`);
      on({ ...a, go: () => then(got.map(label)), fix: () => { tidy(); setup(g, a, start); } }); if (all) wire(show, false);
    };
    const turn = () => { show(); if (got.length < count) timer = setTimeout(() => send(only ? by(only) : S.choose(T.seats, 'any', T.st, Math.random, got.map((s) => s.id)), (s) => { got.push(s); turn(); }), got.length ? 500 : 250); };
    turn();
  };
  if (T.seats.length < need) setup(g, a, start); else start();
}
export const seatNamed = (n) => T.seats.find((s) => s.n && s.n.toLowerCase() === String(n).toLowerCase());

/* ---------- Spin the Table ---------- */
const HOW = [['any', 'Anybody'], ['turns', 'No repeats'], ['next', 'Go around']];
export function spin() {
  const g = byId('spin'), a = { quit: () => { location.hash = ''; }, how: () => how(g) }; onLeave(tidy);
  const foot = '<button class="link" data-do="edit">Add or move people</button><button class="link" data-do="menu">Play it another way</button><p class="hint ctr">Phone got moved? Drag the map until the dots line up.</p>';
  const menu = () => {
    screen(g, `<h2>What are we spinning for?</h2><div class="stack"><button class="opt truth" data-do="kind" data-v="mind">Read My Mind<small>Somebody secretly picks one of two things. Can the rest of you tell which?</small></button><button class="opt" data-do="kind" data-v="ask">Answer Me This<small>A question for whoever it lands on. Good for getting to know people.</small></button><button class="opt" data-do="kind" data-v="flash">Breaking News<small>Two people each say a word. Then somebody reads the news.</small></button></div><div class="mid"></div><button class="link" data-do="edit">Add or move people</button>`);
    on({ ...a, kind: (k) => ({ mind, ask, flash })[k](), edit: () => setup(g, a, menu) });
  };
  // A round with the map on screen: spin for some people, then hand over to the card.
  const wheel = (top, line, count, then, again) => {
    const got = [];
    const show = (busy) => {
      screen(g, `<p class="lead">${top}</p><h2>${busy ? 'Round and round…' : 'Tap the middle to spin'}</h2>${mapHtml('Spin', got.map((s) => s.id))}<p class="lead ctr">${line}</p><div class="mid"></div>${busy ? '' : foot}`);
      on({ ...a, spin: go, edit: () => setup(g, a, again), menu }); if (busy) $('#tm').style.pointerEvents = 'none'; else wire(() => show(false), false);
    };
    const go = () => {
      if (going || T.seats.length < 2) return; show(true);
      const next = () => send(S.choose(T.seats, got.length ? 'any' : 'turns', T.st, Math.random, got.map((s) => s.id)), (s) => { got.push(s); show(true); timer = setTimeout(got.length < count ? next : () => then(...got), 650); }); next();
    };
    show(false);
  };

  const mind = () => {
    let n = 0, hits = 0; const N = Math.max(6, Math.min(10, T.seats.length));
    const round = () => wheel(`${n + 1} of ${N}${n ? `. You've read ${hits} right` : ''}`, 'Whose mind are we reading?', 1, card, round);
    const card = (s) => {
      const [q, x, y] = draw('mind', D.MIND, (z) => z[0]), w = esc(label(s));
      screen(g, `<h2 class="pop">${w}, pick one. Don't say it!</h2><p class="say">${esc(q)}</p><div class="stack"><div class="opt pick1"><b>1</b>${esc(x)}</div><div class="opt pick1"><b>2</b>${esc(y)}</div></div><p class="lead">Everybody else, guess what ${w} picked. <b>On three, all of you hold up one finger or two.</b></p><div class="mid"></div><div class="two"><button class="btn y" data-do="yes">Most of us got it</button><button class="btn w" data-do="no">Most of us missed</button></div><div class="two"><button class="link" data-do="swap">Different one</button><button class="link" data-do="pass">Pass, spin again</button></div>`);
      on({ ...a, yes: () => { hits++; done(); }, no: done, swap: () => card(s), pass: round });
    };
    const done = () => { buzz(40); if (++n < N) round(); else end(); };
    const end = () => {
      screen(g, `<div class="mid ctr"><p class="lead">You read</p><p class="count pop">${hits}</p><h2>out of ${N} minds. ${hits === N ? 'That\'s a little scary.' : hits > N * .6 ? 'You people know each other.' : hits > N * .3 ? 'About as good as a coin.' : 'Wonderfully mysterious, all of you.'}</h2></div><button class="btn y" data-do="again">Go again</button><button class="btn o" data-do="menu">Play it another way</button>`);
      on({ ...a, again: mind, menu });
    };
    round();
  };

  const flash = () => {
    const round = () => wheel('Breaking News', 'It picks two people.', 2, card, round);
    const card = (p1, p2) => {
      const [c1, e1, c2, e2, story] = draw('flash', D.FLASH, (z) => z[4]), n1 = esc(label(p1)), n2 = esc(label(p2));
      const show = (help) => {
        screen(g, `<h2 class="pop">Say these out loud</h2><div class="stack"><div class="opt"><small>${n1}</small>${esc(c1)}${help ? `<small>Like: ${esc(e1)}</small>` : ''}</div><div class="opt"><small>${n2}</small>${esc(c2)}${help ? `<small>Like: ${esc(e2)}</small>` : ''}</div></div><p class="lead">Remember both words. You'll need them for the news.</p><div class="mid"></div><button class="btn y" data-do="read">Read the news</button>${help ? '' : '<button class="link" data-do="help">Need ideas?</button>'}`);
        on({ ...a, help: () => show(true), read });
      };
      const read = () => {
        const fill = (t) => esc(t).replace('{1}', `<span class="fill"><i></i><small>${n1}</small></span>`).replace('{2}', `<span class="fill"><i></i><small>${n2}</small></span>`);
        screen(g, `<p class="lead">Read it in your best news voice. Put the words in.</p><div class="paper flash pop"><b>Breaking News</b><p>${fill(story)}</p></div><p class="lead">${n1} said ${esc(c1.toLowerCase())}. ${n2} said ${esc(c2.toLowerCase())}.</p><div class="mid"></div><button class="btn y" data-do="go">Next story</button><button class="link" data-do="menu">Play it another way</button>`);
        on({ ...a, go: round, menu });
      };
      show(false);
    };
    round();
  };

  const ask = () => {
    let who = null, q = '', beat = false;
    const next = () => draw('spin-q', D.SPIN);
    const show = (busy) => {
      const s = who && by(who); if (!s) who = null;
      screen(g, `<h2 class="${s ? 'pop' : ''}">${busy ? 'Round and round…' : beat ? 'Who can beat that?' : s ? `${esc(label(s))}!` : 'Tap the middle to spin'}</h2>${mapHtml('Spin', s ? [s.id] : [])}${beat ? `<p class="paper lead"><span>${esc(q)}</span></p><p class="lead"><b>Got a better one? Tell it.</b> Then tap the dot of whoever told the best one.</p><button class="link" data-do="nobeat">Skip the point</button>` : s ? `<p class="paper lead pop"><span>${esc(q)}</span></p><div class="two"><button class="btn w" data-do="swap">Different question</button><button class="btn w" data-do="beat">Who can beat that?</button></div>` : '<p class="lead ctr">It points at a real person. Everybody has the same chance.</p>'}<div class="mid"></div><div class="seg" role="group" aria-label="Who can it land on?">${HOW.map(([k, t]) => `<button data-do="mode" data-v="${k}" aria-pressed="${T.how === k}">${t}</button>`).join('')}</div>${foot}`);
      on({ ...a, spin: go, menu: () => { if (!going) menu(); }, swap: () => { q = next(); show(); }, beat: () => { beat = true; show(); }, nobeat: () => { beat = false; who = null; show(); }, mode: (k) => { if (going) return; T.how = k; save(); show(); }, edit: () => { if (!going) { who = null; setup(g, a, () => show()); } } });
      wire(() => show(), false, beat && ((id) => { const w = by(id); if (!w) return; w.s = (w.s || 0) + 1; save(); buzz(40); beat = false; who = null; show(); }));
    };
    const go = () => {
      if (going || T.seats.length < 2) return; who = null; beat = false; show(true); $('#tm').style.pointerEvents = 'none';
      send(S.choose(T.seats, T.how, T.st), (s) => { who = s.id; q = next(); show(); });
    };
    show();
  };
  if (T.seats.length < 2) setup(g, a, menu); else menu();
}

/* ---------- Grab and Go ---------- */
export function grab() {
  const g = byId('grab'), BEAT = 4000, a = { quit: () => { location.hash = ''; }, how: () => { pause(); how(g); } };
  let n = 0, bank = {}, run = null, clock = null, due = 0, left = 0, live = false; stayAwake();
  const stop = () => { clearTimeout(clock); clock = null; };
  const hide = () => { if (document.visibilityState !== 'visible') pause(); }; document.addEventListener('visibilitychange', hide);
  onLeave(() => { stop(); sleepOk(); document.removeEventListener('visibilitychange', hide); });
  const map = (mid) => `<div class="tmap grab" id="tm"><div class="top2"></div><div class="mid2" id="md">${mid}</div>${T.seats.map((s) => { const inn = run?.in.includes(s.id), lost = run?.lost?.includes(s.id); return `<button class="dot ${run && !inn ? 'gone' : ''} ${lost ? 'lost' : ''}" data-id="${s.id}" style="${pos(s.a, 41)};--c:${CRAYON[s.c]}" aria-label="${esc(label(s))}, ${bank[s.id] || 0} saved${inn ? `, holding ${run.hold[s.id]}` : ''}"><b>${run && inn && !run.over ? run.hold[s.id] : bank[s.id] || 0}</b><small>${esc(s.n.slice(0, 7) || (run && inn && !run.over ? 'holding' : 'saved'))}</small></button>`; }).join('')}</div>`;
  const seen = () => `<div class="chips seen">${run.seen.length ? run.seen.map((t) => `<span class="chip">${F.THIEF[t][0]} One more ${F.THIEF[t][1] === 'ants' ? 'round of ants' : F.THIEF[t][1]} and it's over</span>`).join('') : '<span class="lead">No thieves yet.</span>'}</div>`;
  const face = () => { const c = run.card; return c > 0 ? `<i>🍟</i><b>+${run.each}</b><small>each</small>` : `<i>${F.THIEF[-1 - c][0]}</i><small>${run.bust ? 'Again!' : 'Uh-oh'}</small>`; };
  const wait = (ms) => { stop(); left = ms; due = Date.now() + ms; clock = setTimeout(step, ms); };
  const step = () => { live = false; F.flip(run); buzz(run.bust ? [300, 100, 300] : run.card > 0 ? 30 : [60, 60, 60]); if (run.over) return over(); draw1(); wait(BEAT); };
  const draw1 = () => {
    live = true;
    screen(g, `<p class="lead">Run ${n + 1} of ${F.RUNS}. Tap your spot to run off with your fries.</p>${map(face())}<div class="fuse"><i style="animation-duration:${BEAT}ms"></i></div>${seen()}<div class="mid"></div><button class="link" data-do="pause">Pause</button>`);
    on({ ...a, pause }); tapOut();
  };
  const tapOut = () => { document.querySelectorAll('#tm .dot').forEach((el) => { el.onpointerdown = (e) => { e.preventDefault(); out(el); }; el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); out(el); } }; }); };
  const out = (el) => { // fast and in place, so several people can grab at the same moment
    if (!live || !F.leaveRun(run, el.dataset.id, bank)) return; buzz(50); el.classList.add('gone'); $('b', el).textContent = bank[el.dataset.id]; if ($('small', el).textContent === 'holding') $('small', el).textContent = 'saved'; if (run.over) { stop(); live = false; clock = setTimeout(over, 700); }
  };
  function pause() {
    if (!live || !clock) return; stop(); live = false; left = Math.max(800, due - Date.now());
    $('.fuse i')?.style.setProperty('animation-play-state', 'paused'); const b = $('[data-do=pause]'); if (b) { b.dataset.do = 'on'; b.className = 'btn y'; b.textContent = 'Keep going'; }
    on({ ...a, on: () => { draw1(); const f = $('.fuse i'); if (f) f.style.animationDelay = `-${BEAT - left}ms`; wait(left); } });
  }
  const over = () => {
    stop(); live = false; n++; const last = n >= F.RUNS, t = run.bust ? F.THIEF[-1 - run.card] : null, w = run.lost || [];
    const msg = run.bust ? `${t[0]} ${t[1] === 'ants' ? 'More ants' : `Another ${t[1]}`}! ${w.length === T.seats.length ? 'Nobody got out.' : `${w.map((i) => esc(label(by(i)))).join(', ')} lost everything.`}` : 'Everybody got away with it.';
    if (last) return end(msg);
    screen(g, `<h2 class="pop">${msg}</h2>${map(run.bust ? `<i>${t[0]}</i>` : '<i>🍟</i>')}<p class="lead ctr">Fries you've saved. ${F.RUNS - n} ${F.RUNS - n === 1 ? 'run' : 'runs'} left.</p><div class="mid"></div><button class="btn y" data-do="go">Everybody back in</button>`); on({ ...a, go: begin });
  };
  const end = (msg) => {
    const l = [...T.seats].sort((x, y) => (bank[y.id] || 0) - (bank[x.id] || 0)), top = bank[l[0].id] || 0, w = l.filter((s) => (bank[s.id] || 0) === top);
    screen(g, `<p class="lead">${msg}</p><h2 class="pop">${top ? `${w.map((s) => esc(label(s))).join(' and ')} ${w.length > 1 ? 'tie' : 'wins'} with ${top} fries!` : 'Zero fries. The thieves win.'}</h2><div class="score">${l.map((s) => `<div><i style="--c:${CRAYON[s.c]}"></i>${esc(label(s))}<em>${bank[s.id] || 0}</em></div>`).join('')}</div><div class="mid"></div><button class="btn y" data-do="again">One more game</button><button class="link" data-do="edit">Add or move people</button>`);
    on({ ...a, again: fresh, edit: () => setup(g, a, fresh) });
  };
  const begin = () => { run = F.newRun(T.seats.map((s) => s.id)); step(); };
  const fresh = () => {
    n = 0; bank = {}; run = null;
    screen(g, `<h2>Phone in the middle</h2>${map('<i>🍟</i>')}<p class="lead">Fries keep coming, split between whoever's still in. Tap your spot to run off with yours. Same thief twice? Whoever's still in loses theirs.</p><div class="mid"></div><button class="btn y" data-do="go">Start the fries</button><button class="link" data-do="edit">Add or move people</button>`);
    on({ ...a, go: begin, edit: () => setup(g, a, fresh) });
  };
  if (T.seats.length < 2) setup(g, a, fresh); else fresh();
}
