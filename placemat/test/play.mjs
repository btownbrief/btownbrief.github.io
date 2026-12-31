// Plays every game in a real browser at phone size. node test/play.mjs [shots-folder]
import { createRequire } from 'node:module'; import assert from 'node:assert/strict';
import { listen, stop, drop } from './relay.mjs';
const { chromium } = createRequire(process.env.PW || '/opt/node-tools/node_modules/')('playwright');
const shots = process.argv[2], U = 'http://127.0.0.1:8124/?ws=ws://127.0.0.1:8124'; await listen(8124);
const b = await chromium.launch(); const errs = [];
const phone = async (w = 360, h = 640) => { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, reducedMotion: 'reduce', ignoreHTTPSErrors: false }); const p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', (e) => errs.push(e.stack)); return p; };
const shot = async (p, n) => { const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) errs.push(`${n} is ${wide}px too wide`); if (shots) await p.screenshot({ path: `${shots}/${n}.png` }); };
const tap = (p, d, v) => p.click(`[data-do="${d}"]${v !== undefined ? `[data-v="${v}"]` : ''}`);
const p = await phone(); await p.goto(U); await p.waitForSelector('#hr:not([hidden])');
const only = process.env.ONLY?.split(','), run = async (n, f) => { if (only && !only.includes(n)) return; await p.goto(U + '#'); await p.goto(U + '#' + n).catch(() => {}); try { await f(); console.log('ok', n); } catch (e) { errs.push(n + ': ' + e.message.slice(0, 400)); await p.screenshot({ path: '/tmp/t/fail-' + n + '.png' }); } };
const people = async () => { for (const n of ['Steve', 'Mom', 'Uncle Bartholo', 'Jo']) { if (await p.isVisible(`.chip:has-text("${n.slice(0, 12)}")`)) continue; await p.fill('#nm', n); await p.press('#nm', 'Enter'); } await tap(p, 'go'); };
await run('forehead', async () => { await shot(p, 'fore-decks'); await tap(p, 'deck', 0); await p.waitForSelector('[data-do=go]', { timeout: 3000 }); await tap(p, 'go'); await p.waitForFunction(() => document.querySelector('#ft')?.textContent, null, { timeout: 8000 }); await shot(p, 'fore'); for (let i = 0; i < 3; i++) { await p.evaluate((k) => document.querySelector(`.fore [data-do=${k}]`).click(), i % 2 ? 'pass' : 'good'); await p.waitForTimeout(700); } await p.evaluate(() => document.querySelector('.fore [data-do=stop]').click()); assert.equal(await p.textContent('.count'), '2'); await shot(p, 'fore-end'); });
await run('faker', async () => { await people(); await tap(p, 'deck', -1); let fakers = 0; for (let i = 0; i < 4; i++) { const bx = await p.locator('#hold').boundingBox(); assert(!/faker!/.test(await p.textContent('#hold'))); await p.mouse.move(bx.x + 50, bx.y + 50); await p.mouse.down(); const t = await p.textContent('#hold'); if (/faker!/.test(t)) fakers++; if (i === 0) await shot(p, 'faker'); await p.mouse.up(); assert(/Press and hold/.test(await p.textContent('#hold'))); await tap(p, 'ok'); } assert.equal(fakers, 1); await shot(p, 'faker-talk'); await tap(p, 'show'); await tap(p, 'word'); await shot(p, 'faker-end'); await tap(p, 'again'); });
await run('president', async () => { await people(); for (let i = 0; i < 4; i++) await tap(p, 'more'); await shot(p, 'pres'); await tap(p, 'got'); await tap(p, 'win', 1); assert.equal(await p.textContent('.score em'), '1'); await shot(p, 'pres-score'); });
await run('hot', async () => { await people(); await p.clock.install(); await tap(p, 'go'); await tap(p, 'got'); await shot(p, 'hot'); await p.clock.runFor(75000); await shot(p, 'hot-boom'); await tap(p, 'who', 0); assert.equal(await p.textContent('.score em'), '1'); });
await run('dial', async () => { for (let i = 0; i < 6; i++) { await tap(p, 'see'); if (!i) await shot(p, 'dial-see'); await tap(p, 'hide'); const d = await p.locator('#dial').boundingBox(); await p.mouse.move(d.x + d.width * .5, d.y + d.height * .5); await p.mouse.down(); await p.mouse.move(d.x + d.width * .85, d.y + d.height * .4); await p.mouse.up(); assert(+(await p.inputValue('#rg')) > 65); await tap(p, 'lock'); if (!i) await shot(p, 'dial'); await tap(p, 'go'); } await shot(p, 'dial-end'); });
await run('hear', async () => { await p.waitForSelector('.paper'); await tap(p, 'more'); await shot(p, 'hear'); for (let i = 0; i < 20; i++) await tap(p, 'next'); await tap(p, 'prev'); for (const d of ['then', 'any', 'now']) await tap(p, 'deck', d); });

