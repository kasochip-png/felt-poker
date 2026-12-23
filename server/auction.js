// The Auction House (Dec 23). One treasure at a time stands on the stage (src/auction6.js). A bid takes your chips right away and
// gives the last bidder theirs back; when nobody tops a bid the hammer falls and that bid is spent for good. Treasures are for show:
// they float over the winner's head and never touch the odds. Every copy has a number, and each copy sold raises the opening price.
const IDLE = +process.env.AUC_IDLE_MS || 5 * 60e3, CALL = +process.env.AUC_CALL_MS || 45e3, SNIPE = 20e3, GAP = +process.env.AUC_GAP_MS || 9e3;
const ITEMS = [['dice', 'Ruby Dice', 20000], ['shoe', 'Golden Horseshoe', 60000], ['ace', 'Crystal Ace', 150000], ['rocket', 'Golden Rocket', 400000],
  ['wheel', 'Little Roulette', 1000000], ['seven', 'Triple Sevens', 3000000], ['egg', 'Emerald Dragon Egg', 10000000], ['gem', 'The Big Diamond', 40000000]].map(([id, name, open]) => ({ id, name, open }));
const item = id => ITEMS.find(x => x.id === id);

module.exports = function auction({ io, store, onWin }) {
  let S = null, busy = Promise.resolve(), bootP = null;
  const openAt = id => Math.round(item(id).open * Math.min(10, 1 + 0.2 * ((S.sold || {})[id] || 0)) / 1000) * 1000;
  const minBid = () => S.bid ? Math.ceil(S.bid * 1.1 / 1000) * 1000 : openAt(S.item);
  const pub = () => S && { n: S.n, item: S.item, name: item(S.item).name, no: ((S.sold || {})[S.item] || 0) + (S.phase === 'open' ? 1 : S.by ? 0 : 1), phase: S.phase, bid: S.bid, by: S.name || null, min: minBid(), left: Math.max(0, S.ends - Date.now()) };
  const save = () => store.kvSet ? store.kvSet('auction', S) : Promise.resolve();
  const say = () => io.emit('felt.auc', pub());
  // everything that changes the auction runs one at a time
  const run = fn => { const p = busy.then(fn); busy = p.catch(e => console.error('auction', e && e.message)); return p; };
  function boot() { return bootP || (bootP = (async () => {
    const o = store.kvGet ? await store.kvGet('auction').catch(() => null) : null;
    if (o && item(o.item)) { S = o; if (S.phase === 'open') S.ends = Date.now() + (S.bid ? CALL : IDLE); }   // after a restart the bid stands and the count starts over
    else S = { n: 1, item: 'dice', sold: {}, phase: 'open', bid: 0, by: null, name: null, ends: Date.now() + IDLE };
  })()); }
  async function next() { const i = ITEMS.findIndex(x => x.id === S.item); Object.assign(S, { n: S.n + 1, item: ITEMS[(i + 1) % ITEMS.length].id, phase: 'open', bid: 0, by: null, name: null, ends: Date.now() + IDLE }); await save(); say(); }
  async function hammer() {
    if (S.by) {
      const no = ((S.sold || {})[S.item] || 0) + 1, p = await store.get(S.by), st = (p && p.stats) || {}; S.sold = Object.assign({}, S.sold, { [S.item]: no });
      if (p) { await store.stat(S.by, { tro: Object.assign({}, st.tro, { [S.item]: no }), troOn: S.item, spent: (st.spent || 0) + S.bid }); onWin && onWin(S.by, S.item); io.to('p:' + S.by).emit('felt.aucWon', { item: S.item, name: item(S.item).name, no, bid: S.bid }); }
    }
    S.phase = 'done'; S.ends = Date.now() + GAP; await save(); say();
  }
  boot(); setInterval(() => { if (S && Date.now() >= S.ends) run(async () => { if (Date.now() < S.ends) return; if (S.phase === 'open') await hammer(); else await next(); }); }, 500).unref();
  return {
    ITEMS, item, state: async () => { await boot(); return pub(); },
    // resolves to an error text, or { bank }
    bid: (pid, amt, n) => run(async () => {
      await boot(); if (S.phase !== 'open' || S.n !== n || Date.now() >= S.ends) return 'The hammer already fell on that one.';
      const p = await store.get(pid); if (!p) return 'signed_out'; if (((p.stats || {}).tro || {})[S.item]) return 'You already own the ' + item(S.item).name + '. Another treasure is up next.';
      if (S.by === pid) return 'You already have the top bid.'; if (!(amt >= minBid() && amt <= 1e13)) return 'The next bid is at least ' + minBid().toLocaleString('en-US') + ' chips.';
      const bank = await store.add(pid, -amt); if (bank == null) return 'Not enough chips in your bank.';
      const old = S.by, back = S.bid; Object.assign(S, { bid: amt, by: pid, name: p.name, ends: Math.max(back ? Date.now() + SNIPE : Date.now() + CALL, back ? S.ends : 0) }); await save();
      if (old) { const b = await store.add(old, back); io.to('p:' + old).emit('felt.aucOut', { by: p.name, item: item(S.item).name, back, bank: b }); }
      say(); return { bank };
    })
  };
};
