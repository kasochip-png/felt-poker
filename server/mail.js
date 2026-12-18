// "If FELT moves" email list (Kason, Dec 16): players can choose to leave an email so that, if the game gets
// blocked (for example on a school network) or moves to a new address, the owner can email them the new link.
// Always optional, never needed to play. Saved: the email, a display name (if any) and when they signed up. Nothing else.
// Moderators export it from the Moderator panel; with ADMIN_KEY set on the server it is also at /signups.csv?key=ADMIN_KEY.
const MAX_LIST = 20000;
// the in-game reminder (pop-up up to twice a day + a button) runs until this time; MAIL_PUSH_UNTIL (ISO date or 'off') overrides
// (pushed again with the chip reward on Dec 17: now runs to Dec 21, 11 PM Central)
const PUSH_UNTIL = process.env.MAIL_PUSH_UNTIL === 'off' ? 0 : Date.parse(process.env.MAIL_PUSH_UNTIL || '2026-12-22T05:00:00Z');   // Dec 21, 11 PM Central
// one-time reward for being on the list (Kason, Dec 17): 10,000 to 25,000 chips (in steps of 500), once per account and
// once per email address, paid by the server. Players who joined before the reward get it the next time they sign in.
const BONUS_MIN = 25000, BONUS_MAX = 25000, BONUS_STEP = 500;
const bonusRoll = () => BONUS_MIN + BONUS_STEP * Math.floor(Math.random() * ((BONUS_MAX - BONUS_MIN) / BONUS_STEP + 1));

const cleanEmail = e => String(e || '').trim().slice(0, 120);
const keyOf = e => cleanEmail(e).toLowerCase();
const EMAIL = /^[^\s@<>()[\]\\,;:"']+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24);

// spreadsheet-safe CSV cell (a cell starting with = + - @ is shown as text, never run as a formula)
const cell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function toCsv(list) {
  return 'email,name,signed_up\n' + list.map(x => [x.email, x.name || '', new Date(x.at).toISOString()].map(cell).join(',')).join('\n') + (list.length ? '\n' : '');
}

module.exports = function mail({ store, isAdmin, ready, withP, io }) {
  const lock = withP || ((id, fn) => fn());
  let kvChain = Promise.resolve();   // the email → account map is one stored value: change it one at a time
  const kvOnce = fn => (kvChain = kvChain.then(fn, fn));
  // pay the reward once. Returns { got } when paid now, { had } when this account already got it, { taken } when another
  // account already got the reward for this email, or null when the account is gone.
  const grant = (pid, key) => lock(pid, async () => {
    const p = await store.get(pid); if (!p) return null;
    const had = (p.stats || {}).mailBonus; if (had) return { had };
    // one reward per browser too: a second account on the same device can't farm it with a new address
    const devs = (p.stats || {}).devs || [];
    if (devs.length && store.linked) for (const o of await store.linked('devs', devs)) { if (o.id === pid) continue; const q = await store.get(o.id); if (q && q.stats && q.stats.mailBonus) return { taken: true }; }
    if (key) {
      const r = await kvOnce(async () => {
        const used = (await store.kvGet('mail_bonus_keys')) || {};
        if (used[key] && used[key] !== pid) return 'taken';
        used[key] = pid; await store.kvSet('mail_bonus_keys', used); return 'ok';
      });
      if (r === 'taken') return { taken: true };
    }
    const amt = bonusRoll(), bank = await store.add(pid, amt); if (bank == null) return null;
    await store.stat(pid, { mailBonus: amt });
    console.log('MAIL BONUS', amt);
    if (io) io.to('p:' + pid).emit('comp.bank', { bank, note: '+' + amt.toLocaleString('en-US') + ' chips for joining the email list!' });
    return { got: amt, bank };
  });
  const busy = new Map();   // per player / address: recent list actions, to stop spam
  const tooMany = k => {
    const t = Date.now(), recent = (busy.get(k) || []).filter(x => t - x < 3600e3);
    if (recent.length >= 8) return true;
    recent.push(t); busy.set(k, recent); if (busy.size > 5000) busy.clear(); return false;
  };
  const who = socket => socket.pid || (socket.handshake.headers['x-forwarded-for'] || '').split(',')[0].trim() || socket.handshake.address || socket.id;

  function attach(socket) {
    socket.emit('felt.mailpush', { until: PUSH_UNTIL, now: Date.now() });
    const fail = (cb, msg) => cb && cb({ error: msg });
    const on = (ev, fn) => socket.on(ev, async (m, cb) => { if (typeof m === 'function') { cb = m; m = {}; } try { await ready; await fn(m || {}, cb); } catch (e) { console.error('mail', e); fail(cb, 'Server problem, try again.'); } });

    // is this signed-in player already on the list? (so they are not asked again on a new device)
    on('mail.status', async (m, cb) => {
      const p = socket.pid ? await store.get(socket.pid) : null, on = !!(p && p.stats && p.stats.mailOn);
      // joined before the reward existed: pay it now
      const g = on ? await grant(p.id, null) : null;
      cb && cb({ ok: true, on, bonus: g ? (g.got || g.had || 0) : ((p && p.stats && p.stats.mailBonus) || 0), got: (g && g.got) || 0, until: PUSH_UNTIL, now: Date.now(), min: BONUS_MIN, max: BONUS_MAX });
    });
    on('mail.add', async (m, cb) => {
      const email = cleanEmail(m.email);
      if (!EMAIL.test(email)) return fail(cb, 'That doesn’t look like an email address. Check it and try again.');
      if (tooMany(who(socket))) return fail(cb, 'That’s a lot of tries. Wait a bit and try again.');
      if ((await store.mailCount()) >= MAX_LIST && !(await store.mailHas(keyOf(email)))) return fail(cb, 'The list is full right now.');
      const p = socket.pid ? await store.get(socket.pid) : null;
      const name = p ? p.name : cleanName(m.name);
      await store.mailAdd(keyOf(email), email, name, Date.now());
      if (p) await store.stat(p.id, { mailOn: 1 });
      console.log('MAIL LIST +1');   // never log the address itself
      const g = p ? await grant(p.id, keyOf(email)) : null;
      cb && cb({ ok: true, email, got: (g && g.got) || 0, bonus: g ? (g.got || g.had || 0) : 0, taken: !!(g && g.taken), signedIn: !!p });
    });
    // anyone can take an address off the list; the answer is the same whether it was there or not
    on('mail.remove', async (m, cb) => {
      const email = cleanEmail(m.email);
      if (!EMAIL.test(email)) return fail(cb, 'Type the email address you signed up with.');
      if (tooMany(who(socket))) return fail(cb, 'That’s a lot of tries. Wait a bit and try again.');
      await store.mailDel(keyOf(email));
      if (socket.pid) await store.stat(socket.pid, { mailOn: null });
      console.log('MAIL LIST -1');
      cb && cb({ ok: true });
    });
    // moderators only: the whole list as CSV
    on('mail.export', async (m, cb) => {
      const me = socket.pid && await store.get(socket.pid); if (!isAdmin(me)) return fail(cb, 'Moderators only.');
      const list = await store.mailAll();
      console.log('MAIL LIST exported by', me.name, list.length);
      cb && cb({ ok: true, count: list.length, csv: toCsv(list) });
    });
  }
  return { attach, csv: async () => toCsv(await store.mailAll()), PUSH_UNTIL, grant };
};
module.exports.toCsv = toCsv;
module.exports.EMAIL = EMAIL;
module.exports.BONUS = { min: BONUS_MIN, max: BONUS_MAX, step: BONUS_STEP };
