// The one-phone games. Each export starts a game and owns the screen until you leave.
import { $, esc, on, onLeave, screen, store, how, buzz, stayAwake, sleepOk, draw, CRAYON } from './ui.js';
import * as D from './decks.js';
import { byId } from './games.js';
import { stories, DECKS } from './news.js';

const home = () => { location.hash = ''; };
const base = (g, a) => on({ quit: home, how: () => how(g), ...a });
const names = () => store.get('names', []);

// "Who's playing?" is asked once and remembered for the next game.
function roster(g, min, max, go) {
  let list = names().slice(0, max);
  const show = (focus) => {
    screen(g, `<h2>Who's playing?</h2>
      <div class="chips">${list.map((n, i) => `<button class="chip" data-do="drop" data-v="${i}" aria-label="Remove ${esc(n)}"><i style="--c:${CRAYON[i % 10]}"></i>${esc(n)} ×</button>`).join('') || '<p class="lead">Add everybody at the table.</p>'}</div>
      <form data-do="add" class="row"><input class="field" name="n" id="nm" maxlength="12" placeholder="Name" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Name"><button class="btn w">Add</button></form>
      <div class="mid"></div>${list.length < min ? `<p class="lead ctr">You need at least ${min}.</p>` : ''}<button class="btn" data-do="go" ${list.length < min ? 'disabled' : ''}>That's everyone</button>`);
    if (focus) $('#nm').focus();
  };
  base(g, {
    add: (f) => { const n = String(f.get('n')).trim().slice(0, 12); if (n && list.length < max && !list.some((x) => x.toLowerCase() === n.toLowerCase())) list.push(n); show(true); },
    drop: (i) => { list.splice(+i, 1); show(); },
    go: () => { const typed = $('#nm').value.trim().slice(0, 12); if (typed && list.length < max && !list.some((x) => x.toLowerCase() === typed.toLowerCase())) list.push(typed); store.set('names', list); go(list); },
  });
  show();
}
const board = (score, unit = '') => `<div class="score">${Object.entries(score).sort((a, b) => b[1] - a[1]).map(([n, s]) => `<div><i style="--c:${CRAYON[names().indexOf(n) % 10] || CRAYON[0]}"></i>${esc(n)}<em>${s}${unit}</em></div>`).join('')}</div>`;