if (!only || only.includes('party')) {
  drop.rate = +(process.env.DROP ?? .15); // lose some messages on purpose, like restaurant wifi
  const P = [p, await phone(390, 780), await phone(), await phone(412, 860)], nm = ['Steve', 'Mom', 'Jo', 'Gus'];
  await p.goto(U + '#'); await p.reload(); await tap(p, 'table'); await p.fill('#who', nm[0]); await tap(p, 'ok'); await p.waitForSelector('.code'); const code = await p.textContent('.code');
  await Promise.all(P.slice(1).map(async (x, i) => { await x.goto(U + '#' + code); await x.fill('#who', nm[i + 1]); await x.click('[data-do=ok]'); await x.waitForSelector('text=You\'re in!', { timeout: 20000 }); }));
  await p.waitForFunction(() => document.querySelectorAll('.play .chip').length === 4); await shot(p, 'lobby');
  const state = (x) => x.evaluate(() => ({ text: document.querySelector('.in')?.innerText || '', pad: !!document.querySelector('#pad'), tx: !!document.querySelector('#tx'), vote: document.querySelectorAll('[data-do=vote]:not(:disabled)').length, side: !!document.querySelector('[data-do=side]') }));
  for (const kind of ['doodle', 'fib', 'laugh', 'likely', 'split']) {
    try {
      await tap(p, 'play', kind); await tap(p, 'ok'); const taken = new Set(); let steps = 0, reloaded = false;
      for (;;) {
        if (steps++ > 400) throw new Error('stuck: ' + JSON.stringify(await Promise.all(P.map(state))).slice(0, 900));
        for (const [i, x] of P.entries()) {
          const s = await state(x); const tagName = `${kind}-${s.pad ? 'draw' : s.tx ? 'write' : s.vote ? 'vote' : s.side ? 'side' : ''}`;
          if ((s.pad || s.tx || s.vote || s.side) && i && !taken.has(tagName)) { taken.add(tagName); await shot(x, tagName); }
          if (kind === 'doodle' && s.pad && i === 2 && !reloaded) { reloaded = true; await x.reload(); await p.reload(); break; } // both a guest and the host lose their page mid-game
          try {
            if (s.pad) { const c = await x.locator('#pad').boundingBox({ timeout: 1500 }); if (!c) continue; await x.mouse.move(c.x + 60, c.y + 60); await x.mouse.down(); for (let k = 0; k < 12; k++) await x.mouse.move(c.x + 60 + k * 12, c.y + 60 + (k % 4) * 30); await x.mouse.up(); await x.click('#sd', { timeout: 1500 }); }
            else if (s.tx) { await x.fill('#tx', `${nm[i]} says ${steps}`, { timeout: 1500 }); await x.click('#sd', { timeout: 1500 }); }
            else if (s.vote) await x.locator('[data-do=vote]:not(:disabled)').nth(steps % s.vote).click({ timeout: 1500 });
            else if (s.side) { await x.click(`[data-do=side][data-v=${i % 2 ? 'a' : 'b'}]`, { timeout: 1500 }); await x.click('#sd', { timeout: 1500 }); }
          } catch (e) { if (!/Timeout|detached/.test(e.message)) throw e; }
        }
        if (await p.isVisible('[data-do=lobby]')) break;
        if (await p.isVisible('[data-do=next]')) { await p.waitForTimeout(150); const n = kind + '-reveal' + (steps % 3); if (!taken.has(n)) { taken.add(n); await shot(P[1], n); } await tap(p, 'next'); }
        else await p.waitForTimeout(250);
      }
      await shot(p, kind + '-final'); await tap(p, 'lobby'); await p.waitForSelector('[data-do=play]'); console.log('ok', kind, steps);
    } catch (e) { errs.push(kind + ': ' + e.message.slice(0, 900)); break; }
  }
  console.log('messages sent', drop.sent);
}
if (!only || only.includes('practice')) { await p.goto(U + '#'); await p.goto(U + '#practice'); try { await tap(p, 'play', 'likely'); await tap(p, 'ok'); await p.click('[data-do=vote]'); await p.waitForSelector('[data-do=next]', { timeout: 12000 }); console.log('ok practice'); } catch (e) { errs.push('practice ' + e.message.slice(0, 300)); } }
await b.close(); stop(); if (errs.length) { console.log('PROBLEMS\n' + errs.join('\n')); process.exit(1); } console.log('all good');
