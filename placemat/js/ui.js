// Small helpers every screen shares.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const CRAYON = ['#d92b34', '#1f6fe0', '#138a4e', '#f57a1f', '#7a3fc4', '#ef4f8f', '#0a9396', '#8a5a2b', '#e0a800', '#1d2140'];
export const store = {
  get(k, d) { try { const v = localStorage.getItem('placemat-' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('placemat-' + k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem('placemat-' + k); } catch { /* fine */ } },
};

// Screens register click handlers by name: <button data-do="next">.
let acts = {};
export const on = (a) => { acts = a; };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]'); if (!b || b.disabled || b.tagName === 'FORM') return;
  const f = sheetActs?.[b.dataset.do] || acts[b.dataset.do]; if (f) { e.preventDefault(); f(b.dataset.v, b, e); }
});
document.addEventListener('submit', (e) => { e.preventDefault(); const f = acts[e.target.dataset.do]; if (f) f(new FormData(e.target), e.target); });

let cleanups = [];
export const onLeave = (f) => cleanups.push(f);
export const leaveScreen = () => { cleanups.splice(0).forEach((f) => f()); acts = {}; closeSheet(); };

const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const Q = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M8 8.5a4 4 0 1 1 5.6 3.7c-1.2.6-1.6 1.3-1.6 2.6M12 19.5v.1"/></svg>';
export function screen(game, body, title = game.name) {
  $('#app').innerHTML = `<div class="play" style="--g:${game.bg};--on:${game.on || '#fff'}"><div class="bar"><button data-do="quit" aria-label="Leave the game">${X}</button><b>${esc(title)}</b><button data-do="how" aria-label="How to play">${Q}</button></div><div class="in">${body}</div></div>`;
  scrollTo(0, 0);
}
let sheetActs = null;
export function sheet(html, a = {}) {
  sheetActs = { ...a, close: a.close || closeSheet }; const s = $('#sheet');
  s.innerHTML = `<div role="dialog" aria-modal="true" class="pop">${html}</div>`; s.hidden = false; $('button', s)?.focus({ preventScroll: true });
}
export function closeSheet() { sheetActs = null; const s = $('#sheet'); if (s) { s.hidden = true; s.innerHTML = ''; } }
$('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') sheetActs?.close?.(); });
export const how = (g) => sheet(`<h2>${esc(g.name)}</h2><ol>${g.how.map((h) => `<li>${esc(h)}</li>`).join('')}</ol><button class="btn" data-do="close">Got it</button>`);

export const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* iPhone: no */ } };
let lock = null;
export async function stayAwake() { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* not allowed here */ } }
export function sleepOk() { lock?.release?.().catch(() => {}); lock = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && lock) stayAwake(); });

// A bag you draw from without repeats; remembers across visits so tomorrow's game is fresh.
export function draw(name, list, id = (x) => x) {
  let seen = store.get('seen-' + name, []); let left = list.filter((x) => !seen.includes(id(x)));
  if (!left.length) { seen = []; left = list; }
  const x = left[Math.floor(Math.random() * left.length)];
  store.set('seen-' + name, [...seen, id(x)]); return x;
}
