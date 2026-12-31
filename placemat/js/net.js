// Phone-to-phone messages. Nothing is stored anywhere: it uses the Btown Supabase
// project's Realtime "broadcast", which only relays messages to phones that have
// the same table open right now. No tables, no SQL, no accounts.
const URL_ = 'wss://jnouvwxomrcffqwilqkq.supabase.co/realtime/v1/websocket';
const KEY = 'sb_publishable_RkMJQopffWlV6DSwCRkndQ_Xw6GJMf3'; // public by design, same key as the other Btown games
const q = new URLSearchParams(location.search);
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const canConnect = LOCAL || /(^|\.)(btownbrief\.com|github\.io)$/.test(location.hostname);
const ws = LOCAL && q.get('ws') ? q.get('ws') : URL_; // tests point this at a stand-in server

export function connect(code, onMsg, onState) {
  const topic = `realtime:placemat-${code}`; let s = null, ref = 1, joined = false, dead = false, tries = 0, beat = null, retry = null, asleep = 0, lastIn = 0;
  const raw = (event, payload, t = topic) => { if (s?.readyState === 1) s.send(JSON.stringify({ topic: t, event, payload, ref: String(++ref), join_ref: t === topic ? '1' : null })); };
  const open = () => {
    if (dead) return; clearTimeout(retry); joined = false;
    const me = s = new WebSocket(`${ws}?apikey=${KEY}&vsn=1.0.0`);
    let ok = true;
    me.onopen = () => { raw('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }); clearInterval(beat); beat = setInterval(() => { if (!ok) return me.close(); ok = false; raw('heartbeat', {}, 'phoenix'); }, 20000); };
    me.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      ok = true; lastIn = Date.now();
      if (m.topic !== topic) return;
      if (m.event === 'phx_reply' && !joined) { if (m.payload?.status === 'ok') { joined = true; tries = 0; onState('on'); } else me.close(); }
      else if (m.event === 'broadcast' && m.payload?.event === 'pm') onMsg(m.payload.payload);
      else if (m.event === 'phx_close' || m.event === 'phx_error') me.close();
    };
    me.onclose = () => { if (me !== s || dead) return; joined = false; clearInterval(beat); onState('off'); retry = setTimeout(open, Math.min(8000, 600 * 2 ** tries++)); };
  };
  // A phone that's been locked often holds a dead connection that still looks open, so start a new one after any real nap.
  const renew = () => { if (dead) return; const old = s; s = null; try { old?.close(); } catch { /* already gone */ } clearInterval(beat); tries = 0; open(); };
  const wake = () => {
    if (document.visibilityState !== 'visible') { asleep = Date.now(); return; }
    if (dead) return; const nap = asleep ? Date.now() - asleep : 0; asleep = 0;
    if (nap > 4000 || (s?.readyState !== 1 && s?.readyState !== 0)) renew();
  };
  const net0 = () => renew();
  document.addEventListener('visibilitychange', wake); addEventListener('online', net0); addEventListener('pageshow', wake);
  open();
  return {
    send: (payload) => { if (joined) raw('broadcast', { type: 'broadcast', event: 'pm', payload }); return joined; },
    probe: (cb) => { if (!joined) return cb(false); const from = Date.now(); raw('heartbeat', {}, 'phoenix'); setTimeout(() => { const ok = lastIn >= from; if (!ok && !dead) renew(); cb(ok && joined); }, 2000); }, // is it our own connection that's bad?
    close: () => { dead = true; clearTimeout(retry); clearInterval(beat); document.removeEventListener('visibilitychange', wake); removeEventListener('online', net0); removeEventListener('pageshow', wake); s?.close(); },
  };
}
