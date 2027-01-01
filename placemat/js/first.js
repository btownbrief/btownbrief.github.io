import { $, esc, on, onLeave, screen, store, how, buzz, draw } from './ui.js';
import { byId } from './games.js';
import { FIRST } from './first-pairs.js';
import * as F from './first-rules.js';

const LOOK = 'Look around. Who disagrees?';

export function first() {
  const g = byId('first'), today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let run = F.resume(store.get('first-run'), FIRST, today()), timer = null;
  const save = () => store.set('first-run', run);
  const stop = () => { clearTimeout(timer); timer = null; buzz(0); };
  const quit = () => { stop(); store.del('first-run'); location.hash = ''; };
  const pause = () => { if (run.phase === 'count') { stop(); run.phase = 'read'; save(); show(); } };
  const hide = () => { if (document.visibilityState !== 'visible') pause(); };
  document.addEventListener('visibilitychange', hide);
  onLeave(() => { stop(); document.removeEventListener('visibilitychange', hide); });
  const base = (a) => on({ quit, how: () => { pause(); how(g); }, ...a });
  const paint = (html, focus) => {
    screen(g, html); $('.play').classList.add('first');
    if (focus) $('#first-title')?.focus({ preventScroll: true });
  };
  const end = () => {
    run.phase = 'done'; save();
    paint(`<div class="mid ctr"><h2 id="first-title" tabindex="-1">Who's got the most fingers up?</h2></div><button class="btn y" data-do="again">Five more</button><button class="btn o" data-do="quit">Pick another game</button>`, true);
    base({ again: fresh });
  };
  const next = () => {
    stop(); if (run.ids.length >= F.ROUNDS) return end();
    const pool = F.available(FIRST, today(), run.ids); if (!pool.length && run.ids.length) return end();
    if (!pool.length) {
      paint('<div class="mid ctr"><h2 id="first-title" tabindex="-1">No pairs ready right now.</h2></div><button class="btn" data-do="quit">Pick another game</button>', true); base({}); return;
    }
    const pair = draw('first', pool, (p) => p.id); run.ids.push(pair.id); run.top = F.order()[0]; run.phase = 'read'; save(); show(true);
  };
  function fresh() { run = { ids: [], top: 'a', phase: 'read' }; next(); }
  function show(focus = false) {
    const pair = FIRST.find((p) => p.id === run.ids.at(-1)), n = run.ids.length, reveal = run.phase === 'show', hold = run.phase === 'point', dates = F.pairDates(pair);
    const total = Math.min(F.ROUNDS, n + F.available(FIRST, today(), run.ids).length), sides = run.top === 'a' ? ['a', 'b'] : ['b', 'a'];
    const card = (k) => `<div class="first-card${reveal ? k === pair.first ? ' earlier' : ' later' : ''}"><h3>${esc(pair[k].t)}</h3>${reveal ? `<p>${k === pair.first ? '<b>First · </b>' : ''}${esc(dates[k])}</p>` : ''}</div>`;
    const sources = sides.map((k, i) => /^https:\/\//i.test(pair[k].url) ? `<a href="${esc(pair[k].url)}" target="_blank" rel="noopener" aria-label="${esc('Source for ' + pair[k].t + ': ' + pair[k].by)}">${esc(i ? 'Bottom source' : 'Top source')}</a>` : '').join('');
    paint(`<div class="first-body${reveal ? ' revealed' : ''}"><p class="first-progress">${reveal && n === 1 ? 'Got it? Hold up a finger. Keep it up.' : `Pair ${esc(n)} of ${esc(total)}`}</p>
      ${reveal ? '' : `<h2 id="first-title" tabindex="-1">Which happened first?</h2><p class="first-note">${F.points(n) === 2 ? 'Last one counts double' : 'Three, two, one, point.'}</p>`}
      <div class="first-pair">${card(sides[0])}${reveal ? '' : `<p class="first-beat" id="first-beat" role="status" aria-live="assertive" aria-atomic="true">${hold ? LOOK : ''}</p>`}${card(sides[1])}</div>
      ${reveal ? `<h2 class="first-say" id="first-title" tabindex="-1">${esc(pair.say)}</h2><p class="paper first-talk"><span><b>Now talk.</b> ${esc(pair.ask)}</span></p><div class="first-sources">${sources}</div>` : ''}</div>
      <button class="btn${reveal ? ' y' : ''} first-go" data-do="${reveal ? 'next' : hold ? 'show' : 'count'}">${reveal ? 'Next one' : hold ? 'Show us' : 'Count us in'}</button>`, focus);
    base({ next: () => { if (run.phase === 'show') next(); }, show: () => { if (run.phase !== 'point') return; run.phase = 'show'; save(); show(true); }, count });
  }
  function count() {
    if (run.phase !== 'read') return;
    run.phase = 'count'; save(); let beat = 0;
    const b = $('.first-go'); b.disabled = true; b.textContent = 'Point on the count';
    const tick = () => {
      if (beat === 4) { timer = null; run.phase = 'point'; save(); $('#first-beat').textContent = LOOK; $('#first-beat').classList.remove('go'); b.disabled = false; b.dataset.do = 'show'; b.textContent = 'Show us'; return; }
      $('#first-beat').classList.add('go'); $('#first-beat').textContent = ['3', '2', '1', 'POINT!'][beat]; buzz(beat++ === 3 ? 180 : 40); timer = setTimeout(tick, 700);
    };
    tick();
  }
  if (!run) fresh(); else if (run.phase === 'done') end(); else { save(); show(true); }
}
