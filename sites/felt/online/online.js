// Loaded first on every /online/ page. The page comes from this site, the live game from its server on another address.
(() => {
  const ID = 'felt', BACK = 'https://felt-poker-zej5.onrender.com';
  // The solo game on this site uses the same names for its saves, so the online game's are kept apart under "online."
  for (const k of ['localStorage', 'sessionStorage']) {
    let real = null; try { real = window[k]; real.getItem('x'); } catch (e) { const m = new Map(); real = { getItem: a => m.has(a) ? m.get(a) : null, setItem: (a, v) => m.set(a, String(v)), removeItem: a => m.delete(a), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } }; }
    const P = 'online.', keys = () => { const o = []; for (let i = 0; i < real.length; i++) { const n = real.key(i); if (n.startsWith(P)) o.push(n.slice(P.length)); } return o; };
    const api = { getItem: n => real.getItem(P + n), setItem: (n, v) => real.setItem(P + n, String(v)), removeItem: n => real.removeItem(P + n), key: i => keys()[i] ?? null, clear: () => keys().forEach(n => real.removeItem(P + n)) };
    const box = new Proxy(api, {
      get: (t, n) => n === 'length' ? keys().length : n in t ? t[n] : typeof n === 'string' ? t.getItem(n) ?? undefined : undefined,
      set: (t, n, v) => (t.setItem(n, v), true), deleteProperty: (t, n) => (t.removeItem(n), true), ownKeys: () => keys(),
      getOwnPropertyDescriptor: (t, n) => { const v = typeof n === 'string' ? t.getItem(n) : null; return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; },
    });
    Object.defineProperty(window, k, { configurable: true, value: box });
  }

  const get = window.fetch.bind(window);
  window.fetch = (u, o) => get(typeof u === 'string' && u.startsWith('/api/') ? BACK + u : u, o);

  // Live connections go to the game's server. Someone who left the page open rests after a while: the free host counts hours and data.
  const socks = new Set(); let resting = false, gone = null, seen = Date.now(), up = false;
  let io = window.io;
  const wrap = f => Object.assign((a, b) => { const s = typeof a === 'string' ? f(BACK + a, b) : f(BACK, a); socks.add(s); s.on('connect', () => { up = true; hide(); }); return s; }, f);
  Object.defineProperty(window, 'io', { configurable: true, get: () => io, set: f => { io = wrap(f); } });
  const rest = () => { if (resting) return; resting = true; for (const s of socks) s.disconnect(); note('Paused', 'You were away for a while.', '<button type="button">Keep playing</button>'); box.querySelector('button').onclick = wake; };
  const wake = () => { seen = Date.now(); if (!resting) return; resting = false; hide(); for (const s of socks) s.connect(); };
  const HID = 10 * 60e3, IDLE = 30 * 60e3;
  document.addEventListener('visibilitychange', () => { clearTimeout(gone); if (document.hidden) gone = setTimeout(rest, HID); else wake(); });
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => { seen = Date.now(); }, { passive: true, capture: true });
  setInterval(() => { if (Date.now() - seen > IDLE) rest(); }, 60e3);

  // A free server sleeps when nobody plays and needs about a minute to get up. Say so, and always offer the solo game.
  let box = null;
  const note = (t, p, more) => {
    if (!box) { box = document.createElement('div'); box.id = 'online-note'; box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#0b1020e6;color:#fff;font:18px/1.5 system-ui,sans-serif;text-align:center;padding:24px'; (document.body || document.documentElement).append(box); }
    box.innerHTML = `<div><div style="font-size:30px;font-weight:700">${t}</div><p style="margin:8px 0 20px">${p}</p>${more}</div>`;
    for (const b of box.querySelectorAll('a,button')) b.style.cssText = 'display:inline-block;padding:14px 26px;border:0;border-radius:12px;background:#ffd25e;color:#22160a;font:700 18px system-ui,sans-serif;text-decoration:none;cursor:pointer';
  };
  function hide() { if (box) { box.remove(); box = null; } }
  const solo = `<a href="${new URL('../play/', location.href.split(/[?#]/)[0])}">Play solo</a>`, t0 = Date.now(); let slow = false;
  (async function knock() {
    for (;;) {
      const ok = await get(BACK + '/healthz', { cache: 'no-store', signal: AbortSignal.timeout(20000) }).then(r => r.ok, () => false);
      if (ok) { if (slow && ID === 'rarefy') return location.reload(); up = true; return hide(); }   // Rarefy asks for its question list once, at the start
      if (up) return;
      await new Promise(r => setTimeout(r, 3000));
    }
  })();
  setInterval(() => {
    if (up || resting) return; const s = (Date.now() - t0) / 1000;
    if (s > 4 && !slow) { slow = true; note('Waking up the server…', 'This can take a minute.', solo); }
    if (s > 120 && box && !box.dataset.late) { note('Online is closed right now', 'Try again later.', solo); box.dataset.late = 1; }
  }, 1000);
})();
