// The Penthouse (Dec 23): a private suite of your own at the top of the casino (src/pent6.js). You buy it once, furnish it piece by piece,
// and friends can come up while you are in it. A party opens the doors to everyone for five minutes. All of it is spent for good, nothing is
// ever paid out and nothing here touches a game. Everyone can walk through the furnished model suite for free.
const PRICE = 10000000, PARTY = 1000000, PARTY_MS = +process.env.PARTY_MS || 5 * 60e3, FULL = 24, INVITE_GAP = 60e3;
const ITEMS = [500000, 1000000, 2500000, 5000000, 7500000, 15000000];   // fireplace, pool table, aquarium, grand piano, hot tub, dance floor

module.exports = function penthouse({ io, store, lookOf }) {
  const at = new Map();        // player -> the suite they are in: an owner's id, or 'show'
  const party = new Map();     // owner -> { name, end }
  const asked = new Map();     // owner -> when they last sent invites
  const st = p => (p && p.stats) || {}, itemsOf = p => (st(p).pentItems || []).filter(k => ITEMS[k]);
  const live = id => { const q = party.get(id); if (q && q.end > Date.now()) return q; party.delete(id); return null; };
  const count = id => { let n = 0; for (const v of at.values()) if (v === id) n++; return n; };
  async function doors(pid) {   // the suites this player may walk into right now
    const mine = new Set(st(await store.get(pid)).friends || []), out = [];
    for (const [who, room] of at) if (who === room && who !== pid && (live(who) || mine.has(who))) { const p = await store.get(who); if (p) out.push({ id: who, name: p.name, party: !!live(who) }); }
    return out.sort((a, b) => b.party - a.party).slice(0, 3);
  }
  const suite = p => ({ room: p.id, name: p.name, items: itemsOf(p), look: lookOf(p.id, p), party: (live(p.id) || {}).end - Date.now() || 0 });
  return {
    PRICE, ITEMS, PARTY,
    in: (pid, room) => (room && at.get(pid) === room ? room : null),
    gone: pid => at.delete(pid),
    state: async pid => { const p = await store.get(pid); return { price: PRICE, prices: ITEMS, partyPrice: PARTY, own: !!st(p).pent, items: itemsOf(p), party: (live(pid) || {}).end - Date.now() || 0, doors: await doors(pid) }; },
    // the four below run inside the player's own lock: each resolves to an error text or the answer
    buy: async (pid, k) => {   // k: a furnishing, or nothing for the suite itself
      const p = await store.get(pid), s = st(p), item = k != null; if (!p) return 'signed_out';
      if (item && !(Number.isInteger(k) && ITEMS[k])) return 'Pick something from the shelves.'; if (item && !s.pent) return 'You need the penthouse first.'; if (item && itemsOf(p).includes(k)) return 'You already have that.'; if (!item && s.pent) return 'The penthouse is already yours.';
      const cost = item ? ITEMS[k] : PRICE, bank = await store.add(pid, -cost); if (bank == null) return 'Not enough chips in your bank.';
      await store.stat(pid, item ? { pentItems: itemsOf(p).concat(k).sort((a, b) => a - b), spent: (s.spent || 0) + cost } : { pent: 1, spent: (s.spent || 0) + cost });
      if (item) for (const [who, room] of at) { if (room === pid) io.to('p:' + who).emit('felt.pentitem', { room: pid, k }); } else io.emit('felt.pent', { name: p.name });
      return { bank, own: true, items: itemsOf(await store.get(pid)) };
    },
    go: async (pid, to) => {
      if (to === 'show') { at.set(pid, 'show'); return { room: 'show', name: null, items: ITEMS.map((c, i) => i), look: null, party: 0 }; }
      if (to === 'roof') { at.set(pid, 'roof'); return { room: 'roof', name: null }; }   // the Rooftop (src/roof6.js): open to everyone
      const id = to === 'me' ? pid : String(to || ''), p = await store.get(id); if (!p) return 'That suite is not there.';
      if (id === pid) { if (!st(p).pent) return 'You need the penthouse first.'; at.set(pid, pid); return suite(p); }
      if (at.get(id) !== id) return p.name + ' is not upstairs right now.'; if (!live(id) && !(st(await store.get(pid)).friends || []).includes(id)) return 'That door is for friends only.'; if (count(id) >= FULL) return 'It is full up there. Try again in a minute.';
      at.set(pid, id); return suite(p);
    },
    invite: async pid => {   // a tap on the shoulder for every friend who is online
      const p = await store.get(pid), t = Date.now(); if (at.get(pid) !== pid) return 'Go up to your penthouse first.'; if (t - (asked.get(pid) || 0) < INVITE_GAP) return 'You just invited them. Give it a minute.'; const fr = st(p).friends || []; if (!fr.length) return 'Add some friends first, then invite them up.';
      asked.set(pid, t); for (const id of fr) if (at.get(id) !== pid) io.to('p:' + id).emit('felt.pentinv', { id: pid, name: p.name, party: !!live(pid) }); return { ok: true, sent: fr.length };
    },
    party: async pid => {
      const p = await store.get(pid); if (at.get(pid) !== pid || !st(p).pent) return 'Go up to your penthouse first.'; if (live(pid)) return 'Your party is still going.';
      const q = { name: p.name, end: Date.now() + PARTY_MS }; party.set(pid, q); const bank = await store.add(pid, -PARTY); if (bank == null) { party.delete(pid); return 'Not enough chips in your bank.'; }
      await store.stat(pid, { spent: (st(p).spent || 0) + PARTY }); io.emit('felt.party', { id: pid, name: p.name, ms: PARTY_MS }); return { bank, party: PARTY_MS };
    }
  };
};