/* ---------- Forehead ---------- */
export function forehead() {
  const g = byId('forehead'); let tilt = false, stop = () => {};
  onLeave(() => { stop(); sleepOk(); $('.fore')?.remove(); });
  const pick = () => {
    screen(g, `<h2>Pick a deck</h2><div class="stack">${D.FOREHEAD.map((d, i) => `<button class="opt" data-do="deck" data-v="${i}">${esc(d.name)}<small>${esc(d.words.slice(0, 3).join(', '))}</small></button>`).join('')}</div>`);
    base(g, { deck: async (i) => { tilt = await askTilt(); ready(D.FOREHEAD[i]); } });
  };
  const ready = (deck) => {
    screen(g, `<div class="mid ctr"><h2>Hold it sideways on your forehead</h2><p class="lead">${tilt ? 'Tip the screen down toward the table when you get it. Tip it up at the ceiling to pass.' : 'Have a friend tap the buttons for you.'}</p></div><button class="btn y" data-do="go">Start</button><button class="btn o" data-do="back">Different deck</button>`, deck.name);
    base(g, { go: () => play(deck), back: pick });
  };
  const play = (deck) => {
    stayAwake(); const res = []; let word = null, left = 60, phase = 'count', n = 3, armed = false, t = null, busy = 0;
    const f = document.createElement('div'); f.className = 'fore'; f.style.setProperty('--g', g.bg); document.body.append(f);
    f.innerHTML = '<div class="stage"><div class="t"><span id="ft"></span><button data-do="stop">Stop</button></div><div class="w" id="fw" aria-live="assertive"></div><div class="z"><button data-do="pass">Pass</button><button data-do="good">Got it</button></div></div>';
    const put = (s) => { const w = $('#fw'), long = Math.max(innerWidth, innerHeight), short = Math.min(innerWidth, innerHeight), big = Math.max(...s.split(' ').map((x) => x.length)); w.style.setProperty('--fs', `${Math.min((long - 50) / (big * .66), (short - 190) / (s.length > 12 && s.includes(' ') ? 2.3 : 1.1), 130)}px`); w.textContent = s; };
    const nextWord = () => { word = draw('fore-' + deck.name, deck.words); put(word); };
    const score = (ok) => { if (phase !== 'go' || Date.now() < busy) return; busy = Date.now() + 650; res.push([word, ok]); buzz(ok ? 60 : [30, 40, 30]); f.classList.add(ok ? 'good' : 'pass'); put(ok ? 'Yes!' : 'Pass'); setTimeout(() => { f.classList.remove('good', 'pass'); if (phase === 'go') nextWord(); }, 600); };
    const move = (e) => {
      if (e.beta == null) return; const z = Math.cos(e.beta * Math.PI / 180) * Math.cos(e.gamma * Math.PI / 180);
      if (Math.abs(z) < .4) armed = true; else if (armed && phase === 'go' && Math.abs(z) > .68) { armed = false; score(z < 0); }
    };
    const end = () => { stop(); f.remove(); sleepOk(); if (phase === 'go' && word && Date.now() >= busy) res.push([word, false]); phase = 'done'; buzz(400); done(deck, res); };
    let endAt = 0;
    const tick = () => {
      if (phase === 'count') { if (n === 0) { phase = 'go'; endAt = Date.now() + 60000; nextWord(); } else put(String(n--)); }
      if (phase === 'go') { left = Math.ceil((endAt - Date.now()) / 1000); $('#ft').textContent = Math.max(0, left); if (left <= 0) end(); else if (left <= 5) buzz(25); }
    };
    if (tilt) addEventListener('deviceorientation', move);
    t = setInterval(tick, 1000); stop = () => { clearInterval(t); removeEventListener('deviceorientation', move); stop = () => {}; };
    base(g, { good: () => score(true), pass: () => score(false), stop: end }); tick();
  };
  const done = (deck, res) => {
    const ok = res.filter((r) => r[1]).length;
    screen(g, `<div class="ctr"><p class="lead">You got</p><p class="count pop">${ok}</p></div><div class="chips" style="justify-content:center">${res.map(([w, y]) => `<span class="chip ${y ? '' : 'wait'}"><i style="--c:${y ? '#138a4e' : '#f57a1f'}"></i>${esc(w)}</span>`).join('')}</div><div class="mid"></div><button class="btn y" data-do="again">Next person, same deck</button><button class="btn o" data-do="back">Different deck</button>`, deck.name);
    base(g, { again: () => ready(deck), back: pick });
  };
  pick();
}
async function askTilt() {
  const E = globalThis.DeviceOrientationEvent; if (!E) return false;
  try { if (E.requestPermission && await E.requestPermission() !== 'granted') return false; } catch { return false; }
  return new Promise((ok) => { const h = (e) => { if (e.beta != null) fin(true); }; const fin = (v) => { clearTimeout(t); removeEventListener('deviceorientation', h); ok(v); }; const t = setTimeout(() => fin(false), 700); addEventListener('deviceorientation', h); });
}

