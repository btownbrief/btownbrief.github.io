// Three pretend friends for the practice table, so one person can see how a game goes.
import { join, viewFor } from './logic.js';
import { DOODLE } from './decks.js';
const any = (a) => a[Math.floor(Math.random() * a.length)];
const ring = (x, y, r, n = 18) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(i / n * 6.283), y + r * Math.sin(i / n * 6.283)]).flat();
const S = (c, w, p) => ({ c, w, p });
const ART = [
  [S(0, 0, ring(128, 120, 70)), S(0, 0, [100, 100]), S(0, 0, [156, 100]), S(1, 0, [96, 140, 112, 158, 142, 158, 160, 140]), S(5, 1, [90, 50, 128, 30, 168, 50])],
  [S(3, 1, [40, 180, 70, 120, 100, 180, 130, 120, 160, 180]), S(3, 1, [160, 180, 180, 80, 210, 60, 230, 74]), S(0, 0, [206, 72]), S(2, 1, [20, 200, 60, 190, 100, 200, 140, 190, 180, 200, 230, 190])],
  [S(5, 1, [60, 130, 60, 200]), S(5, 1, [170, 130, 170, 200]), S(5, 1, [50, 130, 180, 130, 190, 80, 226, 84, 222, 104, 190, 108]), S(0, 0, [190, 78, 176, 44, 160, 50]), S(0, 0, [206, 78, 214, 40, 230, 50]), S(0, 0, [204, 90])],
  [S(1, 1, [50, 200, 50, 110, 128, 50, 206, 110, 206, 200, 50, 200]), S(0, 0, [110, 200, 110, 150, 146, 150, 146, 200]), S(4, 1, ring(214, 40, 14))],
];
const LAUGH = ['Kevin', 'Moist', 'Three raccoons in a coat', 'My uncle, again', 'Lukewarm gravy', 'It was the goose', 'Ask your mother', 'Extra wet nachos', 'Legally, I can\'t say', 'Dave\'s Regret'];
const LIE = ['a canoe', 'gravy', 'an old boot', 'moonshine', 'a goose', 'two left shoes', 'cough syrup', 'a trombone'];
export function makePals(room, submit) {
  const ids = ['pal1', 'pal2', 'pal3']; ['Grandma', 'Uncle Bo', 'Maya'].forEach((n, i) => join(room, ids[i], n));
  let ts = [];
  return {
    ids, stop: () => ts.forEach(clearTimeout),
    think() {
      ts.forEach(clearTimeout); ts = [];
      if (!['make', 'write', 'vote', 'answer'].includes(room.phase)) return;
      ids.forEach((id, i) => ts.push(setTimeout(() => {
        const v = viewFor(room, id); if (v.done || !v.playing) return;
        submit(id, v.phase === 'make' ? (v.draw ? any(ART) : v.from ? any(DOODLE) : any(DOODLE))
          : v.phase === 'write' ? any(v.kind === 'fib' ? LIE : LAUGH)
            : v.phase === 'vote' ? (v.kind === 'likely' ? any(room.g.ps) : any(v.opts.map((o, k) => (o.mine ? -1 : k)).filter((k) => k >= 0)))
              : { side: any(['a', 'b']), guess: Math.floor(Math.random() * 5) });
      }, 900 + i * 900 + Math.random() * 900)));
    },
  };
}
