// The one-phone games. Each export starts a game and owns the screen until you leave.
import { $, esc, on, onLeave, screen, store, how, buzz, stayAwake, sleepOk, draw, CRAYON } from './ui.js';
import * as D from './decks.js';
import { byId } from './games.js';
import { stories, DECKS } from './news.js';
import { pickSomebody, seatNames, seatNamed } from './seats.js';
export { spin, grab } from './seats.js';
export { first } from './first.js';

const home = () => { location.hash = ''; };
const base = (g, a) => on({ quit: home, how: () => how(g), ...a });
const names = () => { const n = store.get('names', []); return n.length ? n : [...new Set(seatNames())]; };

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
    let deck = null, mystery = false;
    const pick = () => {
      screen(g, `<h2>Which way?</h2><div class="stack"><button class="opt truth" data-do="mode" data-v="1">Mystery<small>One person has a slightly different word. Nobody knows who, not even them. Start with this one.</small></button><button class="opt" data-do="mode" data-v="0">Classic<small>One person has no idea what the word is, and has to bluff.</small></button></div>`);
      base(g, { mode: (m) => { mystery = m === '1'; if (mystery) return deal(); topic(); } });
    };
    const topic = () => {
      screen(g, `<h2>What about?</h2><div class="stack">${['Surprise us', ...D.FAKER.map((d) => d.name)].map((n, i) => `<button class="opt" data-do="deck" data-v="${i - 1}">${esc(n)}</button>`).join('')}</div>`);
      base(g, { deck: (i) => { deck = +i; deal(); } });
    };
    const deal = () => {
      const d = mystery ? null : D.FAKER[deck < 0 ? Math.floor(Math.random() * D.FAKER.length) : deck], who = Math.floor(Math.random() * ps.length);
      let word, odd = ''; if (mystery) { const p = draw('faker-pairs', D.PAIRS, (x) => x[0]), f = Math.random() < .5; word = p[f ? 0 : 1]; odd = p[f ? 1 : 0]; } else word = draw('faker-' + d.name, d.words);
      const card = (i) => (mystery ? `<span class="lead">Your word</span><b class="big">${esc(i === who ? odd : word)}</b>` : i === who ? `<b class="big">You're the faker!</b><span class="lead">It's one of the ${esc(d.name.toLowerCase())}</span>` : `<span class="lead">${esc(d.name)}</span><b class="big">${esc(word)}</b>`);
      let i = 0;
      const pass = () => {
        screen(g, `<div class="mid ctr"><h2>Pass the phone to ${esc(ps[i])}</h2><p class="lead">Everyone else, look away.</p>
          <button class="hold" id="hold"><b class="disp" style="font-size:26px">Press and hold to peek</b></button></div><button class="btn y" data-do="ok" id="ok" disabled>${i < ps.length - 1 ? 'I\'ve got it. Hide it!' : 'Everyone\'s seen it'}</button>`);
        const h = $('#hold'), cover = h.innerHTML;
        const show = (e) => { e.preventDefault(); h.innerHTML = card(i); $('#ok').disabled = false; };
        const hide = () => { h.innerHTML = cover; };
        h.onpointerdown = show; h.onpointerup = h.onpointercancel = h.onpointerleave = h.onblur = hide; h.oncontextmenu = (e) => e.preventDefault();
        h.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') show(e); }; h.onkeyup = hide;
        base(g, { ok: () => { if (++i < ps.length) pass(); else first(); } });
      };
      const talk = (f) => {
        screen(g, `<h2>${esc(ps[f])} goes first</h2><p class="lead">${mystery ? 'Go around. Everybody describes their word a little. Stuck? Say a color. Then go around once more. Starting to think you\'re the odd one out? Blend in.' : 'Go around. Everybody says one word about it, and it has to be new. Too obvious and you help the faker. Too weird and you look like one.'} Then point on three.</p>${mystery ? '' : `<div class="paper"><p class="lead"><b>It's one of these</b></p><div class="chips wl">${d.words.map((w) => `<span>${esc(w)}</span>`).join('')}</div></div>`}<div class="mid"></div><button class="btn y" data-do="show">${mystery ? 'Who had the other word?' : 'Who was the faker?'}</button>`);
        base(g, { show: () => end() });
      };
      const first = () => { let f = Math.floor(Math.random() * ps.length); if (!mystery && f === who && Math.random() < .7) f = (f + 1 + Math.floor(Math.random() * (ps.length - 1))) % ps.length; // going first with no word is brutal, so it's rare
        const s = seatNamed(ps[f]); if (s && ps.every(seatNamed)) pickSomebody(g, { quit: home, how: () => how(g) }, { only: s.id, title: 'Phone in the middle. Who goes first?', say: (w) => `${w[0]} goes first!` }, () => talk(f)); else talk(f); };
      const end = () => {
        const foot = `<button class="btn y" data-do="again">Play again</button><button class="btn o" data-do="back">Change the game</button>`;
        screen(g, mystery ? `<div class="mid ctr"><p class="lead">The odd one out was</p><p class="big pop">${esc(ps[who])}</p><p class="paper lead"><span>${esc(ps[who])} had <b>${esc(odd)}</b>.<br>Everyone else had <b>${esc(word)}</b>.</span></p></div>${foot}`
          : `<div class="mid ctr"><p class="lead">The faker was</p><p class="big pop">${esc(ps[who])}</p><p class="lead">Caught? They get one guess at the word before you look.</p><button class="btn w" data-do="word" id="wd">Show the word</button></div>${foot}`);
        base(g, { word: () => { $('#wd').outerHTML = `<p class="paper big pop">${esc(word)}</p>`; }, again: deal, back: pick });
      };
      pass();
    };
    pick();
  });
}

