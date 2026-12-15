const crypto = require("crypto");
// Competitive mode: chips belong to a saved player profile and follow them from table to table.
// The server is the only one that can bring chips onto a competitive table (buy-in / top-up), and it
// pays chips back to the player's bank whenever their seat leaves the table (or the table closes).
// Every client write to a competitive table is checked so nobody can give themselves chips.
const FE = require('../src/engine.js');
const SHOP = require('../src/shop.js');
const CRAPS = require('../src/craps.js');
const WAR = require('../src/war.js');
const HILO = require('../src/hilo.js');
const SCRATCH = require('../src/scratch.js');
const PULLTAB = require('../src/pulltab.js');
const RLW = require('../src/roulette.js');
const REDDOG = require('../src/reddog.js');
const PLINKO = require('../src/plinko.js');
const VPOKER = require('../src/vpoker.js');
const BACC = require('../src/baccarat.js');
const SICBO = require('../src/sicbo.js');
const KENO = require('../src/keno.js');
const TCP = require('../src/tcp.js');
const PAIGOW = require('../src/paigow.js');
const LIR = require('../src/letitride.js');
const UTH = require('../src/uth.js');
const CRASH = require('../src/crash.js');
const STIMULUS = 10000;   // one-time chips for players who started before the 3D casino
// Roulette (single zero). Bets: n (one number, 35 to 1), red/black/odd/even/low/high (1 to 1), d1-d3 dozens and c1-c3 columns (2 to 1).
const RL_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
function rlWins(b, n) {
  if (b.k === 'n') return b.n === n ? 35 : -1;
  if (n === 0) return -1;
  const red = RL_RED.includes(n);
  switch (b.k) {
    case 'red': return red ? 1 : -1; case 'black': return red ? -1 : 1;
    case 'odd': return n % 2 ? 1 : -1; case 'even': return n % 2 ? -1 : 1;
    case 'low': return n <= 18 ? 1 : -1; case 'high': return n >= 19 ? 1 : -1;
    case 'd1': case 'd2': case 'd3': return Math.ceil(n / 12) === +b.k[1] ? 2 : -1;
    case 'c1': case 'c2': case 'c3': return ((n - 1) % 3) + 1 === +b.k[1] ? 2 : -1;
  }
  return -1;
}
const RL_KINDS = ['n', 'red', 'black', 'odd', 'even', 'low', 'high', 'd1', 'd2', 'd3', 'c1', 'c2', 'c3'];
const RL_MIN = 10, RL_MAX = 10000;

const POKER_STAKES = [[5, 10], [10, 20], [25, 50], [50, 100], [100, 200], [250, 500], [1000, 2000]];
const BJ_STAKES = [10, 25, 50, 100, 250, 500, 2000];
const WHEEL = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_W = [14, 14, 14, 12, 12, 10, 9, 7, 5, 3];
const SPIN_COOLDOWN = 4 * 3600e3;
const BROKE = 200;
// Slots (chips only). Reels show card suits, BAR and 7. Returns about 93% of chips bet over time.
const SLOT_SYM = ['S', 'H', 'D', 'C', 'B', '7'], SLOT_W = [4, 4, 4, 4, 2, 1], SLOT_BETS = [10, 25, 50, 100, 250, 500, 1000];
function slotPay(a) {
  const n7 = a.filter(x => x === '7').length, nB = a.filter(x => x === 'B').length;
  if (n7 === 3) return [200, 'Triple 7s'];
  if (nB === 3) return [50, 'Triple BAR'];
  if (n7 === 2) return [12, 'Two 7s'];
  if (a[0] === a[1] && a[1] === a[2]) return [8, 'Three of a suit'];
  if (a.every(x => x === 'H' || x === 'D')) return [2, 'All red'];
  if (a.every(x => x === 'S' || x === 'C')) return [2, 'All black'];
  if (nB === 2) return [3, 'Two BARs'];
  if (n7 === 1) return [1, 'Lucky 7'];
  return [0, ''];
}
function slotReel(W) { W = W || SLOT_W; const t = W.reduce((a, b) => a + b, 0); let x = require('crypto').randomInt(t), i = 0; while (x >= W[i]) { x -= W[i]; i++; } return SLOT_SYM[i]; }
// Lucky 10: the first 10 minutes of every hour, 7s land more often on the slots (about 101% back over time instead of 93%).
const SLOT_W_LUCKY = [16, 16, 16, 16, 8, 5];
// leaderboard hides anyone under this many chips (Peter's request: keep broke and brand-new accounts off the board)
const LEAD_MIN = Math.max(0, +process.env.LEAD_MIN || 5000);
const LUCKY_EVERY = (+process.env.LUCKY_EVERY_MIN || 60) * 60e3, LUCKY_LEN = (+process.env.LUCKY_MIN || 10) * 60e3;
function luckyAt(t) { const into = t % LUCKY_EVERY, on = into < LUCKY_LEN; return { now: t, on, ends: on ? t - into + LUCKY_LEN : 0, next: on ? t - into + LUCKY_EVERY : t - into + LUCKY_EVERY }; }
// jackpot broadcasts: big wins are announced to everyone online
const JACKPOT_SLOT_X = 50, JACKPOT_RL = 10000, JACKPOT_GAP = 4000;
const DAILY = [100, 150, 200, 250, 300, 400, 500];   // day 1..7+ of a login streak
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,15}$/;

const IB_STAKES = [5, 10, 25, 50, 100, 250];
function stakesOf(game, k) {
  if (game === 'inbetween') {
    const a = IB_STAKES[k] || IB_STAKES[0];
    return { ante: a, minBuy: a * 20, maxBuy: a * 100, botStack: a * 100, label: a + '–' + (a * 50) + ' bets' };
  }
  if (game === 'blackjack') {
    const mn = BJ_STAKES[k] || BJ_STAKES[0];
    return { minBet: mn, maxBet: mn * 50, minBuy: mn * 10, maxBuy: mn * 100, botStack: mn * 100, label: mn + ' min bet' };
  }
  const s = POKER_STAKES[k] || POKER_STAKES[0];
  return { smallBlind: s[0], bigBlind: s[1], minBuy: s[1] * 20, maxBuy: s[1] * 100, botStack: s[1] * 100, label: s[0] + '/' + s[1] };
}
const LOCKED = ['comp', 'bustBonus', 'doubleUp', 'anteUp', 'bombEvery', 'anteOnly', 'capBB', 'rsa', 'prog', 'aof', 'multiBox', 'ante', 'solo', 'smallBlind', 'bigBlind', 'minBet', 'maxBet', 'minBuy', 'maxBuy', 'stakes'];
const humansOf = r => { const m = new Map(); (r && r.seats || []).forEach((s, i) => { if (s && !s.bot) m.set(s.id, { i, s }); }); return m; };
const isComp = r => !!(r && r.settings && r.settings.comp);
// chips a seat owns right now, counting what it has in the middle of a hand
function owned(r, s) {
  let n = s.stack || 0;
  if (r.game === 'poker' && r.phase === 'hand' && s.inHand) n += s.contributed || 0;
  if (r.game === 'blackjack' && (r.phase === 'playing' || r.phase === 'dealer')) n += (s.hands || []).reduce((t, h) => t + (h.bet || 0), 0);
  return n;
}

