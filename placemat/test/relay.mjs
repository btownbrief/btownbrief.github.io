// A stand-in for Supabase Realtime (same message shapes), so tests never touch the real one.
import http from 'node:http'; import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' }, all = new Set();
const srv = http.createServer((q, s) => { const f = path.join(root, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }); s.end(fs.readFileSync(f)); });
const frame = (t) => { const b = Buffer.from(t), n = b.length; const h = n < 126 ? Buffer.from([129, n]) : n < 65536 ? Buffer.from([129, 126, n >> 8, n & 255]) : (() => { const x = Buffer.alloc(10); x[0] = 129; x[1] = 127; x.writeUInt32BE(n, 6); return x; })(); return Buffer.concat([h, b]); };
export const drop = { rate: 0, sent: 0 };
srv.on('upgrade', (q, k) => {
  k.write(`HTTP/1.1 101 x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${crypto.createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`);
  const c = { k, topics: new Set() }; all.add(c); let buf = Buffer.alloc(0), part = [];
  k.on('close', () => all.delete(c)); k.on('error', () => all.delete(c));
  k.on('data', (d) => {
    buf = Buffer.concat([buf, d]);
    for (;;) {
      if (buf.length < 2) return; let n = buf[1] & 127, o = 2; if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); o = 4; } else if (n === 127) { if (buf.length < 10) return; n = buf.readUInt32BE(6); o = 10; }
      if (buf.length < o + 4 + n) return; const m = buf.subarray(o, o + 4), b = Buffer.from(buf.subarray(o + 4, o + 4 + n)); for (let i = 0; i < n; i++) b[i] ^= m[i & 3]; const op = buf[0] & 15, fin = buf[0] & 128; buf = buf.subarray(o + 4 + n);
      if (op === 8) { k.end(); all.delete(c); return; } if (op > 2) continue; part.push(b); if (!fin) continue; const j = JSON.parse(Buffer.concat(part)); part = [];
      if (j.event === 'phx_join') c.topics.add(j.topic);
      if (j.event === 'broadcast') { drop.sent++; for (const x of all) if (x !== c && x.topics.has(j.topic) && Math.random() >= drop.rate) x.k.write(frame(JSON.stringify({ topic: j.topic, event: 'broadcast', payload: j.payload, ref: null }))); }
      else k.write(frame(JSON.stringify({ topic: j.topic, event: 'phx_reply', payload: { status: 'ok', response: {} }, ref: j.ref })));
    }
  });
});
export const listen = (p) => new Promise((r) => srv.listen(p, '127.0.0.1', r)); export const stop = () => { all.forEach((c) => c.k.destroy()); srv.close(); };
