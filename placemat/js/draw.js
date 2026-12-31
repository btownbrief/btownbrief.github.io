// Finger drawing. A drawing is a list of strokes {c: crayon, w: 0|1, p: [x,y,x,y...]} on a 0-255 grid.
import { $ } from './ui.js';
export const INKS = ['#1d2140', '#d92b34', '#1f6fe0', '#138a4e', '#f5a800', '#a5633a'];
const W = [4, 13];
export function drawing(d) {
  return `<svg class="pic" viewBox="0 0 256 256" role="img" aria-label="A drawing" fill="none" stroke-linecap="round" stroke-linejoin="round">${(d || []).map((s) => {
    const p = s.p.map((n) => Number(n) || 0), c = INKS[s.c | 0] || INKS[0], w = W[s.w ? 1 : 0];
    if (p.length === 2) return `<circle cx="${p[0]}" cy="${p[1]}" r="${w / 2}" fill="${c}"/>`;
    return `<polyline points="${p.join(' ')}" stroke="${c}" stroke-width="${w}"/>`;
  }).join('')}</svg>`;
}
export const padHtml = () => `<canvas class="pad" id="pad" aria-label="Draw here with your finger"></canvas>
<div class="tools" role="group" aria-label="Crayons">${INKS.map((c, i) => `<button data-ink="${i}" aria-pressed="${i === 0}" aria-label="${['Black', 'Red', 'Blue', 'Green', 'Yellow', 'Brown'][i]}"><i style="--c:${c}"></i></button>`).join('')}<button data-ink="w" aria-pressed="false">Fat</button><button data-ink="u">Undo</button></div>`;

export function pad(draftKey) {
  const cv = $('#pad'), g = cv.getContext('2d'); let ink = 0, wide = 0, cur = null, S = [];
  try { S = JSON.parse(sessionStorage.getItem(draftKey)) || []; } catch { /* no draft */ }
  const paint = () => {
    const r = cv.clientWidth * Math.min(devicePixelRatio || 1, 2); if (cv.width !== r) { cv.width = r; cv.height = r; }
    g.setTransform(r / 256, 0, 0, r / 256, 0, 0); g.clearRect(0, 0, 256, 256); g.lineCap = g.lineJoin = 'round';
    for (const s of S) {
      g.strokeStyle = g.fillStyle = INKS[s.c]; g.lineWidth = W[s.w]; g.beginPath();
      if (s.p.length === 2) { g.arc(s.p[0], s.p[1], W[s.w] / 2, 0, 7); g.fill(); continue; }
      for (let i = 0; i < s.p.length; i += 2) g.lineTo(s.p[i], s.p[i + 1]);
      g.stroke();
    }
  };
  const at = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 256, (e.clientY - b.top) / b.height * 256].map((n) => Math.max(0, Math.min(255, Math.round(n)))); };
  const save = () => { try { sessionStorage.setItem(draftKey, JSON.stringify(S)); } catch { /* full */ } };
  cv.onpointerdown = (e) => { if (cur) return; cv.setPointerCapture(e.pointerId); cur = { id: e.pointerId, s: { c: ink, w: wide, p: at(e) } }; S.push(cur.s); paint(); };
  cv.onpointermove = (e) => {
    if (cur?.id !== e.pointerId) return; const p = cur.s.p;
    for (const ev of e.getCoalescedEvents?.() || [e]) { const [x, y] = at(ev); if (Math.hypot(x - p.at(-2), y - p.at(-1)) >= 2.5) p.push(x, y); }
    paint();
  };
  cv.onpointerup = cv.onpointercancel = (e) => { if (cur?.id === e.pointerId) { cur = null; save(); } };
  $('.tools').onclick = (e) => {
    const b = e.target.closest('[data-ink]'); if (!b) return; const v = b.dataset.ink;
    if (v === 'u') { S.pop(); save(); return paint(); }
    if (v === 'w') { wide ^= 1; b.setAttribute('aria-pressed', !!wide); return; }
    ink = +v; document.querySelectorAll('[data-ink]').forEach((x) => { if (/\d/.test(x.dataset.ink)) x.setAttribute('aria-pressed', x === b); });
  };
  const ro = new ResizeObserver(paint); ro.observe(cv); paint();
  return { get: () => S, done: () => { ro.disconnect(); try { sessionStorage.removeItem(draftKey); } catch { /* fine */ } } };
}