/* ---------- Faker ---------- */
export function faker() {
  const g = byId('faker');
  roster(g, 3, 10, (ps) => {
    let deck = null;
    const pick = () => {
      screen(g, `<h2>What about?</h2><div class="stack">${['Surprise us', ...D.FAKER.map((d) => d.name)].map((n, i) => `<button class="opt" data-do="deck" data-v="${i - 1}">${esc(n)}</button>`).join('')}</div>`);
      base(g, { deck: (i) => { deck = +i; deal(); } });
    };
    const deal = () => {
      const d = D.FAKER[deck < 0 ? Math.floor(Math.random() * D.FAKER.length) : deck], word = draw('faker-' + d.name, d.words), who = Math.floor(Math.random() * ps.length);
      let i = 0;
      const pass = () => {
        screen(g, `<div class="mid ctr"><h2>Pass the phone to ${esc(ps[i])}</h2><p class="lead">Everyone else, look away.</p>
          <button class="hold" id="hold"><b class="disp" style="font-size:26px">Press and hold to peek</b></button></div><button class="btn y" data-do="ok" id="ok" disabled>${i < ps.length - 1 ? 'I\'ve got it. Hide it!' : 'Everyone\'s seen it'}</button>`);
        const h = $('#hold'), cover = h.innerHTML;
        const show = (e) => { e.preventDefault(); h.innerHTML = i === who ? `<b class="big">You're the faker!</b><span class="lead">It's from: ${esc(d.name)}</span>` : `<span class="lead">${esc(d.name)}</span><b class="big">${esc(word)}</b>`; $('#ok').disabled = false; };
        const hide = () => { h.innerHTML = cover; };
        h.onpointerdown = show; h.onpointerup = h.onpointercancel = h.onpointerleave = h.onblur = hide; h.oncontextmenu = (e) => e.preventDefault();
        h.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') show(e); }; h.onkeyup = hide;
        base(g, { ok: () => { if (++i < ps.length) pass(); else talk(); } });
      };
      const talk = () => {
        const first = ps[Math.floor(Math.random() * ps.length)];
        screen(g, `<div class="mid ctr"><h2>${esc(first)} goes first</h2><p class="lead">Go around the table. Say one word about it, then talk it over. When you're ready, everybody points on three.</p></div><button class="btn y" data-do="show">Who was the faker?</button>`);
        base(g, { show: () => end() });
      };
      const end = () => {
        screen(g, `<div class="mid ctr"><p class="lead">The faker was</p><p class="big pop">${esc(ps[who])}</p><p class="lead">Caught? They get one guess at the word before you look.</p><button class="btn w" data-do="word" id="wd">Show the word</button></div><button class="btn y" data-do="again">Play again</button><button class="btn o" data-do="back">Different topic</button>`);
        base(g, { word: () => { $('#wd').outerHTML = `<p class="paper big pop">${esc(word)}</p>`; }, again: deal, back: pick });
      };
      pass();
    };
    pick();
  });
}

/* ---------- Guess the President ---------- */
export function president() {
  const g = byId('president');
  roster(g, 2, 10, (ps) => {
    const score = Object.fromEntries(ps.map((p) => [p, 0]));
    const round = () => {
      const p = draw('pres', D.PRESIDENTS, (x) => x.who); let n = 1;
      const show = () => {
        screen(g, `<div class="row" style="align-items:end"><h2 style="flex:1">Who am I?</h2><p class="lead">${6 - n} point${n === 5 ? '' : 's'}</p></div><ol class="clues">${p.clues.slice(0, n).map((c) => `<li>${esc(c)}</li>`).join('')}</ol><div class="mid"></div>${n < 5 ? '<button class="btn w" data-do="more">Next clue</button>' : ''}<button class="btn" data-do="got">Show the answer</button>`);
        base(g, { more: () => { n++; show(); }, got: ans });
      };
      const ans = () => {
        screen(g, `<div class="mid ctr"><p class="lead">It's</p><p class="big pop">${esc(p.who)}</p><p class="lead">Who got it?</p><div class="chips">${ps.map((x, i) => `<button class="chip" data-do="win" data-v="${i}">${esc(x)}</button>`).join('')}<button class="chip" data-do="win" data-v="-1">Nobody</button></div></div>`);
        base(g, { win: (i) => { if (+i >= 0) score[ps[i]] += 6 - n; tally(); } });
      };
      const tally = () => { screen(g, `<h2>So far</h2>${board(score)}<div class="mid"></div><button class="btn y" data-do="go">Next president</button>`); base(g, { go: round }); };
      show();
    };
    round();
  });
}

