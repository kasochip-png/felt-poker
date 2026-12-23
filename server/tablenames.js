// Name a Table (Dec 23): the Sign Shop (src/sign6.js). Paying a table's price hangs a brass sign with your name on it, for everyone who
// walks by. Taking over a named table costs a quarter more than its owner paid; that price drifts back to the opening price over a week.
// The chips are spent for good and nobody is paid out. A name on a table is for show and never touches the game played there.
const OPEN = {}, WEEK = 7 * 864e5;
for (let n = 1; n <= 10; n++) OPEN[n] = 50000;                       // the main floor
for (const n of [14, 15, 16, 17, 18, 19, 20, 21]) OPEN[n] = 100000;  // the balconies
for (const n of [11, 13, 22, 23]) OPEN[n] = 500000;                  // High Limit
const NUMS = Object.keys(OPEN).map(Number);

module.exports = function tableNames({ io, store }) {
  let S = null, bootP = null, busy = Promise.resolve();
  const boot = () => bootP || (bootP = (async () => { const o = (store.kvGet ? await store.kvGet('tablenames').catch(() => null) : null) || {}; S = {}; for (const n of NUMS) if (o[n] && o[n].pid && o[n].paid > 0) S[n] = o[n]; })());
  const price = n => { const s = S[n]; if (!s) return OPEN[n]; const left = Math.max(0, 1 - (Date.now() - s.at) / WEEK); return Math.ceil((OPEN[n] + Math.max(0, s.paid * 1.25 - OPEN[n]) * left) / 1000) * 1000; };
  const pub = pid => NUMS.map(n => ({ n, price: price(n), mine: !!(S[n] && S[n].pid === pid), name: S[n] ? S[n].name : null }));
  return {
    state: async pid => { await boot(); return pub(pid); },
    // one purchase at a time: resolves to an error text, or { bank, tables }
    buy: (pid, n, most) => { const p = busy.then(async () => {
      await boot(); if (!NUMS.includes(n)) return 'Pick a table.'; const s = S[n]; if (s && s.pid === pid) return 'That table already has your name on it.'; const cost = price(n);
      if (!(most >= cost)) return 'That table is ' + cost.toLocaleString('en-US') + ' chips now.';
      const who = await store.get(pid); if (!who) return 'signed_out'; const bank = await store.add(pid, -cost); if (bank == null) return 'Not enough chips in your bank.';
      S[n] = { pid, name: who.name, paid: cost, at: Date.now() }; if (store.kvSet) await store.kvSet('tablenames', S).catch(e => console.error('tablenames', e.message));
      await store.stat(pid, { spent: ((who.stats || {}).spent || 0) + cost }).catch(() => {});
      io.emit('felt.sign', { n, name: who.name, price: price(n), over: s ? s.name : null }); return { bank, cost, tables: pub(pid) };
    }); busy = p.catch(e => console.error('tablenames', e && e.message)); return p; }
  };
};
