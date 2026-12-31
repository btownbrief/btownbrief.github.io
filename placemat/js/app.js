import { $, esc, on, leaveScreen, closeSheet, sheet, store } from './ui.js';
import { SOLO, ONE, EVERY, ART, byId } from './games.js';
import * as solo from './solo.js';
import { stories } from './news.js';
import { table, canConnect, newCode } from './party.js';

const CODE = /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/;
const card = (g) => `<button class="game" data-do="open" data-v="${g.id}" style="--g:${g.bg};--on:${g.on || '#fff'}"><div class="ic">${g.ic}</div><div><b>${g.name}</b><span>${esc(g.line)}</span><small>${g.meta}</small></div></button>`;
let lead = null;

async function home() {
  const again = store.get('host'), seat = store.get('seat'), recent = (x) => x && Date.now() - x.at < 3 * 36e5;
  $('#app').innerHTML = `<div class="table"><div class="mat">
    <header class="top"><h1>Placemat</h1><p>Games for the table, whether you go way back or just met</p>${ART}
      ${canConnect ? `<form class="join" data-do="join"><input id="cd" name="c" maxlength="4" placeholder="Got a table code?" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Table code"><button class="btn" style="width:auto">Join</button></form>` : ''}
      ${canConnect && recent(again) ? `<button class="btn y" data-do="resume" style="max-width:440px;margin:6px auto 0">Back to your table, ${again.room.code}</button>` : canConnect && recent(seat) ? `<button class="btn y" data-do="rejoin" style="max-width:440px;margin:6px auto 0">Back to table ${esc(seat.code)}</button>` : ''}
    </header>
    <button class="hear" data-do="hear" id="hr" hidden></button>
    <section class="sec"><h2>Everybody grab your phone</h2><p>One person starts a table. Everyone else scans the code. Nothing to download.</p><div class="games">${EVERY.map(card).join('')}</div>
      <button class="btn" data-do="table" style="margin-top:14px">Start a table</button></section>
    <section class="sec"><h2>One phone, pass it around</h2><p>Nobody else needs to take theirs out.</p><div class="games">${ONE.map(card).join('')}</div></section>
    <p class="foot" id="ft">Made in Burlington by the Btown Brief.</p></div></div>`;
  on({
    open: (id) => { if (SOLO.some((g) => g.id === id)) location.hash = id; else multi(byId(id)); },
    hear: () => { location.hash = 'hear'; }, table: () => multi(null),
    join: (f) => { const c = String(f.get('c')).toUpperCase(); if (CODE.test(c)) location.hash = c; else { const i = $('#cd'); i.value = ''; i.placeholder = 'Four letters, like BRKT'; i.focus(); } },
    resume: () => { resume = again.room; location.hash = again.room.code; }, rejoin: () => { location.hash = seat.code; },
  });
  if (!ONE.some((g) => g.id === 'hear')) return;
  const n = await stories(); const el = $('#hr'); if (!el || !n.list.length) return;
  lead = n.list[Math.floor(Math.random() * n.list.length)];
  el.innerHTML = `<h2>Did you hear?</h2><p>${esc(lead.fact)}</p><p>${esc(lead.ask)}</p><span class="btn">More to talk about</span>`; el.hidden = false;
}
let resume = null, hosting = null;

const askName = (title, go) => { sheet(`<h2>${title}</h2><input class="field" id="who" maxlength="12" placeholder="Your name" value="${esc(store.get('me', ''))}" autocomplete="given-name" autocapitalize="words" aria-label="Your name"><button class="btn y" data-do="ok">Let's go</button>`, { ok, close: () => { location.hash = ''; closeSheet(); } }); const i = $('#who'); function ok() { const n = i.value.trim(); if (!n) return i.focus(); go(n); } i.onkeydown = (e) => { if (e.key === 'Enter') ok(); }; i.focus(); };

function multi(g) {
  const real = () => askName('What do people call you?', (name) => { hosting = { code: newCode(), name }; location.hash = hosting.code; });
  if (g || !canConnect) {
    sheet(`<h2>${g ? g.name : 'Start a table'}</h2>${g ? `<ol>${g.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>` : ''}${canConnect ? '<button class="btn y" data-do="real">Start a table</button>' : '<p>Joining from other phones turns on once Placemat has its own web address. Until then you can try every game against three pretend friends.</p>'}<button class="btn ${canConnect ? 'o' : 'y'}" data-do="fake">Try it with pretend friends</button><button class="btn o" data-do="close">Back</button>`, { real, fake: () => { hosting = { code: 'TEST', name: store.get('me', 'You') || 'You', pretend: true }; location.hash = 'practice'; }, close: undefined });
  } else real();
}

function route() {
  const h = location.hash.slice(1), up = h.toUpperCase(); leaveScreen();
  document.body.style.background = '';
  if (h === 'hear') return solo.hear(lead && (lead.fact || lead.ask));
  if (SOLO.some((g) => g.id === h)) return solo[h]();
  if (h === 'practice') { const o = hosting || { code: 'TEST', name: 'You', pretend: true }; hosting = null; return table({ ...o, start: true, pretend: true }); }
  if (CODE.test(up) && canConnect) {
    if (hosting) { const o = hosting; hosting = null; return table({ ...o, start: true }); }
    const mine = resume || (store.get('host')?.room?.code === up ? store.get('host').room : null); resume = null;
    if (mine) return table({ code: up, name: store.get('me', 'Host'), resume: mine });
    const seat = store.get('seat'); if (seat?.code === up) return table({ code: up, name: seat.name });
    home(); return askName(`Joining table ${up}`, (name) => { leaveScreen(); table({ code: up, name }); });
  }
  home();
}
addEventListener('hashchange', route);
route();
