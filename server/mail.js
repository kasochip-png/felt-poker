// "If FELT moves" email list (Kason, Dec 16): players can choose to leave an email so that, if the game gets
// blocked (for example on a school network) or moves to a new address, the owner can email them the new link.
// Always optional, never needed to play. Saved: the email, a display name (if any) and when they signed up. Nothing else.
// Moderators export it from the Moderator panel; with ADMIN_KEY set on the server it is also at /signups.csv?key=ADMIN_KEY.
const MAX_LIST = 20000;
// the in-game reminder (pop-up up to twice a day + a button) runs until this time; MAIL_PUSH_UNTIL (ISO date or 'off') overrides
const PUSH_UNTIL = process.env.MAIL_PUSH_UNTIL === 'off' ? 0 : Date.parse(process.env.MAIL_PUSH_UNTIL || '2026-12-19T05:00:00Z');   // Dec 18, 11 PM Central

const cleanEmail = e => String(e || '').trim().slice(0, 120);
const keyOf = e => cleanEmail(e).toLowerCase();
const EMAIL = /^[^\s@<>()[\]\\,;:"']+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24);

// spreadsheet-safe CSV cell (a cell starting with = + - @ is shown as text, never run as a formula)
const cell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function toCsv(list) {
  return 'email,name,signed_up\n' + list.map(x => [x.email, x.name || '', new Date(x.at).toISOString()].map(cell).join(',')).join('\n') + (list.length ? '\n' : '');
}

module.exports = function mail({ store, isAdmin, ready }) {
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
      const p = socket.pid ? await store.get(socket.pid) : null;
      cb && cb({ ok: true, on: !!(p && p.stats && p.stats.mailOn), until: PUSH_UNTIL, now: Date.now() });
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
      cb && cb({ ok: true, email });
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
  return { attach, csv: async () => toCsv(await store.mailAll()), PUSH_UNTIL };
};
module.exports.toCsv = toCsv;
module.exports.EMAIL = EMAIL;
