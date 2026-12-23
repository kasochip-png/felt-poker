// The Hall of Gold (Dec 23): three plinths by the entrance (src/statue6.js). Paying a plinth's price puts a gold statue of your character on it.
// Taking one that is in use costs a quarter more than its owner paid; that price drifts back to the opening price over a week. The chips
// are spent for good and nobody is paid out. Statues are for show and never touch the odds.
const OPEN = [100000, 1000000, 250000], WEEK = 7 * 864e5;

module.exports = function statues({ io, store, lookOf }) {
  let S = null, bootP = null, busy = Promise.resolve();
  const boot = () => bootP || (bootP = (async () => { const o = store.kvGet ? await store.kvGet('statues').catch(() => null) : null; S = [0, 1, 2].map(i => (o && o[i] && o[i].pid && o[i].paid > 0 && o[i]) || null); })());
  const price = i => { const s = S[i]; if (!s) return OPEN[i]; const top = s.paid * 1.25, left = Math.max(0, 1 - (Date.now() - s.at) / WEEK); return Math.ceil((OPEN[i] + Math.max(0, top - OPEN[i]) * left) / 1000) * 1000; };
  const pub = pid => S.map((s, i) => ({ price: price(i), mine: !!(s && s.pid === pid), who: s ? { name: s.name, look: s.look, paid: s.paid } : null }));
  return {
    state: async pid => { await boot(); return pub(pid); },
    // one purchase at a time: resolves to an error text, or { bank, spots }
    raise: (pid, i, most) => { const p = busy.then(async () => {
      await boot(); if (!(i in OPEN)) return 'Pick a plinth.'; const s = S[i]; if (s && s.pid === pid) return 'That statue is already you.'; const cost = price(i);
      if (!(most >= cost)) return 'That plinth is ' + cost.toLocaleString('en-US') + ' chips now.';
      const who = await store.get(pid); if (!who) return 'signed_out'; const bank = await store.add(pid, -cost); if (bank == null) return 'Not enough chips in your bank.';
      S[i] = { pid, name: who.name, look: lookOf(pid, who), paid: cost, at: Date.now() }; if (store.kvSet) await store.kvSet('statues', S).catch(e => console.error('statues', e.message));
      await store.stat(pid, { spent: ((who.stats || {}).spent || 0) + cost }).catch(() => {});
      io.emit('felt.statue', { spots: S.map(q => q && { name: q.name, look: q.look, paid: q.paid }), i, name: who.name, over: s ? s.name : null }); return { bank, cost, spots: pub(pid) };
    }); busy = p.catch(e => console.error('statues', e && e.message)); return p; }
  };
};