/* ---------- Hot Potato ---------- */
export function hot() {
  const g = byId('hot'); let t = null; onLeave(() => { clearTimeout(t); sleepOk(); });
  roster(g, 3, 10, (ps) => {
    const spuds = Object.fromEntries(ps.map((p) => [p, 0]));
    const ready = () => { screen(g, `<div class="mid ctr"><h2>Who's starting?</h2><p class="lead">Describe the word. When somebody says it, tap and pass. Don't get caught holding the phone.</p></div><button class="btn" data-do="go">Go!</button>`); base(g, { go: play }); };
    const play = () => {
      stayAwake(); const len = 30000 + Math.random() * 40000, end = Date.now() + len;
      const word = () => {
        const w = draw('hot', D.HOT); const sp = Math.max(.25, (end - Date.now()) / len);
        screen(g, `<div class="mid ctr"><div class="paper tick" style="--sp:${sp}s"><p class="big">${esc(w)}</p></div></div><button class="btn" data-do="got" style="min-height:120px;font-size:30px">Got it! Pass it</button><button class="btn o" data-do="skip">Too hard, skip</button>`);
        base(g, { got: () => { buzz(30); word(); }, skip: word });
      };
      word(); t = setTimeout(boom, len);
    };
    const boom = () => {
      buzz([300, 80, 300]); sleepOk();
      screen(g, `<div class="mid ctr"><p class="count pop" style="font-size:86px">Time's up!</p><p class="lead">Who's holding the phone?</p><div class="chips">${ps.map((x, i) => `<button class="chip" data-do="who" data-v="${i}">${esc(x)}</button>`).join('')}</div></div>`);
      base(g, { who: (i) => { spuds[ps[i]]++; screen(g, `<h2>Potatoes so far</h2><p class="lead">Fewest wins.</p>${board(spuds)}<div class="mid"></div><button class="btn" data-do="go">Another round</button>`); base(g, { go: play }); } });
    };
    ready();
  });
}

/* ---------- On the Dial ---------- */
const xy = (v, r) => { const a = Math.PI * (1 - v / 100); return [160 + r * Math.cos(a), 160 - r * Math.sin(a)]; };
const wedge = (a, b, c) => { const [x1, y1] = xy(Math.max(0, a), 146), [x2, y2] = xy(Math.min(100, b), 146); return `<path d="M160 160L${x1} ${y1}A146 146 0 0 1 ${x2} ${y2}z" fill="${c}"/>`; };
const dialSvg = (target, needle) => {
  const [x, y] = xy(needle ?? 50, 122);
  return `<svg class="dial" id="dial" viewBox="0 0 320 176" role="img" aria-label="${target != null ? 'The target is ' + Math.round(target) + ' percent of the way across' : 'A dial'}"><path d="M8 160a152 152 0 0 1 304 0z" fill="#1d2140"/><path d="M14 160a146 146 0 0 1 292 0z" fill="#fff"/>${target != null ? wedge(target - 15, target + 15, '#f57a1f') + wedge(target - 9, target + 9, '#ffc61a') + wedge(target - 3.5, target + 3.5, '#1f6fe0') : ''}${needle != null ? `<path id="nd" d="M160 160L${x} ${y}" stroke="#d92b34" stroke-width="8" stroke-linecap="round"/>` : ''}<circle cx="160" cy="160" r="14" fill="#1d2140"/></svg>`;
};
export function dial() {
  const g = byId('dial'); let total = 0, n = 0;
  const turn = () => {
    const [a, b] = draw('dial', D.DIAL, (x) => x[0]); const target = 6 + Math.random() * 88; let v = 50;
    const ends = `<div class="ends"><span>${esc(a)}</span><span>${esc(b)}</span></div>`, title = `Turn ${n + 1} of 6`;
    screen(g, `<div class="mid ctr"><h2>Who's giving the clue?</h2><p class="lead">Take the phone and keep it to yourself.</p></div><button class="btn y" data-do="see">I've got the phone. Show me</button>`, title);
    base(g, { see: () => {
      screen(g, `<h2>Give one clue for this spot</h2>${dialSvg(target)}${ends}<p class="lead">Think of something that sits right at the blue bit between those two. Say it once, and no other hints.</p><div class="mid"></div><button class="btn y" data-do="hide">Hide it and pass the phone</button>`, title);
      base(g, { hide: guess });
    } });
    const guess = () => {
      screen(g, `<h2>Where does the clue go?</h2><div id="dw">${dialSvg(null, v)}</div>${ends}<input type="range" id="rg" min="0" max="100" value="50" aria-label="Needle position"><p class="lead">Argue about it, then drag the needle.</p><div class="mid"></div><button class="btn y" data-do="lock">Lock it in</button>`, title);
      const set = (n2) => { v = Math.max(0, Math.min(100, n2)); $('#rg').value = v; const [x, y] = xy(v, 122); $('#nd').setAttribute('d', `M160 160L${x} ${y}`); };
      const d = $('#dial'); const mv = (e) => { const r = d.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width * 320 - 160, py = 160 - (e.clientY - r.top) / r.height * 176; set(100 * (1 - Math.atan2(Math.max(0, py), px) / Math.PI)); };
      d.onpointerdown = (e) => { d.setPointerCapture(e.pointerId); mv(e); }; d.onpointermove = (e) => { if (d.hasPointerCapture(e.pointerId)) mv(e); };
      $('#rg').oninput = (e) => set(+e.target.value);
      base(g, { lock: () => {
        const off = Math.abs(v - target), pts = off <= 3.5 ? 4 : off <= 9 ? 3 : off <= 15 ? 2 : 0; total += pts; n++;
        screen(g, `<h2>${['Not even close!', '', 'Close enough. 2 points', 'So close! 3 points', 'Right on it! 4 points'][pts]}</h2>${dialSvg(target, v)}${ends}<p class="lead">You're at ${total} out of ${n * 4}.</p><div class="mid"></div><button class="btn y" data-do="go">${n < 6 ? 'Next person gives a clue' : 'See how you did'}</button>`, title);
        base(g, { go: n < 6 ? turn : fin });
      } });
    };
  };
  const fin = () => {
    screen(g, `<div class="mid ctr"><p class="count pop">${total}</p><h2>${total >= 18 ? 'You people share a brain.' : total >= 11 ? 'Pretty good. You\'ve met before.' : 'Have you all been introduced?'}</h2><p class="lead">out of a possible 24</p></div><button class="btn y" data-do="go">Go again</button>`);
    base(g, { go: () => { total = 0; n = 0; turn(); } });
  };
  turn();
}