module.exports = function comp({ io, docs, pushDoc, store, profiles }) {
  const seatsOf = new Map();   // code -> Map(uid -> playerId)  (who owns each competitive seat)
  const escT = new Map();      // code -> debounce timer for saving chips on the table
  const tries = new Map();     // name -> {n, t}  (PIN guessing limit)
  const joinedAt = new Map();  // code|uid -> hand/round number when the seat was bought
  const looks = new Map();     // playerId -> character look (for the 3D casino)
  const onlineP = new Map();   // playerId -> number of open connections
  // which competitive table a player is sitting at right now (if any)
  function tableOf(pid) {
    for (const [code, m] of seatsOf) for (const [, p] of m) if (p === pid) {
      const d = docs.get(roomPath(code)); if (!d || !d.data) continue; const r = d.data;
      return { code, game: r.game, stakes: r.settings.stakes | 0, solo: !!r.settings.solo };
    }
    return null;
  }
  // tell your online friends when you sit down at a competitive table, so they can come and join (at most once per table every 10 minutes)
  const satSent = new Map();
  async function satAlert(pid, name, code, r) {
    const k = pid + '|' + code, t = Date.now(); if (!name || t - (satSent.get(k) || 0) < 600000) return; satSent.set(k, t);
    if (satSent.size > 5000) for (const [kk, tt] of satSent) if (t - tt > 600000) satSent.delete(kk);
    const p = await store.get(pid); const fr = ((p && p.stats) || {}).friends || [];
    for (const id of fr) if ((onlineP.get(id) || 0) > 0) io.to('p:' + id).emit('comp.friendsat', { name, code, game: r.game, stakes: r.settings.stakes | 0 });
  }
  const FRIEND_MAX = 100, REQ_MAX = 50;
  async function friendsOf(pid) {
    const p = await store.get(pid); if (!p) return { friends: [], requests: [] };
    const st = p.stats || {}, out = [], reqs = [];
    for (const id of (st.friends || [])) { const f = await store.get(id); if (!f) continue;
      out.push({ id, name: f.name, online: (onlineP.get(id) || 0) > 0, at: tableOf(id), look: looks.get(id) || SHOP.cleanLook((f.stats || {}).look, (f.stats || {}).owned, id) }); }
    for (const id of (st.freq || [])) { const f = await store.get(id); if (f) reqs.push({ id, name: f.name }); }
    out.sort((a, b) => (b.online - a.online) || (!!b.at - !!a.at) || a.name.localeCompare(b.name));
    return { friends: out, requests: reqs };
  }
  const ping = (pid, note) => io.to('p:' + pid).emit('comp.friends', { note });
  const lookOf = (code, uid) => { const m = seatsOf.get(code), pid = m && m.get(uid); return pid ? looks.get(pid) || SHOP.defaultLook(pid) : null; };
  // Refer a friend: both players get chips once the invited friend has really played (REF_HANDS hands on competitive tables).
  const REF_HANDS = 5, REF_BONUS = 2500, REF_WELCOME = 1500, REF_MAX = 50;
  const handNo = r => (r && (r.game === 'poker' ? r.handNumber : r.round)) || 0;
  async function countHands(pid, n) {
    if (!(n > 0)) return;
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, hands = (st.hands || 0) + n;
    await store.stat(pid, { hands });
    if (!st.ref || st.refPaid || hands < REF_HANDS) return;
    await store.stat(pid, { refPaid: true });
    const ref = await store.get(st.ref);
    const b1 = await store.add(pid, REF_WELCOME);
    io.to('p:' + pid).emit('comp.bank', { bank: b1, note: 'Invite bonus: +' + REF_WELCOME + ' chips for playing ' + REF_HANDS + ' hands!' });
    if (ref) {
      const rs = ref.stats || {};
      if ((rs.refCount || 0) >= REF_MAX) return;
      const cnt = (rs.refCount || 0) + 1, mile = SHOP.REF_MILES.find(x => x.n === cnt), extra = (mile && mile.chips) || 0;
      const upd = { refCount: cnt, refEarned: (rs.refEarned || 0) + REF_BONUS + extra };
      if (mile && mile.item && !(rs.owned || []).includes(mile.item)) upd.owned = (rs.owned || []).concat(mile.item);
      await store.stat(ref.id, upd);
      const b2 = await store.add(ref.id, REF_BONUS + extra);
      io.to('p:' + ref.id).emit('comp.bank', { bank: b2, note: p.name + ' joined from your invite: +' + (REF_BONUS + extra).toLocaleString('en-US') + ' chips!' + (mile && mile.item ? ' You unlocked ' + SHOP.BY[mile.item].name + '!' : '') });
    }
  }
  // Monday grand update: one fresh start for everyone who joined before RESET_AT (runs once; players get a season stamp).
  const RESET_AT = +process.env.RESET_AT_MS || Date.parse('2026-12-14T06:00:00Z');
  const RESET_MODE = process.env.RESET_MODE || 'chips';   // chips | outfits | all
  const SEASON = 's' + new Date(RESET_AT).toISOString().slice(0, 10);
  // one-time chip gifts from the owner (Kason). Each runs once per player and is stamped in their stats.
  // { set } puts the bank at exactly that amount; { amount } adds to it. (The 10B gift to sully was taken back the same morning: Kason asked for sully at 10,000.)
  const GRANTS = [{ key: 'g20261214-sully-reset', name: 'sully', set: 10000 }];
  async function grants() {
    for (const g of GRANTS) {
      const p = await store.byName(g.name); if (!p) continue;
      const raw = await store.raw(p.id), st = (raw && raw.stats) || {}, done = st.grants || [];
      if (done.includes(g.key)) continue;
      await store.stat(p.id, { grants: done.concat(g.key) });
      const bank = await store.add(p.id, g.set != null ? g.set - ((raw && Number(raw.bank)) || 0) : g.amount);
      console.log('comp: grant', g.key, 'to', p.name, '->', bank);
      io.to('p:' + p.id).emit('comp.bank', g.set != null ? { bank } : { bank, note: 'A gift from the house: +' + g.amount.toLocaleString('en-US') + ' chips!' });
    }
  }
  setInterval(() => { grants().catch(e => console.error('grants', e)); }, 60000).unref();
  async function seasonReset() {
    if (Date.now() < RESET_AT) return;
    const n = await store.resetSeason(SEASON, RESET_AT, RESET_MODE);
    if (n) console.log('comp: season reset', SEASON, RESET_MODE, 'for', n, 'players');
  }
  if (Date.now() < RESET_AT && RESET_AT - Date.now() < 7 * 86400000) {
    // the live tables hold chips in memory, so the cleanest reset is a restart: Render brings the server straight back up
    setTimeout(() => { io.emit('comp.reset', { at: RESET_AT }); setTimeout(() => process.exit(0), 3000); }, RESET_AT - Date.now() + 1000);
  }
  const ready = (async () => {
    await store.init();
    // the server lost every table when it restarted: pay all chips that were on tables back to their owners
    const esc = await store.escrowAll();
    for (const e of esc) { await store.add(e.playerId, e.amount); await store.escrowDel(e.code, e.uid); }
    if (esc.length) console.log('comp: returned chips from', esc.length, 'seats after restart');
    await seasonReset(); await grants().catch(e => console.error('grants', e));
    console.log('comp: bank storage =', store.kind);
  })().catch(e => { console.error('comp init failed', e); });

  const roomPath = c => 'rooms/' + c;
  const own = code => { if (!seatsOf.has(code)) seatsOf.set(code, new Map()); return seatsOf.get(code); };

  async function credit(code, uid, amount, why, room) {
    const m = seatsOf.get(code), pid = m && m.get(uid);
    if (!pid) return;
    m.delete(uid);
    const j = joinedAt.get(code + '|' + uid); joinedAt.delete(code + '|' + uid);
    if (j != null && room) await countHands(pid, handNo(room) - j);
    if (amount > 0) await store.add(pid, amount);
    await store.escrowDel(code, uid);
    const p = await store.get(pid);
    if (p) { const st = p.stats || {}; await store.stat(pid, { out: (st.out || 0) + Math.max(0, amount), tables: (st.tables || 0) + 1 }); }
    io.to('p:' + pid).emit('comp.bank', { bank: p && p.bank, note: amount > 0 ? '+' + amount + ' chips back to your bank' + (why ? ' (' + why + ')' : '') : null });
  }
  function saveEscrowSoon(code) {
    clearTimeout(escT.get(code));
    escT.set(code, setTimeout(async () => {
      escT.delete(code);
      const d = docs.get(roomPath(code)), m = seatsOf.get(code); if (!d || !m) return;
      for (const [uid, x] of humansOf(d.data)) { const pid = m.get(uid); if (pid) await store.escrowSet(code, uid, pid, owned(d.data, x.s)); }
    }, 2500));
  }

  // Called for every client write to a room. Returns an error string to refuse it.
  function check(path, prev, next) {
    if (!/^rooms\/[A-Z0-9]+$/.test(path)) return null;
    if (!isComp(prev) && !isComp(next)) return null;
    if (!prev) return 'Competitive tables can only be opened from the Competitive menu.';
    if (!next) return null;
    if (!isComp(next)) return 'Can’t change a competitive table into a casual one.';
    for (const k of LOCKED) if (JSON.stringify(prev.settings[k]) !== JSON.stringify(next.settings[k])) return 'Competitive table stakes can’t be changed.';
    for (const b of next.seats) if (b && b.bot && (b.skill !== 'expert' || b.pro === 'arthur')) return 'Competitive tables only use Expert bots.';
    const A = humansOf(prev), B = humansOf(next);
    for (const [uid, x] of B) {
      const a = A.get(uid);
      if (!a) return 'Take a seat with a buy-in from your bank.';
      const gain = (x.s.stack || 0) - (a.s.stack || 0);
      if (gain > 0) {
        let cap;
        if (next.game === 'blackjack') cap = Math.ceil(2.5 * (a.s.hands || []).reduce((t, h) => t + (h.bet || 0), 0));
        else if (next.game === 'inbetween') { const an = prev.settings.ante || 10;
          // house-backed: a win pays at most 15 to 1 on a bet of at most 50 antes; a jackpot is the pot plus this round's antes and the house seed
          cap = (prev.pot || 0) + an * (prev.seats.length + 20) + 15 * Math.min(a.s.stack || 0, an * 50); }
        else cap = prev.pot || 0;
        if (gain > cap) { console.log('comp gain', next.game, prev.phase, '->', next.phase, 'gain', gain, 'cap', cap, 'pot', prev.pot, JSON.stringify((a.s.hands||[]).map(h=>h.bet)), 'bjBet', a.s.bjBet); return 'That chip count doesn’t add up.'; }
      }
    }
    for (const [uid, a] of A) {
      if (B.has(uid)) continue;
      const ns = next.seats[a.i];
      if (ns && ns.bot && !(prev.seats[a.i] && prev.seats[a.i].bot)) return 'On competitive tables your seat can’t be handed to a bot.';
    }
    return null;
  }
  // After a write is stored: pay back anyone whose seat left, and keep the on-table record fresh.
  function after(path, prev, next) {
    if (!/^rooms\/[A-Z0-9]+$/.test(path) || !isComp(prev || next)) return;
    const code = path.slice(6), A = humansOf(prev), B = humansOf(next);
    for (const [uid, a] of A) if (!B.has(uid)) credit(code, uid, a.s.stack || 0, 'left ' + code, prev).catch(e => console.error(e));
    if (next) saveEscrowSoon(code);
    if (prev && next) passHands(code, prev, next);
  }
  // XP for every hand you play at a competitive table; a big poker win also earns a free Grand Wheel spin
  function passHands(code, prev, next) {
    const m = seatsOf.get(code); if (!m) return;
    if (next.game === 'poker') {
      const r = next.result; if (!r || (prev.result && prev.result.id === r.id)) return;
      const bb = (next.settings && next.settings.bigBlind) || 10;
      next.seats.forEach((s, i) => { if (!s || s.bot) return; const pid = m.get(s.id); if (!pid) return; const w = (r.winners || []).find(x => x.seat === i);
        addXP(pid, PASS.xp.hand + (w ? PASS.xp.win : 0), true);
        if (w && w.amount >= bb * 25) { grantFree(pid, 'freeSpins', 1).then(() => io.to('p:' + pid).emit('comp.bank', { note: 'Big win! You earned a free Grand Wheel spin.' })).catch(() => {}); } });
      return;
    }
    if (handNo(next) > handNo(prev)) next.seats.forEach(s => { if (!s || s.bot) return; const pid = m.get(s.id); if (pid) addXP(pid, PASS.xp.round, true); });
  }
  // A whole table is going away (idle cleanup or delete): everyone gets their chips back.
  function closing(code, data) {
    if (!isComp(data)) return;
    for (const [uid, a] of humansOf(data)) credit(code, uid, owned(data, a.s), 'table ' + code + ' closed', data).catch(e => console.error(e));
    seatsOf.delete(code);
  }

  function serverWrite(code, data) {
    data.updatedAt = Date.now(); data.rev = (data.rev || 0) + 1;
    docs.set(roomPath(code), { data, at: Date.now() });
    pushDoc(roomPath(code));
  }
  function genCode() { const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s; do { s = ''; for (let i = 0; i < 4; i++) s += ch[Math.floor(Math.random() * ch.length)]; } while (docs.has(roomPath(s))); return s; }

  // a bot seat a real player can take right now (not in the middle of a hand)
  function freeBotSeat(r) { for (let i = 0; i < r.seats.length; i++) { const s = r.seats[i]; if (s && s.bot && !FE.seatBusy(r, i)) return i; } return -1; }
  async function seatPlayer(code, uid, pid, amount, at) {
    const d = docs.get(roomPath(code)); if (!d) return { error: 'That table is gone.' };
    const r = JSON.parse(JSON.stringify(d.data));
    if (!isComp(r)) return { error: 'Not a competitive table.' };
    if (FE.findSeatOf(r, uid) >= 0) return { error: 'You already have a seat here.' };
    for (const [u, p] of own(code)) if (p === pid && u !== uid) return { error: 'You’re already sitting at this table on another device.' };
    amount = Math.round(+amount || 0);
    if (amount < r.settings.minBuy || amount > r.settings.maxBuy) return { error: 'Buy-in must be between ' + r.settings.minBuy + ' and ' + r.settings.maxBuy + '.' };
    let i = (at != null && at >= 0 && at < r.seats.length && (!r.seats[at] || (r.seats[at].bot && !FE.seatBusy(r, at)))) ? at : FE.spreadEmpty(r);
    if (i < 0) i = freeBotSeat(r);
    if (i < 0) { if (!r.seats.some(s => s && s.bot)) return { error: 'The table is full.' }; return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    const bank = await store.add(pid, -amount);
    if (bank == null) return { error: 'Not enough chips in your bank.' };
    const p = await store.get(pid);
    // re-read: the table may have moved on while we talked to the database
    const d2 = docs.get(roomPath(code)); if (!d2) { await store.add(pid, amount); return { error: 'That table is gone.' }; }
    const r2 = JSON.parse(JSON.stringify(d2.data));
    if (r2.seats[i] && !(r2.seats[i].bot && !FE.seatBusy(r2, i))) i = FE.spreadEmpty(r2);
    if (i < 0) i = freeBotSeat(r2);
    if (i < 0) { await store.add(pid, amount); return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    if (r2.seats[i] && r2.seats[i].bot) FE.logMsg(r2, r2.seats[i].botName + ' gets up to make room.');
    r2.seats[i] = FE.newSeat({ id: uid, stack: amount, now: Date.now() }); r2.seats[i].orig = amount;
    if (r2.game === 'poker' && r2.phase === 'hand') r2.seats[i].sittingOut = false;
    if (!r2.seats.some(s => s && !s.bot && s.id === r2.hostId)) r2.hostId = uid;
    FE.logMsg(r2, '⁣' + uid + '⁣ bought in for ' + FE.fmt(amount) + '.');
    own(code).set(uid, pid);
    // a hand already running doesn't count for you; start counting from the next one
    joinedAt.set(code + '|' + uid, handNo(r2) + ((r2.game === 'poker' ? r2.phase === 'hand' : r2.game === 'inbetween' ? r2.phase !== 'lobby' : r2.phase !== 'betting' && r2.phase !== 'lobby') ? 1 : 0));
    serverWrite(code, r2);
    await store.escrowSet(code, uid, pid, amount);
    const st = (p && p.stats) || {}; await store.stat(pid, { in: (st.in || 0) + amount });
    if (!r2.settings.solo) satAlert(pid, p && p.name, code, r2);
    return { ok: true, seat: i, bank };
  }

  // idea #210: double XP on Saturdays and Sundays, Central time (XP_WEEKEND=on/off forces it, for tests)
  const chiParts = t => { const o = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t)).forEach(x => { o[x.type] = x.value; }); return o; };
  function xpWeekend(t) { const f = process.env.XP_WEEKEND; if (f === 'on') return true; if (f === 'off') return false; const w = chiParts(t).weekday; return w === 'Sat' || w === 'Sun'; }
  // idea #198: a gift on the day your account turns a year older (Central time)
  function annivOf(created, t) { if (!created) return 0; const a = chiParts(created), b = chiParts(t); return a.month === b.month && a.day === b.day && +b.year > +a.year ? +b.year - +a.year : 0; }
  const ANNIV_CHIPS = 2500;
  const dailyBusy = new Set();
  async function daily(pid) {
    if (dailyBusy.has(pid)) return; dailyBusy.add(pid);
    try {
      const p = await store.get(pid); if (!p) return;
      const st = p.stats || {}, today = Math.floor(Date.now() / 86400e3);
      if (st.lastDaily === today) return;
      const streak = st.lastDaily === today - 1 ? (st.streak || 0) + 1 : 1, bonus = DAILY[Math.min(streak, DAILY.length) - 1];
      await store.stat(pid, { lastDaily: today, streak });
      const bank = await store.add(pid, bonus); addXP(pid, PASS.xp.daily, true);
      io.to('p:' + pid).emit('comp.bank', { bank, note: 'Daily bonus: +' + bonus + ' chips' + (streak > 1 ? ' (' + streak + '-day streak)' : '') + '. Come back tomorrow for more!' });
      const yrs = annivOf(p.createdAt, Date.now()), y = new Date().getUTCFullYear();
      if (yrs && st.anniv !== y) {
        await store.stat(pid, { anniv: y, boxes: (st.boxes || 0) + 1 });
        const b2 = await store.add(pid, ANNIV_CHIPS);
        io.to('p:' + pid).emit('comp.bank', { bank: b2, note: 'Happy FELT anniversary! ' + yrs + ' year' + (yrs === 1 ? '' : 's') + ' at the tables: +' + ANNIV_CHIPS.toLocaleString('en-US') + ' chips and a lucky box.', anniv: yrs });
      }
    } finally { dailyBusy.delete(pid); }
  }
  // ---------- FELT Pass: XP from playing fills tiers; tiers give chips, free wheel spins, lucky boxes and looks ----------
  const PASS = SHOP.PASS, passBusy = new Map(), PASS_BONUS_XP = 1000;
  function passOf(st) { const p = (st && st.pass) || {}; return p.season === SEASON ? p : { season: SEASON, xp: 0, claimed: [] }; }
  async function addXP(pid, n, quiet) {
    if (!pid || !(n > 0)) return;
    // one at a time per player, so two quick wins don't overwrite each other
    const prev = passBusy.get(pid) || Promise.resolve();
    const job = prev.then(async () => {
      const p = await store.get(pid); if (!p) return;
      const mult = xpWeekend(Date.now()) ? 2 : 1, gain = Math.round(n * mult);
      const ps = passOf(p.stats), l0 = SHOP.passLevel(ps.xp); ps.xp = (ps.xp || 0) + gain;
      // idea #209: past the last tier, every 1,000 XP drops a lucky box into your pass
      const bonus = Math.max(0, Math.floor((ps.xp - PASS.per * PASS.tiers.length) / PASS_BONUS_XP)), newBoxes = bonus - (ps.bonus || 0);
      const upd = { pass: ps }; if (newBoxes > 0) { ps.bonus = bonus; upd.boxes = ((p.stats || {}).boxes || 0) + newBoxes; }
      await store.stat(pid, upd);
      const l1 = SHOP.passLevel(ps.xp);
      io.to('p:' + pid).emit('comp.xp', { xp: ps.xp, level: l1, gain, mult, up: l1 > l0, quiet: !!quiet, bonusBox: newBoxes > 0 ? newBoxes : 0 });
    }).catch(e => console.error('xp', e));
    passBusy.set(pid, job); job.then(() => { if (passBusy.get(pid) === job) passBusy.delete(pid); });
    return job;
  }
  async function grantFree(pid, kind, n) { const p = await store.get(pid); if (!p) return; const st = p.stats || {}; await store.stat(pid, { [kind]: Math.max(0, (st[kind] || 0) + n) }); }
  // idea #172: pity timer. If four boxes in a row gave no cosmetic, the fifth is a cosmetic you don't own (the pricier ones first).
  const PITY = 5;
  function pityItem(owned) {
    const pool = SHOP.ITEMS.filter(it => it.price > 0 && it.price <= 9000 && !it.gift && owned.indexOf(it.id) < 0);
    if (!pool.length) return null; const rare = pool.filter(it => it.price >= 3000), from = rare.length ? rare : pool;
    return from[Math.floor(Math.random() * from.length)].id;
  }
  function luckyPrize(owned, pity) {
    if ((pity || 0) >= PITY - 1) { const id = pityItem(owned); if (id) return { item: id, pity: true }; }
    const r = Math.random();
    if (r < 0.2) return { spin: 1 };
    if (r < 0.45) { const pool = SHOP.ITEMS.filter(it => it.price > 0 && it.price <= 9000 && !it.gift && owned.indexOf(it.id) < 0); if (pool.length) return { item: pool[Math.floor(Math.random() * pool.length)].id }; }
    const c = [500, 750, 1000, 1500, 2000, 3000, 5000], w = [22, 20, 18, 14, 11, 9, 6]; let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (x >= w[i]) { x -= w[i]; i++; }
    return { chips: c[i] };
  }
  async function givePrize(pid, prize) {
    const p = await store.get(pid); if (!p) return null; const st = p.stats || {}, upd = {};
    if (prize.chips) await store.add(pid, prize.chips);
    if (prize.spin) upd.freeSpins = (st.freeSpins || 0) + prize.spin;
    if (prize.box) upd.boxes = (st.boxes || 0) + prize.box;
    const items = [prize.item, prize.also].filter(Boolean).filter(id => SHOP.BY[id]);
    if (items.length) upd.owned = (st.owned || []).concat(items.filter(id => (st.owned || []).indexOf(id) < 0));
    if (Object.keys(upd).length) await store.stat(pid, upd);
    return prize;
  }
  // players who started before the casino opened get a one-time stimulus check
  const stimBusy = new Set();
  async function stimulus(pid) {
    if (stimBusy.has(pid)) return; stimBusy.add(pid);
    try {
      const p = await store.get(pid); if (!p || (p.stats || {}).stimulus) return;
      await store.stat(pid, { stimulus: true });
      const bank = await store.add(pid, STIMULUS);
      io.to('p:' + pid).emit('comp.bank', { bank, stimulus: STIMULUS, note: 'Stimulus check: +' + STIMULUS.toLocaleString('en-US') + ' chips to celebrate the new casino!' });
    } finally { stimBusy.delete(pid); }
  }
  // Holiday gifts: nine presents, the same for everyone, one opened per day (days roll over at midnight Central)
  const GIFT_START = +process.env.GIFT_START_MS || Date.parse('2026-12-14T06:00:00Z');
  function giftsOf(st, t) {
    const g = st.gifts || {}, opened = g.opened || [], day = Math.floor((t - GIFT_START) / 86400000);
    const today = day >= 0 && g.last === day;
    return { start: GIFT_START, day, opened, got: g.got || {}, today, canOpen: day >= 0 && !today && opened.length < SHOP.GIFTS.length,
      next: day < 0 ? GIFT_START - t : GIFT_START + (day + 1) * 86400000 - t };
  }
  // A signed backup of each account that the player's own device keeps. Render's free plan can wipe the server's
  // saved accounts on restart; the device sends this back and the account comes back exactly as it was.
  const SNAP_KEY = crypto.createHash('sha256').update('felt-snap|' + (process.env.SNAP_SECRET || process.env.RENDER_SERVICE_ID || process.env.DATABASE_URL || 'dev')).digest();
  const sign = body => crypto.createHmac('sha256', SNAP_KEY).update(body).digest('base64url');
  async function snapOf(pid, p, onTables) {
    const r = await store.raw(pid); if (!r) return null;
    const body = JSON.stringify({ v: 1, id: r.id, name: r.name, pin_hash: r.pin_hash, bank: Number(p.bank) + (onTables || 0), created_at: Number(r.created_at || 0), last_spin: Number(r.last_spin || 0), stats: Object.assign({}, r.stats || {}, { craps: undefined }), t: Date.now() });
    return body + '.' + sign(body);
  }
  function readSnap(snap) {
    const s = String(snap || ''), i = s.lastIndexOf('.'); if (i < 0 || s.length > 200000) return null;
    const body = s.slice(0, i), sig = s.slice(i + 1), want = sign(body);
    if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
    try { const x = JSON.parse(body); return x && x.v === 1 && x.id && NAME_RE.test(x.name) && x.pin_hash ? x : null; } catch (e) { return null; }
  }
  async function meOf(pid) {
    const p = await store.get(pid); if (!p) return null;
    const onTables = (await store.onTables(pid)) + CRAPS.onTable(CRAPS.clean(((p.stats) || {}).craps));
    const broke = p.bank + onTables < BROKE;
    const st = p.stats || {};
    let invitedBy = null; if (st.ref && !st.refPaid) { const r = await store.get(st.ref); invitedBy = r && r.name; }
    const refer = { count: st.refCount || 0, earned: st.refEarned || 0, bonus: REF_BONUS, welcome: REF_WELCOME, hands: REF_HANDS, max: REF_MAX,
      invitedBy, myHands: Math.min(st.hands || 0, REF_HANDS) };
    const streak = st.streak || 0, owned = st.owned || [], look = SHOP.cleanLook(st.look, owned, p.id);
    looks.set(p.id, look);
    const snap = await snapOf(pid, p, onTables).catch(() => null);
    const ps = passOf(st), pass = { xp: ps.xp || 0, level: SHOP.passLevel(ps.xp), claimed: ps.claimed || [], spins: st.freeSpins || 0, boxes: st.boxes || 0, pity: Math.max(1, PITY - (st.boxPity || 0)), per: PASS.per, best: st.dartsBest || 0, bestAxe: st.axeBest || 0, bestArch: st.archBest || 0, xp2: xpWeekend(Date.now()), bonusXp: PASS_BONUS_XP, bonusIn: ps.xp >= PASS.per * PASS.tiers.length ? PASS_BONUS_XP - ((ps.xp - PASS.per * PASS.tiers.length) % PASS_BONUS_XP) : 0 };
    return { pass, snap, gifts: giftsOf(st, Date.now()), player: p, onTables, nextSpin: broke ? 0 : Math.max(0, p.lastSpin + SPIN_COOLDOWN - Date.now()), broke, superIn: 5 - ((st.wheelSpins || 0) % 5), refer, streak, look, owned, looks: savedLooks(st, owned, p.id), freq: (st.freq || []).length, nfriends: (st.friends || []).length };
  }

  // idea #151: up to 5 saved outfits per player, kept with the account so they work on any device
  const LOOK_SLOTS = 5;
  function savedLooks(st, owned, id) {
    return (Array.isArray(st.looks) ? st.looks : []).slice(0, LOOK_SLOTS).map(x => x && ({ name: String(x.name || 'Outfit').slice(0, 20), look: SHOP.cleanLook(x.look, owned, id) }));
  }

  // ---------- the shared lobby: everyone signed in sees everyone else walking the casino floor ----------
  let lobbyWas = false;
  const LOBBY = new Map();   // playerId -> {id, name, look, x, y, z, yaw, sit, t, sid}
  const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
  // Positions go out 10 times a second, each stamped with when the server got it (t) and the server clock (n), so
  // clients can play everyone back smoothly a moment behind real time. Outfits are big and rarely change, so they ride
  // along only when new or changed, plus a full copy every few seconds and to anyone who just started watching.
  let lobbyFull = 0;
  const lobbyList = (t, full) => {
    const list = [];
    for (const [pid, e] of LOBBY) {
      if (t - e.t > 15000) { LOBBY.delete(pid); continue; }
      const look = looks.get(pid) || e.look, lk = JSON.stringify(look || null), o = { id: e.id, name: e.name, x: e.x, y: e.y, z: e.z, yaw: e.yaw, sit: e.sit, t: e.t, n: t };
      if (full || e.lk !== lk) { o.look = look; if (!full) e.lk = lk; }
      list.push(o);
    }
    return list;
  };
  setInterval(() => {
    const t = Date.now(), full = t - lobbyFull > 4000; if (full) { lobbyFull = t; for (const e of LOBBY.values()) e.lk = JSON.stringify(looks.get(e.id) || e.look || null); }
    const list = lobbyList(t, full);
    if (list.length || lobbyWas) io.to('lobby').volatile.emit('lobby.peers', list); lobbyWas = list.length > 0;
  }, 100).unref();
  // community notice shown to every player (env NOTICE overrides; NOTICE=off hides it). Change id when the text changes.
  const NOTICE = process.env.NOTICE === 'off' ? null : process.env.NOTICE ? { id: 'env' + process.env.NOTICE.length, text: process.env.NOTICE } : {
    id: 'n20261214big', big: true, img: '/img/update-teaser.jpg', kick: 'Live update', title: 'Big updates are underway',
    text: 'A whole team is rebuilding FELT today. The game may restart now and then while new parts go live. Your chips and account are safe.',
    fixed: ['Friends see each other walking the lobby', 'Wave, say hi and give chips to anyone nearby', 'Roulette reworked with fair, checked odds', 'Bots sit down and really play', 'Smoother on Chromebooks'],
    next: ['Sky Run parkour and jumping', 'A real-casino lobby with high-limit and chill rooms upstairs', 'New games, a bigger battle pass and lots more to buy', 'Jackpot moments the whole casino sees']
  };
  let lastJack = 0;
  function jackpot(socket, j) { const t = Date.now(); if (t - lastJack < JACKPOT_GAP) return; lastJack = t; socket.broadcast.emit('felt.jackpot', j); }
  // tell everyone when Lucky 10 starts and stops
  let luckyWas = luckyAt(Date.now()).on;
  setInterval(() => { const lk = luckyAt(Date.now()); if (lk.on !== luckyWas) { luckyWas = lk.on; io.emit('felt.lucky', Object.assign({ change: true }, lk)); } }, 5000).unref();
  // idea #208: a daily loss limit each player can set for themselves. Lowering it works at once; raising or removing it waits 24 hours.
  const LIMIT_WAIT = 24 * 3600e3;
  const chicagoDay = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
  function limitOf(st, t) {
    const L = (st && st.lossLim) || {};
    let n = +L.n || 0, pend = L.pend && +L.pend.at ? { n: +L.pend.n || 0, at: +L.pend.at } : null;
    if (pend && t >= pend.at) { n = pend.n; pend = null; }
    return { n, pend };
  }
  async function lossLeft(pid) {   // null = no limit; otherwise chips you can still lose today (0 = stop)
    const p = await store.get(pid); if (!p) return null;
    const st = p.stats || {}, t = Date.now(), lim = limitOf(st, t); if (!lim.n) return null;
    const total = p.bank + (await store.onTables(pid)) + CRAPS.onTable(CRAPS.clean(st.craps)), day = chicagoDay(t);
    let d = st.lossDay; if (!d || d.d !== day) { d = { d: day, start: total }; await store.stat(pid, { lossDay: d }); }
    return { left: Math.max(0, lim.n - (d.start - total)), n: lim.n, down: Math.max(0, d.start - total) };
  }
  // which events stake new chips (string = only that act starts a new hand; 'bets' = only when new craps bets go down)
  const WAGER = { slot: 1, roulette: 1, plinko: 1, baccarat: 1, sicbo: 1, keno: 1, scratch: 1, buyin: 1, topup: 1, quick: 1, create: 1,
    war: 'deal', hilo: 'start', reddog: 'deal', vpoker: 'deal', tcp: 'deal', lir: 'deal', uth: 'deal', crash: 'start', craps: 'bets', paigow: 'deal', pulltab: 1 };
  function isWager(ev, m) {
    if (!ev.startsWith('comp.')) return false;
    const g = ev.slice(5), w = WAGER[g]; if (!w) return false;
    m = m || {}; if (m.peek) return false;
    if (w === 'bets') return Object.values(m.bets || {}).some(v => +v > 0);
    if (typeof w === 'string') return String(m.act || (g === 'war' ? 'deal' : '')) === w;
    return true;
  }
  const bugBusy = new Map();
  function attach(socket, getUid) {
    socket.setMaxListeners(40);   // each house game settles an open hand on disconnect, so a socket has many 'disconnect' listeners
    if (NOTICE) socket.emit('felt.notice', NOTICE);
    socket.on('felt.getnotice', (m, cb) => { if (typeof cb === 'function') cb(NOTICE || {}); });
    socket.emit('felt.lucky', luckyAt(Date.now()));
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { await ready; await fn(m || {}, cb); } catch (e) { console.error('comp', e); fail(cb, 'Server problem, try again.'); } };
    socket.use((pk, next) => {
      const ev = String(pk[0] || ''); if (!socket.pid || !isWager(ev, pk[1])) return next();
      lossLeft(socket.pid).then(L => {
        if (!L || L.left > 0) return next();
        const cb = pk[pk.length - 1]; if (typeof cb === 'function') cb({ error: 'You’ve reached the daily loss limit you set (' + L.n.toLocaleString('en-US') + ' chips). It resets at midnight Central time.', limit: true });
      }).catch(() => next());
    });
    socket.on('comp.limit', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, t = Date.now(), cur = limitOf(st, t);
      if (m.set !== undefined) {
        const n = Math.max(0, Math.round(+m.set || 0)); if (n && (n < 100 || n > 1e9)) return fail(cb, 'Pick a limit from 100 chips up.');
        let lim;
        if (n && (!cur.n || n <= cur.n)) lim = { n, pend: null };                  // a new or lower limit starts now
        else if (n === cur.n) lim = { n: cur.n, pend: null };                      // same as now: cancel any pending change
        else lim = { n: cur.n, pend: { n, at: t + LIMIT_WAIT } };                   // higher or off: waits a day so it can't be raised on tilt
        await store.stat(socket.pid, { lossLim: lim });
      }
      const p2 = await store.get(socket.pid), now = limitOf((p2 && p2.stats) || {}, Date.now()), L = await lossLeft(socket.pid);
      cb && cb({ n: now.n, pend: now.pend, left: L ? L.left : null, down: L ? L.down : 0 });
    }));
    async function auth(tok) {
      const p = tok ? await store.byToken(tok) : null;
      if (p && socket.pid !== p.id) { if (socket.pid) { const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } onlineP.set(p.id, (onlineP.get(p.id) || 0) + 1); }
      if (p) { socket.pid = p.id; socket.join('p:' + p.id); stimulus(p.id).then(() => daily(p.id)).catch(e => console.error('daily', e)); }
      return p;
    }
    let lastSlot = 0;
    socket.on('comp.slot', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastSlot < 650) return fail(cb, 'Easy there, the reels are still spinning.'); lastSlot = t;
      const bet = SLOT_BETS.includes(+m.bet) ? +m.bet : SLOT_BETS[0];
      const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const lk = luckyAt(t), W = lk.on ? SLOT_W_LUCKY : SLOT_W;
      const reels = [slotReel(W), slotReel(W), slotReel(W)], [x, name] = slotPay(reels), win = bet * x;
      const bank = win ? await store.add(socket.pid, win) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { slots: (st.slots || 0) + 1, slotBest: Math.max(st.slotBest || 0, win) }); addXP(socket.pid, PASS.xp.slot, true);
      if (x >= JACKPOT_SLOT_X && p) jackpot(socket, { name: p.name, game: 'slots', what: name, win });
      cb && cb({ reels, win, mult: x, name, bank, lucky: lk });
    }));
    const shopBusy = new Set();
    socket.on('comp.gift', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, i = m.i | 0; if (i < 0 || i >= SHOP.GIFTS.length) return fail(cb, 'Pick a gift.');
      if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
      try {
        const p = await store.get(pid), st = (p && p.stats) || {}, G = giftsOf(st, Date.now());
        if (G.day < 0) return fail(cb, 'The gifts open on Monday.');
        if (G.opened.includes(i)) return fail(cb, 'You already opened that one.');
        if (!G.canOpen) return fail(cb, 'You opened today’s gift. Come back tomorrow!');
        const prize = SHOP.GIFTS[i], upd = { gifts: { opened: G.opened.concat(i), last: G.day, got: Object.assign({}, G.got, { [i]: prize }) } };
        if (prize.chips) await store.add(pid, prize.chips);
        if (prize.item && !(st.owned || []).includes(prize.item)) upd.owned = (st.owned || []).concat(prize.item);
        await store.stat(pid, upd); await addXP(pid, PASS.xp.gift, true);
        cb && cb(Object.assign({ prize, i }, await meOf(pid)));
      } finally { shopBusy.delete(pid); }
    }));
    socket.on('comp.buy', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const it = SHOP.BY[m.id]; if (!it || !it.price || it.gift) return fail(cb, 'That item isn’t for sale.');
      const pid = socket.pid; if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
      try {
        const p = await store.get(pid), st = (p && p.stats) || {}, owned = st.owned || [];
        if (owned.includes(it.id)) return fail(cb, 'You already own that.');
        const bank = await store.add(pid, -it.price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const owned2 = owned.concat(it.id), look = Object.assign({}, SHOP.cleanLook(st.look, owned2, pid), { [it.slot]: it.id });
        await store.stat(pid, { owned: owned2, look, spent: (st.spent || 0) + it.price });
        cb && cb(await meOf(pid));
      } finally { shopBusy.delete(pid); }
    }));
    socket.on('comp.looks', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, L = (Array.isArray(st.looks) ? st.looks : []).slice(0, LOOK_SLOTS);
      const i = m && Number.isInteger(m.i) ? m.i : -1;
      if (m && m.act === 'save') {
        const name = String(m.name || '').replace(/[<>]/g, '').trim().slice(0, 20) || ('Outfit ' + (i >= 0 ? i + 1 : L.length + 1));
        const look = SHOP.cleanLook(m.look || st.look, st.owned || [], socket.pid);
        if (i >= 0 && i < L.length) L[i] = { name, look }; else if (L.length < LOOK_SLOTS) L.push({ name, look }); else return fail(cb, 'You can save ' + LOOK_SLOTS + ' outfits. Replace or delete one first.');
      } else if (m && m.act === 'del') { if (i < 0 || i >= L.length) return fail(cb, 'No such outfit.'); L.splice(i, 1); }
      else return fail(cb, 'Unknown.');
      await store.stat(socket.pid, { looks: L });
      cb && cb(await meOf(socket.pid));
    }));
    socket.on('comp.equip', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { look: SHOP.cleanLook(m.look, st.owned || [], socket.pid) });
      cb && cb(await meOf(socket.pid));
    }));
    let lastRl = 0;
    socket.on('comp.roulette', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastRl < 1500) return fail(cb, 'The ball is still rolling.'); lastRl = t;
      const bets = (Array.isArray(m.bets) ? m.bets : []).slice(0, 40).map(b => ({ k: String(b && b.k), n: b && +b.n, amt: Math.round(+(b && b.amt) || 0) }));
      if (!bets.length) return fail(cb, 'Place a bet first.');
      const wheel = RLW.mode(m.wheel), top = wheel === 'us' ? 37 : 36;   // idea #97: European, French, American; #99 Lightning
      for (const b of bets) {
        if (!RL_KINDS.includes(b.k) || !(b.amt >= RL_MIN)) return fail(cb, 'Bets start at ' + RL_MIN + '.');
        if (b.k === 'n' && !(Number.isInteger(b.n) && b.n >= 0 && b.n <= top)) return fail(cb, 'Pick a number on this wheel.');
        if (wheel === 'lightning' && b.k === 'n' && b.amt > 1000) return fail(cb, 'Lightning takes up to 1,000 on each number.');
      }
      const total = bets.reduce((a, b) => a + b.amt, 0);
      if (total > RL_MAX) return fail(cb, 'The table limit is ' + RL_MAX.toLocaleString('en-US') + ' a spin.');
      const b0 = await store.add(socket.pid, -total); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const rnd = k => require('crypto').randomInt(k), lit = wheel === 'lightning' ? RLW.strike(rnd) : null;
      const n = rnd(RLW.pockets(wheel));
      const back = RLW.settle(bets, n, wheel, lit);
      const bank = back ? await store.add(socket.pid, back) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { spins: (st.spins || 0) + 1, rlBest: Math.max(st.rlBest || 0, back - total) }); addXP(socket.pid, PASS.xp.spin, true);
      if (back - total >= JACKPOT_RL && p) jackpot(socket, { name: p.name, game: 'roulette', what: RLW.NAMES[wheel] + ' roulette on ' + RLW.label(n), win: back - total });
      cb && cb({ n, win: back, bet: total, bank, wheel, lit });
    }));
    // Casino War (idea #85): one hand at a time per connection; a tie waits for War or Surrender
    let lastWar = 0, warHand = null;
    socket.on('disconnect', () => { if (warHand && socket.pid) { const h = warHand; warHand = null; store.add(h.pid, WAR.surrender(h).back).catch(() => {}); } });   // leaving on a tie surrenders
    socket.on('comp.war', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || 'deal'), t = Date.now();
      if (act === 'deal') {
        if (warHand) return fail(cb, 'Finish the tie first: go to war or surrender.');
        if (t - lastWar < 700) return fail(cb, 'One hand at a time.'); lastWar = t;
        const bet = WAR.BETS.includes(+m.bet) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        const h = WAR.deal(bet, n => crypto.randomInt(0, n)); h.pid = socket.pid;
        const bank = h.back ? await store.add(socket.pid, h.back) : b0;
        if (h.outcome === 'tie') warHand = h;
        return cb && cb({ you: h.you, dealer: h.dealer, outcome: h.outcome, bet, back: h.back, bank });
      }
      if (!warHand) return fail(cb, 'No tie to settle.');
      const h = warHand;
      if (act === 'surrender') { warHand = null; const r = WAR.surrender(h), bank = await store.add(h.pid, r.back); return cb && cb(Object.assign(r, { bet: h.bet, bank })); }
      if (act !== 'war') return fail(cb, 'Unknown move.');
      const b1 = await store.add(h.pid, -h.bet); if (b1 == null) return fail(cb, 'You need ' + h.bet + ' more chips to go to war. You can surrender instead.');
      warHand = null; const r = WAR.war(h), bank = r.back ? await store.add(h.pid, r.back) : b1;
      cb && cb(Object.assign(r, { bet: h.bet, bank }));
    }));
    // Hi-Lo (idea #114): one streak at a time per connection; leaving mid-streak cashes out what you hold
    let lastHl = 0, hl = null;
    const hlView = (h, extra) => Object.assign({ card: h.card, prev: h.prev || 0, x: +h.x.toFixed(4), steps: h.steps, bet: h.bet, value: HILO.value(h), done: h.done, hiX: +HILO.mult(h.card, 'hi').toFixed(4), loX: +HILO.mult(h.card, 'lo').toFixed(4) }, extra || {});
    socket.on('disconnect', () => { if (hl && !hl.done) { const h = hl; hl = null; store.add(h.pid, HILO.value(h)).catch(() => {}); } });
    socket.on('comp.hilo', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastHl < 350) return fail(cb, 'One at a time.'); lastHl = t;
      if (act === 'start') {
        if (hl && !hl.done) return fail(cb, 'Finish this streak first.');
        const bet = HILO.BETS.includes(+m.bet) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        hl = HILO.start(bet, n => crypto.randomInt(0, n)); hl.pid = socket.pid;
        return cb && cb(hlView(hl, { bank: b0 }));
      }
      if (!hl || hl.done) return fail(cb, 'Start a new streak.');
      const h = hl;
      if (act === 'cash') {
        if (!h.steps) return fail(cb, 'Make one right guess before cashing out.');
        h.done = true; hl = null; const v = HILO.value(h), bank = await store.add(h.pid, v);
        return cb && cb(hlView(h, { cashed: v, bank }));
      }
      if (act !== 'hi' && act !== 'lo') return fail(cb, 'Unknown move.');
      const g = HILO.guess(h, act, n => crypto.randomInt(0, n)); if (g.error) return fail(cb, g.error);
      let bank = null, cashed = 0;
      if (g.right && h.done) { cashed = HILO.value(h); bank = await store.add(h.pid, cashed); hl = null; }
      else if (!g.right) { hl = null; const p = await store.get(h.pid); bank = p ? p.bank : null; }
      if (cashed && cashed - h.bet >= JACKPOT_RL) { const p = await store.get(h.pid); if (p) jackpot(socket, { name: p.name, game: 'hilo', what: 'Hi-Lo ' + h.steps + ' in a row', win: cashed }); }
      cb && cb(hlView(h, { right: g.right, cashed, bank }));
    }));
    // Red Dog (idea #86): one hand at a time per connection; leaving while a hand waits stands without a raise
    let lastRd = 0, rd = null;
    const rdView = (h, extra) => Object.assign({ c1: h.c1, c2: h.c2, c3: h.c3 || 0, spread: h.spread, bet: h.bet, done: h.done, outcome: h.outcome || '', back: h.back || 0, stake: h.stake || h.bet, raised: !!h.raised, pay: h.pay || 0 }, extra || {});
    socket.on('disconnect', () => { if (rd && !rd.done) { const h = rd; rd = null; REDDOG.finish(h, false); if (h.back) store.add(h.pid, h.back).catch(() => {}); } });
    socket.on('comp.reddog', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastRd < 400) return fail(cb, 'One at a time.'); lastRd = t;
      if (act === 'deal') {
        if (rd && !rd.done) return fail(cb, 'Finish this hand first.');
        const bet = REDDOG.BETS.includes(+m.bet) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        const h = REDDOG.deal(bet, n => crypto.randomInt(0, n)); h.pid = socket.pid;
        let bank = b0; if (h.done) { if (h.back) bank = await store.add(h.pid, h.back); } else rd = h;
        return cb && cb(rdView(h, { bank }));
      }
      if (act !== 'raise' && act !== 'stand') return fail(cb, 'Unknown move.');
      if (!rd || rd.done) return fail(cb, 'Deal a new hand.');
      const h = rd;
      if (act === 'raise') { const b1 = await store.add(h.pid, -h.bet); if (b1 == null) return fail(cb, 'You need ' + h.bet + ' more chips to raise. You can stand instead.'); }
      rd = null; REDDOG.finish(h, act === 'raise');
      let bank; if (h.back) bank = await store.add(h.pid, h.back); else { const p = await store.get(h.pid); bank = p ? p.bank : null; }
      cb && cb(rdView(h, { bank }));
    }));
    // Plinko (idea #115): the server picks the bounces and pays at once; the window animates the drop
    let lastPl = 0;
    socket.on('comp.plinko', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastPl < 300) return fail(cb, 'One at a time.'); lastPl = t;
      const bet = PLINKO.BETS.includes(+(m && m.bet)) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
      const rows = PLINKO.ROWS.includes(+m.rows) ? +m.rows : 0, risk = PLINKO.RISKS.includes(m.risk) ? m.risk : ''; if (!rows || !risk) return fail(cb, 'Pick rows and risk.');
      const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const d = PLINKO.drop(bet, rows, risk, n => crypto.randomInt(0, n));
      const bank = d.win ? await store.add(socket.pid, d.win) : b0;
      if (d.win - bet >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'plinko', what: d.mult + '× on Plinko', win: d.win }); }
      cb && cb(Object.assign(d, { bank }));
    }));
    // Video poker, Jacks or Better (idea #87): one hand at a time per connection; leaving mid-hand stands pat on the five cards dealt
    let lastVp = 0, vp = null;
    const vpView = (h, extra) => Object.assign({ hand: h.hand.map(c => ({ r: c.r, s: c.s })), bet: h.bet, done: h.done, result: h.done ? h.result : VPOKER.classify(h.hand), back: h.back || 0 }, extra || {});
    socket.on('disconnect', () => { if (vp && !vp.done) { const h = vp; vp = null; VPOKER.draw(h, [1, 1, 1, 1, 1]); if (h.back) store.add(h.pid, h.back).catch(() => {}); } });
    socket.on('comp.vpoker', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastVp < 350) return fail(cb, 'One at a time.'); lastVp = t;
      if (act === 'deal') {
        if (vp && !vp.done) return fail(cb, 'Draw first.');
        const bet = VPOKER.BETS.includes(+m.bet) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        vp = VPOKER.deal(bet, n => crypto.randomInt(0, n)); vp.pid = socket.pid;
        return cb && cb(vpView(vp, { bank: b0 }));
      }
      if (act !== 'draw') return fail(cb, 'Unknown move.');
      if (!vp || vp.done) return fail(cb, 'Deal a new hand.');
      const h = vp; vp = null;
      const holds = Array.isArray(m.holds) ? [0, 1, 2, 3, 4].map(i => !!m.holds[i]) : [false, false, false, false, false];
      VPOKER.draw(h, holds);
      let bank; if (h.back) bank = await store.add(h.pid, h.back); else { const p = await store.get(h.pid); bank = p ? p.bank : null; }
      if (h.back - h.bet >= JACKPOT_RL) { const p = await store.get(h.pid); if (p) jackpot(socket, { name: p.name, game: 'vpoker', what: 'a ' + h.result.name + ' on video poker', win: h.back }); }
      cb && cb(vpView(h, { bank }));
    }));
    // Baccarat (idea #77): one coup per call; the server deals and settles at once
    let lastBa = 0;
    socket.on('comp.baccarat', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastBa < 700) return fail(cb, 'One at a time.'); lastBa = t;
      const bets = {}; let tot = 0;
      for (const k of BACC.KINDS) { const v = Math.floor(+((m && m.bets && m.bets[k]) || 0)); if (!(v >= 0) || v > BACC.MAX) return fail(cb, 'Bad bet.'); if (v) { bets[k] = v; tot += v; } }
      if (tot < BACC.MIN) return fail(cb, 'The minimum is ' + BACC.MIN + ' chips.'); if (tot > BACC.MAX) return fail(cb, 'The table limit is 10,000 a hand.');
      const b0 = await store.add(socket.pid, -tot); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const r = BACC.coup(n => crypto.randomInt(0, n)), back = BACC.settle(bets, r);
      const bank = back ? await store.add(socket.pid, back) : b0;
      if (back - tot >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'baccarat', what: 'a ' + r.win + ' win at baccarat', win: back }); }
      cb && cb({ player: r.player, banker: r.banker, pt: r.pt, bt: r.bt, win: r.win, bets, bet: tot, back, bank });
    }));
    // Sic Bo (idea #84): three dice, settled in one call
    let lastSb = 0;
    socket.on('comp.sicbo', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastSb < 700) return fail(cb, 'One at a time.'); lastSb = t;
      const bets = {}; let tot = 0; const src = (m && m.bets) || {};
      for (const k of Object.keys(src)) { if (!SICBO.KEYS.includes(k)) return fail(cb, 'Unknown bet.'); const v = Math.floor(+src[k] || 0); if (!(v >= 0) || v > SICBO.MAX) return fail(cb, 'Bad bet.'); if (v) { bets[k] = v; tot += v; } }
      if (tot < SICBO.MIN) return fail(cb, 'The minimum is ' + SICBO.MIN + ' chips.'); if (tot > SICBO.MAX) return fail(cb, 'The table limit is 10,000 a roll.');
      const b0 = await store.add(socket.pid, -tot); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const d = SICBO.roll(n => crypto.randomInt(0, n)), back = SICBO.settle(bets, d);
      const bank = back ? await store.add(socket.pid, back) : b0;
      if (back - tot >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'sicbo', what: d.join('-') + ' at Sic Bo', win: back }); }
      cb && cb({ d, sum: d[0] + d[1] + d[2], bets, bet: tot, back, bank });
    }));
    // Keno (idea #88): pick 1 to 10 numbers, 20 are drawn, settled in one call
    let lastKn = 0;
    socket.on('comp.keno', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastKn < 600) return fail(cb, 'One at a time.'); lastKn = t;
      const bet = KENO.BETS.includes(+(m && m.bet)) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
      const picks = KENO.clean(m.picks); if (!picks) return fail(cb, 'Pick 1 to 10 different numbers from 1 to 80.');
      const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const r = KENO.play(bet, picks, n => crypto.randomInt(0, n));
      const bank = r.win ? await store.add(socket.pid, r.win) : b0;
      if (r.win - bet >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'keno', what: r.hits.length + ' of ' + picks.length + ' at Keno', win: r.win }); }
      cb && cb(Object.assign(r, { bank }));
    }));
    // Three Card Poker (idea #8): deal, then play or fold; leaving mid-hand plays if the bank covers it, else folds
    let lastTc = 0, tc = null;
    const tcEnd = async (h, play) => { tc = null; const r = TCP.settle(h, h.ante, h.pp, play); const bank = r.back ? await store.add(h.pid, r.back) : await store.add(h.pid, 0); return Object.assign(r, { ante: h.ante, pp: h.pp, bank }); };
    socket.on('disconnect', () => { if (tc) { const h = tc; tc = null; store.add(h.pid, -h.ante).then(b => tcEnd(h, b != null)).catch(() => {}); } });
    socket.on('comp.tcp', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastTc < 400) return fail(cb, 'One at a time.'); lastTc = t;
      if (act === 'deal') {
        if (tc) return fail(cb, 'Play or fold this hand first.');
        const ante = TCP.BETS.includes(+m.ante) ? +m.ante : 0; if (!ante) return fail(cb, 'Pick an ante.');
        const pp = +m.pp ? (TCP.BETS.includes(+m.pp) ? +m.pp : -1) : 0; if (pp < 0) return fail(cb, 'Pick a Pair Plus bet or none.');
        const b0 = await store.add(socket.pid, -(ante + pp)); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        const d = TCP.deal(n => crypto.randomInt(0, n)); tc = { pid: socket.pid, ante, pp, you: d.you, dealer: d.dealer };
        return cb && cb({ you: d.you, yourHand: TCP.NAMES[TCP.rank(d.you)[0]], ante, pp, bank: b0 });
      }
      if (!tc) return fail(cb, 'Deal a hand first.');
      if (act === 'fold') { const r = await tcEnd(tc, false); return cb && cb(r); }
      if (act !== 'play') return fail(cb, 'Unknown move.');
      const b1 = await store.add(tc.pid, -tc.ante); if (b1 == null) return fail(cb, 'You need ' + tc.ante + ' more chips to play. You can fold instead.');
      const r = await tcEnd(tc, true);
      if (r.back - r.staked >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'tcp', what: r.yourHand + ' at Three Card Poker', win: r.back }); }
      cb && cb(r);
    }));
    // Let It Ride (idea #79): three equal bets; pull back bet 1, then bet 2, or let them ride; leaving mid-hand pulls what it can
    let lastLr = 0, lr = null;
    const lrView = (h, extra) => Object.assign({ you: h.you, board: h.board.slice(0, h.step - 1), step: h.step, bet: h.bet, up: h.up.slice() }, extra || {});
    socket.on('disconnect', () => { if (lr) { const h = lr; lr = null; const back = h.up.slice(0, 2).filter((u, i) => u && i >= h.step - 1).length * h.bet; const s = LIR.settle(h.you, h.board, h.bet, h.up.filter(Boolean).length - back / h.bet); store.add(h.pid, back + s.back).catch(() => {}); } });
    socket.on('comp.lir', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastLr < 400) return fail(cb, 'One at a time.'); lastLr = t;
      if (act === 'deal') {
        if (lr) return fail(cb, 'Finish this hand first.');
        const bet = LIR.BETS.includes(+(m && m.bet)) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const b0 = await store.add(socket.pid, -3 * bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank for three bets.');
        const d = LIR.deal(n => crypto.randomInt(0, n)); lr = { pid: socket.pid, bet, you: d.you, board: d.board, step: 1, up: [true, true, true] };
        return cb && cb(lrView(lr, { bank: b0 }));
      }
      if (!lr) return fail(cb, 'Deal a hand first.');
      if (act !== 'pull' && act !== 'ride') return fail(cb, 'Unknown move.');
      const h = lr; let bank;
      if (act === 'pull') { h.up[h.step - 1] = false; bank = await store.add(h.pid, h.bet); }
      if (h.step === 1) { h.step = 2; if (bank == null) bank = await store.add(h.pid, 0); return cb && cb(lrView(h, { bank })); }
      lr = null; const riding = h.up.filter(Boolean).length, s = LIR.settle(h.you, h.board, h.bet, riding);
      bank = await store.add(h.pid, s.back);
      if (s.back - riding * h.bet >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'lir', what: s.name + ' at Let It Ride', win: s.back }); }
      cb && cb(Object.assign(lrView(h), { board: h.board, step: 3, done: true, name: s.name, mult: s.mult, riding, back: s.back, bank }));
    }));
    // Ultimate Texas Hold'em (idea #9): check or Play 4x/3x preflop, 2x on the flop, 1x or fold on the river
    let lastUt = 0, ut = null;
    const utBoard = h => h.step === 0 ? [] : h.step === 1 ? h.board.slice(0, 3) : h.board;
    const utEnd = async (h, play) => { ut = null; const r = UTH.settle(h, h.ante, h.trips, play); const bank = await store.add(h.pid, r.back); return Object.assign(r, { ante: h.ante, trips: h.trips, play, done: true, bank }); };
    socket.on('disconnect', () => { if (ut) { const h = ut; ut = null; store.add(h.pid, -h.ante).then(b => utEnd(h, b != null ? h.ante : 0)).catch(() => {}); } });
    socket.on('comp.uth', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastUt < 400) return fail(cb, 'One at a time.'); lastUt = t;
      if (act === 'deal') {
        if (ut) return fail(cb, 'Finish this hand first.');
        const ante = UTH.BETS.includes(+(m && m.ante)) ? +m.ante : 0; if (!ante) return fail(cb, 'Pick an ante.');
        const trips = +m.trips ? (UTH.BETS.includes(+m.trips) ? +m.trips : -1) : 0; if (trips < 0) return fail(cb, 'Pick a Trips bet or none.');
        const b0 = await store.add(socket.pid, -(2 * ante + trips)); if (b0 == null) return fail(cb, 'Not enough chips for the Ante, Blind' + (trips ? ' and Trips.' : '.'));
        const d = UTH.deal(n => crypto.randomInt(0, n)); ut = { pid: socket.pid, ante, trips, you: d.you, dealer: d.dealer, board: d.board, step: 0 };
        return cb && cb({ you: d.you, board: [], step: 0, ante, trips, bank: b0 });
      }
      if (!ut) return fail(cb, 'Deal a hand first.');
      const h = ut;
      if (act === 'check') { if (h.step >= 2) return fail(cb, 'On the river you play or fold.'); h.step++; return cb && cb({ you: h.you, board: utBoard(h), step: h.step, ante: h.ante, trips: h.trips, bank: (await store.get(socket.pid)).bank }); }
      if (act === 'fold') { if (h.step < 2) return fail(cb, 'You can only fold on the river.'); const r = await utEnd(h, 0); return cb && cb(r); }
      const x = act === 'play4' && h.step === 0 ? 4 : act === 'play3' && h.step === 0 ? 3 : act === 'play2' && h.step === 1 ? 2 : act === 'play1' && h.step === 2 ? 1 : 0;
      if (!x) return fail(cb, 'That move isn’t open now.');
      const b1 = await store.add(h.pid, -x * h.ante); if (b1 == null) return fail(cb, 'You need ' + (x * h.ante) + ' more chips to play that.' + (h.step < 2 ? ' You can check instead.' : ' You can fold instead.'));
      const r = await utEnd(h, x * h.ante);
      if (r.back - r.staked >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'uth', what: r.yourHand + ' at Ultimate Hold’em', win: r.back }); }
      cb && cb(r);
    }));
    // Crash (idea #116, solo): one round per connection; the server keeps the clock and the crash point
    let lastCh = 0, ch = null;
    const chSettle = async (r) => { const h = ch; ch = null; const bank = r.win ? await store.add(h.pid, r.win) : (await store.get(h.pid)).bank; return Object.assign(r, { bet: h.bet, bank }); };
    socket.on('disconnect', () => { if (ch) { const h = ch, r = CRASH.resolve(h, Date.now(), true); ch = null; if (r.win) store.add(h.pid, r.win).catch(() => {}); } });
    socket.on('comp.crash', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastCh < 200) return fail(cb, 'One at a time.'); lastCh = t;
      if (act === 'start') {
        if (ch) { const r0 = CRASH.resolve(ch, t, false); if (r0.state === 'flight') return fail(cb, 'This round is still flying.'); await chSettle(r0); }
        const bet = CRASH.BETS.includes(+(m && m.bet)) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const auto = CRASH.AUTOS.includes(+(m && m.auto)) ? +m.auto : 0;
        const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        ch = { pid: socket.pid, bet, auto, x: CRASH.point(crypto.randomInt(0, 2 ** 32) / 2 ** 32), t0: t };
        return cb && cb({ state: 'flight', m: 1, bet, auto, bank: b0 });
      }
      if (!ch) return fail(cb, 'No round running.');
      const r = CRASH.resolve(ch, t, act === 'cash');
      if (r.state === 'flight') return cb && cb({ state: 'flight', m: r.m, el: t - ch.t0 });
      const h = ch, out = await chSettle(r);
      if (out.win - h.bet >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'crash', what: out.m.toFixed(2) + 'x at Crash', win: out.win }); }
      cb && cb(out);
    }));
    // Pai Gow Poker (idea #78): seven cards each; you split yours into High (5) and Low (2), the dealer sets by the house way
    let lastPg = 0, pg = null;
    const pgView = s => ({ hi: s.hi, lo: s.lo, low: s.low, hiName: PAIGOW.name5(s.hv), loName: PAIGOW.name2(s.lv) });
    const pgEnd = async (h, you) => {
      pg = null; const dl = PAIGOW.houseWay(h.dealer), r = PAIGOW.settle(you, dl, h.bet);
      const bank = await store.add(h.pid, r.back);
      return Object.assign(r, { bet: h.bet, you: pgView(you), dealer: Object.assign(pgView(dl), { seven: h.dealer }), bank });
    };
    socket.on('disconnect', () => { if (pg) { const h = pg; pg = null; pgEnd(h, PAIGOW.houseWay(h.you)).catch(() => {}); } });
    socket.on('comp.paigow', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastPg < 400) return fail(cb, 'One at a time.'); lastPg = t;
      if (act === 'deal') {
        if (pg) return fail(cb, 'Set this hand first.');
        const bet = PAIGOW.BETS.includes(+m.bet) ? +m.bet : 0; if (!bet) return fail(cb, 'Pick a bet.');
        const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
        const d = PAIGOW.deal(n => crypto.randomInt(0, n)); pg = { pid: socket.pid, bet, you: d.you, dealer: d.dealer };
        return cb && cb({ you: d.you, house: PAIGOW.houseWay(d.you).low, bet, bank: b0 });
      }
      if (!pg) return fail(cb, 'Deal a hand first.');
      if (act !== 'set') return fail(cb, 'Unknown move.');
      const lo = Array.isArray(m.low) ? m.low.map(x => x | 0) : [];
      if (lo.length !== 2 || lo[0] === lo[1] || lo.some(x => x < 0 || x > 6)) return fail(cb, 'Pick two cards for your Low hand.');
      const you = PAIGOW.split(pg.you, lo.sort((a, b) => a - b));
      if (!you.ok) return fail(cb, 'Your High hand has to beat your Low hand. Try another pair, or tap House way.');
      const r = await pgEnd(pg, you);
      if (r.back - r.bet >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'paigow', what: 'a Pai Gow win', win: r.back }); }
      cb && cb(r);
    }));
    // Scratch-off tickets (idea #113): the server draws the ticket and pays any win at once; the window just reveals it
    let lastSc = 0;
    socket.on('comp.scratch', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastSc < 600) return fail(cb, 'One at a time.'); lastSc = t;
      const price = SCRATCH.PRICES.includes(+(m && m.price)) ? +m.price : 0; if (!price) return fail(cb, 'Pick a ticket.');
      const b0 = await store.add(socket.pid, -price); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const tk = SCRATCH.ticket(price, n => crypto.randomInt(0, n));
      const bank = tk.win ? await store.add(socket.pid, tk.win) : b0;
      if (tk.win - price >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'scratch', what: 'a scratch-off ticket', win: tk.win }); }
      cb && cb({ cells: tk.cells, win: tk.win, price, bank });
    }));
    // Pull tabs: the server draws the ticket and pays any win at once; the page tears the tabs open
    let lastPt = 0;
    socket.on('comp.pulltab', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastPt < 600) return fail(cb, 'One at a time.'); lastPt = t;
      const price = PULLTAB.PRICES.includes(+(m && m.price)) ? +m.price : 0; if (!price) return fail(cb, 'Pick a ticket.');
      const b0 = await store.add(socket.pid, -price); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const tk = PULLTAB.ticket(price, n => crypto.randomInt(0, n));
      const bank = tk.win ? await store.add(socket.pid, tk.win) : b0;
      if (tk.win - price >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'pulltab', what: 'a pull tab', win: tk.win }); }
      cb && cb({ rows: tk.rows, line: tk.line, win: tk.win, price, bank });
    }));
    let lastCr = 0;
    socket.on('comp.craps', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p0 = await store.get(socket.pid), st0 = (p0 && p0.stats) || {}, cs = CRAPS.clean(st0.craps);
      if (m && m.peek) return cb && cb({ state: cs, bank: p0.bank });
      const t = Date.now(); if (t - lastCr < 1100) return fail(cb, 'The dice are still rolling.'); lastCr = t;
      const b = {}; let total = 0;
      for (const k of CRAPS.KINDS) {
        const a = Math.round(+((m && m.bets) || {})[k] || 0);
        if (a < 0 || (a > 0 && a < CRAPS.MIN)) return fail(cb, 'Bets start at ' + CRAPS.MIN + '.');
        b[k] = a; total += a;
      }
      if ((b.pass || b.dont) && cs.p) return fail(cb, 'Pass and Don’t Pass go down before the point is set.');
      if (!total && !CRAPS.onTable(cs)) return fail(cb, 'Place a bet first.');
      if (total + CRAPS.onTable(cs) > CRAPS.MAX) return fail(cb, 'The table limit is ' + CRAPS.MAX.toLocaleString('en-US') + ' in bets.');
      let bank = p0.bank;
      if (total) { bank = await store.add(socket.pid, -total); if (bank == null) return fail(cb, 'Not enough chips in your bank.'); }
      for (const k of CRAPS.LINE) cs[k] += b[k];
      const d = [crypto.randomInt(1, 7), crypto.randomInt(1, 7)];
      const r = CRAPS.roll(cs, { field: b.field, any7: b.any7, craps: b.craps, horn: b.horn }, d);
      if (r.back) bank = await store.add(socket.pid, r.back);
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { craps: r.st, rolls: (st.rolls || 0) + 1, crBest: Math.max(st.crBest || 0, r.back - total) }); addXP(socket.pid, PASS.xp.roll, true);
      cb && cb({ d, sum: r.sum, back: r.back, bet: total, bank, state: r.st, lines: r.lines });
    }));
    // everyone signed in right now (for the "Online now" list): name, where they are, and whether they're already a friend
    socket.on('comp.online', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const me = await store.get(socket.pid), ms = (me && me.stats) || {}, fr = new Set(ms.friends || []), sent = new Set(ms.fsent || []), out = [];
      for (const id of onlineP.keys()) { if (id === socket.pid || out.length >= 80) continue;
        const p = await store.get(id); if (!p) continue; const ps = p.stats || {};
        out.push({ id, name: p.name, at: tableOf(id), friend: fr.has(id), asked: (ps.freq || []).includes(socket.pid), wants: (ms.freq || []).includes(id), lobby: LOBBY.has(id) }); }
      out.sort((a, b) => (b.friend - a.friend) || (!!b.at - !!a.at) || a.name.localeCompare(b.name));
      cb && cb({ players: out, total: onlineP.size });
    }));
    socket.on('comp.friends', wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); cb && cb(await friendsOf(socket.pid)); }));
    socket.on('comp.friend', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const me = await store.get(socket.pid), ms = me.stats || {}, act = String(m.act || '');
      let other = null;
      if (act === 'add') { const nm = String(m.name || '').trim(); if (!NAME_RE.test(nm)) return fail(cb, 'Type their player name.'); other = await store.byName(nm); if (!other) return fail(cb, 'No player called ' + nm + '.'); }
      else { other = m.id ? await store.get(String(m.id)) : null; if (!other) return fail(cb, 'That player is gone.'); }
      if (other.id === me.id) return fail(cb, 'That’s you!');
      const os = other.stats || {}, myF = ms.friends || [], myR = ms.freq || [], oF = os.friends || [], oR = os.freq || [];
      if (act === 'add') {
        if (myF.includes(other.id)) return fail(cb, 'You’re already friends.');
        if (myR.includes(other.id)) {
          await store.stat(me.id, { friends: myF.concat(other.id).slice(-FRIEND_MAX), freq: myR.filter(x => x !== other.id) });
          await store.stat(other.id, { friends: oF.filter(x => x !== me.id).concat(me.id).slice(-FRIEND_MAX) });
          ping(other.id, me.name + ' accepted your friend request.');
          return cb && cb(Object.assign({ note: 'You and ' + other.name + ' are friends now.' }, await friendsOf(me.id)));
        }
        if (oR.includes(me.id)) return fail(cb, 'Request already sent. Waiting on ' + other.name + '.');
        if (oR.length >= REQ_MAX) return fail(cb, other.name + ' has too many requests right now.');
        await store.stat(other.id, { freq: oR.concat(me.id) });
        ping(other.id, me.name + ' sent you a friend request.');
        return cb && cb(Object.assign({ note: 'Friend request sent to ' + other.name + '.' }, await friendsOf(me.id)));
      }
      if (act === 'accept') {
        if (!myR.includes(other.id)) return fail(cb, 'That request is gone.');
        await store.stat(me.id, { friends: myF.filter(x => x !== other.id).concat(other.id).slice(-FRIEND_MAX), freq: myR.filter(x => x !== other.id) });
        await store.stat(other.id, { friends: oF.filter(x => x !== me.id).concat(me.id).slice(-FRIEND_MAX), freq: (os.freq || []).filter(x => x !== me.id) });
        ping(other.id, me.name + ' accepted your friend request.');
        return cb && cb(Object.assign({ note: 'You and ' + other.name + ' are friends now.' }, await friendsOf(me.id)));
      }
      if (act === 'decline') { await store.stat(me.id, { freq: myR.filter(x => x !== other.id) }); return cb && cb(await friendsOf(me.id)); }
      if (act === 'remove') {
        await store.stat(me.id, { friends: myF.filter(x => x !== other.id) }); await store.stat(other.id, { friends: oF.filter(x => x !== me.id) });
        return cb && cb(await friendsOf(me.id));
      }
      return fail(cb, 'Unknown action.');
    }));
    socket.on('lobby.pos', wrap(async (m) => {
      if (!socket.pid || !m) return;
      const t = Date.now(); if (t - (socket._lp || 0) < 90) return; socket._lp = t;
      let e = LOBBY.get(socket.pid);
      if (!e || e.id !== socket.pid) {
        const p = await store.get(socket.pid); if (!p) return;
        e = { id: p.id, name: p.name, look: looks.get(p.id) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, p.id) };
        socket.join('lobby');
      }
      Object.assign(e, { x: +num(m.x, -80, 80).toFixed(2), y: +num(m.y, 0, 12).toFixed(2), z: +num(m.z, -80, 80).toFixed(2), yaw: +num(m.yaw, -1e3, 1e3).toFixed(3), sit: m.sit ? String(m.sit).slice(0, 20) : null, t, sid: socket.id });
      LOBBY.set(socket.pid, e);
    }));
    // meeting people on the floor: wave, say something friendly, or hand over some chips
    const SAYS = { hi: 'Hi!', gg: 'Good game!', gl: 'Good luck!', nice: 'Nice!', ty: 'Thanks!', join: 'Want to play?' };
    socket.on('lobby.act', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - (socket._la || 0) < 700) return fail(cb, 'Slow down a little.'); socket._la = t;
      const me = LOBBY.get(socket.pid), kind = String(m.kind || '');
      if (!me) return fail(cb, 'Walk into the casino first.');
      if (kind === 'wave' || kind === 'say') {
        const text = kind === 'wave' ? null : SAYS[m.say]; if (kind === 'say' && !text) return fail(cb, 'Pick something to say.');
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind, text, to: m.to || null });
        return cb && cb({ ok: true });
      }
      if (kind === 'give') {
        const to = LOBBY.get(String(m.to || '')), amt = Math.round(+m.amount || 0);
        if (!to || to.id === me.id) return fail(cb, 'They walked away.');
        if (Math.hypot(to.x - me.x, to.z - me.z) > 6 || Math.abs((to.y || 0) - (me.y || 0)) > 2) return fail(cb, 'Walk up to them first.');
        if (!(amt >= 10 && amt <= 100000)) return fail(cb, 'Gifts are 10 to 100,000 chips.');
        const p = await store.get(me.id), st = (p && p.stats) || {}, day = Math.floor(t / 86400000), g = st.giftDay === day ? (st.giftOut || 0) : 0;
        if (g + amt > 250000) return fail(cb, 'You can give up to 250,000 chips a day.');
        const b = await store.add(me.id, -amt); if (b == null) return fail(cb, 'Not enough chips in your bank.');
        const b2 = await store.add(to.id, amt);
        await store.stat(me.id, { giftDay: day, giftOut: g + amt });
        io.to('p:' + to.id).emit('comp.bank', { bank: b2, note: me.name + ' gave you ' + amt.toLocaleString('en-US') + ' chips!' });
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'give', text: '+' + amt.toLocaleString('en-US') + ' chips for ' + to.name, to: to.id });
        return cb && cb({ ok: true, bank: b });
      }
      fail(cb, 'Unknown action.');
    }));
    socket.on('lobby.leave', () => { if (socket.pid) { const e = LOBBY.get(socket.pid); if (e && e.sid === socket.id) LOBBY.delete(socket.pid); } });
    socket.on('lobby.watch', () => { socket.join('lobby'); const list = lobbyList(Date.now(), true); if (list.length) socket.emit('lobby.peers', list); });
    socket.on('disconnect', () => { if (socket.pid) { const e = LOBBY.get(socket.pid); if (e && e.sid === socket.id) LOBBY.delete(socket.pid); } });
    socket.on('disconnect', () => { if (socket.pid) { const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } });
    socket.on('comp.auth', wrap(async (m, cb) => {
      let p = await auth(m.token);
      if (p) return cb && cb(await meOf(p.id));
      // the server lost this account (wiped on restart): bring it back from the device's signed backup
      const x = readSnap(m.snap);
      if (x && Date.now() >= RESET_AT && Number(x.created_at || 0) < RESET_AT && (x.stats || {}).season !== SEASON) {
        if (RESET_MODE === 'all') return fail(cb, 'This account was from before the fresh start. Make a new one.');
        x.bank = require('./store').START_BANK; x.last_spin = 0; x.stats = require('./store').seasonStats(x.stats, SEASON, RESET_MODE);
      }
      if (x && !(await store.get(x.id))) {
        const r = await store.restore(x);
        if (!r.error) { console.log('restored account', x.name); p = await auth(r.token); if (p) return cb && cb(Object.assign({ token: r.token, restored: true }, await meOf(p.id))); }
      }
      return fail(cb, 'signed_out');
    }));
    // forgot your exact name? type the start of it and pick yours from the list
    let lastNames = 0;
    socket.on('comp.names', wrap(async (m, cb) => {
      const t = Date.now(); if (t - lastNames < 250) return cb && cb({ names: [] }); lastNames = t;
      const q = String(m.q || '').trim().slice(0, 16); if (!q) return cb && cb({ names: [] });
      cb && cb({ names: await store.names(q, 8) });
    }));
    socket.on('comp.signup', wrap(async (m, cb) => {
      const name = String(m.name || '').trim(), pin = String(m.pin || '');
      if (!NAME_RE.test(name)) return fail(cb, 'Pick a name with 2 to 16 letters or numbers.');
      if (!/^\d{4,6}$/.test(pin)) return fail(cb, 'Your PIN should be 4 to 6 digits.');
      const ref = m.ref && NAME_RE.test(String(m.ref)) ? await store.byName(String(m.ref)) : null;
      const r = await store.create(name, pin);
      if (r.error) return fail(cb, 'That name is taken. If it’s you, sign in instead.');
      await store.stat(r.player.id, { stimulus: true });   // new players already start with the big stack
      if (ref && ref.id !== r.player.id) await store.stat(r.player.id, { ref: ref.id });
      await auth(r.token); cb && cb(Object.assign({ token: r.token }, await meOf(r.player.id)));
    }));
    socket.on('comp.login', wrap(async (m, cb) => {
      const name = String(m.name || '').trim(), pin = String(m.pin || ''), k = name.toLowerCase(), t = Date.now();
      const tr = tries.get(k) || { n: 0, t };
      if (t - tr.t > 15 * 60e3) { tr.n = 0; tr.t = t; }
      if (tr.n >= 6) return fail(cb, 'Too many wrong PINs. Try again in 15 minutes.');
      const r = await store.login(name, pin);
      if (r.error) { tr.n++; tries.set(k, tr); return fail(cb, 'Wrong name or PIN.'); }
      tries.delete(k);
      await auth(r.token); cb && cb(Object.assign({ token: r.token }, await meOf(r.player.id)));
    }));
    socket.on('comp.logout', wrap(async (m, cb) => { if (socket.pid) { socket.leave('p:' + socket.pid); const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } socket.pid = null; cb && cb({ ok: true }); }));
    socket.on('comp.me', wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); cb && cb(await meOf(socket.pid)); }));
    socket.on('comp.spin', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      let x = Math.random() * WHEEL_W.reduce((a, b) => a + b, 0), w = 0;
      while (x >= WHEEL_W[w]) { x -= WHEEL_W[w]; w++; }
      if (m.free) {
        const p = await store.get(socket.pid), st = (p && p.stats) || {};
        if (!(st.freeSpins > 0)) return fail(cb, 'No free spins left.');
        await store.stat(socket.pid, { freeSpins: st.freeSpins - 1 }); await store.add(socket.pid, WHEEL[w]);
        return cb && cb(Object.assign({ wedge: w, prize: WHEEL[w], wheel: WHEEL, free: true }, await meOf(socket.pid)));
      }
      const bank = await store.spin(socket.pid, WHEEL[w], Date.now(), SPIN_COOLDOWN, BROKE);
      if (bank == null) return fail(cb, 'The wheel is still recharging.');
      // idea #213: every 5th timed spin is a Super Spin that multiplies the wedge 2x to 5x
      const p1 = await store.get(socket.pid), n = (((p1 && p1.stats) || {}).wheelSpins || 0) + 1, sup = n % 5 === 0 ? 2 + crypto.randomInt(0, 4) : 1;
      await store.stat(socket.pid, { wheelSpins: n }); if (sup > 1) await store.add(socket.pid, WHEEL[w] * (sup - 1));
      cb && cb(Object.assign({ wedge: w, prize: WHEEL[w] * sup, base: WHEEL[w], super: sup, wheel: WHEEL }, await meOf(socket.pid)));
    }));
    socket.on('comp.pass', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, ps = passOf(st);
      if (m.act === 'claim') {
        const k = m.tier | 0, lv = SHOP.passLevel(ps.xp);
        if (k < 0 || k >= PASS.tiers.length) return fail(cb, 'No such tier.');
        if (k >= lv) return fail(cb, 'Reach tier ' + (k + 1) + ' first.');
        if ((ps.claimed || []).indexOf(k) >= 0) return fail(cb, 'Already claimed.');
        ps.claimed = (ps.claimed || []).concat(k); await store.stat(pid, { pass: ps });
        const prize = await givePrize(pid, PASS.tiers[k]);
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      if (m.act === 'box') {
        if (!(st.boxes > 0)) return fail(cb, 'No lucky boxes left.');
        const lp = luckyPrize(st.owned || [], st.boxPity || 0);
        await store.stat(pid, { boxes: st.boxes - 1, boxPity: lp.item ? 0 : (st.boxPity || 0) + 1 });
        const prize = await givePrize(pid, lp);
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      return fail(cb, 'Unknown.');
    }));
    // darts: a free skill game. Three darts a round; the score turns into XP (no chips are bet or won).
    let lastDarts = 0;
    socket.on('comp.darts', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastDarts < 4000) return fail(cb, 'Easy, grab your darts first.'); lastDarts = t;
      const game = m.game === 'axe' ? 'axe' : m.game === 'archery' ? 'archery' : 'darts', key = { darts: 'dartsBest', axe: 'axeBest', archery: 'archBest' }[game];
      const score = Math.max(0, Math.min(game === 'darts' ? 180 : 30, m.score | 0));
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, best = Math.max(st[key] || 0, score);
      await store.stat(socket.pid, { [key]: best, darts: (st.darts || 0) + 1 });
      const xp = game === 'darts' ? Math.min(30, Math.round(score / 6)) + 5 : Math.min(30, score) + 5;
      await addXP(socket.pid, xp);
      cb && cb(Object.assign({ score, best, xp, newBest: score > (st[key] || 0) }, await meOf(socket.pid)));
    }));
    // Sky Run (the parkour course): free, no chips. The server times the run too, so a finish can't claim
    // to be faster than the time that really passed since its start.
    let pkT0 = 0, lastPk = 0;
    socket.on('comp.parkour', wrap(async (m, cb) => {
      const top = async () => (await store.statTop('pkBest', 10)).map(x => ({ name: x.name, ms: x.v, me: x.id === socket.pid }));
      if (m.act === 'top') return cb && cb({ top: await top() });
      if (!socket.pid) return fail(cb, 'signed_out');
      if (m.act === 'start') { pkT0 = Date.now(); return cb && cb({ ok: true }); }
      if (m.act !== 'finish') return fail(cb, 'Unknown.');
      const t = Date.now(), srv = pkT0 ? t - pkT0 : 0; pkT0 = 0;
      if (!srv || t - lastPk < 5000) return fail(cb, 'Run not timed.'); lastPk = t;
      let ms = Math.round(+m.ms || 0); if (ms < srv - 2500) ms = srv - 1500;   // network delay is fine, a made-up time isn't
      if (ms < 8000 || ms > 30 * 60000) return fail(cb, 'Run not timed.');
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, old = st.pkBest || 0, best = old ? Math.min(old, ms) : ms, runs = (st.pkRuns || 0) + 1;
      await store.stat(socket.pid, { pkBest: best, pkRuns: runs });
      const xp = runs <= 3 ? 40 : 15; await addXP(socket.pid, xp);
      cb && cb(Object.assign({ ms, best, newBest: !old || ms < old, xp, top: await top() }, await meOf(socket.pid)));
    }));
    // Report a bug: anyone can send one (signed in or not); saved for the owner to read at /bugs?key=ADMIN_KEY
    socket.on('comp.bug', wrap(async (m, cb) => {
      const text = String(m.text || '').replace(/\s+$/, '').slice(0, 1500);
      if (text.trim().length < 5) return fail(cb, 'Tell us a little more about what went wrong.');
      const k = socket.pid || socket.handshake.address || socket.id, t = Date.now(), last = bugBusy.get(k) || [];
      const recent = last.filter(x => t - x < 3600e3); if (recent.length >= 5) return fail(cb, 'Thanks! That is plenty of reports for this hour.');
      recent.push(t); bugBusy.set(k, recent); if (bugBusy.size > 2000) bugBusy.clear();
      const p = socket.pid ? await store.get(socket.pid) : null;
      const rec = { at: t, pid: socket.pid || null, name: (p && p.name) || String(m.name || '').slice(0, 24) || null, text, where: String(m.where || '').slice(0, 200), ua: String(socket.handshake.headers['user-agent'] || '').slice(0, 200) };
      console.log('BUG REPORT', JSON.stringify(rec));
      if (store.bug) await store.bug(rec);
      cb && cb({ ok: true });
    }));
    socket.on('comp.leaders', wrap(async (m, cb) => { cb && cb({ leaders: (await store.leaderboard(60)).filter(x => x.total >= LEAD_MIN).slice(0, 25) }); }));
    socket.on('comp.create', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const uid = getUid(); if (!uid) return fail(cb, 'Not connected.');
      const game = m.game === 'blackjack' ? 'blackjack' : m.game === 'inbetween' ? 'inbetween' : 'poker';
      const k = Math.max(0, Math.min((game === 'poker' ? POKER_STAKES : game === 'inbetween' ? IB_STAKES : BJ_STAKES).length - 1, m.stakes | 0));
      const S = stakesOf(game, k), solo = !!m.solo;
      const settings = Object.assign({ comp: true, solo, stakes: k, startingStack: S.botStack, turnSeconds: 30, autoDeal: true, srvDrive: true,
        botLevel: 'pros', botRebuy: true, rebuys: false, listed: !solo && !!m.listed }, S);
      if (game === 'blackjack') settings.decks = 6;
      delete settings.botStack; delete settings.label;
      const code = genCode(), now = Date.now();
      const r = FE.freshRoom(game, code, uid, null, settings, now);
      r.seats[0] = null;
      // the table starts nearly empty (poker and In-Between need one opponent); more players wander over from the floor (server/driver.js)
      const nb = game === 'blackjack' ? 0 : 1;
      // spread the bots around the table (you sit at the front seat), like strangers at a real table
      for (let k = 1; k <= nb; k++) { const i = Math.max(1, Math.min(r.seats.length - 1, Math.round(k * r.seats.length / (nb + 1)))); r.seats[r.seats[i] ? FE.spreadEmpty(r) : i] = (game === 'poker' && FE.rotateBot(r, now)) || FE.makeBot(r, now); }
      r.log.push('🏆 Competitive table (' + S.label + ').');
      docs.set(roomPath(code), { data: r, at: now });
      const res = await seatPlayer(code, uid, socket.pid, m.buyin, 0);
      if (res.error) { docs.delete(roomPath(code)); return fail(cb, res.error); }
      cb && cb({ ok: true, code });
    }));
    // Play now: sit at an open competitive table with the same game and stakes, or open a new public one
    socket.on('comp.quick', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const uid = getUid(); if (!uid) return fail(cb, 'Not connected.');
      const game = m.game === 'blackjack' ? 'blackjack' : m.game === 'inbetween' ? 'inbetween' : 'poker';
      const k = m.stakes | 0;
      const cands = [];
      for (const [path, d] of docs) {
        if (!/^rooms\/[A-Z0-9]+$/.test(path)) continue;
        const r = d.data;
        if (!r || !isComp(r) || r.settings.solo || !r.settings.listed || r.game !== game || (r.settings.stakes | 0) !== k) continue;
        const humans = r.seats.filter(x => x && !x.bot).length;
        if (FE.findSeatOf(r, uid) >= 0) return cb && cb({ ok: true, code: r.code, already: true });
        if (r.seats.some(x => !x) || r.seats.some(x => x && x.bot)) cands.push({ code: r.code, humans });
      }
      cands.sort((a, b) => b.humans - a.humans);
      for (const c of cands) {
        const res = await seatPlayer(c.code, uid, socket.pid, m.buyin, null);
        if (!res.error) return cb && cb({ ok: true, code: c.code, joined: true });
        if (/bank|Buy-in/.test(res.error)) return fail(cb, res.error);
      }
      return cb && cb({ create: true });
    }));
    socket.on('comp.buyin', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const code = String(m.code || '').toUpperCase(), uid = getUid();
      const res = await seatPlayer(code, uid, socket.pid, m.amount, m.seat);
      if (res.error) return fail(cb, res.error); cb && cb(res);
    }));
    socket.on('comp.topup', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const code = String(m.code || '').toUpperCase(), uid = getUid();
      const d = docs.get(roomPath(code)); if (!d || !isComp(d.data)) return fail(cb, 'Not a competitive table.');
      if (own(code).get(uid) !== socket.pid) return fail(cb, 'That isn’t your seat.');
      const r = JSON.parse(JSON.stringify(d.data)), i = FE.findSeatOf(r, uid); if (i < 0) return fail(cb, 'You’re not seated.');
      if (FE.seatBusy(r, i) || (r.game === 'blackjack' && r.seats[i].bjBet > 0)) return fail(cb, 'Add chips between hands.');
      const room = r.settings.maxBuy - r.seats[i].stack, amt = Math.min(Math.round(+m.amount || 0), room);
      if (amt <= 0) return fail(cb, 'You already have the most chips allowed at this table.');
      const bank = await store.add(socket.pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      const d2 = docs.get(roomPath(code)); const r2 = d2 && JSON.parse(JSON.stringify(d2.data)); const j = r2 ? FE.findSeatOf(r2, uid) : -1;
      if (j < 0) { await store.add(socket.pid, amt); return fail(cb, 'You’re not seated.'); }
      r2.seats[j].stack += amt; r2.seats[j].buyIn += amt; r2.seats[j].sittingOut = false;
      FE.logMsg(r2, '⁣' + uid + '⁣ added ' + FE.fmt(amt) + ' chips.');
      serverWrite(code, r2); saveEscrowSoon(code);
      cb && cb({ ok: true, bank });
    }));
  }

  return { check, after, closing, attach, lookOf, onlineCount: () => onlineP.size, rlWins, RL_RED, REF_HANDS, IB_STAKES, slotPay, SLOT_SYM, SLOT_W, SLOT_W_LUCKY, luckyAt, bugs: n => store.bugs ? store.bugs(n) : Promise.resolve([]), stakesOf, POKER_STAKES, BJ_STAKES, WHEEL, isComp };
};
