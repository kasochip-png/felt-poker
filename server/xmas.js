// Christmas (5.30): every so often Santa flies over the casino floor and drops presents at the golden-chip spots.
// The first player to walk into a present gets a few chips. One present per player per flight, a daily cap per player,
// and a moderator can call Santa right away from the Moderator panel.
const crypto = require('crypto');
const EVERY = +process.env.SANTA_EVERY_MS || 9 * 60e3;   // a flight about every 9 minutes
const LAST = +process.env.SANTA_LAST_MS || 6 * 60e3;     // presents stay down this long
const DROPS = +process.env.SANTA_DROPS || 6, PAY = +process.env.SANTA_PAY || 100, DAY_CAP = +process.env.SANTA_DAY_CAP || 15;
const SPOTS = 24;                                         // must match TREASURE5 in src/casino5.js
const UNTIL = Date.parse(process.env.SANTA_UNTIL || '2027-01-02T06:00:00Z');

module.exports = function xmas({ io, store, isAdmin, ready }) {
  let run = null, seq = 0;
  const day = () => Math.floor((Date.now() - 6 * 3600e3) / 86400e3);   // Central-time day
  const got = new Map();                                    // pid -> { day, n }
  const pub = fresh => run && { id: run.id, drops: run.drops, taken: run.taken, until: run.until, fresh: !!fresh };
  function fly() {
    if (Date.now() > UNTIL) return null;
    const idx = []; while (idx.length < Math.min(DROPS, SPOTS)) { const i = crypto.randomInt(SPOTS); if (!idx.includes(i)) idx.push(i); }
    run = { id: 's' + Date.now().toString(36) + (++seq), drops: idx.map((i, n) => ({ k: 'g' + n, i })), taken: {}, by: {}, until: Date.now() + LAST };
    io.emit('xmas.santa', pub(true)); console.log('SANTA flight', run.id);
    return run;
  }
  setInterval(() => { if (run && Date.now() > run.until && Object.keys(run.taken).length < run.drops.length) { run = null; io.emit('xmas.santa', null); } }, 15e3).unref();
  setTimeout(function tick() { fly(); setTimeout(tick, EVERY + crypto.randomInt(120e3)).unref(); }, +process.env.SANTA_FIRST_MS || 90e3).unref();

  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    if (run && Date.now() < run.until) socket.emit('xmas.santa', pub(false));
    socket.on('xmas.grab', async (m, cb) => {
      try {
        await ready; if (!socket.pid) return fail(cb, 'signed_out');
        if (!run || run.id !== String((m || {}).id || '') || Date.now() > run.until) return fail(cb, 'gone');
        const k = String(m.k || ''); if (!run.drops.some(d => d.k === k)) return fail(cb, 'gone');
        if (run.taken[k]) return fail(cb, 'gone');
        if (run.by[socket.pid]) return fail(cb, 'You already opened a present from this flight. Leave one for someone else!');
        const g = got.get(socket.pid), d = day(); const n = g && g.day === d ? g.n : 0;
        if (n >= DAY_CAP) return fail(cb, 'You opened plenty of presents today. Santa will be back tomorrow!');
        const p = await store.get(socket.pid); if (!p) return fail(cb, 'signed_out');
        run.taken[k] = p.name; run.by[socket.pid] = k; got.set(socket.pid, { day: d, n: n + 1 }); if (got.size > 20000) got.clear();
        const bank = await store.add(p.id, PAY);
        io.emit('xmas.taken', { id: run.id, k, name: p.name });
        cb && cb({ ok: true, pay: PAY, bank });
      } catch (e) { console.error('xmas', e); fail(cb, 'Server problem, try again.'); }
    });
    socket.on('xmas.call', async (m, cb) => {   // moderators: send Santa now
      try { const me = socket.pid && await store.get(socket.pid); if (!isAdmin(me)) return fail(cb, 'Moderators only.'); fly(); cb && cb({ ok: true, msg: 'Santa is on his way.' }); }
      catch (e) { fail(cb, 'Server problem, try again.'); }
    });
  }
  return { attach, fly, get run() { return run; } };
};
