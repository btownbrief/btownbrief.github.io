// The table map: tap where everybody's sitting, then spin. Games borrow it with pickSomebody().
import { $, esc, on, onLeave, screen, sheet, closeSheet, store, how, buzz, draw, CRAYON } from './ui.js';
import * as D from './decks.js';
import { byId } from './games.js';
import * as S from './spin.js';

const COLOR = ['Red', 'Blue', 'Green', 'Orange', 'Purple', 'Pink', 'Teal', 'Brown', 'Gold', 'Navy'], MAX = 10;
const load = () => { const t = store.get('table-map', null); return t && Array.isArray(t.seats) ? t : { seats: [], st: {}, how: 'any' }; };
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
function wire(redraw, edit) {
  const m = $('#tm'); if (!m) return; let d = null;
  const at = (e) => { const r = m.getBoundingClientRect(); return S.norm(Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 180 / Math.PI); };
  m.onpointerdown = (e) => { if (e.target.closest('.hub')) return; const id = e.target.closest('.dot')?.dataset.id; d = { id, a: at(e), x: e.clientX, y: e.clientY, was: T.seats.map((s) => s.a), arr: arrow, moved: false }; try { m.setPointerCapture(e.pointerId); } catch { /* old browser */ } };
  m.onpointermove = (e) => {
    if (!d) return; if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) return; d.moved = true;
    const by = at(e) - d.a; T.seats.forEach((s, i) => { if (!d.id || s.id === d.id) s.a = S.norm(d.was[i] + by); });
    if (!d.id) { arrow = d.arr + by; $('#ar').style.transform = `rotate(${arrow}deg)`; }
    m.querySelectorAll('.dot').forEach((el) => { const s = T.seats.find((x) => x.id === el.dataset.id), [l, t] = pos(s.a).split(';'); el.style.left = l.slice(5); el.style.top = t.slice(4); });
  };
  m.onpointerup = (e) => { const was = d; d = null; if (!was) return; if (was.moved) return save(); if (was.id) return person(was.id, redraw); if (edit) { add(at(e)); redraw(); } };
  m.onpointercancel = () => { d = null; save(); };
  m.querySelectorAll('.dot').forEach((el) => { el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); person(el.dataset.id, redraw); } }; });
}
function person(id, redraw) {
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
  going = true; const el = $('#ar'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, from = arrow, ms = calm ? 300 : 3400;
  arrow = S.turnTo(arrow, S.landing(T.seats, s), calm ? 0 : 5);
  el.style.transform = `rotate(${arrow}deg)`; el.animate?.([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${arrow}deg)` }], { duration: ms, easing: 'cubic-bezier(.12,.62,.12,1)' });
  buzz(calm ? 30 : [15, 90, 15, 120, 15, 170, 15, 240, 15, 330]);
  timer = setTimeout(() => { going = false; arrow = S.norm(arrow); buzz([60, 50, 160]); T.st = S.noted(T.seats, T.st, s); save(); then(s); }, ms + 80);
}
const tidy = () => { clearTimeout(timer); going = false; };

function setup(g, a, next) {
  const show = () => {
    const n = T.seats.length;
    screen(g, `<h2>${n ? 'Tap where everybody\'s sitting' : 'Put the phone in the middle. Tap where you\'re sitting.'}</h2><p class="lead">${n < 2 ? 'One dot for each person.' : 'Tap a dot to add a name. Drag it to move it.'}</p>${mapHtml(null)}<div class="mid"></div><button class="btn y" data-do="done" ${n < 2 ? 'disabled' : ''}>${n < 2 ? 'Add at least two' : `That's all ${n} of us`}</button><button class="btn o" data-do="more" ${n >= MAX ? 'disabled' : ''}>Add a person</button>${n > 2 ? '<button class="link" data-do="clear">Clear the table</button>' : ''}`);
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
  const g = byId('spin'), a = { quit: () => { location.hash = ''; }, how: () => how(g) }; onLeave(tidy); let who = null, q = '';
  const show = () => {
    const s = who && by(who); if (!s) who = null;
    screen(g, `<h2 class="${s ? 'pop' : ''}">${s ? `${esc(label(s))}!` : 'Tap the middle to spin'}</h2>${mapHtml('Spin', s ? [s.id] : [])}${s ? `<p class="paper lead pop"><span>${esc(q)}</span></p><div class="two"><button class="btn w" data-do="swap">Different question</button><button class="btn w" data-do="point">Give a point</button></div>` : '<p class="lead ctr">It points at a real person. Everybody has the same chance.</p>'}<div class="mid"></div><div class="seg" role="group" aria-label="Who can it land on?">${HOW.map(([k, t]) => `<button data-do="mode" data-v="${k}" aria-pressed="${T.how === k}">${t}</button>`).join('')}</div><button class="link" data-do="edit">Add or move people</button><p class="hint ctr">Phone got moved? Drag the map until the dots line up.</p>`);
    on({ ...a, spin: go, swap: () => { q = ask(); show(); }, point: () => { s.s = (s.s || 0) + 1; save(); buzz(40); show(); }, mode: (k) => { if (going) return; T.how = k; T.st = { last: T.st.last, lastA: T.st.lastA }; save(); show(); }, edit: () => { if (!going) { who = null; setup(g, a, show); } } });
    wire(show, false);
  };
  const ask = () => draw('spin-q', D.SPIN);
  const go = () => {
    if (going || T.seats.length < 2) return; who = null; show(); $('#tm').style.pointerEvents = 'none';
    send(S.choose(T.seats, T.how, T.st), (s) => { who = s.id; q = ask(); show(); });
  };
  if (T.seats.length < 2) setup(g, a, show); else show();
}