/* ---------- Did You Hear? ---------- */
export async function hear(first) {
  const g = byId('hear'); let gone = false; onLeave(() => { gone = true; });
  const news = await stories(); if (gone) return;
  const decks = DECKS(news.list); let deck = decks[0], past = [], i = -1;
  const id = (s) => s.fact || s.ask;
  const fwd = () => { if (i === past.length - 1) past.push(first ? decks[0].list.find((s) => id(s) === first) || decks[0].list[0] : draw('hear-' + deck.id, deck.list, id)); first = null; i++; show(); };
  const show = () => {
    const s = past[i];
    screen(g, `<div class="chips">${decks.map((d) => `<button class="chip" data-do="deck" data-v="${d.id}" aria-pressed="${d === deck}">${d.name}</button>`).join('')}</div>
      <div class="paper pop">${s.fact ? `<p class="disp" style="font-size:25px;font-weight:800">${esc(s.fact)}</p>` : ''}<p class="${s.fact ? 'lead' : 'disp'}" style="${s.fact ? '' : 'font-size:30px;font-weight:800'}">${esc(s.ask)}</p>${s.url?.startsWith('https://') ? `<p class="src"><a href="${esc(s.url)}" target="_blank" rel="noopener">From ${esc(s.source)}</a></p>` : ''}</div>
      <div id="more"><button class="btn o" data-do="more">Keep it going</button></div><div class="mid"></div>
      <div class="two"><button class="btn w" data-do="prev" ${i ? '' : 'disabled'}>Back</button><button class="btn" data-do="next">Next</button></div>`);
  };
  base(g, { deck: (d) => { deck = decks.find((x) => x.id === d); past = past.slice(0, i + 1); fwd(); }, next: fwd, prev: () => { if (i) { i--; show(); } }, more: () => { $('#more').innerHTML = `<p class="paper lead pop">${esc(past[i].more)}</p>`; } });
  fwd();
}