/* ---------- In Sync ---------- */
export function sync() {
  const g = byId('sync'); let t = null, best = store.get('sync-best', 0); onLeave(() => clearTimeout(t));
  const fresh = () => turn(1, ...draw('sync', D.SEEDS, (x) => x[0] + x[1]));
  const turn = (n, a, b) => {
    screen(g, `<p class="lead">${n === 1 ? 'Everybody plays. No typing, no turns.' : `Try ${n}`}</p>${n === 1 ? `<h2>What one word connects these?</h2><div class="stack"><p class="say ctr">${esc(a)}</p><p class="say ctr">${esc(b)}</p></div>` : `<h2>${a ? `Connect ${a}'s word and ${b}'s word` : 'So close. Pick two of the words you just heard.'}</h2><p class="lead">${a ? 'You two, say them again. What one word connects them?' : 'Now what one word connects those?'} Don't reuse any.</p>`}<div class="mid"></div>${n > 1 && !a ? '<button class="btn w" data-do="spin">Spin to pick whose words</button>' : ''}<button class="btn y big2" data-do="go">Everybody got one? Go</button>${n > 2 ? '<button class="btn o" data-do="new">Give us new words</button>' : ''}`);
    base(g, { go: () => count(n), new: fresh, spin: () => pickSomebody(g, { quit: home, how: () => how(g) }, { count: 2, title: 'Whose words?', say: (w) => `${w[0]} and ${w[1]}!`, go: 'Connect those two' }, (w) => turn(n, ...w.map(esc))) });
  };
  const count = (n) => {
    let c = 3; screen(g, `<div class="mid ctr"><p class="count" id="c" aria-live="assertive">3</p></div>`); base(g, {});
    const tick = () => { if (--c) { $('#c').textContent = c; buzz(40); t = setTimeout(tick, 750); return; }
      buzz(200); screen(g, `<div class="mid ctr"><p class="count pop" style="font-size:104px">Say it!</p><p class="lead">Did any two of you match? Too loud to tell? Say yours again to the person next to you.</p></div><div class="two"><button class="btn w big2" data-do="no">Nope</button><button class="btn y big2" data-do="yes">Same word!</button></div>`);
      base(g, { no: () => turn(n + 1), yes: () => win(n) }); };
    t = setTimeout(tick, 750);
  };
  const win = (n) => {
    const rec = !best || n < best; if (rec) { best = n; store.set('sync-best', n); } buzz([60, 40, 60, 40, 200]);
    screen(g, `<div class="mid ctr"><p class="lead">High five your match! In sync in</p><p class="count pop">${n}</p><h2>${n === 1 ? 'First try. That\'s spooky.' : n < 5 ? 'Two brains, one word.' : 'You got there. Eventually.'}</h2><p class="lead">${rec && n > 1 ? 'That\'s the one to beat.' : best < n ? `The record is ${best}.` : ''}</p></div><button class="btn y" data-do="go">New words</button>`);
    base(g, { go: fresh });
  };
  fresh();
}

/* ---------- Close Enough ---------- */
export function close() {
  const g = byId('close'), N = 5; let n = 0, hits = 0; const say = (x) => x.toLocaleString('en-US');
  const round = () => {
    const it = draw('nums-' + 'LG'[n % 2], D.NUMS.filter((x) => x.at === 'LG'[n % 2]), (x) => x.q); let list = [];
    const ask = () => {
      screen(g, `<p class="lead">Question ${n + 1} of ${N}</p><h2>${esc(it.q)}</h2><p class="lead">${list.length ? 'Keep them coming. Wild guesses welcome.' : 'Everybody shouts a number. Type each one in.'}</p>
        <form data-do="add" class="row"><input class="field" name="n" id="nm" inputmode="decimal" maxlength="9" placeholder="A guess" autocomplete="off" enterkeyhint="done" aria-label="A guess"><button class="btn w">Add</button></form>
        <div class="chips">${list.map((x, i) => `<button class="chip" data-do="drop" data-v="${i}" aria-label="Remove ${say(x)}">${say(x)} ×</button>`).join('')}</div><div class="mid"></div><button class="btn y" data-do="done" ${list.length < 2 ? 'disabled' : ''}>${list.length < 2 ? 'Get at least two' : 'That\'s everyone'}</button>`);
    };
    const add = (v) => { const t = String(v).replace(/[^\d.]/g, ''), x = parseFloat(t); if (t && Number.isFinite(x) && !list.includes(x) && list.length < 10) list.push(x); };
    base(g, { add: (f) => { add(f.get('n')); ask(); $('#nm').focus(); }, drop: (i) => { list.splice(+i, 1); ask(); }, done: () => { add($('#nm').value); if (list.length > 1) choose(); } });
    ask();
    const choose = (boss) => {
      list.sort((a, b) => a - b);
      screen(g, `<h2>Whose number is closest?</h2><p class="lead">${esc(it.q)}</p><p class="lead"><b>${boss ? `${esc(boss)} gets the final say. Everybody else, make your case.` : 'Over or under both count. On three, everybody points at one. Then settle it and tap the table\'s pick.'}</b></p><div class="grid2">${list.map((x) => `<button class="opt ctr num" data-do="pick" data-v="${x}">${say(x)}</button>`).join('')}</div>${boss ? '' : '<div class="mid"></div><button class="btn o" data-do="spin">Can\'t agree? Spin for it</button>'}`);
      base(g, { pick: (v) => show(+v), spin: () => pickSomebody(g, { quit: home, how: () => how(g) }, { title: 'Who decides?', say: (w) => `${w[0]} decides!` }, (w) => choose(w[0])) });
    };
    const show = (v) => {
      const off = Math.min(...list.map((x) => Math.abs(x - it.a))), near = list.filter((x) => Math.abs(x - it.a) === off), hit = near.includes(v); if (hit) hits++; n++;
      const far = off > it.a * .6, dead = off === 0;
      buzz(hit ? [60, 40, 200] : 80);
      screen(g, `<p class="lead">${esc(it.q)}</p><p class="count pop ctr" style="font-size:${it.a > 99999 ? 72 : 96}px">${say(it.a)}</p><h2>${dead && hit ? 'Exactly right! Who was that?' : dead ? `Somebody said exactly ${say(near[0])}. You picked ${say(v)}.` : hit ? (far ? 'Best of a bad bunch. It counts!' : 'You picked the closest one!') : `You had it! Somebody said ${say(near[0])}. Nobody listened.`}</h2><p class="paper lead"><span><b>Now talk.</b> ${esc(it.ask)}</span></p><div class="mid"></div><button class="btn y" data-do="go">${n < N ? 'Next question' : 'How did we do?'}</button>`);
      base(g, { go: n < N ? round : end });
    };
  };
  const end = () => {
    screen(g, `<div class="mid ctr"><p class="lead">You trusted the right person</p><p class="count pop">${hits}</p><h2>out of ${N}. ${['You should listen to each other more.', 'You should listen to each other more.', 'Not bad for a bunch of guessers.', 'Not bad for a bunch of guessers.', 'This table knows things.', 'Unbelievable. Go buy a lottery ticket.'][hits]}</h2></div><button class="btn y" data-do="go">Five more</button><button class="btn o" data-do="quit">Pick another game</button>`);
    base(g, { go: () => { n = hits = 0; round(); } });
  };
  round();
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
  const turn = (swapped) => {
    const [a, b] = draw('dial', D.DIAL, (x) => x[0]); const target = 6 + Math.random() * 88; let v = 50;
    const ends = `<div class="ends"><span>${esc(a)}</span><span>${esc(b)}</span></div>`, title = `Turn ${n + 1} of 6`;
    screen(g, `<div class="mid ctr"><h2>Who's giving the clue?</h2><p class="lead">Take the phone and keep it to yourself.</p></div><button class="btn y" data-do="see">I've got the phone. Show me</button>`, title);
    const see = () => {
      screen(g, `<h2>Give one clue for this spot</h2>${dialSvg(target)}${ends}<p class="lead">Name something that lands right on the blue. It's best if it's somebody or something you all know, like Gran's sofa. No other hints.</p><div class="mid"></div><button class="btn y" data-do="hide">Hide it and pass the phone</button>${swapped ? '' : '<button class="btn o" data-do="swap">I\'ve got nothing. New one</button>'}`, title);
      base(g, { hide: guess, swap: () => turn(true) });
    };
    if (swapped === true) setTimeout(see); else base(g, { see });
    const guess = () => {
      screen(g, `<h2>Where does the clue go?</h2><div id="dw">${dialSvg(null, v)}</div>${ends}<input type="range" id="rg" min="0" max="100" value="50" aria-label="Needle position"><p class="lead">On three, everybody points to their spot. Then argue, and drag the needle.</p><div class="mid"></div><button class="btn y" data-do="lock">Lock it in</button>`, title);
      const set = (n2) => { v = Math.max(0, Math.min(100, n2)); $('#rg').value = v; const [x, y] = xy(v, 122); $('#nd').setAttribute('d', `M160 160L${x} ${y}`); };
      const d = $('#dial'); const mv = (e) => { const r = d.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width * 320 - 160, py = 160 - (e.clientY - r.top) / r.height * 176; set(100 * (1 - Math.atan2(Math.max(0, py), px) / Math.PI)); };
      d.onpointerdown = (e) => { d.setPointerCapture(e.pointerId); mv(e); }; d.onpointermove = (e) => { if (d.hasPointerCapture(e.pointerId)) mv(e); };
      $('#rg').oninput = (e) => set(+e.target.value);
      base(g, { lock: () => {
        const off = Math.abs(v - target), pts = off <= 3.5 ? 4 : off <= 9 ? 3 : off <= 15 ? 2 : 0; total += pts; n++;
        screen(g, `<h2>${['Not even close!', '', 'Close enough. 2 points', 'So close! 3 points', 'Right on it! 4 points'][pts]}</h2>${dialSvg(target, v)}${ends}<p class="lead">${pts === 4 ? '' : 'So, clue giver, explain yourself. '}You're at ${total} out of ${n * 4}.</p><div class="mid"></div><button class="btn y" data-do="go">${n < 6 ? 'Next person gives a clue' : 'See how you did'}</button>`, title);
        base(g, { go: n < 6 ? () => turn() : fin });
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
      <div id="more"><button class="btn y" data-do="more">It went quiet</button></div><div class="mid"></div>
      <p class="lead ctr">People talking? Put the phone down.</p><div class="two"><button class="btn w" data-do="prev" ${i ? '' : 'disabled'}>Back</button><button class="btn w" data-do="next">Something else</button></div>`);
  };
  base(g, { deck: (d) => { deck = decks.find((x) => x.id === d); past = past.slice(0, i + 1); fwd(); }, next: fwd, prev: () => { if (i) { i--; show(); } }, more: () => { const s = past[i]; $('#more').innerHTML = `<div class="paper pop"><p class="lead">Pick somebody and guess what they'd say. Let them set you straight.</p>${s.split ? `<p class="disp" style="font-size:23px;font-weight:800">${esc(s.split)}</p><p class="lead">${esc(s.a)}, or ${esc(s.b)}?</p>` : ''}${s.more ? `<p class="lead">${esc(s.more)}</p>` : ''}</div>`; } });
  fwd();
}
