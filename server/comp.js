const crypto = require("crypto");
// Competitive mode: chips belong to a saved player profile and follow them from table to table.
// The server is the only one that can bring chips onto a competitive table (buy-in / top-up), and it
// pays chips back to the player's bank whenever their seat leaves the table (or the table closes).
// Every client write to a competitive table is checked so nobody can give themselves chips.
const FE = require('../src/engine.js');
const SHOP = require('../src/shop.js');
const TROPHY = require('../src/games.js');   // the Trophy Case list lives with the other rules
const CRAPS = require('../src/craps.js');
const WAR = require('../src/war.js');
const PULLTAB = require('../src/pulltab.js');
const PAIGOW = require('../src/paigow.js');
const UTH = require('../src/uth.js');
const LIR = require('../src/letitride.js');
const TCP = require('../src/tcp.js');
const REDDOG = require('../src/reddog.js');
const STIMULUS = 10000;   // one-time chips for players who started before the 3D casino
// Roulette (single zero). Bets: n (one number, 35 to 1), red/black/odd/even/low/high (1 to 1), d1-d3 dozens and c1-c3 columns (2 to 1).
const RL_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const RL = require('../src/rl.js');   // every bet on the cloth, lines and corners included ('m' with ns: the numbers it covers)
const rlKey = b => b.k === 'n' ? 'n:' + b.n : b.k === 'm' ? 'm:' + (Array.isArray(b.ns) ? b.ns.slice(0, 6).map(x => +x).sort((x, y) => x - y).join('-') : '') : b.k;
function rlWins(b, n) { return RL.wins(rlKey(b), n); }
// Lightning roulette: before the ball drops, 1 to 5 numbers are struck with a 50x-500x multiplier. Straight-up bets then
// pay 29 to 1 (a struck number pays its multiplier instead); every other bet pays as usual. House edge stays about 2.7%.
const LT_K = [[1, 30], [2, 30], [3, 20], [4, 12], [5, 8]], LT_M = [[50, 40], [100, 25], [150, 15], [200, 10], [300, 6], [500, 4]];
function wpick(t) { let x = crypto.randomInt(t.reduce((a, b) => a + b[1], 0)); for (const [v, w] of t) { if (x < w) return v; x -= w; } return t[0][0]; }
function lightning() { const k = wpick(LT_K), out = [], used = new Set(); while (out.length < k) { const n = crypto.randomInt(37); if (used.has(n)) continue; used.add(n); out.push({ n, x: wpick(LT_M) }); } return out; }
const RL_MIN = 10, RL_MAX = Infinity;   // no table limit: your bank is the limit

const POKER_STAKES = [[5, 10], [10, 20], [25, 50], [50, 100], [100, 200], [250, 500], [1000, 2000], [2500, 5000], [5000, 10000]];   // 7+ = High Limit salon only
const BJ_STAKES = [10, 25, 50, 100, 250, 500, 2000, 5000, 10000];
const WHEEL = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_W = [14, 14, 14, 12, 12, 10, 9, 7, 5, 3];
const SPIN_COOLDOWN = 4 * 3600e3;
const BROKE = 200;
// Slots (chips only). Reels show card suits, BAR and 7. Returns about 93% of chips bet over time.
const SLOT_SYM = ['S', 'H', 'D', 'C', 'B', '7'], SLOT_W = [4, 4, 4, 4, 2, 1], SLOT_BETS = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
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
// Lucky 10: the first 10 minutes of every hour, 7s land more often on the slots (about 99% back instead of 93%, still house-favored so it can't be farmed).
const SLOT_W_LUCKY = [12, 12, 12, 12, 6, 4];
// leaderboard hides anyone under this many chips (Peter's request: keep broke and brand-new accounts off the board)
const LEAD_MIN = Math.max(0, +process.env.LEAD_MIN || 5000);
const LUCKY_EVERY = (+process.env.LUCKY_EVERY_MIN || 60) * 60e3, LUCKY_LEN = (+process.env.LUCKY_MIN || 10) * 60e3;
function luckyAt(t) { const into = t % LUCKY_EVERY, on = into < LUCKY_LEN; return { now: t, on, ends: on ? t - into + LUCKY_LEN : 0, next: on ? t - into + LUCKY_EVERY : t - into + LUCKY_EVERY }; }
// jackpot broadcasts: big wins are announced to everyone online
const JACKPOT_SLOT_X = 50, JACKPOT_RL = 10000, JACKPOT_GAP = 4000;
const DAILY = [100, 150, 200, 250, 300, 400, 500];   // day 1..7+ of a login streak
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,15}$/;
// ---- fair play: spotting several accounts made on one device ----
// Strong signals (one browser): a signed cookie the server sets, and a random id the page keeps in localStorage.
// Weak signals (many school laptops look identical): the device shape plus the network address.
const DEV_KEY = crypto.createHash('sha256').update('felt-dev|' + (process.env.SNAP_SECRET || process.env.RENDER_SERVICE_ID || process.env.DATABASE_URL || 'dev')).digest();
const devSig = id => crypto.createHmac('sha256', DEV_KEY).update(id).digest('base64url').slice(0, 16);
function newDevCookie() { const id = crypto.randomBytes(12).toString('base64url'); return id + '.' + devSig(id); }
function cookieDev(header) {
  const m = /(?:^|;\s*)fdv=([A-Za-z0-9_-]{8,40})\.([A-Za-z0-9_-]{16})/.exec(String(header || ''));
  return m && devSig(m[1]) === m[2] ? m[1] : null;
}
function ipOf(socket) {
  const h = socket.handshake || {}, xf = String((h.headers || {})['x-forwarded-for'] || '').split(',')[0].trim();
  return (xf || h.address || '').replace(/^::ffff:/, '').slice(0, 64);
}
const STARTER_GIFT_FLOOR = 10000;   // you can only give away chips above the starting stack
const GIFT_MIN_AGE = 24 * 3600e3, GIFT_MIN_HANDS = 25, GIFT_DAY_OUT = 250000, GIFT_DAY_IN = 250000;
const COMEBACK = { rounds: 3, chips: 2500, every: 6 * 3600e3 };   // broke? play 3 rounds of darts, axes or archery

const IB_STAKES = [5, 10, 25, 50, 100, 250];
function stakesOf(game, k) {
  if (game === 'inbetween') {
    const a = IB_STAKES[k] || IB_STAKES[0];
    return { ante: a, minBuy: a * 20, maxBuy: a * 100, botStack: a * 100, label: a + ' min bet' };
  }
  if (game === 'blackjack') {
    const mn = BJ_STAKES[k] || BJ_STAKES[0];
    return { minBet: mn, maxBet: 1e12, minBuy: mn * 10, maxBuy: mn * 1000, botStack: mn * 100, label: mn + ' min bet' };   // no max bet: bet up to your whole stack
  }
  const s = POKER_STAKES[k] || POKER_STAKES[0];
  return { smallBlind: s[0], bigBlind: s[1], minBuy: s[1] * 20, maxBuy: s[1] * 100, botStack: s[1] * 100, label: s[0] + '/' + s[1] };
}
const GOLD = require('../src/games.js').GOLD, WEEKGAME = require('../src/games.js').WEEKGAME, SHOWER = require('../src/games.js').SHOWER, { ROAD, roadNeed, DAYTOP } = require('../src/games.js');
const SNG_FEES = [1000, 5000, 25000, 100000, 500000, 2500000];   // what it costs to enter a tournament
const LOCKED = ['omaha', 'sngFee', 'comp', 'bustBonus', 'doubleUp', 'anteUp', 'bombEvery', 'anteOnly', 'capBB', 'rsa', 'prog', 'aof', 'multiBox', 'ante', 'solo', 'smallBlind', 'bigBlind', 'minBet', 'maxBet', 'minBuy', 'maxBuy', 'stakes'];
const humansOf = r => { const m = new Map(); (r && r.seats || []).forEach((s, i) => { if (s && !s.bot) m.set(s.id, { i, s }); }); return m; };
const pvOf = r => r.sng ? 'sng' : r.settings.omaha ? 'omaha' : '';   // which kind of poker
const isComp = r => !!(r && r.settings && r.settings.comp);
// chips a seat owns right now, counting what it has in the middle of a hand
function owned(r, s) {
  // a tournament seat holds tournament chips. Before it starts you get your entry back; a table that dies in the middle pays your share of the pool, never more than the entry
  if (r.sng) { if (!r.sng.n) return r.sng.fee; if (r.sng.done || s.out) return 0; const all = r.seats.reduce((t, x) => t + (x ? (x.stack || 0) + (r.phase === 'hand' ? x.contributed || 0 : 0) : 0), 0) || 1; return Math.min(r.sng.fee, Math.floor(FE.sngPool(r) * ((s.stack || 0) + (r.phase === 'hand' ? s.contributed || 0 : 0)) / all)); }
  let n = s.stack || 0;
  if (r.game === 'poker' && r.phase === 'hand' && s.inHand) n += s.contributed || 0;
  if (r.game === 'blackjack' && (r.phase === 'playing' || r.phase === 'dealer' || r.phase === 'insure')) n += (r.phase === 'insure' && s.ins ? s.ins.bet || 0 : 0) + (s.hands || []).reduce((t, h) => t + (h.bet || 0), 0);
  return n;
}

module.exports = function comp({ io, docs, pushDoc, store, profiles }) {
  const seatsOf = new Map();   // code -> Map(uid -> playerId)  (who owns each competitive seat)
  const escT = new Map();      // code -> debounce timer for saving chips on the table
  const tries = new Map();     // name -> {n, t}  (PIN guessing limit)
  const acctTries = new Map(); // account id -> {n, t}  (wrong current code when changing name or code)
  const joinedAt = new Map();  // code|uid -> hand/round number when the seat was bought
  const looks = new Map();     // playerId -> character look (for the 3D casino)
  const onlineP = new Map();   // playerId -> number of open connections
  // One bank/stats change at a time per player, across every tab and device they have open.
  // Without this, two quick clicks (or two tabs) could both read "1 free spin left" and both get paid.
  const pLock = new Map();
  function withP(pid, fn) {
    const prev = pLock.get(pid) || Promise.resolve();
    const job = prev.then(fn), tail = job.catch(() => {});
    pLock.set(pid, tail); tail.then(() => { if (pLock.get(pid) === tail) pLock.delete(pid); });
    return job;
  }
  const lastAt = new Map();   // pid|kind -> time of the last action (rate limits that hold across tabs)
  // all the device keys this connection carries: strong (this browser) and weak (device shape + network)
  function devKeys(socket, m) {
    const c = cookieDev((socket.handshake.headers || {}).cookie), l = m && /^[A-Za-z0-9_-]{16,40}$/.test(String(m.dev || '')) ? String(m.dev) : null;
    const fp = m && /^[a-z0-9]{3,16}$/.test(String(m.fp || '')) ? String(m.fp) : null, ip = ipOf(socket);
    return { strong: [c && 'c:' + c, l && 'l:' + l].filter(Boolean), weak: fp && ip ? ['f:' + fp + '|' + ip] : [], ip: ip ? 'i:' + ip : null };
  }
  const addKeys = (old, add, n) => { const o = (old || []).filter(k => !add.includes(k)); return o.concat(add).slice(-n); };
  // remember which devices this player uses (call inside withP)
  async function rememberDev(pid, K) {
    const p = await store.get(pid); if (!p) return; const st = p.stats || {};
    const devs = addKeys(st.devs, K.strong, 16), fps = addKeys(st.fps, K.weak, 8), ips = addKeys(st.ips, K.ip ? [K.ip] : [], 8);
    if (JSON.stringify([devs, fps, ips]) !== JSON.stringify([st.devs || [], st.fps || [], st.ips || []])) await store.stat(pid, { devs, fps, ips });
  }
  // are these two players on the same browser (strong) or the same network (ip)?
  async function sameDevice(a, b) {
    const A = await store.get(a), B = await store.get(b); if (!A || !B) return false;
    const sa = A.stats || {}, sb = B.stats || {}, has = (x, y) => (x || []).some(k => (y || []).includes(k));
    return { strong: has(sa.devs, sb.devs), ip: has(sa.ips, sb.ips), fp: has(sa.fps, sb.fps) };   // fp = same browser fingerprint on the same network
  }
  const AD_PAY = Math.max(0, Math.floor(+process.env.AD_REWARD || 0)), AD_DAILY = Math.max(1, +process.env.AD_DAILY || 5), AD_MIN = +process.env.AD_MIN_MS || 5000, adTick = new Map();
  function tooSoon(pid, kind, ms) { const k = pid + '|' + kind, t = Date.now(); if (t - (lastAt.get(k) || 0) < ms) return true; lastAt.set(k, t); if (lastAt.size > 20000) lastAt.clear(); return false; }
  // which competitive table a player is sitting at right now (if any)
  function tableOf(pid) {
    for (const [code, m] of seatsOf) for (const [, p] of m) if (p === pid) {
      const d = docs.get(roomPath(code)); if (!d || !d.data) continue; const r = d.data;
      return { code, game: r.game, stakes: r.settings.stakes | 0, pv: pvOf(r), solo: !!r.settings.solo };
    }
    return null;
  }
  // tell your online friends when you sit down at a competitive table, so they can come and join (at most once per table every 10 minutes)
  const satSent = new Map();
  async function satAlert(pid, name, code, r) {
    const k = pid + '|' + code, t = Date.now(); if (!name || t - (satSent.get(k) || 0) < 600000) return; satSent.set(k, t);
    if (satSent.size > 5000) for (const [kk, tt] of satSent) if (t - tt > 600000) satSent.delete(kk);
    const p = await store.get(pid); const fr = ((p && p.stats) || {}).friends || [];
    for (const id of fr) if ((onlineP.get(id) || 0) > 0) io.to('p:' + id).emit('comp.friendsat', { name, code, game: r.game, stakes: r.settings.stakes | 0, pv: pvOf(r) });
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
  async function countHands(pid, n) {   // call inside withP(pid)
    if (!(n > 0)) return;
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, hands = (st.hands || 0) + n;
    await store.stat(pid, { hands }); LIVE.onHands(pid, n, hands).catch(e => console.error('live', e));
    if (!st.ref || st.refPaid || hands < REF_HANDS) return;
    await store.stat(pid, { refPaid: true });
    const ref = await store.get(st.ref);
    // no invite bonus for an account made on the inviter's own device (other browser, private window)
    const sd = ref ? await sameDevice(pid, ref.id) : null;
    if (ref && (sd.strong || sd.fp)) { console.log('comp: referral skipped (same device)', p.name, '->', ref.name); return; }
    const b1 = await store.add(pid, REF_WELCOME);
    io.to('p:' + pid).emit('comp.bank', { bank: b1, note: 'Invite bonus: +' + REF_WELCOME + ' chips for playing ' + REF_HANDS + ' hands!' });
    if (ref) await withP(ref.id, async () => {
      const ref2 = await store.get(ref.id); if (!ref2) return;
      const rs = ref2.stats || {};
      if ((rs.refCount || 0) >= REF_MAX) return;
      const cnt = (rs.refCount || 0) + 1, mile = SHOP.REF_MILES.find(x => x.n === cnt), extra = (mile && mile.chips) || 0;
      const upd = { refCount: cnt, refEarned: (rs.refEarned || 0) + REF_BONUS + extra };
      if (mile && mile.item && !(rs.owned || []).includes(mile.item)) upd.owned = (rs.owned || []).concat(mile.item);
      await store.stat(ref.id, upd);
      const b2 = await store.add(ref.id, REF_BONUS + extra);
      io.to('p:' + ref.id).emit('comp.bank', { bank: b2, note: p.name + ' joined from your invite: +' + (REF_BONUS + extra).toLocaleString('en-US') + ' chips!' + (mile && mile.item ? ' You unlocked ' + SHOP.BY[mile.item].name + '!' : '') });
    });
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
  // ---------- moderators ----------
  // The account named "Kason" that existed before this release (or any id in env ADMIN_IDS) is a moderator.
  // Names are unique, so nobody else can sign up as Kason while that account exists; the created-before check
  // stops a stranger from claiming the name if that account is ever deleted.
  const NAMES = require('./names');
  const ADMIN_IDS = String(process.env.ADMIN_IDS || '').split(',').map(x => x.trim()).filter(Boolean);
  const ADMIN_NAME = 'kason', ADMIN_BEFORE = +process.env.ADMIN_BEFORE_MS || Date.parse('2026-12-15T21:00:00Z');
  const isAdmin = p => !!p && (ADMIN_IDS.includes(p.id) || (String(p.name).toLowerCase() === ADMIN_NAME && (p.createdAt || 0) < ADMIN_BEFORE));
  // which signed-in sockets belong to a moderator right now, so other players see a MOD / OWNER tag over that name
  // (by account id on the casino floor, by device id at the tables; set only by a real sign-in, never by the client)
  const modPids = new Set(), modUids = new Map();
  const isModUid = uid => !!uid && modUids.has(uid);
  let gone = new Set();   // removed accounts: a device backup must not bring them back
  async function nameSweep() {
    gone = new Set((await store.kvGet('removed_ids')) || []);
    const bad = (await store.all()).filter(x => NAMES.explicitName(x.name));
    for (const x of bad) await removeAccount(x.id, 'explicit name');
    if (bad.length) console.log('comp: removed', bad.length, 'accounts with explicit names:', bad.map(x => x.name).join(', '));
  }
  async function removeAccount(id, why) {
    const p = await store.raw(id).catch(() => null) || await store.get(id); if (!p) return false;
    const log = ((await store.kvGet('removed_accounts')) || []).concat({ at: Date.now(), why, rec: p }).slice(-500);   // kept so a removal can be undone by hand
    await store.kvSet('removed_accounts', log);
    gone.add(id); await store.kvSet('removed_ids', [...gone].slice(-5000));
    await store.remove(id);
    io.to('p:' + id).emit('comp.banned', { msg: 'This account was removed.' });
    return true;
  }
  // Ban review (Kason, Dec 18): Kason thinks someone else used his account today and banned players, so every ban
  // issued on Dec 18 (Central time) up to this fix is lifted. Bans from other days, or made after the cut-off, stay.
  const LIFT_FROM = Date.parse('2026-12-18T06:00:00Z'), LIFT_TO = Date.parse('2026-12-18T23:45:00Z');
  const liftedBan = b => !!b && +b.at >= LIFT_FROM && +b.at < LIFT_TO;
  const bannedNow = st => { const b = (st || {}).banned; return !!b && !liftedBan(b); };
  async function liftTodaysBans() {
    if (!store.bannedAll) return;
    const all = await store.bannedAll(), hit = all.filter(x => liftedBan(x.ban));
    if (!hit.length) { console.log('ban review: no bans from Dec 18 to lift'); return; }
    const prev = (await store.kvGet('ban_review_1218')) || { lifted: [] };
    for (const x of hit) {
      await withP(x.id, () => store.stat(x.id, { banned: null }));
      if (!prev.lifted.some(y => y.id === x.id && y.at === x.ban.at)) prev.lifted.push({ id: x.id, name: x.name, at: x.ban.at, by: x.ban.by || '', why: x.ban.why || '' });
    }
    prev.doneAt = Date.now(); await store.kvSet('ban_review_1218', prev);
    console.log('ban review: lifted', hit.length, 'bans from Dec 18:', hit.map(x => x.name + ' (by ' + (x.ban.by || '?') + ')').join(', '));
  }
  const ready = (async () => {
    await store.init();
    await liftTodaysBans().catch(e => console.error('ban review', e));
    // the server lost every table when it restarted: pay all chips that were on tables back to their owners
    const esc = await store.escrowAll();
    for (const e of esc) { await store.add(e.playerId, e.amount); await store.escrowDel(e.code, e.uid); }
    if (esc.length) console.log('comp: returned chips from', esc.length, 'seats after restart');
    await seasonReset(); await grants().catch(e => console.error('grants', e));
    await security().catch(e => console.error('security', e));
    await nameSweep().catch(e => console.error('name sweep', e));
    console.log('comp: bank storage =', store.kind);
  })().catch(e => { console.error('comp init failed', e); });
  // ---------- account security (Kason, Dec 18: the moderator account may have been taken over) ----------
  // SIGNOUT_ALL: every saved sign-in is dropped once per id, so everyone signs in again with name + code.
  // ADMIN_PIN (set by Kason on Render, never in the repo): new sign-in code for the moderator account; applied once per
  // value, and it signs that account out everywhere. Only a hash of it is remembered, to know it was applied.
  const SIGNOUT_ID = process.env.SIGNOUT_ALL || 'dec18-security';
  let adminPinSet = false;   // until Kason's new code (ADMIN_PIN) is applied, nobody can sign in to the moderator account
  async function security() {
    if (SIGNOUT_ID !== 'off' && (await store.kvGet('signout_done')) !== SIGNOUT_ID) {
      const n = await store.signOutAll(); await store.kvSet('signout_done', SIGNOUT_ID); console.log('security: signed out', n, 'sessions');
      await modLog({ by: 'server', act: 'signout-all', n });
    }
    const pin = String(process.env.ADMIN_PIN || '').trim();   // a space pasted before or after the code in Render is ignored
    if (pin.length >= 8) {
      const h = crypto.createHash('sha256').update('felt-admin|' + pin).digest('hex');
      if ((await store.kvGet('admin_pin_v')) !== h) {
        const k = await store.byName(ADMIN_NAME);
        if (k && isAdmin(k)) { await store.setPin(k.id, pin); await store.kvSet('admin_pin_v', h); console.log('security: moderator sign-in code changed'); await modLog({ by: 'server', act: 'admin-pin-changed' }); }
      }
    }
    adminPinSet = !!(await store.kvGet('admin_pin_v'));
    // Dec 19: someone in the moderator account gave "charlie 2" 2 x 500,000 + 6 x 1,000 (Render log, 9:37-10:02 AM CT). Take it back once.
    if (!(await store.kvGet('fix_dec19_charlie'))) {
      const c = await store.byName('charlie 2'), want = 1006000;
      if (c) {
        const took = await withP(c.id, async () => { const q = await store.get(c.id); const n = Math.min(want, Math.max(0, q.bank)); if (n) await store.add(c.id, -n); return n; });
        console.log('security: took back', took, 'of', want, 'from charlie 2'); await modLog({ by: 'server', act: 'reverse', to: c.name, toId: c.id, amt: took, want });
        await store.kvSet('fix_dec19_charlie', { took, want, at: Date.now() });
      } else await store.kvSet('fix_dec19_charlie', { took: 0, want, missing: true, at: Date.now() });
    }
    // Dec 19 (second pass): Kason says nothing his account did after 2 PM Dec 18 was him. Unban "charlie 1" (banned by the
    // account at 9:03 PM Dec 18) and take back the 10,000-chip floor gift "charlie 2" got from it on Dec 19, back to Kason.
    if (!(await store.kvGet('fix_dec19_b'))) {
      const out = {};
      const c1 = await store.byName('charlie 1'), b1 = c1 && (c1.stats || {}).banned;
      if (c1 && b1 && b1.by === 'Kason' && +b1.at >= Date.parse('2026-12-18T20:00:00Z')) { await withP(c1.id, () => store.stat(c1.id, { banned: null })); out.unbanned = c1.name; await modLog({ by: 'server', act: 'unban', to: c1.name, toId: c1.id }); }
      const c2 = await store.byName('charlie 2'), k = await store.byName(ADMIN_NAME), s2 = (c2 && c2.stats) || {};
      if (c2 && k && s2.giftInDay === 20806 && (s2.giftIn || 0) > 0) {
        const want = Math.min(10000, s2.giftIn), took = await withP(c2.id, async () => { const q = await store.get(c2.id); const n = Math.min(want, Math.max(0, q.bank)); if (n) await store.add(c2.id, -n); return n; });
        if (took) await withP(k.id, () => store.add(k.id, took));
        out.gift = { took, want }; await modLog({ by: 'server', act: 'reverse-gift', to: c2.name, toId: c2.id, amt: took, want });
      }
      await store.kvSet('fix_dec19_b', Object.assign({ at: Date.now() }, out)); console.log('security: second pass', JSON.stringify(out));
    }
    // Dec 19 (third pass): Kason says he gave Ben Ahrendt and justin icker no chips on Dec 18 (the other four large ones were his). Other players can give someone at
    // most 250,000 a day (GIFT_DAY_IN), so anything above that in their Dec 18 (UTC day 20805) gift total came from the
    // moderator account. Take that part back (as far as their bank allows) and return it to the Kason account.
    if (!(await store.kvGet('fix_dec19_c'))) {
      const out = [], k = await store.byName(ADMIN_NAME);
      for (const nm of ['Ben Ahrendt', 'justin icker']) {
        const p = await store.byName(nm), st = (p && p.stats) || {};
        if (!p || st.giftInDay !== 20805) { out.push({ name: nm, took: 0, skip: p ? 'gift total changed' : 'no account' }); continue; }
        const want = Math.max(0, (st.giftIn || 0) - GIFT_DAY_IN);
        const took = want ? await withP(p.id, async () => { const q = await store.get(p.id); const n = Math.min(want, Math.max(0, q.bank)); if (n) await store.add(p.id, -n); return n; }) : 0;
        if (took && k) await withP(k.id, () => store.add(k.id, took));
        out.push({ name: p.name, giftIn: st.giftIn || 0, want, took });
        await modLog({ by: 'server', act: 'reverse-gift', to: p.name, toId: p.id, amt: took, want });
      }
      await store.kvSet('fix_dec19_c', { at: Date.now(), list: out }); console.log('security: third pass', JSON.stringify(out));
    }
    // Dec 19 (fourth pass): Kason asked to ban "charlie 1" (top of the leaderboard after the account takeover).
    if (!(await store.kvGet('fix_dec19_d'))) {
      const c1 = await store.byName('charlie 1');
      if (c1) { await withP(c1.id, () => store.stat(c1.id, { banned: { at: Date.now(), by: 'Kason', why: 'banned at the owner\'s request after the account takeover' } })); await modLog({ by: 'server', act: 'ban', to: c1.name, toId: c1.id }); }
      await store.kvSet('fix_dec19_d', { at: Date.now(), banned: c1 ? c1.name : null }); console.log('security: fourth pass, banned', c1 ? c1.name : 'nobody');
    }
    // Dec 19 economy rebalance (Kason): every account's chips divided by 10, rounded down: bank (table chips were already
    // returned to the bank above), Chip Bank vault, stocks (shares and cost; a leftover part-share is paid out at today's
    // price) and craps bets left on the table. A full backup is saved first in felt_kv 'econ_backup_1219', and each account
    // is marked econ10 in the same write, so a restart part-way can never divide anyone twice.
    if (!(await store.kvGet('econ_div10_done')) && store.allFull) {
      const all = await store.allFull(), worth = x => x.bank + (+(x.stats || {}).held || 0);
      if (!(await store.kvGet('econ_backup_1219'))) await store.kvSet('econ_backup_1219', { at: Date.now(), players: all.map(x => ({ id: x.id, name: x.name, bank: x.bank, vault: x.stats.vault || null, stocks: x.stats.stocks || null, craps: x.stats.craps || null, held: x.stats.held || 0 })) });
      const top = all.slice().sort((a, b) => worth(b) - worth(a)).slice(0, 8).map(x => ({ name: x.name, before: worth(x) }));
      const P = ((await store.kvGet('stocks')) || {}).P || {}, d10 = n => Math.max(0, Math.floor((+n || 0) / 10));
      let done = 0, sumBefore = 0, sumAfter = 0;
      for (const x of all) {
        if ((x.stats || {}).econ10) continue;
        await withP(x.id, async () => {
          const p = await store.get(x.id); if (!p) return; const st = p.stats || {}; if (st.econ10) return;
          const patch = { econ10: Date.now() }; let bank = d10(p.bank), held = 0;
          if (st.vault) { const v = Object.assign({}, st.vault); v.bal = d10(v.bal); v.low = Math.min(d10(v.low), v.bal); v.earned = d10(v.earned); if (!v.bal) { v.t = 0; v.low = 0; } patch.vault = v; held += v.bal; }
          if (st.stocks) { const S = {}; for (const k in st.stocks) { const h = st.stocks[k] || {}, n = Math.max(0, Math.floor(+h.n || 0)), n2 = Math.floor(n / 10), r = n - n2 * 10;
              bank += Math.floor((+P[k] || 0) * r / 10); if (n2 > 0) { S[k] = Object.assign({}, h, { n: n2, cost: d10(h.cost) }); held += S[k].cost; } } patch.stocks = S; }
          if (st.craps) { const c = Object.assign({}, st.craps); CRAPS.LINE.forEach(k => { if (c[k]) c[k] = d10(c[k]); }); patch.craps = c; }
          patch.held = held;
          if (await store.econSet(x.id, bank, patch)) { done++; sumBefore += p.bank + (+st.held || 0); sumAfter += bank + held; }
        });
      }
      const after = await Promise.all(top.map(async t => { const q = await store.byName(t.name); return Object.assign(t, { after: q ? q.bank + (+(q.stats || {}).held || 0) : null }); }));
      await store.kvSet('econ_div10_done', { at: Date.now(), accounts: done, sumBefore, sumAfter, top: after });
      await modLog({ by: 'server', act: 'economy-div10', n: done, sumBefore, sumAfter });
      console.log('economy: divided', done, 'accounts by 10:', sumBefore, '->', sumAfter);
    }
    // Dec 19 economy, second step (Kason): end at half of the pre-reset chips instead of a tenth, so every account that
    // isn't banned gets its current chips x5 (bank, Chip Bank vault, stocks, craps bets). Take-backs made since stay in
    // place. Fresh backup first in felt_kv 'econ_backup_1219b'; each account is marked econ5 in the same write.
    if ((await store.kvGet('econ_div10_done')) && !(await store.kvGet('econ_x5_done')) && store.allFull) {
      const all = await store.allFull(), isBan = x => !!((x.stats || {}).banned && typeof x.stats.banned === 'object');
      if (!(await store.kvGet('econ_backup_1219b'))) await store.kvSet('econ_backup_1219b', { at: Date.now(), players: all.map(x => ({ id: x.id, name: x.name, bank: x.bank, vault: x.stats.vault || null, stocks: x.stats.stocks || null, craps: x.stats.craps || null, held: x.stats.held || 0 })) });
      let done = 0, sumBefore = 0, sumAfter = 0; const m5 = n => Math.max(0, Math.floor(+n || 0)) * 5;
      for (const x of all) {
        if (isBan(x) || (x.stats || {}).econ5) continue;
        await withP(x.id, async () => {
          const p = await store.get(x.id); if (!p) return; const st = p.stats || {}; if (st.econ5 || (st.banned && typeof st.banned === 'object')) return;
          const patch = { econ5: Date.now() }; let held = 0;
          if (st.vault) { const v = Object.assign({}, st.vault); v.bal = m5(v.bal); v.low = Math.min(m5(v.low), v.bal); v.earned = m5(v.earned); patch.vault = v; held += v.bal; }
          if (st.stocks) { const S = {}; for (const k in st.stocks) { const h = st.stocks[k] || {}; const n = m5(h.n); if (n > 0) { S[k] = Object.assign({}, h, { n, cost: m5(h.cost) }); held += S[k].cost; } } patch.stocks = S; }
          if (st.craps) { const c = Object.assign({}, st.craps); CRAPS.LINE.forEach(k => { if (c[k]) c[k] = m5(c[k]); }); patch.craps = c; }
          patch.held = held; const bank = m5(p.bank);
          if (await store.econSet5(x.id, bank, patch)) { done++; sumBefore += p.bank + (+st.held || 0); sumAfter += bank + held; }
        });
      }
      const top = (await store.leaderboard(6)).map(t => ({ name: t.name, total: t.total }));
      await store.kvSet('econ_x5_done', { at: Date.now(), accounts: done, sumBefore, sumAfter, top });
      await modLog({ by: 'server', act: 'economy-x5', n: done, sumBefore, sumAfter });
      console.log('economy: x5 for', done, 'accounts:', sumBefore, '->', sumAfter);
    }
    // Dec 19 (fifth pass): Kason asked to take back Ben Ahrendt's Chip Bank chips (the gift from the hijacked account went
    // into his vault at 3:00 PM Dec 18). Empty the vault and return the chips to the Kason account.
    if (!(await store.kvGet('fix_dec19_e')) && (await store.kvGet('econ_div10_done'))) {
      const b = await store.byName('Ben Ahrendt'), k = await store.byName(ADMIN_NAME); let took = 0;
      if (b && k) {
        took = await withP(b.id, async () => { const q = await store.get(b.id), st = (q && q.stats) || {}, v = Object.assign({}, st.vault || {}), n = Math.max(0, Math.floor(+v.bal || 0));
          if (!n) return 0; v.bal = 0; v.low = 0; v.t = 0; let held = 0; for (const x in (st.stocks || {})) held += Math.max(0, Math.round(+st.stocks[x].cost || 0));
          await store.stat(b.id, { vault: v, held }); return n; });
        if (took) await withP(k.id, () => store.add(k.id, took));
        await modLog({ by: 'server', act: 'reverse-vault', to: b.name, toId: b.id, amt: took });
      }
      await store.kvSet('fix_dec19_e', { at: Date.now(), took }); console.log('security: fifth pass, took', took, 'from Ben Ahrendt vault');
    }
    // Dec 19 (sixth pass): Kason asked to ban charlie, who admitted today's break-in: every charlie account on that browser.
    if (!(await store.kvGet('fix_dec19_f'))) {
      const done = [];
      for (const nm of ['charlie 1', 'charlie 2', 'charlie', 'charlie__', 'Charlies', 'charlie betty']) {
        const p = await store.byName(nm); if (!p || isAdmin(p)) continue;
        if (!(p.stats || {}).banned) await withP(p.id, () => store.stat(p.id, { banned: { at: Date.now(), by: 'Kason', why: 'banned at the owner\'s request after the account takeover' } }));
        done.push(p.name); await modLog({ by: 'server', act: 'ban', to: p.name, toId: p.id });
      }
      await store.kvSet('fix_dec19_f', { at: Date.now(), banned: done }); console.log('security: sixth pass, banned', done.join(', '));
    }
  }
  // every moderator action is kept in the database (felt_kv 'modlog', newest 3000), not only in the server log
  let modQ = Promise.resolve();
  function modLog(rec) {
    modQ = modQ.then(async () => { const L = (await store.kvGet('modlog')) || []; L.push(Object.assign({ at: Date.now() }, rec)); await store.kvSet('modlog', L.slice(-3000)); }).catch(e => console.error('modlog', e));
    return modQ;
  }
  const LIVE = require('./live')({ io, store, givePrize, grantFree, seatsOf, onlineP, ready });
  const msT = new Map();   // last bank-milestone check per player

  const roomPath = c => 'rooms/' + c;
  const own = code => { if (!seatsOf.has(code)) seatsOf.set(code, new Map()); return seatsOf.get(code); };

  async function credit(code, uid, amount, why, room) {
    const m = seatsOf.get(code), pid = m && m.get(uid);
    if (!pid) return;
    m.delete(uid);
    const j = joinedAt.get(code + '|' + uid); joinedAt.delete(code + '|' + uid);
    const p = await withP(pid, async () => {
      if (j != null && room) await countHands(pid, handNo(room) - j);
      if (amount > 0) await store.add(pid, amount);
      await store.escrowDel(code, uid);
      const p = await store.get(pid);
      if (p) { const st = p.stats || {}; await store.stat(pid, { out: (st.out || 0) + Math.max(0, amount), tables: (st.tables || 0) + 1 }); }
      return p;
    });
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
    for (const k of LOCKED) if (!(next.sng && /Blind$/.test(k)) && JSON.stringify(prev.settings[k]) !== JSON.stringify(next.settings[k])) return 'Competitive table stakes can’t be changed.';
    for (const b of next.seats) if (b && b.bot && (b.skill !== 'expert' || b.pro === 'arthur')) return 'Competitive tables only use Expert bots.';
    const A = humansOf(prev), B = humansOf(next);
    // Chips never appear out of nowhere. At poker and In-Between, whatever real players gain has to come out of
    // the pot or the bots' stacks in the same move. At blackjack, a player's stack only grows when their own bets settle.
    let humanGain = 0;
    for (const [uid, x] of B) {
      const a = A.get(uid);
      if (!a) return 'Take a seat with a buy-in from your bank.';
      const gain = (x.s.stack || 0) - (a.s.stack || 0);
      if (next.game === 'blackjack') {
        if (gain > 0) {
          const settling = prev.phase !== 'settled' && next.phase === 'settled';
          let cap = settling ? Math.ceil(2.5 * (a.s.hands || []).reduce((t, h) => t + (h.bet || 0), 0)) : 0;
          if (prev.phase === 'betting' && next.phase !== 'betting') cap += 25 * (a.s.pp || 0) + 100 * (a.s.p3 || 0);   // side bets are paid as the cards come out
          if (prev.phase === 'insure' && next.phase !== 'insure') cap += 3 * ((a.s.ins || {}).bet || 0) + Math.floor((a.s.hands || []).reduce((t, h) => t + (h.bet || 0), 0));
          if (gain > cap) { console.log('comp gain', next.game, prev.phase, '->', next.phase, 'gain', gain, 'cap', cap); return 'That chip count doesn’t add up.'; }
        }
      } else if (next.game === 'inbetween') {
        if (gain > 0) { const an = prev.settings.ante || 10;
          // house-backed: a win pays at most 15 to 1 on at most your whole stack; a jackpot is the pot plus this round's antes and the house seed
          const cap = (prev.pot || 0) + an * (prev.seats.length + 20) + 15 * (a.s.stack || 0);
          if (gain > cap) { console.log('comp gain', next.game, prev.phase, '->', next.phase, 'gain', gain, 'cap', cap); return 'That chip count doesn’t add up.'; } }
      } else humanGain += gain;
    }
    if (next.game !== 'blackjack' && humanGain > 0) {
      let fromBots = 0;
      (prev.seats || []).forEach((b0, i) => { const b1 = next.seats[i]; if (b0 && b0.bot && b1 && b1.bot && b0.botName === b1.botName && (b0.stack || 0) > 0) fromBots += (b0.stack || 0) - (b1.stack || 0); });
      const cap = (prev.pot || 0) - (next.pot || 0) + fromBots;
      if (humanGain > cap) { console.log('comp gain', next.game, prev.phase, '->', next.phase, 'humans', humanGain, 'cap', cap, 'pot', prev.pot, next.pot); return 'That chip count doesn’t add up.'; }
    }
    // a bot can't sit down (or come back) with more than a normal table stack. A seated bot can also win whatever the
    // other seats put in during this same move: a player calling a big river bet goes into the pot and out to the
    // winner in one move (QA fleet, Dec 19: such calls were refused, so the player couldn't call and the hand hung).
    let putIn = 0;
    (prev.seats || []).forEach((s0, j) => { const s1 = next.seats[j]; if (s0 && s1 && s0.id === s1.id && (s0.stack || 0) > (s1.stack || 0)) putIn += (s0.stack || 0) - (s1.stack || 0); });
    for (let i = 0; i < (next.seats || []).length; i++) { const b1 = next.seats[i], b0 = prev.seats && prev.seats[i];
      if (!b1 || !b1.bot) continue;
      const base = Math.max(next.settings.maxBuy || 0, next.settings.startingStack || 0), same = b0 && b0.bot && b0.botName === b1.botName;
      const lim = same ? (b0.stack || 0) + (prev.pot || 0) + putIn + base : base;
      if ((b1.stack || 0) > lim) return 'That chip count doesn’t add up.'; }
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
    if (next && next.sng) for (const o of next.sng.out.slice(((prev && prev.sng && prev.sng.out) || []).length)) { const pid = own(code).get(o.id); if (pid) sngPay(code, pid, o, next).catch(e => console.error(e)); }
    for (const [uid, a] of A) if (!B.has(uid)) credit(code, uid, prev.sng ? (prev.sng.n ? 0 : prev.sng.fee) : a.s.stack || 0, 'left ' + code, prev).catch(e => console.error(e));
    if (next) saveEscrowSoon(code);
    if (prev && next) passHands(code, prev, next);
  }
  // a place in a tournament is final: the prize goes to the bank right away, and the seat can stay and watch
  async function sngPay(code, pid, o, r) {
    await withP(pid, async () => {
      if (o.prize > 0) await store.add(pid, o.prize); await store.escrowDel(code, o.id);
      const p = await store.get(pid), st = (p && p.stats) || {}, prk = FE.rankMove(st.prk, o.place), k1 = FE.rankAt(prk), up = k1 > (st.prkTop || 0); await store.stat(pid, { out: (st.out || 0) + o.prize, sngPlayed: (st.sngPlayed || 0) + 1, sngWins: (st.sngWins || 0) + (o.place === 1 ? 1 : 0), prk, prkTop: Math.max(k1, st.prkTop || 0) });
      if (up) await store.add(pid, FE.RANKS[k1][2]);
      io.to('p:' + pid).emit('comp.prk', { prk, was: st.prk || 0, rank: k1, up: up ? FE.RANKS[k1][2] : 0 });
      await xpNow(pid, o.place === 1 ? 60 : o.place === 2 ? 30 : 10, true); await missionTick(pid, 'pwin', o.place === 1 ? 1 : 0);
      io.to('p:' + pid).emit('comp.bank', { bank: (await store.get(pid)).bank, note: o.place === 1 ? 'You won the tournament! +' + FE.fmt(o.prize) : o.prize ? 'Second place: +' + FE.fmt(o.prize) : 'You finished in place ' + o.place + ' of ' + r.sng.n + '.' });
    });
  }
  // XP for every hand you play at a competitive table; a big poker win also earns a free Grand Wheel spin
  function passHands(code, prev, next) {
    const m = seatsOf.get(code); if (!m) return;
    if (next.game === 'poker') {
      const r = next.result; if (!r || (prev.result && prev.result.id === r.id)) return;
      if (!next.sng) LIVE.onPokerResult(code, r, next);
      const bb = (next.settings && next.settings.bigBlind) || 10;
      next.seats.forEach((s, i) => { if (!s || s.bot) return; const pid = m.get(s.id); if (!pid) return; const w = (r.winners || []).find(x => x.seat === i);
        withP(pid, async () => { await xpNow(pid, PASS.xp.hand + (w ? PASS.xp.win : 0), true); await missionTick(pid, 'hand', 1); if (w) await missionTick(pid, 'pwin', 1); await challengeTick(pid, 'hand', 1); if (w) await challengeTick(pid, 'pwin', 1); }).catch(e => console.error('xp', e));
        if (w && !next.sng && w.amount >= bb * 25) { grantFree(pid, 'freeSpins', 1).then(() => io.to('p:' + pid).emit('comp.bank', { note: 'Big win! You earned a free Grand Wheel spin.' })).catch(() => {}); } });
      return;
    }
    const kind = next.game === 'blackjack' ? 'bj' : 'ib';
    if (handNo(next) > handNo(prev)) next.seats.forEach(s => { if (!s || s.bot) return; const pid = m.get(s.id); if (pid) withP(pid, async () => { await xpNow(pid, PASS.xp.round, true); await missionTick(pid, kind, 1); await challengeTick(pid, kind, 1); }).catch(e => console.error('xp', e)); });
  }
  // A whole table is going away (idle cleanup or delete): everyone gets their chips back.
  function closing(code, data) {
    if (!isComp(data)) return;
    for (const [uid, a] of humansOf(data)) credit(code, uid, owned(data, a.s), 'table ' + code + ' closed', data).catch(e => console.error(e));
    seatsOf.delete(code);
  }

  // ---------- server-run moves: on competitive tables the server applies every move itself ----------
  // Clients send what they want to do (fold, hit, bet 50...) and never write the table directly, so nobody can edit chips or cards.
  const sanitizeFx = f => { const o = {}; if (!f || typeof f !== 'object') return null;
    for (const k of ['kind', 'e', 'p', 'to']) if (f[k] != null) o[k] = k === 'to' ? (f[k] | 0) : String(f[k]).slice(0, 24);
    if (o.kind === 'prop') {   // the server rolls the dice and flips the coin
      const R = n => crypto.randomInt(n);
      o.r = o.p === 'p_coin' ? 'Coin flip: ' + (R(2) ? 'Tails' : 'Heads') : o.p === 'p_dice' ? (() => { const x = 1 + R(6), y = 1 + R(6); return 'Rolled ' + (x + y) + ' (' + x + ' and ' + y + ')'; })()
        : ({ p_balloon: 'Pop!', p_popper: 'Pop! Party time', p_fan: 'Fans the cards', p_sparkler: 'Sparkle', p_trophy: 'Champion!' })[o.p] || '';
    }
    return o; };
  const MOVES = {
    back(cur, i) { if (i < 0) return null; const s = cur.seats[i]; if (!s.away && !s.leaveAfter) return null; s.away = false; s.timeouts = 0; s.leaveAfter = null; FE.logMsg(cur, '⁣' + s.id + '⁣ is back.'); return cur; },
    start(cur, i, a, t) { if (i < 0) return null; if (cur.game === 'poker') return FE.pokerStart(cur, t); if (cur.game === 'inbetween') return cur.phase === 'lobby' ? FE.ibStart(cur, t) : null; if (cur.phase === 'lobby' || cur.phase === 'settled') return FE.bjStartBetting(cur, t); return null; },
    poker(cur, i, a, t) { if (i < 0 || cur.game !== 'poker' || cur.turnId !== a.tid) return null; return FE.pokerAct(cur, i, String(a.type), Math.max(0, Math.round(+a.amount || 0)), t); },
    bj(cur, i, a, t) { if (i < 0 || cur.game !== 'blackjack' || cur.turnId !== a.tid) return null; return FE.bjAct(cur, i, String(a.type), t); },
    bjbet(cur, i, a) { if (i < 0 || cur.game !== 'blackjack') return null; if (cur.phase !== 'betting') return { error: 'Betting is closed for this round.' };
      const r = FE.bjBet(cur, i, Math.max(0, Math.round(+a.amount || 0))); if (r.error) return r;
      if (a.pp != null || a.p3 != null) { const x = FE.bjExtras(cur, i, a.pp, a.p3); if (x.error) return x; }
      if (a.ready) return FE.bjReady(cur, i); cur.seats[i].ready = false; return cur; },
    bjins(cur, i, a, t) { if (i < 0 || cur.game !== 'blackjack' || cur.turnId !== a.tid) return null; return FE.bjInsure(cur, i, !!a.yes, t); },
    ib(cur, i, a, t) { if (i < 0 || cur.game !== 'inbetween' || cur.turnId !== a.tid) return null; return FE.ibAct(cur, i, String(a.type), Math.max(0, Math.round(+a.amount || 0)), t); },
    sitout(cur, i) { if (i < 0) return null; if (cur.sng) return { error: 'Nobody sits out of a tournament.' }; const s = cur.seats[i]; s.sittingOut = !s.sittingOut; s.away = false; FE.logMsg(cur, '⁣' + s.id + '⁣ ' + (s.sittingOut ? 'is sitting out.' : 'is back in.')); return cur; },
    show(cur, i, a, t) { if (i < 0 || cur.game !== 'poker' || cur.phase !== 'between') return null; const s = cur.seats[i]; if (!s.cards || s.shown) return null;
      s.shown = true; FE.markAction(cur, i, 'Shows ' + s.cards.map(FE.cardStr).join(' '), t); FE.logMsg(cur, '⁣' + s.id + '⁣ shows ' + s.cards.map(FE.cardStr).join(' ') + '.'); return cur; },
    leave(cur, i, a, t, uid) { cur.seats.forEach(s => { if (s && s.claimBy === uid) s.claimBy = null; }); if (i < 0) return cur; const s = cur.seats[i];
      if (FE.seatBusy(cur, i)) { s.leaveAfter = 'remove'; s.away = true; FE.logMsg(cur, '⁣' + uid + '⁣ is leaving after this hand.'); } else { FE.logMsg(cur, '⁣' + uid + '⁣ left the table.'); FE.sngLeave(cur, i); cur.seats[i] = null; }
      if (cur.hostId === uid) { const h = cur.seats.filter(x => x && !x.bot)[0]; if (h) cur.hostId = h.id; } return cur; },
    say(cur, i, a, t, uid) { const text = String(a.text || '').replace(/[\u0000-\u001f⁣<>]/g, '').trim().slice(0, 80); if (!text) return null;
      cur.chat = (cur.chat || []).concat({ id: uid, text, at: t }).slice(-40); if (i >= 0) cur.seats[i].say = { text, at: t, n: (cur.actionSeq = (cur.actionSeq || 0) + 1) }; return cur; },
    fx(cur, i, a, t) { if (i < 0) return { error: 'Sit down to join the fun.' }; const f = sanitizeFx(a.f); if (!f) return null;
      f.from = i; f.at = t; f.n = (cur.actionSeq = (cur.actionSeq || 0) + 1); cur.fx = (cur.fx || []).filter(x => t - x.at < 20000).slice(-10); cur.fx.push(f); return cur; },
    tbank(cur, i, a) { if (i < 0 || cur.turnId !== a.tid || cur.turnSeat !== i) return null; const s = cur.seats[i], have = s.tbank == null ? 40 : s.tbank, add = Math.min(20, have);
      if (add < 10 || (cur.turnExtra && cur.turnExtra.id === a.tid)) return null; s.tbank = have - add; cur.turnExtra = { id: a.tid, ms: add * 1000 }; FE.logMsg(cur, FE.seatName(cur, i) + ' uses the time bank (+' + add + 's).'); return cur; }
  };
  function applyMove(code, uid, name, a) {
    const path = roomPath(code), e = docs.get(path); if (!e || !e.data) return { error: 'This table no longer exists.' };
    const cur = e.data; if (!isComp(cur)) return { error: 'Not a competitive table.' };
    const fn = MOVES[name]; if (!fn) return { error: 'Unknown move.' };
    const t = Date.now(), work = JSON.parse(JSON.stringify(cur)), i = FE.findSeatOf(work, uid);
    let res; try { res = fn(work, i, a || {}, t, uid); } catch (err) { console.log('move error', name, err && err.message); return { error: 'That move didn’t work. Try again.' }; }
    if (!res) return { ok: true, noop: true };
    if (res.error) return { error: res.error };
    const next = res.state || res; next.updatedAt = t; next.rev = (cur.rev || 0) + 1;
    const bad = check(path, cur, next); if (bad) { console.log('move refused', name, bad); return { error: bad }; }
    docs.set(path, { data: next, at: t }); after(path, cur, next); pushDoc(path);
    return { ok: true, rev: next.rev };
  }
  // What one player may see of a competitive table: their own cards, the board, and cards that were shown. Never the deck.
  function redact(room, uid) {
    if (!room || !isComp(room)) return room;
    const r = Object.assign({}, room);
    if (r.game === 'poker') {
      r.deck = r.phase === 'between' ? (room.deck || []).slice(-8) : [];   // after the hand: just enough for the rabbit hunt
      r.seats = room.seats.map(s => (!s || s.id === uid || s.shown || !s.cards) ? s : Object.assign({}, s, { cards: s.cards.map(() => null) }));
    } else if (r.game === 'blackjack') {
      r.shoe = (room.shoe || []).map(() => null);
      if (room.dealer && room.dealer.hole && room.dealer.cards && room.dealer.cards.length > 1) r.dealer = Object.assign({}, room.dealer, { cards: room.dealer.cards.map((c, k) => k === 1 ? null : c) });
    } else if (r.game === 'inbetween') r.deck = (room.deck || []).map(() => null);
    return r;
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
    if (r.sng && (r.sng.n || r.seats.filter(Boolean).length >= FE.SNG.seats)) return { error: 'That tournament has started. Open a new one.' };
    for (const [u, p] of own(code)) if (p === pid && u !== uid) return { error: 'You’re already sitting at this table on another device.' };
    // fair play: two accounts from the same browser can't sit at one table (stops chip dumping between your own accounts)
    if (!r.settings.solo) for (const [, p] of own(code)) if (p !== pid) { const sd = await sameDevice(p, pid); if (sd.strong || sd.fp) return { error: 'Another account from this device is already at this table.' }; }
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
    if (r2.sng && r2.sng.n) { await store.add(pid, amount); return { error: 'That tournament has started. Open a new one.' }; }
    if (r2.seats[i] && !(r2.seats[i].bot && !FE.seatBusy(r2, i))) i = FE.spreadEmpty(r2);
    if (i < 0) i = freeBotSeat(r2);
    if (i < 0) { await store.add(pid, amount); return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    if (r2.seats[i] && r2.seats[i].bot) FE.logMsg(r2, r2.seats[i].botName + ' gets up to make room.');
    r2.seats[i] = FE.newSeat({ id: uid, stack: r2.sng ? FE.SNG.stack : amount, now: Date.now() }); r2.seats[i].orig = amount;
    if (r2.game === 'poker' && r2.phase === 'hand') r2.seats[i].sittingOut = false;
    if (!r2.seats.some(s => s && !s.bot && s.id === r2.hostId)) r2.hostId = uid;
    FE.logMsg(r2, '⁣' + uid + '⁣ bought in for ' + FE.fmt(amount) + '.');
    own(code).set(uid, pid);
    // a hand already running doesn't count for you; start counting from the next one
    joinedAt.set(code + '|' + uid, handNo(r2) + ((r2.game === 'poker' ? r2.phase === 'hand' : r2.game === 'inbetween' ? r2.phase !== 'lobby' : r2.phase !== 'betting' && r2.phase !== 'lobby') ? 1 : 0));
    serverWrite(code, r2);
    await store.escrowSet(code, uid, pid, amount);
    await withP(pid, async () => { const p1 = await store.get(pid), st = (p1 && p1.stats) || {}; await store.stat(pid, { in: (st.in || 0) + amount }); });
    if (!r2.settings.solo) satAlert(pid, p && p.name, code, r2);
    return { ok: true, seat: i, bank };
  }

  function daily(pid) { return withP(pid, () => dailyNow(pid)); }
  async function dailyNow(pid) {
    {
      const p = await store.get(pid); if (!p) return;
      const st = p.stats || {}, today = Math.floor(Date.now() / 86400e3);
      if (st.lastDaily === today) return;
      await LIVE.onDaily(pid, p, st, today).catch(e => console.error('welcome back', e));
      const streak = st.lastDaily === today - 1 ? (st.streak || 0) + 1 : 1, bonus = DAILY[Math.min(streak, DAILY.length) - 1];
      await store.stat(pid, { lastDaily: today, streak });
      const bank = await store.add(pid, bonus); await xpNow(pid, PASS.xp.daily, true, true);
      io.to('p:' + pid).emit('comp.bank', { bank, note: 'Daily bonus: +' + bonus + ' chips' + (streak > 1 ? ' (' + streak + '-day streak)' : '') + '. Come back tomorrow for more!' });
    }
  }
  // ---------- FELT Pass: XP from playing fills tiers; tiers give chips, free wheel spins, lucky boxes and looks ----------
  const PASS = SHOP.PASS;
  // Season 2 starts by itself at midnight Jan 1 Central (env PASS_S2_AT_MS moves it, for tests)
  if (process.env.PASS_S2_AT_MS) SHOP.PASS2.start = +process.env.PASS_S2_AT_MS;
  const passNow = () => SHOP.passFor(Date.now());
  const passId = D => D.id || SEASON;
  function passOf(st) { const id = passId(passNow()), p = (st && st.pass) || {}; return p.season === id ? p : { season: id, xp: 0, claimed: [], bonus: 0 }; }
  // last season's pass, kept so unclaimed rewards can still be collected after the switch
  function oldPassOf(st) {
    const cur = passId(passNow()), o = st && (st.pass && st.pass.season !== cur ? st.pass : st.passOld); if (!o || o.done || o.season === cur) return null;
    const D = SHOP.passDef(o.season), lv = SHOP.passLevel(o.xp, D); let n = 0;
    for (let k = 0; k < lv; k++) if ((o.claimed || []).indexOf(k) < 0) n++;
    const bonus = Math.max(0, SHOP.passBonus(o.xp, D) - (o.bonus || 0));
    return n + bonus ? { o, D, lv, n, bonus } : null;
  }
  // Double XP weekends: all of Saturday and Sunday, Central time (env DOUBLE_XP=1 forces it on, =0 off)
  function doubleXP(t) {
    if (process.env.DOUBLE_XP === '1') return true; if (process.env.DOUBLE_XP === '0') return false;
    const d = new Date(t || Date.now()).toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'short' });
    return d === 'Sat' || d === 'Sun';
  }
  // ---- missions: three a day, one a week, progress saved on the server ----
  const DAYS7 = [250, 600, 900, 1200, 1500, 1000, 3000], DAYMILE = [[10, 5000], [30, 20000], [100, 100000]];
  const daysOf = st => ({ n: st.chestN || 0, ready: (st.chestDay || 0) < dayNo(), pay: DAYS7, miles: DAYMILE });
  const dayNo = t => Math.floor(((t || Date.now()) - 6 * 3600e3) / 86400e3);   // days roll over at midnight Central (UTC-6)
  const weekNo = t => Math.floor((dayNo(t) + 3) / 7);                         // weeks start Monday
  const misPool = (D, L) => L.filter(x => D.id ? true : !x.s2);
  function missionsOf(pid, st) {
    const D = passNow(), d = dayNo(), w = weekNo(), m0 = st.mis || {}, w0 = st.wk || {}, sid = passId(D);
    const mis = m0.day === d && (m0.s || SEASON) === sid ? m0 : { day: d, s: sid, ids: SHOP.seedPick(pid + '|' + d, misPool(D, SHOP.MISSIONS), D.daily || 3), prog: {}, done: [], rr: false };
    let wk = w0.week === w && (w0.s || SEASON) === sid ? w0 : { week: w, s: sid, ids: SHOP.seedPick(pid + '|w' + w, misPool(D, SHOP.WEEKLY), D.weeks || 1), prog: {}, done: [] };
    if (!wk.ids) wk = { week: wk.week, s: sid, ids: [wk.id], prog: { [wk.id]: wk.prog || 0 }, done: wk.done ? [wk.id] : [] };   // old one-weekly shape
    return { mis, wk };
  }
  // count progress (call inside withP); finished missions pay their XP straight away
  // the opening (src/first-ui.js): small goals, each paid once per account. Off unless FIRST_NIGHT=1, and never for someone who already plays.
  const FIRST_PAY = { skill: 10000, hilo: 5000, rocket: 5000, table: 10000, kart: 10000, wheel: 5000, pet: 25000 }, FIRST_OF = { skill: 'skill', hl: 'hilo', cr: 'rocket', rl: 'table', kart: 'kart', wheel: 'wheel', pet: 'pet' }, firstBusy = new Map();
  const firstOf = st => process.env.FIRST_NIGHT === '1' && (st.first || !(st.hands > 20)) ? { done: (st.first && st.first.done) || [], pay: FIRST_PAY } : undefined;
  function firstTick(pid, kind) {
    if (process.env.FIRST_NIGHT !== '1') return Promise.resolve();
    const run = (firstBusy.get(pid) || Promise.resolve()).then(async () => {
      const p = await store.get(pid); if (!p) return; const F = firstOf(p.stats || {}), step = FIRST_OF[kind];
      if (!F || !step || F.done.includes(step)) return;
      F.done = F.done.concat(step); await store.stat(pid, { first: { done: F.done } });
      const bank = await store.add(pid, FIRST_PAY[step]); io.to('p:' + pid).emit('felt.first', { step, chips: FIRST_PAY[step], bank, first: F });
    }).catch(() => {}).finally(() => { if (firstBusy.get(pid) === run) firstBusy.delete(pid); });
    firstBusy.set(pid, run); return run;
  }
  // the golden table: a round at this hour's golden game counts; the fifth earns a Lucky Box
  const GOLD_KIND = { slot: 'slots', rl: 'roulette', cr: 'craps', bj: 'blackjack', hand: 'poker' };
  async function goldTick(pid, game) {
    const G = GOLD.at(Date.now()); if (G.game !== game) return;
    const p = await store.get(pid); if (!p) return; const st = p.stats || {}, d = dayNo(), o = st.gold || {}, g = { h: G.h, n: o.h === G.h ? o.n : 0, d, w: o.d === d ? o.w : 0, all: o.all || 0 };
    if (g.n >= GOLD.need || g.w >= GOLD.day) return;
    g.n++; const won = g.n >= GOLD.need, upd = { gold: g }; if (won) { g.w++; g.all++; upd.boxes = (st.boxes || 0) + 1; }
    await store.stat(pid, upd); io.to('p:' + pid).emit('comp.gold', { game, n: g.n, need: GOLD.need, won, boxes: upd.boxes, h: G.h });
  }
  const EARLY_PAY = 10000;
  // the Game of the Week: the same XP again for every round (call inside withP), and chips once for the 25th
  const WEEK_KIND = Object.assign({ ib: 'inbetween' }, GOLD_KIND), WEEK_XP = { blackjack: 'round', inbetween: 'round', poker: 'hand', slots: 'slot', roulette: 'spin', craps: 'roll' };
  async function weekTick(pid, game) {
    const G = WEEKGAME.at(Date.now()); if (G.game !== game) return;
    await xpNow(pid, PASS.xp[WEEK_XP[game]] || 3, true); const p = await store.get(pid); if (!p) return;
    const o = (p.stats || {}).wkg || {}, n = (o.w === G.w ? o.n : 0) + 1; if (n > WEEKGAME.need) return;
    await store.stat(pid, { wkg: { w: G.w, n } }); const won = n === WEEKGAME.need; if (won) await store.add(pid, WEEKGAME.pay);
    io.to('p:' + pid).emit('comp.week', { w: G.w, game, n, need: WEEKGAME.need, won, pay: WEEKGAME.pay });
  }
  // the Road: a round at the boss's game counts for whoever came out ahead; a score has to reach the boss's
  async function roadTick(pid, game, v) {
    const p = await store.get(pid); if (!p) return; const st = p.stats || {}, r = st.road; if (!r || !r.on) return; const i = r.i | 0, B = ROAD[i]; if (!B || B.game !== game || !v && B.match) return;
    const o = { i, w: r.w | 0, l: r.l | 0, on: 1, t: (r.t | 0) + 1, f: r.f | 0 }, hit = B.match ? v > 0 : v >= B.need; if (hit) o.w++; else o.l++;
    const won = hit && o.w >= (B.match ? roadNeed(B, o) : 1), lost = !hit && o.l >= (B.match || 1); let bank; if (won || lost) { o.on = 0; if (won) { o.i++; o.t = o.f = 0; } else o.f++; }
    await store.stat(pid, { road: o }); if (won) { bank = await store.add(pid, B.pay); addXP(pid, 50, true); }
    io.to('p:' + pid).emit('comp.road', { boss: i, hit, won, lost, v, pay: won ? B.pay : 0, bank, road: o });
  }
  const TOPS = { d: -1, g: {} };
  function topNow() { const d = dayNo(); if (TOPS.d !== d) { TOPS.d = d; TOPS.g = {}; for (const k of Object.keys(DAYTOP.g)) TOPS.g[k] = DAYTOP.at(d, k); } return TOPS.g; }
  const topsFor = (pid, st) => { const T = topNow(), o = st.topDay, won = o && o.d === dayNo() ? o.g : []; return Object.fromEntries(Object.entries(T).map(([k, t]) => [k, [t.name, t.score, t.pid === pid ? 1 : 0, won.includes(k) ? 1 : 0]])); };   // name, score, is it you, have you had its prize today
  async function topTick(pid, game, score) {
    const T = topNow(), t = T[game]; if (!t || score <= t.score) return null; const p = await store.get(pid); if (!p) return null;
    const d = dayNo(), o = (p.stats || {}).topDay, won = o && o.d === d ? o.g : [], pay = won.includes(game) ? 0 : DAYTOP.pay; T[game] = { name: p.name, score, pid };
    if (pay) { await store.stat(pid, { topDay: { d, g: won.concat(game) } }); await store.add(pid, pay); }
    io.emit('comp.tops', { game, name: p.name, score }); return { who: t.pid === pid ? '' : t.name, was: t.score, pay };
  }
  async function missionTick(pid, kind, n) {
    if (n > 0 && GOLD_KIND[kind]) await goldTick(pid, GOLD_KIND[kind]);
    if (n > 0 && WEEK_KIND[kind]) await weekTick(pid, WEEK_KIND[kind]);
    if (!(n > 0)) return;
    if (kind !== 'cr') firstTick(pid, kind);
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, { mis, wk } = missionsOf(pid, st); let gain = 0; const done = [];
    for (const id of mis.ids) {
      const M = SHOP.MISSIONS.find(x => x.id === id); if (!M || mis.done.includes(id)) continue;
      if (M.kind !== kind) continue;
      mis.prog[id] = Math.min(M.n, (mis.prog[id] || 0) + n);
      if (mis.prog[id] >= M.n) { mis.done.push(id); gain += M.xp; done.push(M.text); }
    }
    for (const id of wk.ids) {
      const W = SHOP.WEEKLY.find(x => x.id === id); if (!W || wk.done.includes(id)) continue;
      if (!(W.kind === kind || (W.kind === 'any' && ['hand', 'bj', 'ib'].includes(kind)))) continue;
      wk.prog[id] = Math.min(W.n, (wk.prog[id] || 0) + n);
      if (wk.prog[id] >= W.n) { wk.done.push(id); gain += W.xp; done.push(W.text); }
    }
    // Season 2: clear every daily mission for a sweep bonus that grows with your clear-all streak (up to 7 days)
    const D = passNow(), upd = { mis, wk }; let sweep = 0;
    if (D.sweepXP && done.length && !mis.swept && mis.ids.every(id => mis.done.includes(id))) {
      const ms = st.misStreak || {}, streak = ms.day === mis.day - 1 ? (ms.n || 0) + 1 : 1;
      sweep = D.sweepXP + D.sweepStep * Math.min(6, streak - 1); mis.swept = true; upd.misStreak = { day: mis.day, n: streak }; gain += sweep;
      done.push('All daily missions cleared (' + streak + '-day streak)');
    }
    await store.stat(pid, upd);
    if (gain) { await xpNow(pid, gain, true, true); io.to('p:' + pid).emit('comp.mission', { done, xp: gain, sweep }); }
  }
  // ---- daily challenges: three a day (same for everyone), paid in chips the moment you finish (call inside withP) ----
  function challengesOf(st) {
    const d = dayNo(), c0 = st.ch || {};
    return c0.day === d ? c0 : { day: d, prog: {}, done: [], sweep: false };
  }
  async function challengeTick(pid, kind, v) {
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, ch = challengesOf(st), list = SHOP.challengesFor(ch.day); let pay = 0; const done = [];
    for (const C of list) {
      if (!C || C.kind !== kind || ch.done.includes(C.id)) continue;
      if (C.min != null && !(v >= C.min)) continue;
      if (C.max != null && !(v > 0 && v <= C.max)) continue;
      ch.prog[C.id] = Math.min(C.n, (ch.prog[C.id] || 0) + 1);
      if (ch.prog[C.id] >= C.n) { ch.done.push(C.id); pay += C.chips; done.push(C.text); }
    }
    if (!done.length) { if (list.some(C => C && C.kind === kind && !ch.done.includes(C.id))) await store.stat(pid, { ch }); return; }
    let sweep = 0; if (!ch.sweep && list.every(C => C && ch.done.includes(C.id))) { ch.sweep = true; sweep = SHOP.CH_SWEEP; }
    await store.stat(pid, { ch, chDone: (st.chDone || 0) + done.length });
    const bank = await store.add(pid, pay + sweep);
    io.to('p:' + pid).emit('comp.challenge', { done, chips: pay, sweep, bank });
  }
  // XP: addXP queues behind the player's lock (use it from outside a locked handler); xpNow is for code already holding the lock
  // kind (optional) also counts toward missions, e.g. 'game' for the arcade games
  function addXP(pid, n, quiet, kind) {
    if (!pid || !(n > 0)) return Promise.resolve();
    return withP(pid, async () => { await xpNow(pid, n, quiet); if (kind) await missionTick(pid, kind, 1); }).catch(e => console.error('xp', e));
  }
  // full = missions, daily login and other once-a-day XP. Everything else is "fast" XP: in Season 2 it counts in full up
  // to the daily cap, then at a quarter, so one long grind can't finish the pass in a weekend.
  async function xpNow(pid, n, quiet, full) {
    if (!pid || !(n > 0)) return;
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, D = passNow(), upd = {}; let slowed = false;
    if (D.cap && !full) {
      const d = dayNo(), xd = st.xpDay && st.xpDay.d === d ? st.xpDay : { d, n: 0 }, room = Math.max(0, D.cap - xd.n), fast = Math.min(n, room);
      slowed = n > room; xd.n += n; upd.xpDay = xd; n = fast + (n - fast) * D.slow;
    }
    n = Math.max(1, Math.round(n * (doubleXP() ? 2 : 1)));
    const ps = passOf(st), l0 = SHOP.passLevel(ps.xp, D), b0 = SHOP.passBonus(ps.xp, D); ps.xp = (ps.xp || 0) + n;
    if (st.pass && st.pass.season !== ps.season) upd.passOld = st.pass;   // new season: keep last season's pass for its unclaimed rewards
    upd.pass = ps;
    const l1 = SHOP.passLevel(ps.xp, D); if (D.id) upd['top_' + D.id] = Math.max(st['top_' + D.id] || 0, l1);
    await store.stat(pid, upd);
    io.to('p:' + pid).emit('comp.xp', { xp: ps.xp, level: l1, gain: n, up: l1 > l0 || SHOP.passBonus(ps.xp, D) > b0, quiet: !!quiet, pct: SHOP.passProg(ps.xp, D).pct, slowed });
  }
  function grantFree(pid, kind, n) { return withP(pid, async () => { const p = await store.get(pid); if (!p) return; const st = p.stats || {}; await store.stat(pid, { [kind]: Math.max(0, (st[kind] || 0) + n) }); }); }
  function luckyPrize(owned, pity) {
    // every 5th box is guaranteed to be a look you don't have yet
    if (pity) { const pool = SHOP.ITEMS.filter(it => it.price > 0 && it.price <= 25000 && !it.gift && !it.pack && !it.drop && owned.indexOf(it.id) < 0); if (pool.length) return { item: pool[Math.floor(Math.random() * pool.length)].id }; }
    const r = Math.random();
    if (r < 0.2) return { spin: 1 };
    if (r < 0.45) { const pool = SHOP.ITEMS.filter(it => it.price > 0 && it.price <= 9000 && !it.gift && !it.pack && !it.drop && owned.indexOf(it.id) < 0); if (pool.length) return { item: pool[Math.floor(Math.random() * pool.length)].id }; }
    const c = [500, 750, 1000, 1500, 2000, 3000, 5000], w = [22, 20, 18, 14, 11, 9, 6]; let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (x >= w[i]) { x -= w[i]; i++; }
    return { chips: c[i] };
  }
  async function givePrize(pid, prize) {
    const p = await store.get(pid); if (!p) return null; const st = p.stats || {}, upd = {};
    if (prize.chips) await store.add(pid, prize.chips);
    if (prize.spin) upd.freeSpins = (st.freeSpins || 0) + prize.spin;
    if (prize.box) upd.boxes = (st.boxes || 0) + prize.box;
    const items = [prize.item, prize.also].filter(Boolean).filter(id => SHOP.BY[id]);
    // already own it? you get half its shop price in chips instead
    const dup = items.filter(id => (st.owned || []).indexOf(id) >= 0).reduce((a, id) => a + Math.round((SHOP.BY[id].price || 5000) / 2), 0);
    if (dup) { await store.add(pid, dup); prize = Object.assign({}, prize, { dupChips: dup }); }
    if (items.length) upd.owned = (st.owned || []).concat(items.filter(id => (st.owned || []).indexOf(id) < 0));
    if (Object.keys(upd).length) await store.stat(pid, upd);
    return prize;
  }
  // players who started before the casino opened get a one-time stimulus check
  function stimulus(pid) { return withP(pid, async () => {
    {
      const p = await store.get(pid); if (!p || (p.stats || {}).stimulus) return;
      await store.stat(pid, { stimulus: true });
      const bank = await store.add(pid, STIMULUS);
      io.to('p:' + pid).emit('comp.bank', { bank, stimulus: STIMULUS, note: 'Stimulus check: +' + STIMULUS.toLocaleString('en-US') + ' chips to celebrate the new casino!' });
    }
  }); }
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
  // ---------- golden chips: 3 hidden around the casino each day (Central time), +250 chips each ----------
  const TREASURE_N = 24, TREASURE_PAY = 250, TREASURE_PER = 3;
  const tDay = t => Math.floor((t - 6 * 3600e3) / 864e5);
  function treasureSpots(day) { const out = []; let h = (day * 2654435761) >>> 0; while (out.length < TREASURE_PER) { h = (h * 1103515245 + 12345) >>> 0; const i = (h >>> 8) % TREASURE_N; if (!out.includes(i)) out.push(i); } return out; }
  function treasureOf(st, t) { const day = tDay(t); return { day, spots: treasureSpots(day), found: st.trDay === day ? (st.trFound || []) : [], pay: TREASURE_PAY }; }
  // Comeback quest: broke players earn a fresh stack by playing a few free skill rounds (call inside withP)
  function comebackOf(st, broke) {
    const c = st.comeback || {}, wait = Math.max(0, (c.last || 0) + COMEBACK.every - Date.now());
    return { need: COMEBACK.rounds, n: broke && !wait ? Math.min(COMEBACK.rounds, c.n || 0) : 0, chips: COMEBACK.chips, active: broke && !wait, wait: broke ? wait : 0 };
  }
  async function comebackRound(pid) {
    const p = await store.get(pid); if (!p) return null;
    const st = p.stats || {}, broke = p.bank + (await store.onTables(pid)) + CRAPS.onTable(CRAPS.clean(st.craps)) + (+st.held || 0) < BROKE, c = comebackOf(st, broke);
    if (!c.active) return null;
    const n = c.n + 1;
    if (n < COMEBACK.rounds) { await store.stat(pid, { comeback: { n, last: (st.comeback || {}).last || 0 } }); return { n, need: COMEBACK.rounds }; }
    await store.stat(pid, { comeback: { n: 0, last: Date.now() } });
    const bank = await store.add(pid, COMEBACK.chips);
    io.to('p:' + pid).emit('comp.bank', { bank, note: 'Comeback complete: +' + COMEBACK.chips.toLocaleString('en-US') + ' chips. Go get ’em!' });
    return { n, need: COMEBACK.rounds, paid: COMEBACK.chips };
  }
  async function meOf(pid) {
    let p = await store.get(pid); if (!p) return null;
    const due = SHOP.achDue(p.stats); if (due.length) { await store.stat(pid, { owned: ((p.stats || {}).owned || []).concat(due), earned: due }); p = await store.get(pid); }
    const onTables = (await store.onTables(pid)) + CRAPS.onTable(CRAPS.clean(((p.stats) || {}).craps));
    const st = p.stats || {};
    const broke = p.bank + onTables + (+st.held || 0) < BROKE;   // chips parked in the Chip Bank or stocks still count
    let invitedBy = null; if (st.ref && !st.refPaid) { const r = await store.get(st.ref); invitedBy = r && r.name; }
    const refer = { count: st.refCount || 0, earned: st.refEarned || 0, bonus: REF_BONUS, welcome: REF_WELCOME, hands: REF_HANDS, max: REF_MAX,
      invitedBy, myHands: Math.min(st.hands || 0, REF_HANDS) };
    const streak = st.streak || 0, owned = st.owned || [], look = SHOP.cleanLook(st.look, owned, p.id);
    looks.set(p.id, look);
    const snap = await snapOf(pid, p, onTables).catch(() => null);
    if (!(Date.now() - (msT.get(pid) || 0) < 20000)) { msT.set(pid, Date.now()); LIVE.milestone(pid, { bank: p.bank + onTables }).catch(() => {}); }
    const PD = passNow(), ps = passOf(st), MW = missionsOf(pid, st), PG = SHOP.passProg(ps.xp, PD), OLD = oldPassOf(st), now = Date.now(), N2 = SHOP.PASS2;
    const xd = st.xpDay && st.xpDay.d === dayNo() ? st.xpDay.n : 0, mst = st.misStreak || {};
    const pass = { season: passId(PD), name: PD.name, xp: ps.xp || 0, level: PG.lv, pct: PG.pct, into: PG.into, need: PG.need, claimed: ps.claimed || [], spins: st.freeSpins || 0, boxes: st.boxes || 0, per: PD.base,
      tiers: PD.tiers.length, bonusPer: PD.bonusPer, bonus: Math.max(0, SHOP.passBonus(ps.xp, PD) - (ps.bonus || 0)), double: doubleXP(), rates: PASS.xp,
      endsIn: PD.end ? PD.end - now : N2.start - now, nextIn: PD.id ? 0 : N2.start - now, cap: PD.cap || 0, capUsed: xd, old: OLD ? OLD.n + OLD.bonus : 0,
      sweep: PD.sweepXP ? { xp: PD.sweepXP + PD.sweepStep * Math.min(6, mst.day === dayNo() ? (mst.n || 1) - 1 : mst.day === dayNo() - 1 ? mst.n || 0 : 0), streak: mst.day >= dayNo() - 1 ? mst.n || 0 : 0, done: !!MW.mis.swept } : null,
      missions: { ids: MW.mis.ids, prog: MW.mis.prog, done: MW.mis.done, rr: !!MW.mis.rr, weeks: { ids: MW.wk.ids, prog: MW.wk.prog, done: MW.wk.done }, resetIn: (dayNo() + 1) * 86400e3 + 6 * 3600e3 - now, weekIn: ((weekNo() + 1) * 7 - 3) * 86400e3 + 6 * 3600e3 - now }, best: st.dartsBest || 0, bestAxe: st.axeBest || 0, bestArch: st.archBest || 0 };
    const comeback = comebackOf(st, broke);
    const titles = SHOP.titlesOf(st), title = titles.indexOf(st.title) >= 0 ? st.title : null;
    const CH = challengesOf(st);
    return { early: !st.v6 && !st.early ? EARLY_PAY : 0, tops: topsFor(pid, st), stats: Object.fromEntries(Object.keys(st).filter(k => /^[a-z]+Best$/.test(k) && typeof st[k] === 'number').map(k => [k, st[k]])), prk: st.prk || 0, road: st.road || { i: 0 }, week: st.wkg && st.wkg.w === WEEKGAME.at(Date.now()).w ? st.wkg.n : 0, gold: st.gold && st.gold.h === GOLD.at(Date.now()).h ? { h: st.gold.h, n: st.gold.n } : null, days: daysOf(st), trophies: TROPHY.trophiesOf(p), adPay: AD_PAY && !(st.adDay === Math.floor(Date.now() / 864e5) && (st.adN || 0) >= AD_DAILY) ? AD_PAY : 0, rank: RANK.get(pid) || 0, card: st.card || 0, tro: st.troOn || null, cars: st.cars || [], car: st.carOn || 0, pets: st.pets || [], pet: st.petOn || 0, first: firstOf(st), challenges: { ids: SHOP.challengesFor(CH.day).map(c => c.id), prog: CH.prog, done: CH.done, sweep: !!CH.sweep, bonus: SHOP.CH_SWEEP, resetIn: (dayNo() + 1) * 86400e3 + 6 * 3600e3 - Date.now() }, admin: isAdmin(p) || undefined, comeback, pass, ammo: SHOP.ammoOf(st), pranksOff: !!st.noPranks, titles, title, outfits: st.outfits || [], earned: st.earned || [], boxN: st.boxN || 0, stat: { hands: st.hands || 0, pranks: st.pranks || 0, spent: st.spent || 0, refCount: st.refCount || 0, streak: st.streak || 0 }, snap, wins: WINS, treasure: treasureOf(st, Date.now()), gifts: giftsOf(st, Date.now()), player: p, onTables, superIn: 5 - ((st.wheelSpins || 0) % 5), nextSpin: broke ? 0 : Math.max(0, p.lastSpin + SPIN_COOLDOWN - Date.now()), broke, refer, streak, look, owned, freq: (st.freq || []).length, nfriends: (st.friends || []).length };
  }

  // ---------- the shared lobby: everyone signed in sees everyone else walking the casino floor ----------
  // leaderboard ranks, refreshed every minute: the top 10 get colored name tags on the floor (gold crown for #1)
  let RANK = new Map();
  async function rankRefresh() { try { const L = (await store.leaderboard(60)).filter(x => x.total >= LEAD_MIN).slice(0, 25); RANK = new Map(L.map((x, i) => [x.id, i + 1])); } catch (e) { console.error('rank', e.message); } }
  rankRefresh(); setInterval(rankRefresh, +process.env.RANK_EVERY_MS || 60e3).unref();
  const LOBBY = new Map();   // playerId -> {id, name, look, x, y, z, yaw, sit, t, sid}
  const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
  // Every byte sent counts against the free host's monthly allowance, so the floor talks in two parts:
  //  lobby.peers / lobby.who  who is here (name, outfit, title, seat): the whole list once, then only what changed
  //  lobby.mv                 where people walk: small rows of whole numbers, only for people who moved, never your own.
  //                           Players near you go out about 7 times a second, the ones across the hall about once a second.
  // Each row carries how old it is, so clients play everyone back smoothly a moment behind real time.
  const MV_MS = 150, MV_FAR = 8, NEAR2 = 40 * 40;
  let lobbyNo = 0, lobbyTick = 0; const lobbySent = new Map();   // playerId -> what everyone was last told about them
  const lobbyOne = (pid, e, t) => {
    if (!e.i) e.i = ++lobbyNo;
    const rk = RANK.get(pid) || 0; return { id: e.id, i: e.i, name: e.name, title: e.title || null, card: e.card || undefined, tro: e.tro || undefined, car: (e.test && e.test.end > t ? e.test.car : e.car) || undefined, pet: e.pet || undefined, rk: rk <= 10 ? rk : 0, mod: modPids.has(pid) || undefined, x: e.x, y: e.y, z: e.z, yaw: e.yaw, sit: e.sit, room: e.room || undefined };
  };
  const lobbyFresh = t => { for (const [pid, e] of LOBBY) if (t - e.t > 15000) { LOBBY.delete(pid); PENT.gone(pid); } };
  const lobbyList = t => { lobbyFresh(t); return [...LOBBY].map(([pid, e]) => lobbyOne(pid, e, t)); };
  const lobbyRow = (e, t) => [e.i, t - e.t, Math.round(e.x * 100), Math.round(e.y * 100), Math.round(e.z * 100), Math.round(Math.atan2(Math.sin(e.yaw), Math.cos(e.yaw)) * 100)];
  setInterval(() => {
    const t = Date.now(), far = ++lobbyTick % MV_FAR === 0; lobbyFresh(t);
    const up = [], gone = [];
    for (const [pid, e] of LOBBY) { const o = lobbyOne(pid, e, t), k = JSON.stringify(Object.assign({}, o, { x: 0, y: 0, z: 0, yaw: 0 })); const was = lobbySent.get(pid); if (was && was.i !== e.i) gone.push(was.i); if (!was || was.k !== k) { lobbySent.set(pid, { k, i: e.i }); up.push(o); } }
    for (const [pid, w] of lobbySent) if (!LOBBY.has(pid)) { gone.push(w.i); lobbySent.delete(pid); }
    if (up.length || gone.length) io.to('lobby').emit('lobby.who', { up, gone });
    if (!LOBBY.size) return;
    const near = [], late = [];
    for (const e of LOBBY.values()) { if (e.t !== e.st) { near.push(e); e.st = e.t; } if (far && e.t !== e.sf) { late.push(e); e.sf = e.t; } }
    if (!near.length && !late.length) return;
    const row = new Map(), rowOf = e => { let r = row.get(e); if (!r) row.set(e, r = lobbyRow(e, t)); return r; };
    for (const id of io.sockets.adapter.rooms.get('lobby') || []) {
      const s = io.sockets.sockets.get(id); if (!s) continue; const me = LOBBY.get(s.pid), a = [], b = [];
      const by = e => me && (e.x - me.x) ** 2 + (e.y - me.y) ** 2 * 4 + (e.z - me.z) ** 2 < NEAR2, mine = e => e !== me && (e.room || null) === ((me && me.room) || null);
      for (const e of near) if (mine(e) && by(e)) a.push(...rowOf(e));
      for (const e of late) if (mine(e) && !by(e)) b.push(...rowOf(e));
      if (a.length || b.length) s.volatile.emit('lobby.mv', b.length ? [t, a, b] : [t, a]);
    }
  }, MV_MS).unref();
  // community notice shown to every player (env NOTICE overrides; NOTICE=off hides it). Change id when the text changes.
  // the big 6.0 news is the full-screen splash (GRAND in src/casino-ui.js), so this stays one quiet line on the notice board
  const NOTICE = process.env.NOTICE === 'off' ? null : process.env.NOTICE ? { id: 'env' + process.env.NOTICE.length, text: process.env.NOTICE } : { id: 'n60', text: 'FELT 6.0 is here: a whole new casino. Tap Feedback any time to send an idea.' };
  const noticeNow = () => NOTICE;
  let lastJack = 0;
  // the big-win marquee over the pit: the last few big wins, newest first, sent to everyone as they happen
  const WINS = [];
  function bigWin(j) { WINS.unshift({ name: j.name, game: j.game, what: j.what || '', win: j.win, t: Date.now() }); WINS.length = Math.min(WINS.length, 8); io.emit('felt.wins', WINS); }
  function jackpot(socket, j) { bigWin(j); const t = Date.now(); if (t - lastJack < JACKPOT_GAP) return; lastJack = t; io.emit('felt.jackpot', j); }
  // tell everyone when Lucky 10 starts and stops
  // the new casino games (baccarat, Sic Bo, video poker, keno, Hi-Lo, Plinko, money wheel, scratch-offs, crash, spin packs)
  const GAMES = require('./games.js')({ io, store, addXP, meOf, PASS, jackpot, luckyAt, firstTick, gold: (pid, game, net) => { withP(pid, () => roadTick(pid, game, net)).catch(e => console.error('road', e)); if (WEEKGAME.at(Date.now()).game === game) withP(pid, () => weekTick(pid, game)).catch(e => console.error('week', e)); if (GOLD.at(Date.now()).game === game) withP(pid, () => goldTick(pid, game)).catch(e => console.error('gold', e)); } });
  // the Chess Lounge and the Give Me Money Please board (server/lounge.js)
  const LOUNGE = require('./lounge.js')({ io, store, withP, sameDevice, isAdmin, addXP, onlineP, lookOf: pid => looks.get(pid) || null, ready });
  // the money district: Chip Bank (daily interest), FELT Exchange (play-money stocks), Sportsbook (server/markets.js)
  const MARKETS = require('./markets.js')({ io, store, withP, addXP, jackpot });
  // FELT Speedway: go-kart races, wagers between friends, bot races and lap records (server/karts.js)
  const KARTS = require('./karts.js')({ io, store, withP, sameDevice, addXP, onlineP, lookOf: pid => looks.get(pid) || null, jackpot, ready, firstTick });
  // The Sky Studio (src/studio6.js): one takeover of the big screens at a time, then a break so the regular screens stay on most of the time
  const SHOWS = [null, { price: 50000, ms: 20e3 }, { price: 250000, ms: 40e3 }, { price: 1000000, ms: 60e3 }], SCREEN = { until: 0, next: 0, show: null, GAP: +process.env.SCREEN_GAP_MS || 120e3 };
  const PET_PRICE = [75000, 600000, 3000000, 40000000];   // Mittens, Biscuit, Tux, Ember (same list as src/pets6.js)
  const CAR_PRICE = [750000, 7500000, 75000000];   // Comet, Midnight, Aurora (same list as src/cars6.js)
  const CARD_PRICE = [75000, 2500000, 100000000], cardSeen = new Map();   // Silver, Gold, Black (same list as src/card6.js)
  const SKY = { MIN: 1000, until: 0, top: null };   // fireworks from the Rooftop
  const RAIN = { MIN: 10000, until: 0, top: null };   // the money cannon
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
    const total = p.bank + (await store.onTables(pid)) + CRAPS.onTable(CRAPS.clean(st.craps)) + (+st.held || 0), day = chicagoDay(t);
    let d = st.lossDay; if (!d || d.d !== day) { d = { d: day, start: total }; await store.stat(pid, { lossDay: d }); }
    return { left: Math.max(0, lim.n - (d.start - total)), n: lim.n, down: Math.max(0, d.start - total) };
  }
  // which events stake new chips (string = only that act starts a new hand; 'bets' = only when new craps bets go down)
  // which events stake new chips (string = only that act starts a new hand; 'bets' = only when new craps bets go down)
  const WAGER = { 'comp.slot': 1, 'comp.roulette': 1, 'comp.buyin': 1, 'comp.topup': 1, 'comp.quick': 1, 'comp.create': 1, 'comp.pulltab': 1,
    'comp.war': 'deal', 'comp.reddog': 'deal', 'comp.tcp': 'deal', 'comp.lir': 'deal', 'comp.uth': 'deal', 'comp.paigow': 'deal', 'comp.craps': 'bets',
    'g.baccarat': 1, 'g.sicbo': 1, 'g.keno': 1, 'g.plinko': 1, 'g.pusher': 1, 'g.claw': 1, 'g.bingo.buy': 1, 'g.scratch': 1, 'g.vslot': 1, 'g.buyspins': 1, 'g.six': 1, 'g.race.bet': 1, 'g.crash.bet': 1,
    'g.vpoker': 'deal', 'g.hilo': 'start', 'g.mines': 'start', 'g.tower': 'start', 'g.dice': 1, 'g.dragontiger': 1, 'g.mstud': 'deal', 'g.show': 'start', 'g.tour': 'join', 'g.duel': 'start', 'sb.bet': 1, 'st.trade': 'buy', 'chess.ready': 'chess', 'chess.specBet': 1, 'chess.rematch': 'chess', 'kart.join': 'kart', 'kart.start': 'kart' };
  function isWager(ev, m, pid) {
    const w = WAGER[ev]; if (!w) return false;
    m = m || {}; if (m.peek || m.act === 'peek') return false;
    if (w === 'bets') return Object.values(m.bets || {}).some(v => +v > 0);
    if (w === 'chess') return LOUNGE.wagerOf(m.boardId) > 0;
    if (w === 'kart') return ev === 'kart.join' ? KARTS.wagerOf(m.id) > 0 : KARTS.wagerOfPid(pid) > 0;   // locking in only counts when the board has a chip wager
    if (typeof w === 'string') return String(m.act || (ev === 'comp.war' ? 'deal' : '')) === w;
    return true;
  }
  const bugBusy = new Map();
  const MAIL = require('./mail.js')({ store, isAdmin, ready, withP, io });
  const XMAS = require('./xmas.js')({ io, store, isAdmin, ready });
  const PENT = require('./penthouse.js')({ io, store, lookOf: (pid, p) => looks.get(pid) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, pid) });
  const SIGNS = require('./tablenames.js')({ io, store });
  const HALL = require('./statues.js')({ io, store, lookOf: (pid, p) => looks.get(pid) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, pid) });
  const AUC = require('./auction.js')({ io, store, onWin: (pid, id) => { const e = LOBBY.get(pid); if (e) e.tro = id; } });
  function attach(socket, getUid) {
    socket.setMaxListeners(40);   // each house game settles an open hand on disconnect, so a socket has many 'disconnect' listeners
    { const N = noticeNow(); if (N) socket.emit('felt.notice', N); }
    MAIL.attach(socket);
    XMAS.attach(socket);
    LIVE.attach(socket);
    socket.on('felt.getnotice', (m, cb) => { if (typeof cb === 'function') cb(noticeNow() || {}); });
    socket.emit('felt.lucky', luckyAt(Date.now()));
    GAMES.attach(socket);
    LOUNGE.attach(socket);
    MARKETS.attach(socket);
    KARTS.attach(socket);
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { await ready; await fn(m || {}, cb); } catch (e) { console.error('comp', e); fail(cb, 'Server problem, try again.'); } };
    // signed-in actions that touch the bank or saved stats run one at a time per player (across all their tabs)
    const wrapP = fn => wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); const pid = socket.pid; await withP(pid, () => fn(m, cb, pid)); });
    socket.use((pk, next) => {
      const ev = String(pk[0] || ''); if (!socket.pid || !isWager(ev, pk[1], socket.pid)) return next();
      lossLeft(socket.pid).then(L => {
        if (!L || L.left > 0) return next();
        const cb = pk[pk.length - 1]; if (typeof cb === 'function') cb({ error: 'You’ve reached the daily loss limit you set (' + L.n.toLocaleString('en-US') + ' chips). It resets at midnight Central time.', limit: true });
      }).catch(() => next());
    });
    socket.on('comp.limit', wrapP(async (m, cb) => {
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
    async function auth(tok, m) {
      let p = tok ? await store.byToken(tok) : null;
      if (p && bannedNow(p.stats)) { socket.emit('comp.banned', { msg: 'This account is banned.' }); p = null; }
      if (p && socket.pid !== p.id) { if (socket.pid) { const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } onlineP.set(p.id, (onlineP.get(p.id) || 0) + 1); }
      if (p && isAdmin(p)) { modPids.add(p.id); const u = getUid(); if (u) modUids.set(u, p.id); }
      else { const u = getUid(); if (u && modUids.has(u) && (!p || modUids.get(u) !== p.id)) modUids.delete(u); }
      if (p) { socket.pid = p.id; socket.join('p:' + p.id); const K = devKeys(socket, m); withP(p.id, () => rememberDev(p.id, K)).catch(e => console.error('dev', e)); stimulus(p.id).then(() => daily(p.id)).then(() => MARKETS.onSignIn(p.id)).catch(e => console.error('daily', e)); }
      return p;
    }
    socket.on('comp.slot', wrapP(async (m, cb) => {
      if (tooSoon(socket.pid, 'slot', 650)) return fail(cb, 'Easy there, the reels are still spinning.');
      const bet = Math.floor(+m.bet); if (!(bet >= SLOT_BETS[0] && bet <= SLOT_BETS[SLOT_BETS.length - 1])) return fail(cb, 'Slot bets run from 10 to 10,000.');   // any whole amount: real chips make totals like 35
      const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const lk = luckyAt(Date.now()), W = lk.on ? SLOT_W_LUCKY : SLOT_W;
      const reels = [slotReel(W), slotReel(W), slotReel(W)], [x, name] = slotPay(reels), win = bet * x;
      const bank = win ? await store.add(socket.pid, win) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { slots: (st.slots || 0) + 1, slotBest: Math.max(st.slotBest || 0, win) }); if (p) LIVE.record('slot', p.name, win); await xpNow(socket.pid, PASS.xp.slot, true); await missionTick(socket.pid, 'slot', 1);
      if (x >= JACKPOT_SLOT_X && p) jackpot(socket, { name: p.name, game: 'slots', what: name, win });
      cb && cb({ reels, win, mult: x, name, bank, lucky: lk });
    }));
    // "watch a short ad": the browser can be faked, so chips need a one-time ticket from here, handed back no sooner than an ad can finish, a few a day.
    // Off unless AD_REWARD (chips per ad) is set.
    socket.on('comp.adstart', wrapP(async (m, cb, pid) => {
      if (!AD_PAY) return fail(cb, 'No ads right now.'); const st = ((await store.get(pid)) || {}).stats || {}, d = Math.floor(Date.now() / 864e5);
      if (st.adDay === d && (st.adN || 0) >= AD_DAILY) return fail(cb, 'That’s all the ad rewards for today.');
      const token = require('crypto').randomBytes(16).toString('hex'); adTick.set(pid, { token, at: Date.now() }); cb && cb({ token });
    }));
    socket.on('comp.adclaim', wrapP(async (m, cb, pid) => {
      const t = adTick.get(pid); if (!AD_PAY || !t || !m || m.token !== t.token) return fail(cb, 'That reward was already used.'); adTick.delete(pid);
      const age = Date.now() - t.at; if (age < AD_MIN || age > 6e5) return fail(cb, 'That ad didn’t play to the end.');
      const st = ((await store.get(pid)) || {}).stats || {}, d = Math.floor(Date.now() / 864e5), n = st.adDay === d ? st.adN || 0 : 0; if (n >= AD_DAILY) return fail(cb, 'That’s all the ad rewards for today.');
      await store.stat(pid, { adDay: d, adN: n + 1 }); const bank = await store.add(pid, AD_PAY); cb && cb({ ok: true, bank, pay: AD_PAY });
    }));
    // the seven chests by the entrance: one a day, fixed amounts, and a missed day never loses your place (src/days6.js)
    socket.on('comp.days', wrapP(async (m, cb, pid) => {
      const st = ((await store.get(pid)) || {}).stats || {}, d = daysOf(st); if (!d.ready) return fail(cb, 'You opened today\u2019s chest. The next one opens at midnight Central.');
      const i = d.n % 7, n = d.n + 1, pay = DAYS7[i], mile = DAYMILE.find(q => q[0] === n), extra = mile ? mile[1] : 0;
      await store.stat(pid, { chestN: n, chestDay: dayNo() }); await store.add(pid, pay + extra); cb && cb({ i, n, pay, extra, me: await meOf(pid) });
    }));
    // the Trophy Case (src/trophy6.js): a feat pays its fixed reward once, when you come and collect it
    socket.on('comp.trophy', wrapP(async (m, cb, pid) => {
      const p = await store.get(pid), i = TROPHY.TROPHIES.findIndex(t => t.id === String(m.id)), T = TROPHY.trophiesOf(p), t = TROPHY.TROPHIES[i]; if (!t) return fail(cb, 'Pick a trophy.');
      if (T.got.includes(t.id)) return fail(cb, 'You already have this one.'); if (T.v[i] < t.need) return fail(cb, 'Not yet: ' + t.how.charAt(0).toLowerCase() + t.how.slice(1) + '.');
      await store.stat(pid, { trophies: T.got.concat(t.id) }); await store.add(pid, t.pay); addXP(pid, 25, true); cb && cb({ id: t.id, pay: t.pay, me: await meOf(pid) });
    }));
    socket.on('comp.treasure', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, i = m.i | 0, p0 = await store.get(pid); if (!p0) return fail(cb, 'signed_out');
      const tr = treasureOf(p0.stats || {}, Date.now());
      if (!tr.spots.includes(i)) return fail(cb, 'That golden chip is gone. New ones hide at midnight.');
      if (tr.found.includes(i)) return fail(cb, 'You already found this one.');
      const found = tr.found.concat(i);
      await store.stat(pid, { trDay: tr.day, trFound: found });
      const bank = await store.add(pid, TREASURE_PAY); addXP(pid, 40, true); withP(pid, async () => { await challengeTick(pid, 'gold', 1); await missionTick(pid, 'gold', 1); }).catch(e => console.error('ch', e));
      cb && cb({ ok: true, bank, pay: TREASURE_PAY, found: found.length, of: TREASURE_PER });
    }));
    const shopBusy = new Set();
    socket.on('comp.gift', wrapP(async (m, cb) => {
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
        await store.stat(pid, upd); await xpNow(pid, PASS.xp.gift, true);
        cb && cb(Object.assign({ prize, i }, await meOf(pid)));
      } finally { shopBusy.delete(pid); }
    }));
    socket.on('comp.buy', wrapP(async (m, cb) => {
      const it = SHOP.BY[m.id]; if (!SHOP.forSale(it)) return fail(cb, it && it.drop ? 'That limited drop isn’t on the shelf this week.' : 'That item isn’t for sale.');
      const price = SHOP.priceOf(it);
      const pid = socket.pid; if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
      try {
        const p = await store.get(pid), st = (p && p.stats) || {}, owned = st.owned || [];
        if (it.pack) {   // pranks come in packs and get used up, so you can always buy more
          const ammo = SHOP.ammoOf(st); if ((ammo[it.id] || 0) >= 99) return fail(cb, 'You have plenty of those.');
          const bank = await store.add(pid, -it.price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
          ammo[it.id] = Math.min(99, (ammo[it.id] || 0) + it.pack);
          await store.stat(pid, { ammo, spent: (st.spent || 0) + it.price });
          return cb && cb(await meOf(pid));
        }
        if (owned.includes(it.id)) return fail(cb, 'You already own that.');
        const bank = await store.add(pid, -price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const owned2 = owned.concat(it.id), look = Object.assign({}, SHOP.cleanLook(st.look, owned2, pid), { [it.slot]: it.id });
        await store.stat(pid, { owned: owned2, look, spent: (st.spent || 0) + price });
        cb && cb(await meOf(pid));
      } finally { shopBusy.delete(pid); }
    }));
    // The Auction House (server/auction.js, src/auction6.js)
    socket.on('comp.auc', wrapP(async (m, cb) => {
      const pid = socket.pid; if (m.bid != null) { const r = await AUC.bid(pid, Math.floor(+m.bid || 0), +m.n || 0); if (typeof r === 'string') return fail(cb, r); return cb && cb({ bank: r.bank, a: await AUC.state() }); }
      const p = await store.get(pid), st = (p && p.stats) || {};
      if (m.wear !== undefined) { const id = m.wear && (st.tro || {})[m.wear] ? String(m.wear) : null; await store.stat(pid, { troOn: id }); st.troOn = id; const e = LOBBY.get(pid); if (e) e.tro = id; }
      cb && cb({ a: await AUC.state(), mine: st.tro || {}, on: st.troOn || null, items: AUC.ITEMS });
    }));
    // The Card Room (src/card6.js): Silver, Gold and Black cards. For show only: a badge by your name, and Black is announced at the door.
    socket.on('comp.card', wrapP(async (m, cb) => {
      const tier = Math.floor(+m.tier || 0), price = CARD_PRICE[tier - 1], pid = socket.pid; if (!price) return fail(cb, 'Pick a card.');
      const p = await store.get(pid), st = (p && p.stats) || {}; if ((st.card || 0) >= tier) return fail(cb, 'You already carry that card.');
      const bank = await store.add(pid, -price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      await store.stat(pid, { card: tier, spent: (st.spent || 0) + price }); const e = LOBBY.get(pid); if (e) e.card = tier;
      io.emit('felt.card', { name: p.name, card: tier }); cb && cb({ bank, card: tier });
    }));
    socket.on('comp.screen', wrapP(async (m, cb) => {
      const now = Date.now(), pid = socket.pid, st8 = () => { const n = Date.now(); return { show: SCREEN.show && SCREEN.until > n ? Object.assign({}, SCREEN.show, { left: SCREEN.until - n }) : null, wait: Math.max(0, SCREEN.next - n) }; }; if (m.k == null) return cb && cb(st8());
      const k = Math.floor(+m.k), q = SHOWS[k]; if (!(k >= 1) || !q) return fail(cb, 'Pick a show.'); if (SCREEN.next > now) return fail(cb, SCREEN.until > now ? SCREEN.show.name + ' is on the screens right now.' : 'The studio is resetting. Ready in ' + Math.ceil((SCREEN.next - now) / 1000) + ' seconds.');
      const was = { until: SCREEN.until, next: SCREEN.next }; SCREEN.until = now + q.ms; SCREEN.next = now + q.ms + SCREEN.GAP;   // held before the chips move, so two shows can't overlap
      let p = null, bank = null; try { p = await store.get(pid); bank = p ? await store.add(pid, -q.price) : null; } finally { if (bank == null) Object.assign(SCREEN, was); } if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      const st = p.stats || {}; await store.stat(pid, { spent: (st.spent || 0) + q.price, shows: (st.shows || 0) + 1 }); SCREEN.show = { name: p.name, look: looks.get(pid) || SHOP.cleanLook(st.look, st) || null, k, ms: q.ms };
      io.emit('felt.screen', SCREEN.show); cb && cb(Object.assign({ bank }, st8()));
    }));
    // The Pet Shop (src/pets6.js): buy a pet for good, and choose which one comes along. For show only.
    socket.on('comp.pet', wrapP(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {}, own = Array.isArray(st.pets) ? st.pets : [], e = LOBBY.get(pid), k = Math.floor(+(m.buy || m.walk) || 0);
      if (m.walk === 0) { await store.stat(pid, { petOn: 0 }); if (e) e.pet = 0; return cb && cb({ pets: own, pet: 0 }); }
      if (!PET_PRICE[k - 1]) return fail(cb, 'Pick a pet.');
      if (m.buy) {
        if (own.includes(k)) return fail(cb, 'That one is already yours.');
        const bank = await store.add(pid, -PET_PRICE[k - 1]); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const pets = own.concat(k).sort(); await store.stat(pid, { pets, petOn: k, spent: (st.spent || 0) + PET_PRICE[k - 1] }); if (e) e.pet = k;
        firstTick(pid, 'pet'); io.emit('felt.pet', { name: p.name, pet: k }); return cb && cb({ bank, pets, pet: k });
      }
      if (!own.includes(k)) return fail(cb, 'That pet is not yours yet.');
      await store.stat(pid, { petOn: k }); if (e) e.pet = k; cb && cb({ pets: own, pet: k });
    }));
    // The Showroom (src/cars6.js): buy a car for good, get in and out of it, or take a free one-minute test drive. For show only.
    socket.on('comp.car', wrapP(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {}, own = Array.isArray(st.cars) ? st.cars : [], e = LOBBY.get(pid), k = Math.floor(+(m.buy || m.drive || m.test) || 0);
      if (m.drive === 0) { await store.stat(pid, { carOn: 0 }); if (e) { e.car = 0; e.test = null; } return cb && cb({ cars: own, car: 0 }); }
      if (!CAR_PRICE[k - 1]) return fail(cb, 'Pick a car.');
      if (m.test) { if (e) e.test = { car: k, end: Date.now() + 60e3 }; return cb && cb({ cars: own, car: st.carOn || 0, test: k, ms: 60e3 }); }
      if (m.buy) {
        if (own.includes(k)) return fail(cb, 'That one is already yours.');
        const bank = await store.add(pid, -CAR_PRICE[k - 1]); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const cars = own.concat(k).sort(); await store.stat(pid, { cars, carOn: k, spent: (st.spent || 0) + CAR_PRICE[k - 1] }); if (e) { e.car = k; e.test = null; }
        io.emit('felt.car', { name: p.name, car: k }); return cb && cb({ bank, cars, car: k });
      }
      if (!own.includes(k)) return fail(cb, 'You do not own that car yet.');
      await store.stat(pid, { carOn: k }); if (e) { e.car = k; e.test = null; } cb && cb({ cars: own, car: k });
    }));
    // The Hall of Gold (server/statues.js, src/statue6.js)
    socket.on('comp.statue', wrapP(async (m, cb) => {
      if (m.i == null) return cb && cb({ spots: await HALL.state(socket.pid) });
      const r = await HALL.raise(socket.pid, Math.floor(+m.i), +m.most || 0); if (typeof r === 'string') return fail(cb, r); cb && cb(r);
    }));
    // The Penthouse (server/penthouse.js, src/pent6.js)
    socket.on('comp.pent', wrapP(async (m, cb) => {
      const pid = socket.pid; if (m.leave) { PENT.gone(pid); return cb && cb({ ok: true }); }
      const r = m.buy ? await PENT.buy(pid, null) : m.item != null ? await PENT.buy(pid, +m.item) : m.go ? await PENT.go(pid, m.go) : m.invite ? await PENT.invite(pid) : m.party ? await PENT.party(pid) : await PENT.state(pid);
      if (typeof r === 'string') return fail(cb, r); cb && cb(r);
    }));
    // Name a Table (server/tablenames.js, src/sign6.js)
    socket.on('comp.sign', wrapP(async (m, cb) => {
      if (m.n == null) return cb && cb({ tables: await SIGNS.state(socket.pid) });
      const r = await SIGNS.buy(socket.pid, Math.floor(+m.n), +m.most || 0); if (typeof r === 'string') return fail(cb, r); cb && cb(r);
    }));
    // Make It Rain: the money cannon on the floor (src/rain6.js). The chips are spent for good; everyone sees the rain and your name.
    socket.on('comp.rain', wrapP(async (m, cb) => {
      const now = Date.now(), left = Math.max(0, RAIN.until - now); if (!RAIN.top) RAIN.top = (store.kvGet && await store.kvGet('rain').catch(() => null)) || [];
      const pub = () => RAIN.top.map(r => ({ name: r.name, amt: r.amt })); if (m.amt == null) return cb && cb({ min: RAIN.MIN, top: pub(), left });
      const amt = Math.floor(+m.amt || 0), pid = socket.pid; if (!(amt >= RAIN.MIN && amt <= 1e13)) return fail(cb, 'The cannon needs at least ' + RAIN.MIN.toLocaleString('en-US') + ' chips.');
      if (left) return fail(cb, 'It is already raining. Give it a few seconds.');
      const lv = Math.log10(amt / RAIN.MIN), ms = Math.round(Math.min(45, 12 + 9 * lv) * 1000), was = RAIN.until; RAIN.until = now + ms;   // held before the chips move, so two shots can't overlap
      const bank = await store.add(pid, -amt); if (bank == null) { RAIN.until = was; return fail(cb, 'Not enough chips in your bank.'); }
      const p = await store.get(pid), st = (p && p.stats) || {}, total = (st.rain || 0) + amt; await store.stat(pid, { rain: total, spent: (st.spent || 0) + amt });
      RAIN.top = RAIN.top.filter(r => r.pid !== pid).concat({ pid, name: p.name, amt: total }).sort((a, b) => b.amt - a.amt).slice(0, 5); if (store.kvSet) store.kvSet('rain', RAIN.top).catch(e => console.error('rain', e.message));
      io.emit('felt.rain', { name: p.name, amt, ms, k: Math.min(1, 0.3 + lv * 0.25), top: pub() }); cb && cb({ bank, top: pub(), left: ms, min: RAIN.MIN });
    }));
    // fireworks over the city, for everyone on the Rooftop. Spent for good; a bigger pile is a longer, bigger show
    socket.on('comp.sky', wrapP(async (m, cb) => {
      const now = Date.now(), left = Math.max(0, SKY.until - now), pid = socket.pid; if (!SKY.top) SKY.top = (store.kvGet && await store.kvGet('sky').catch(() => null)) || [];
      const pub = () => SKY.top.map(r => ({ name: r.name, amt: r.amt })); if (m.amt == null) return cb && cb({ min: SKY.MIN, top: pub(), left });
      const amt = Math.floor(+m.amt || 0); if (!(amt >= SKY.MIN && amt <= 1e13)) return fail(cb, 'A show starts at ' + SKY.MIN.toLocaleString('en-US') + ' chips.');
      if (!PENT.in(pid, 'roof')) return fail(cb, 'Go up to the Rooftop first.'); if (left) return fail(cb, 'A show is on right now. Watch this one first.');
      const lv = Math.log10(amt / SKY.MIN), ms = Math.round(Math.min(40, 9 + 6 * lv) * 1000), was = SKY.until; SKY.until = now + ms + 1500;   // held before the chips move, so two shows can't overlap
      const bank = await store.add(pid, -amt); if (bank == null) { SKY.until = was; return fail(cb, 'Not enough chips in your bank.'); }
      const p = await store.get(pid), st = (p && p.stats) || {}; await store.stat(pid, { sky: (st.sky || 0) + amt, spent: (st.spent || 0) + amt });
      if (!SKY.top.some(r => r.pid === pid && r.amt >= amt)) { SKY.top = SKY.top.filter(r => r.pid !== pid).concat({ pid, name: p.name, amt }).sort((a, b) => b.amt - a.amt).slice(0, 5); if (store.kvSet) store.kvSet('sky', SKY.top).catch(e => console.error('sky', e.message)); }
      io.emit('felt.sky', { name: p.name, amt, ms, k: Math.min(1, lv / 4), top: pub() }); cb && cb({ bank, top: pub(), left: ms, min: SKY.MIN });
    }));
    // saved outfits (3 slots), titles, and buying a look as a present for a friend
    socket.on('comp.style', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {};
      if (m.act === 'save') {
        const i = Math.max(0, Math.min(2, m.slot | 0)), outfits = (st.outfits || []).slice(0, 3); while (outfits.length < 3) outfits.push(null);
        outfits[i] = { name: String(m.name || ['Outfit 1', 'Outfit 2', 'Outfit 3'][i]).replace(/[^\w '!-]/g, '').slice(0, 16) || 'Outfit', look: SHOP.cleanLook(m.look || st.look, st.owned || [], pid) };
        await store.stat(pid, { outfits }); return cb && cb(await meOf(pid));
      }
      if (m.act === 'wear') {
        const o = (st.outfits || [])[m.slot | 0]; if (!o) return fail(cb, 'Nothing saved there yet.');
        await store.stat(pid, { look: SHOP.cleanLook(o.look, st.owned || [], pid) }); return cb && cb(await meOf(pid));
      }
      if (m.act === 'title') {
        const id = m.title ? String(m.title) : null; if (id && SHOP.titlesOf(st).indexOf(id) < 0) return fail(cb, 'You haven’t earned that title yet.');
        await store.stat(pid, { title: id }); const e = LOBBY.get(pid); if (e) e.title = id ? (SHOP.TITLES.find(x => x.id === id) || {}).name : null;
        return cb && cb(await meOf(pid));
      }
      if (m.act === 'gift') {
        const it = SHOP.BY[String(m.id || '')]; if (!SHOP.forSale(it) || it.pack) return fail(cb, 'That can’t be gifted.');
        const to = String(m.to || ''); if ((st.friends || []).indexOf(to) < 0) return fail(cb, 'You can only gift to friends.');
        { const sd = await sameDevice(pid, to); if (sd.strong || sd.fp || sd.ip) return fail(cb, 'You can’t gift to an account on the same device or network.'); }
        if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
        try {
          const f = await store.get(to); if (!f) return fail(cb, 'Couldn’t find them.');
          const fo = (f.stats || {}).owned || []; if (fo.indexOf(it.id) >= 0) return fail(cb, f.name + ' already has that.');
          const price = SHOP.priceOf(it), bank = await store.add(pid, -price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
          await store.stat(to, { owned: fo.concat(it.id), gifted: ((f.stats || {}).gifted || []).concat({ id: it.id, from: p.name }).slice(-20) });
          await store.stat(pid, { spent: (st.spent || 0) + price, gave: (st.gave || 0) + 1 });
          io.to('p:' + to).emit('comp.bank', { bank: f.bank, note: p.name + ' sent you a present: ' + it.name + '! It’s in your Boutique.' });
          return cb && cb(await meOf(pid));
        } finally { shopBusy.delete(pid); }
      }
      fail(cb, 'Unknown.');
    }));
    socket.on('comp.equip', wrapP(async (m, cb) => {
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { look: SHOP.cleanLook(m.look, st.owned || [], socket.pid) });
      cb && cb(await meOf(socket.pid));
    }));
    socket.on('comp.roulette', wrapP(async (m, cb) => {
      if (tooSoon(socket.pid, 'rl', 1500)) return fail(cb, 'The ball is still rolling.');
      const bets = (Array.isArray(m.bets) ? m.bets : []).slice(0, 200).map(b => ({ k: String(b && b.k), n: b && +b.n, ns: b && b.ns, amt: Math.round(+(b && b.amt) || 0) }));
      if (!bets.length) return fail(cb, 'Place a bet first.');
      for (const b of bets) {
        if (!(b.amt >= RL_MIN)) return fail(cb, 'Bets start at ' + RL_MIN + '.');
        if (!RL.covers(rlKey(b))) return fail(cb, 'There is no such bet on this table.');
      }
      const total = bets.reduce((a, b) => a + b.amt, 0);
      const b0 = await store.add(socket.pid, -total); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const lt = m.lightning ? lightning() : null;
      const n = require('crypto').randomInt(37);
      let back = 0; for (const b of bets) { let x = rlWins(b, n); if (lt && b.k === 'n' && x > 0) { const hit = lt.find(q => q.n === n); x = hit ? hit.x : 29; } if (x > 0) back += b.amt * (x + 1); }
      const bank = back ? await store.add(socket.pid, back) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { spins: (st.spins || 0) + 1, rlBest: Math.max(st.rlBest || 0, back - total) }); if (p) LIVE.record('roulette', p.name, back - total); await xpNow(socket.pid, PASS.xp.spin, true); await missionTick(socket.pid, 'rl', 1);
      if (back - total >= JACKPOT_RL && p) jackpot(socket, { name: p.name, game: 'roulette', what: 'Roulette on ' + n, win: back - total });
      cb && cb({ n, win: back, bet: total, bank, lightning: lt });
    }));
    // a deploy (SIGTERM) disconnects everyone: an open hand is handed back in full instead of being played out for the
    // player, so nobody loses chips to a restart (Kason, Dec 18). A normal disconnect still settles the hand as before.
    const refundOpen = (pid, amt, what) => { if (pid && amt > 0) store.add(pid, amt).then(() => console.log('deploy refund', what, amt)).catch(e => console.error('deploy refund', what, e)); };
    // Casino War (idea #85): one hand at a time per connection; a tie waits for War or Surrender
    let lastWar = 0, warHand = null;
    socket.on('disconnect', () => { if (warHand && socket.pid) { const h = warHand; warHand = null; if (global.feltStopping) return refundOpen(h.pid, h.bet, 'war'); store.add(h.pid, WAR.surrender(h).back).catch(() => {}); } });   // leaving on a tie surrenders
    // card pit bets: any whole amount between the table's smallest and largest bet (3D chips can make any total)
    const betIn = (L, v) => { v = Math.floor(+v); return Number.isFinite(v) && v >= Math.min(...L) && v <= Math.max(...L) ? v : 0; };
    socket.on('comp.war', wrapP(async (m, cb) => {
      const act = String((m && m.act) || 'deal'), t = Date.now();
      if (act === 'deal') {
        if (warHand) return fail(cb, 'Finish the tie first: go to war or surrender.');
        if (t - lastWar < 700) return fail(cb, 'One hand at a time.'); lastWar = t;
        const bet = betIn(WAR.BETS, m.bet); if (!bet) return fail(cb, 'Pick a bet.');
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
    // Red Dog (idea #86): one hand at a time per connection; leaving while a hand waits stands without a raise
    let lastRd = 0, rd = null;
    const rdView = (h, extra) => Object.assign({ c1: h.c1, c2: h.c2, c3: h.c3 || 0, spread: h.spread, bet: h.bet, done: h.done, outcome: h.outcome || '', back: h.back || 0, stake: h.stake || h.bet, raised: !!h.raised, pay: h.pay || 0 }, extra || {});
    socket.on('disconnect', () => { if (rd && !rd.done) { const h = rd; rd = null; if (global.feltStopping) return refundOpen(h.pid, h.bet, 'reddog'); REDDOG.finish(h, false); if (h.back) store.add(h.pid, h.back).catch(() => {}); } });
    socket.on('comp.reddog', wrapP(async (m, cb) => {
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastRd < 400) return fail(cb, 'One at a time.'); lastRd = t;
      if (act === 'deal') {
        if (rd && !rd.done) return fail(cb, 'Finish this hand first.');
        const bet = betIn(REDDOG.BETS, m.bet); if (!bet) return fail(cb, 'Pick a bet.');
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
    // Three Card Poker (idea #8): deal, then play or fold; leaving mid-hand plays if the bank covers it, else folds
    let lastTc = 0, tc = null;
    const tcEnd = async (h, play) => { tc = null; const r = TCP.settle(h, h.ante, h.pp, play); const bank = r.back ? await store.add(h.pid, r.back) : await store.add(h.pid, 0); return Object.assign(r, { ante: h.ante, pp: h.pp, bank }); };
    socket.on('disconnect', () => { if (tc) { const h = tc; tc = null; if (global.feltStopping) return refundOpen(h.pid, h.ante + h.pp, 'tcp'); store.add(h.pid, -h.ante).then(b => tcEnd(h, b != null)).catch(() => {}); } });
    socket.on('comp.tcp', wrapP(async (m, cb) => {
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastTc < 400) return fail(cb, 'One at a time.'); lastTc = t;
      if (act === 'deal') {
        if (tc) return fail(cb, 'Play or fold this hand first.');
        const ante = betIn(TCP.BETS, m.ante); if (!ante) return fail(cb, 'Pick an ante.');
        const pp = +m.pp ? (betIn(TCP.BETS, m.pp) || -1) : 0; if (pp < 0) return fail(cb, 'Pick a Pair Plus bet or none.');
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
    socket.on('disconnect', () => { if (lr) { const h = lr; lr = null; if (global.feltStopping) return refundOpen(h.pid, h.up.filter(Boolean).length * h.bet, 'lir'); const back = h.up.slice(0, 2).filter((u, i) => u && i >= h.step - 1).length * h.bet; const s = LIR.settle(h.you, h.board, h.bet, h.up.filter(Boolean).length - back / h.bet); store.add(h.pid, back + s.back).catch(() => {}); } });
    socket.on('comp.lir', wrapP(async (m, cb) => {
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastLr < 400) return fail(cb, 'One at a time.'); lastLr = t;
      if (act === 'deal') {
        if (lr) return fail(cb, 'Finish this hand first.');
        const bet = betIn(LIR.BETS, m && m.bet); if (!bet) return fail(cb, 'Pick a bet.');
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
    socket.on('disconnect', () => { if (ut) { const h = ut; ut = null; if (global.feltStopping) return refundOpen(h.pid, 2 * h.ante + h.trips, 'uth'); store.add(h.pid, -h.ante).then(b => utEnd(h, b != null ? h.ante : 0)).catch(() => {}); } });
    socket.on('comp.uth', wrapP(async (m, cb) => {
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastUt < 400) return fail(cb, 'One at a time.'); lastUt = t;
      if (act === 'deal') {
        if (ut) return fail(cb, 'Finish this hand first.');
        const ante = betIn(UTH.BETS, m && m.ante); if (!ante) return fail(cb, 'Pick an ante.');
        const trips = +m.trips ? (betIn(UTH.BETS, m.trips) || -1) : 0; if (trips < 0) return fail(cb, 'Pick a Trips bet or none.');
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
    // Pai Gow Poker (idea #78): seven cards each; you split yours into High (5) and Low (2), the dealer sets by the house way
    let lastPg = 0, pg = null;
    const pgView = s => ({ hi: s.hi, lo: s.lo, low: s.low, hiName: PAIGOW.name5(s.hv), loName: PAIGOW.name2(s.lv) });
    const pgEnd = async (h, you) => {
      pg = null; const dl = PAIGOW.houseWay(h.dealer), r = PAIGOW.settle(you, dl, h.bet);
      const bank = await store.add(h.pid, r.back);
      return Object.assign(r, { bet: h.bet, you: pgView(you), dealer: Object.assign(pgView(dl), { seven: h.dealer }), bank });
    };
    socket.on('disconnect', () => { if (pg) { const h = pg; pg = null; if (global.feltStopping) return refundOpen(h.pid, h.bet, 'paigow'); pgEnd(h, PAIGOW.houseWay(h.you)).catch(() => {}); } });
    socket.on('comp.paigow', wrapP(async (m, cb) => {
      const act = String((m && m.act) || ''), t = Date.now();
      if (t - lastPg < 400) return fail(cb, 'One at a time.'); lastPg = t;
      if (act === 'deal') {
        if (pg) return fail(cb, 'Set this hand first.');
        const bet = betIn(PAIGOW.BETS, m.bet); if (!bet) return fail(cb, 'Pick a bet.');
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
    // Pull tabs: the server draws the ticket and pays any win at once; the page tears the tabs open
    let lastPt = 0;
    socket.on('comp.pulltab', wrapP(async (m, cb) => {
      const t = Date.now(); if (t - lastPt < 600) return fail(cb, 'One at a time.'); lastPt = t;
      const price = PULLTAB.PRICES.includes(+(m && m.price)) ? +m.price : 0; if (!price) return fail(cb, 'Pick a ticket.');
      const b0 = await store.add(socket.pid, -price); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const tk = PULLTAB.ticket(price, n => crypto.randomInt(0, n));
      const bank = tk.win ? await store.add(socket.pid, tk.win) : b0;
      if (tk.win - price >= JACKPOT_RL) { const p = await store.get(socket.pid); if (p) jackpot(socket, { name: p.name, game: 'pulltab', what: 'a pull tab', win: tk.win }); }
      cb && cb({ rows: tk.rows, line: tk.line, win: tk.win, price, bank });
    }));
    socket.on('comp.craps', wrapP(async (m, cb) => {
      const p0 = await store.get(socket.pid), st0 = (p0 && p0.stats) || {}, cs = CRAPS.clean(st0.craps);
      if (m && m.peek) return cb && cb({ state: cs, bank: p0.bank });
      if (tooSoon(socket.pid, 'cr', 1100)) return fail(cb, 'The dice are still rolling.');
      const b = {}; let total = 0;
      for (const k of CRAPS.KINDS) {
        const a = Math.round(+((m && m.bets) || {})[k] || 0);
        if (a < 0 || (a > 0 && a < CRAPS.MIN)) return fail(cb, 'Bets start at ' + CRAPS.MIN + '.');
        b[k] = a; total += a;
      }
      { const no = CRAPS.refuse(cs, b); if (no) return fail(cb, no); }
      if (!total && !CRAPS.onTable(cs)) return fail(cb, 'Place a bet first.');
      if (total + CRAPS.onTable(cs) > CRAPS.MAX) return fail(cb, 'The table limit is ' + CRAPS.MAX.toLocaleString('en-US') + ' in bets.');
      let bank = p0.bank;
      if (total) { bank = await store.add(socket.pid, -total); if (bank == null) return fail(cb, 'Not enough chips in your bank.'); }
      for (const k of CRAPS.LINE) cs[k] += b[k];
      const d = [crypto.randomInt(1, 7), crypto.randomInt(1, 7)];
      const one = {}; CRAPS.ONE.forEach(k => { one[k] = b[k]; }); const r = CRAPS.roll(cs, one, d);
      if (r.back) bank = await store.add(socket.pid, r.back);
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { craps: r.st, rolls: (st.rolls || 0) + 1, crBest: Math.max(st.crBest || 0, r.back - total) }); if (p) LIVE.record('craps', p.name, r.back - total); await xpNow(socket.pid, PASS.xp.roll, true); await missionTick(socket.pid, 'cr', 1);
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
    // a public player card: what anyone can see when they click a name (no PIN, no tokens, nothing private)
    socket.on('comp.profile', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = m.id ? await store.get(String(m.id)) : (m.name && NAME_RE.test(String(m.name)) ? await store.byName(String(m.name)) : null);
      if (!p) return fail(cb, 'That player isn’t around anymore.');
      const st = p.stats || {}, me = await store.get(socket.pid), ms = (me && me.stats) || {};
      const onT = await store.onTables(p.id), ps = passOf(st);
      cb && cb({ id: p.id, name: p.name, total: p.bank + onT, since: p.createdAt, hands: st.hands || 0, slots: st.slots || 0, rolls: st.rolls || 0,
        level: SHOP.passLevel(ps.xp || 0, passNow()) + 1, streak: st.streak || 0, invited: st.refCount || 0, darts: st.dartsBest || 0, axe: st.axeBest || 0, arch: st.archBest || 0,
        look: looks.get(p.id) || SHOP.cleanLook(st.look, st.owned, p.id), online: (onlineP.get(p.id) || 0) > 0, at: tableOf(p.id),
        me: p.id === socket.pid, friend: (ms.friends || []).includes(p.id), asked: (st.freq || []).includes(socket.pid), wants: (ms.freq || []).includes(p.id) });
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
        if ((os.blocked || []).includes(me.id)) return fail(cb, 'You can’t send ' + other.name + ' a request.');
        if ((ms.blocked || []).includes(other.id)) return fail(cb, 'Unblock ' + other.name + ' first.');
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
        e = { id: p.id, name: p.name, look: looks.get(p.id) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, p.id), noPranks: !!(p.stats || {}).noPranks, card: (p.stats || {}).card || 0, tro: (p.stats || {}).troOn || null, car: (p.stats || {}).carOn || 0, pet: (p.stats || {}).petOn || 0, title: ((SHOP.TITLES.find(x => x.id === (p.stats || {}).title && SHOP.titlesOf(p.stats).indexOf(x.id) >= 0)) || {}).name || null };
        socket.join('lobby'); if (e.card === 3 && t - (cardSeen.get(p.id) || 0) > 30 * 60e3) { cardSeen.set(p.id, t); io.emit('felt.card', { name: p.name, card: 3, arrive: true }); }
      }
      Object.assign(e, { x: +num(m.x, -90, 90).toFixed(2), y: +num(m.y, 0, 40).toFixed(2), z: +num(m.z, -90, 170).toFixed(2), yaw: +num(m.yaw, -1e3, 1e3).toFixed(3), sit: m.sit ? String(m.sit).slice(0, 20) : null, room: PENT.in(socket.pid, m.room), t, sid: socket.id });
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
        let text = kind === 'wave' ? null : SAYS[m.say];
        // typed messages are the owner's alone (Kason, Dec 17: open typing for everyone could get out of hand)
        if (kind === 'say' && m.text && isAdmin(await store.get(me.id))) text = String(m.text).replace(/\s+/g, ' ').trim().slice(0, 120) || null;
        if (kind === 'say' && !text) return fail(cb, 'Pick something to say.');
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind, text, to: m.to || null });
        return cb && cb({ ok: true });
      }
      if (kind === 'prop') {
        // using the prop in your hand: everyone nearby sees it. Coin flips and dice are rolled here so everyone sees the same result.
        const look = looks.get(me.id) || me.look || {}, id = String(m.id || '');
        if (!id || look.hand !== id || !SHOP.BY[id]) return fail(cb, 'Hold that prop first.');
        if (t - (socket._lpr || 0) < 1400) return fail(cb, 'One at a time.'); socket._lpr = t;
        const rnd = n => crypto.randomInt(n);
        const r = id === 'p_coin' ? [rnd(2)] : id === 'p_dice' ? [1 + rnd(6), 1 + rnd(6)] : [rnd(1e6)];
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'prop', prop: id, r });
        return cb && cb({ ok: true, r });
      }
      if (kind === 'drink') {   // a drink from a bar: everyone nearby sees what it does (the list is DRINKS6 in src/drink6.js)
        const d = String(m.d || ''), cost = d === 'gold' ? 5000 : 0;
        if (!['espresso', 'soda', 'mojito', 'martini', 'cocoa', 'berry', 'lemon', 'gold'].includes(d)) return fail(cb, 'Pick a drink.');
        let bank = null;
        if (cost) { bank = await withP(me.id, async () => { const b = await store.add(me.id, -cost); if (b != null) { const st = ((await store.get(me.id)) || {}).stats || {}; await store.stat(me.id, { spent: (st.spent || 0) + cost }); } return b; }); if (bank == null) return fail(cb, 'Liquid Gold is 5,000 chips.'); }
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'drink', d });
        return cb && cb({ ok: true, bank });
      }
      if (kind === 'cele') {   // a celebration you own (V): everyone nearby sees it
        const look = looks.get(me.id) || me.look || {}, id = String(m.id || '');
        if (!id || look.cele !== id || !SHOP.BY[id]) return fail(cb, 'Pick a celebration in the Boutique first.');
        if (t - (socket._lce || 0) < 3500) return fail(cb, 'One at a time.'); socket._lce = t;
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'cele', cele: id });
        return cb && cb({ ok: true });
      }
      if (kind === 'pranks') {   // let people prank me, or not
        const off = !!m.off; me.noPranks = off; await store.stat(me.id, { noPranks: off });
        return cb && cb(await meOf(me.id));
      }
      if (kind === 'prank') {
        const it = SHOP.BY[String(m.prank || '')]; if (!it || it.slot !== 'prank') return fail(cb, 'Pick a prank.');
        if (t - (socket._lpk || 0) < 1500) return fail(cb, 'Reloading…'); 
        const guest = m.guest ? String(m.guest).slice(0, 24) : null;   // floor guests are drawn on your screen only
        let to = null;
        if (!guest) {
          to = LOBBY.get(String(m.to || ''));
          if (!to || to.id === me.id) return fail(cb, 'They walked away.');
          if (to.sit) return fail(cb, 'They’re playing right now. Catch them on the floor.');
          if (Math.hypot(to.x - me.x, to.z - me.z) > 11 || Math.abs((to.y || 0) - (me.y || 0)) > 2.5) return fail(cb, 'Get closer first.');
          if (to.noPranks) return fail(cb, to.name + ' turned pranks off.');
          if (t - (to.prankedAt || 0) < 3000) return fail(cb, 'Give ' + to.name + ' a second!');
        }
        const p = await store.get(me.id), st = (p && p.stats) || {}, ammo = SHOP.ammoOf(st);
        if (!(ammo[it.id] > 0)) return fail(cb, 'You’re out of ' + it.name.toLowerCase() + '.');
        socket._lpk = t; ammo[it.id]--; await store.stat(me.id, { ammo, pranks: (st.pranks || 0) + 1 });
        if (to) to.prankedAt = t;
        // floor guests only live on the thrower's screen, so only real-player hits go out to everyone
        if (to) io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'prank', prank: it.id, to: to.id, toName: to.name });
        return cb && cb({ ok: true, ammo });
      }
      if (kind === 'give') {
        const to = LOBBY.get(String(m.to || '')), amt = Math.round(+m.amount || 0);
        if (!to || to.id === me.id) return fail(cb, 'They walked away.');
        // the owner (Kason, Dec 17) can give any amount with no daily cap, from farther away, and to players on the same
        // network (school wifi); everyone else keeps the limits below
        const owner = isAdmin(await store.get(me.id));
        if (Math.hypot(to.x - me.x, to.z - me.z) > (owner ? 16 : 6) || Math.abs((to.y || 0) - (me.y || 0)) > (owner ? 3 : 2)) return fail(cb, 'Walk up to them first.');
        if (!(amt >= 10 && (owner || amt <= 100000))) return fail(cb, 'Gifts are 10 to 100,000 chips.');
        { const tp = await store.get(to.id); if ((((tp && tp.stats) || {}).blocked || []).includes(me.id)) return fail(cb, 'They aren’t taking gifts right now.'); }
        // fair play: gifts come from chips you won, from an account that has really played, to someone on another device
        const res = await withP(me.id, async () => {
          const p = await store.get(me.id), st = (p && p.stats) || {}, day = Math.floor(t / 86400000), g = st.giftDay === day ? (st.giftOut || 0) : 0;
          if (!p) return 'signed_out';
          if (!owner && (t - (p.createdAt || 0) < GIFT_MIN_AGE || (st.hands || 0) < GIFT_MIN_HANDS)) return 'You can give chips once your account is a day old and you’ve played ' + GIFT_MIN_HANDS + ' hands.';
          const same = await sameDevice(me.id, to.id);
          if (!owner && (same.strong || same.ip)) return 'You can’t give chips to an account on the same device or network.';
          if (!owner && g + amt > GIFT_DAY_OUT) return 'You can give up to ' + GIFT_DAY_OUT.toLocaleString('en-US') + ' chips a day.';
          if (!owner && p.bank - amt < STARTER_GIFT_FLOOR) return 'You can only give chips you’ve won (keep at least ' + STARTER_GIFT_FLOOR.toLocaleString('en-US') + ' in your bank).';
          const ok = await (async () => {   // (not under their lock: two people gifting each other at once must not wait on each other)
            const q = await store.get(to.id), qs = (q && q.stats) || {}, gi = qs.giftInDay === day ? (qs.giftIn || 0) : 0;
            if (!q) return 'They walked away.';
            if (!owner && gi + amt > GIFT_DAY_IN) return to.name + ' can’t take more gifts today.';
            const b = await store.add(me.id, -amt); if (b == null) return 'Not enough chips in your bank.';
            const b2 = await store.add(to.id, amt);
            await store.stat(to.id, { giftInDay: day, giftIn: gi + amt });
            return { b, b2 };
          })();
          if (typeof ok === 'string') return ok;
          await store.stat(me.id, { giftDay: day, giftOut: g + amt });
          return ok;
        });
        if (typeof res === 'string') return fail(cb, res);
        const b = res.b, b2 = res.b2;
        io.to('p:' + to.id).emit('comp.bank', { bank: b2, note: me.name + ' gave you ' + amt.toLocaleString('en-US') + ' chips!' });
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'give', text: '+' + amt.toLocaleString('en-US') + ' chips for ' + to.name, to: to.id });
        return cb && cb({ ok: true, bank: b });
      }
      fail(cb, 'Unknown action.');
    }));
    socket.on('lobby.leave', () => { if (socket.pid) { const e = LOBBY.get(socket.pid); if (e && e.sid === socket.id) { LOBBY.delete(socket.pid); PENT.gone(socket.pid); } } });
    socket.on('lobby.watch', () => { socket.join('lobby'); socket.emit('lobby.peers', lobbyList(Date.now())); });
    socket.on('disconnect', () => { if (socket.pid) { const e = LOBBY.get(socket.pid); if (e && e.sid === socket.id) { LOBBY.delete(socket.pid); PENT.gone(socket.pid); } } });
    socket.on('disconnect', () => { if (socket.pid) { const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } });
    socket.on('comp.auth', wrap(async (m, cb) => {
      let p = await auth(m.token, m);
      if (p) return cb && cb(await meOf(p.id));
      // the server lost this account (wiped on restart): bring it back from the device's signed backup
      const x = readSnap(m.snap);
      if (x && Date.now() >= RESET_AT && Number(x.created_at || 0) < RESET_AT && (x.stats || {}).season !== SEASON) {
        if (RESET_MODE === 'all') return fail(cb, 'This account was from before the fresh start. Make a new one.');
        x.bank = require('./store').START_BANK; x.last_spin = 0; x.stats = require('./store').seasonStats(x.stats, SEASON, RESET_MODE);
      }
      if (x && !(await store.get(x.id)) && !gone.has(x.id) && !NAMES.explicitName(x.name)) {
        const r = await store.restore(x);
        if (!r.error) { console.log('restored account', x.name); p = await auth(r.token, m); if (p) return cb && cb(Object.assign({ token: r.token, restored: true }, await meOf(p.id))); }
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
      if (NAMES.badName(name)) return fail(cb, 'Pick a different name. Names have to be clean.');
      if (!/^\d{4,6}$/.test(pin)) return fail(cb, 'Your PIN should be 4 to 6 digits.');
      let ref = m.ref && NAME_RE.test(String(m.ref).trim()) ? await store.byName(String(m.ref).trim()) : null;
      // a code typed by hand that matches nobody: say so instead of quietly dropping it
      if (m.refTyped && String(m.ref || '').trim() && !ref) return fail(cb, 'No player has the invite code “' + String(m.ref).trim().slice(0, 16) + '”. Check the spelling, or leave it empty.');
      // Fair play: new accounts start at 0, and chips can't move between accounts on one device
      // (no gifts, no item gifts, no invite bonus, no shared table), so a second account gains nothing.
      const K = devKeys(socket, m), strong = await store.linked('devs', K.strong);
      const linked = strong.concat((await store.linked('fps', K.weak)).filter(o => !strong.some(x => x.id === o.id)));
      if (ref && (linked.some(o => o.id === ref.id) || strong.length)) ref = null;   // no invite bonus for inviting yourself
      const r = await store.create(name, pin);
      if (r.error) return fail(cb, 'That name is taken. If it’s you, sign in instead.');
      const pid = r.player.id;
      await withP(pid, async () => {
        await store.stat(pid, { stimulus: true, v6: 1, starter: require('./store').NEW_BANK });   // new players start at 0 and earn their first chips
        if (linked.length) { await store.stat(pid, { linked: linked.slice(0, 10).map(o => o.id) }); console.log('comp: linked signup', name, '->', linked.map(o => o.name).join(',')); }
        if (ref && ref.id !== pid) await store.stat(pid, { ref: ref.id });
        await rememberDev(pid, K);
      });
      await auth(r.token, m);
      const note = '';
      cb && cb(Object.assign({ token: r.token, note }, await meOf(pid)));
    }));
    socket.on('comp.login', wrap(async (m, cb) => {
      const name = String(m.name || '').trim(), pin = String(m.pin || '').trim(), k = name.toLowerCase(), t = Date.now();
      const tr = tries.get(k) || { n: 0, t };
      if (t - tr.t > 15 * 60e3) { tr.n = 0; tr.t = t; }
      if (tr.n >= 6) return fail(cb, 'Too many wrong PINs. Try again in 15 minutes.');
      if (k === ADMIN_NAME && !adminPinSet) { const a = await store.byName(name); if (a && isAdmin(a)) return fail(cb, 'This account is locked until its new code is set.'); }
      const r = await store.login(name, pin);
      if (r.error) { tr.n++; tries.set(k, tr); return fail(cb, 'Wrong name or PIN.'); }
      if (bannedNow(r.player.stats)) return fail(cb, 'This account is banned.');
      tries.delete(k);
      await auth(r.token, m); cb && cb(Object.assign({ token: r.token }, await meOf(r.player.id)));
    }));
    // ---------- change your own name or code (Kason, Dec 20) ----------
    // Both need the current code. The account id never changes, so chips, bans, leaderboards, gifts and the modlog stay
    // with the account. The owner account keeps the name Kason (moderator rights follow it) and uses a longer password.
    // A new code signs the account out everywhere else. If Kason later saves a different ADMIN_PIN on Render, that one wins.
    socket.on('comp.account', wrapP(async (m, cb, pid) => {
      const me = await store.get(pid); if (!me) return fail(cb, 'signed_out');
      if (bannedNow(me.stats)) return fail(cb, 'This account is banned.');
      const owner = isAdmin(me), act = String(m.act || ''), cur = String(m.cur || '').trim(), t = Date.now();
      const tr = acctTries.get(pid) || { n: 0, t };
      if (t - tr.t > 15 * 60e3) { tr.n = 0; tr.t = t; }
      if (tr.n >= 5) return fail(cb, 'Too many wrong codes. Try again in 15 minutes.');
      if (!cur) return fail(cb, owner ? 'Type your current password.' : 'Type your current PIN.');
      if (act === 'name') {
        if (owner) return fail(cb, 'The owner account keeps the name Kason.');
        const name = String(m.name || '').trim().replace(/\s+/g, ' ');
        if (!NAME_RE.test(name)) return fail(cb, 'Pick a name with 2 to 16 letters or numbers.');
        if (NAMES.badName(name)) return fail(cb, 'Pick a different name. Names have to be clean.');
        if (NAMES.reservedName(name)) return fail(cb, 'That name is saved for the owner and staff. Pick another one.');
        if (name === me.name) return fail(cb, 'That’s already your name.');
        const last = +((me.stats || {}).renamedAt || 0);
        if (t - last < 24 * 3600e3) return fail(cb, 'You can change your name once a day. Try again ' + new Date(last + 24 * 3600e3).toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: '2-digit' }) + ' (Central).');
        if (!(await store.verifyPin(pid, cur))) { tr.n++; acctTries.set(pid, tr); return fail(cb, 'Your current PIN is wrong.'); }
        acctTries.delete(pid);
        const r = await store.rename(pid, name);
        if (r.error === 'taken') return fail(cb, 'Someone already has that name. Pick another one.');
        if (r.error) return fail(cb, 'Couldn’t change your name. Try again.');
        const old = ((me.stats || {}).oldNames || []).concat({ name: me.name, at: t }).slice(-10);
        await store.stat(pid, { renamedAt: t, oldNames: old });
        const e = LOBBY.get(pid); if (e) e.name = name;
        try { LIVE.forgetName(pid); } catch (er) {}
        console.log('comp: rename', me.name, '->', name); modLog({ by: name, act: 'rename', from: me.name, to: name, toId: pid, ip: ipOf(socket) });
        return cb && cb(Object.assign({ ok: true }, await meOf(pid)));
      }
      if (act === 'pin') {
        const pin = String(m.pin || '').trim();
        if (owner) { if (pin.length < 8 || pin.length > 32) return fail(cb, 'Your new password needs 8 to 32 characters.'); }
        else if (!/^\d{4,6}$/.test(pin)) return fail(cb, 'Your new PIN should be 4 to 6 digits.');
        if (!(await store.verifyPin(pid, cur))) { tr.n++; acctTries.set(pid, tr); return fail(cb, owner ? 'Your current password is wrong.' : 'Your current PIN is wrong.'); }
        acctTries.delete(pid);
        if (pin === cur) return fail(cb, owner ? 'That’s your current password. Pick a new one.' : 'That’s your current PIN. Pick a new one.');
        const tok = await store.changePin(pid, pin);
        // every other device signed in to this account is signed out now
        const room = io.sockets.adapter.rooms.get('p:' + pid);
        for (const sid of [...(room || [])]) {
          if (sid === socket.id) continue;
          const o = io.sockets.sockets.get(sid); if (!o) continue;
          o.emit('comp.banned', { msg: 'Your ' + (owner ? 'password' : 'PIN') + ' was changed, so this device was signed out. Sign in with the new one.' });
          o.leave('p:' + pid); if (o.pid === pid) { const n = (onlineP.get(pid) || 1) - 1; if (n > 0) onlineP.set(pid, n); else onlineP.delete(pid); o.pid = null; }
        }
        console.log('comp: code changed for', me.name); modLog({ by: me.name, act: owner ? 'owner-password-changed' : 'pin-changed', toId: pid, ip: ipOf(socket) });
        return cb && cb(Object.assign({ ok: true, token: tok }, await meOf(pid)));
      }
      return fail(cb, 'Unknown action.');
    }));
    // moderator tools: look up, give/take chips, ban/unban, remove an account, list players online
    socket.on('mod', wrap(async (m, cb) => {
      const me = socket.pid && await store.get(socket.pid); if (!isAdmin(me)) return fail(cb, 'Moderators only.');
      const act = String(m.act || '');
      if (act === 'modlog') { const L = (await store.kvGet('modlog')) || []; return cb && cb({ ok: true, log: L.slice(-200).reverse() }); }
      if (act === 'online') { const out = []; for (const id of onlineP.keys()) { const p = await store.get(id); if (p) out.push({ name: p.name, bank: p.bank, banned: !!(p.stats || {}).banned }); } return cb && cb({ ok: true, list: out }); }
      if (act === 'reports' || act === 'report' || act === 'review') {
        const all = store.bugs ? await store.bugs(200) : [], st = (await store.kvGet('report_status')) || {};
        if (act === 'review') { const id = String(m.id || ''), v = ['approved', 'rejected', 'done', 'new'].includes(m.status) ? m.status : null; if (!id || !v) return fail(cb, 'Pick a report.'); st[id] = { s: v, by: me.name, at: Date.now() }; await store.kvSet('report_status', st); return cb && cb({ ok: true, msg: 'Marked ' + v + '.' }); }
        if (act === 'report') { const r = all.find(x => x.id === String(m.id || '')); return r ? cb && cb({ ok: true, report: Object.assign({}, r, { status: (st[r.id] || {}).s || 'new' }) }) : fail(cb, 'Not found.'); }
        return cb && cb({ ok: true, reports: all.filter(x => x.id).slice(0, 60).map(x => ({ id: x.id, at: x.at, kind: x.kind || 'bug', name: x.name, text: x.text.slice(0, 300), nimg: (x.imgs || []).length, status: (st[x.id] || {}).s || 'new' })) });
      }
      if (act === 'giveall') {   // the owner gifts every signed-in player online right now (Kason, Dec 18)
        const amt = Math.round(Math.abs(+m.amount || 0)); if (!(amt > 0) || amt > 100000) return fail(cb, 'Type an amount from 1 to 100,000.');
        if (Date.now() - (socket._gall || 0) < 10000) return fail(cb, 'Wait a few seconds before the next one.'); socket._gall = Date.now();
        let n = 0;
        for (const id of [...onlineP.keys()]) {
          if (id === me.id) continue;
          const bank = await withP(id, () => store.add(id, amt)).catch(() => null); if (bank == null) continue; n++;
          io.to('p:' + id).emit('comp.bank', { bank, note: me.name + ' gave everyone online ' + amt.toLocaleString('en-US') + ' chips!' });
        }
        io.emit('felt.announce', { name: me.name, text: me.name + ' gave everyone ' + amt.toLocaleString('en-US') + ' chips!', big: true, at: Date.now() });
        console.log('MOD', me.name, 'giveall', amt, 'to', n); modLog({ by: me.name, act: 'giveall', amt, n, ip: ipOf(socket) });
        return cb && cb({ ok: true, msg: 'Gave ' + amt.toLocaleString('en-US') + ' chips to ' + n + ' player' + (n === 1 ? '' : 's') + ' online.' });
      }
      if (act === 'crash11') { const w = GAMES.crashForce(11); console.log('MOD', me.name, 'crash11', w); modLog({ by: me.name, act: 'crash11', ip: ipOf(socket) }); return cb && cb({ ok: true, msg: w === 'now' ? 'This Blast Off round goes to 11x.' : 'The next Blast Off round goes to 11x.' }); }
      if (act === 'banreview') { const r = await banReview(); return cb && cb({ ok: true, review: r }); }   // the Dec 18 ban review, owner's panel
      if (act === 'announce') {   // a typed message from the owner to everyone online (only moderators can type freely)
        const text = String(m.text || '').replace(/\s+/g, ' ').trim().slice(0, 160); if (!text) return fail(cb, 'Type a message first.');
        if (Date.now() - (socket._ann || 0) < 5000) return fail(cb, 'One message every few seconds.'); socket._ann = Date.now();
        console.log('MOD', me.name, 'announce', text); modLog({ by: me.name, act: 'announce', text, ip: ipOf(socket) }); io.emit('felt.announce', { name: me.name, text, at: Date.now() });
        return cb && cb({ ok: true, msg: 'Sent to everyone online.' });
      }
      const nm = String(m.name || '').trim(), p = nm && await store.byName(nm); if (!p) return fail(cb, 'No player called ' + nm + '.');
      const why = String(m.why || '').slice(0, 120);
      console.log('MOD', me.name, act, p.name, m.amount || '', why);
      if (act !== 'look') modLog({ by: me.name, act, to: p.name, toId: p.id, amt: Math.round(Math.abs(+m.amount || 0)) || undefined, why, ip: ipOf(socket) });
      if (act === 'look') return cb && cb({ ok: true, p: { name: p.name, bank: p.bank, onTables: await store.onTables(p.id), banned: !!(p.stats || {}).banned, created: p.createdAt, hands: (p.stats || {}).hands || 0 } });
      if (act === 'give' || act === 'take') {
        const amt = Math.round(Math.abs(+m.amount || 0)); if (!(amt > 0)) return fail(cb, 'Type an amount.');
        if (act === 'give' && amt > 1000000) return fail(cb, 'Moderator gifts are at most 1,000,000 chips.');
        const bank = await withP(p.id, async () => { const q = await store.get(p.id); const d = act === 'give' ? amt : -Math.min(amt, q.bank); return store.add(p.id, d); });
        io.to('p:' + p.id).emit('comp.bank', { bank, note: act === 'give' ? 'A moderator sent you ' + amt.toLocaleString('en-US') + ' chips.' : 'A moderator adjusted your chips.' });
        return cb && cb({ ok: true, msg: p.name + ' now has ' + Number(bank).toLocaleString('en-US') + ' chips.' });
      }
      if (act === 'ban' || act === 'unban') {
        if (isAdmin(p)) return fail(cb, 'You can’t ban a moderator.');
        await withP(p.id, () => store.stat(p.id, { banned: act === 'ban' ? { at: Date.now(), by: me.name, why } : null }));
        if (act === 'ban') { io.to('p:' + p.id).emit('comp.banned', { msg: 'This account is banned.' }); LOBBY.delete && LOBBY.delete(p.id); }
        return cb && cb({ ok: true, msg: p.name + (act === 'ban' ? ' is banned.' : ' can play again.') });
      }
      if (act === 'remove') { if (isAdmin(p)) return fail(cb, 'You can’t remove a moderator.'); await removeAccount(p.id, 'removed by ' + me.name + (why ? ': ' + why : '')); return cb && cb({ ok: true, msg: p.name + ' was removed.' }); }
      fail(cb, 'Unknown.');
    }));
    socket.on('comp.logout', wrap(async (m, cb) => { { const u = getUid(); if (u && modUids.get(u) === socket.pid) modUids.delete(u); } if (socket.pid) { socket.leave('p:' + socket.pid); const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } socket.pid = null; cb && cb({ ok: true }); }));
    socket.on('comp.me', wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); cb && cb(await meOf(socket.pid)); }));
    socket.on('comp.spin', wrapP(async (m, cb) => {
      let x = Math.random() * WHEEL_W.reduce((a, b) => a + b, 0), w = 0;
      while (x >= WHEEL_W[w]) { x -= WHEEL_W[w]; w++; }
      if (m.free) {
        const p = await store.get(socket.pid), st = (p && p.stats) || {};
        if (!(st.freeSpins > 0)) return fail(cb, 'No free spins left.');
        await store.stat(socket.pid, { freeSpins: st.freeSpins - 1 }); await store.add(socket.pid, WHEEL[w]); await xpNow(socket.pid, PASS.xp.wheel, true); await missionTick(socket.pid, 'wheel', 1);
        return cb && cb(Object.assign({ wedge: w, prize: WHEEL[w], wheel: WHEEL, free: true }, await meOf(socket.pid)));
      }
      const bank = await store.spin(socket.pid, WHEEL[w], Date.now(), SPIN_COOLDOWN, BROKE);
      if (bank == null) return fail(cb, 'The wheel is still recharging.');
      await xpNow(socket.pid, PASS.xp.wheel, true); await missionTick(socket.pid, 'wheel', 1);
      // idea #213: every 5th timed spin is a Super Spin that multiplies the wedge 2x to 5x
      const p1 = await store.get(socket.pid), n = (((p1 && p1.stats) || {}).wheelSpins || 0) + 1, sup = n % 5 === 0 ? 2 + crypto.randomInt(0, 4) : 1;
      await store.stat(socket.pid, { wheelSpins: n }); if (sup > 1) await store.add(socket.pid, WHEEL[w] * (sup - 1));
      if (WHEEL[w] * sup >= 1000) { const p = await store.get(socket.pid); if (p) bigWin({ name: p.name, game: 'wheel', what: 'Grand Wheel', win: WHEEL[w] * sup }); }
      cb && cb(Object.assign({ wedge: w, prize: WHEEL[w] * sup, base: WHEEL[w], super: sup, wheel: WHEEL }, await meOf(socket.pid)));
    }));
    socket.on('comp.pass', wrapP(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, ps = passOf(st), PD = passNow();
      if (m.act === 'old') {
        // last season's unclaimed tiers and bonus boxes, all in one go
        const O = oldPassOf(st); if (!O) return fail(cb, 'Nothing left from last season.');
        const got = []; for (let k = 0; k < O.lv; k++) if ((O.o.claimed || []).indexOf(k) < 0) got.push(k);
        await store.stat(pid, { passOld: Object.assign({}, O.o, { done: true }), pass: ps });
        const sum = { chips: 0, spin: 0, box: 0, items: [], dupChips: 0 };
        for (const k of got.concat(O.bonus ? [-1] : [])) {
          const pr = await givePrize(pid, k < 0 ? { box: O.bonus } : O.D.tiers[k]); if (!pr) continue;
          sum.chips += pr.chips || 0; sum.spin += pr.spin || 0; sum.box += pr.box || 0; sum.dupChips += pr.dupChips || 0;
          [pr.item, pr.also].filter(Boolean).forEach(id => { if (!pr.dupChips) sum.items.push(id); });
        }
        return cb && cb(Object.assign({ prize: Object.assign(sum, { multi: got.length + (O.bonus ? 1 : 0) }) }, await meOf(pid)));
      }
      if (m.act === 'claim') {
        const k = m.tier | 0, lv = SHOP.passLevel(ps.xp, PD);
        if (k < 0 || k >= PD.tiers.length) return fail(cb, 'No such tier.');
        if (k >= lv) return fail(cb, 'Reach tier ' + (k + 1) + ' first.');
        if ((ps.claimed || []).indexOf(k) >= 0) return fail(cb, 'Already claimed.');
        ps.claimed = (ps.claimed || []).concat(k); await store.stat(pid, { pass: ps });
        const prize = await givePrize(pid, PD.tiers[k]);
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      if (m.act === 'all') {
        // claim every unlocked tier (and bonus box) in one go; the prizes add up into one reveal
        const lv = SHOP.passLevel(ps.xp, PD), got = [], sum = { chips: 0, spin: 0, box: 0, items: [], dupChips: 0 };
        for (let k = 0; k < lv; k++) if ((ps.claimed || []).indexOf(k) < 0) got.push(k);
        const bonus = Math.max(0, SHOP.passBonus(ps.xp, PD) - (ps.bonus || 0));
        if (!got.length && !bonus) return fail(cb, 'Nothing to claim yet.');
        ps.claimed = (ps.claimed || []).concat(got); ps.bonus = (ps.bonus || 0) + bonus; await store.stat(pid, { pass: ps });
        for (const k of got.concat(bonus ? [-1] : [])) {
          const pr = await givePrize(pid, k < 0 ? { box: bonus } : PD.tiers[k]); if (!pr) continue;
          sum.chips += pr.chips || 0; sum.spin += pr.spin || 0; sum.box += pr.box || 0; sum.dupChips += pr.dupChips || 0;
          [pr.item, pr.also].filter(Boolean).forEach(id => { if (!pr.dupChips) sum.items.push(id); });
        }
        return cb && cb(Object.assign({ prize: Object.assign(sum, { multi: got.length + (bonus ? 1 : 0) }) }, await meOf(pid)));
      }
      if (m.act === 'bonus') {
        const bonus = Math.max(0, SHOP.passBonus(ps.xp, PD) - (ps.bonus || 0)); if (!bonus) return fail(cb, 'Keep earning XP for the next bonus box.');
        ps.bonus = (ps.bonus || 0) + bonus; await store.stat(pid, { pass: ps });
        const prize = await givePrize(pid, { box: bonus });
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      if (m.act === 'reroll') {
        // swap one of today's missions (once a day) for a different one
        const { mis } = missionsOf(pid, st), id = String(m.id || '');
        if (mis.rr) return fail(cb, 'You already swapped a mission today.');
        const i = mis.ids.indexOf(id); if (i < 0 || mis.done.includes(id)) return fail(cb, 'Pick one of today’s open missions.');
        const nu = SHOP.seedPick(pid + '|rr|' + mis.day, misPool(PD, SHOP.MISSIONS), 1, mis.ids)[0]; if (!nu) return fail(cb, 'No other missions today.');
        mis.ids[i] = nu; delete mis.prog[id]; mis.rr = true; await store.stat(pid, { mis });
        return cb && cb(await meOf(pid));
      }
      if (m.act === 'box') {
        if (!(st.boxes > 0)) return fail(cb, 'No lucky boxes left.');
        const boxN = (st.boxN || 0) + 1; await store.stat(pid, { boxes: st.boxes - 1, boxN });
        const prize = await givePrize(pid, luckyPrize(st.owned || [], boxN % 5 === 0));
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      return fail(cb, 'Unknown.');
    }));
    // darts: a free skill game. Three darts a round; the score turns into XP (no chips are bet or won).
    // the wishing well: 100 chips in, one in twelve pays 600 back, one in two hundred is a Lucky Box
    socket.on('comp.wish', wrapP(async (m, cb, pid) => {
      if (tooSoon(pid, 'wish', 1000)) return fail(cb, 'One wish at a time.');
      const paid = await store.add(pid, -100); if (paid == null) return fail(cb, 'You need 100 chips to make a wish.');
      const p = await store.get(pid), st = (p && p.stats) || {}, r = crypto.randomInt(2400), box = r < 12, win = !box && r < 212, upd = { wishes: (st.wishes || 0) + 1 }; if (box) upd.boxes = (st.boxes || 0) + 1; await store.stat(pid, upd);
      const bank = win ? await store.add(pid, 600) : paid; cb && cb({ ok: true, bank, win: win ? 600 : 0, box, boxes: upd.boxes, n: upd.wishes });
    }));
    // the Road: take on the next boss (a lost match can be played again, free)
    socket.on('comp.road', wrapP(async (m, cb, pid) => {
      const p = await store.get(pid), r = ((p && p.stats) || {}).road || {}, i = r.i | 0; if (!p || !ROAD[i]) return fail(cb, 'You beat them all.');
      const o = r.on ? r : { i, w: 0, l: 0, on: 1, t: r.t | 0, f: r.f | 0 }; if (!r.on) await store.stat(pid, { road: o }); cb && cb({ ok: true, road: o });
    }));
    // the chip shower: one claim for each shower, only while it falls or just after
    // thank-you for everyone who played before the big update (accounts made since then carry v6): chips once and a title to keep
    socket.on('comp.early', wrapP(async (m, cb, pid) => {
      const p = await store.get(pid), st = (p && p.stats) || {}; if (!p || st.v6 || st.early) return fail(cb, 'Already yours.');
      await store.stat(pid, Object.assign({ early: 1 }, st.title ? {} : { title: 'early' })); await store.add(pid, EARLY_PAY); cb && cb({ pay: EARLY_PAY, me: await meOf(pid) });
    }));
    socket.on('comp.shower', wrapP(async (m, cb, pid) => {
      const W = SHOWER.at(Date.now()), id = m.id | 0, n = Math.max(0, Math.min(SHOWER.max, m.n | 0));
      if (id !== W.id || Date.now() - W.start > SHOWER.ms + 30000 || Date.now() - W.start < n * 250) return fail(cb, 'That shower is over.');
      const p = await store.get(pid); if (!p || !n) return fail(cb, 'Nothing caught.'); if (((p.stats || {}).shower | 0) >= id) return fail(cb, 'Already counted.');
      await store.stat(pid, { shower: id }); const bank = await store.add(pid, n * SHOWER.pay); addXP(pid, 10, true);
      cb && cb({ ok: true, bank, n, pay: n * SHOWER.pay });
    }));
    // (topNow: today's best at each skill game, seeded every morning by src/games.js DAYTOP)
    socket.on('comp.darts', wrapP(async (m, cb) => {
      if (tooSoon(socket.pid, 'darts', 4000)) return fail(cb, 'Easy, grab your darts first.');
      const game = ['axe', 'archery', 'stacker', 'toss', 'hoops', 'moles', 'air', 'pool', 'dance', 'light', 'roller', 'shoot', 'liar'].includes(m.game) ? m.game : 'darts', key = { darts: 'dartsBest', axe: 'axeBest', archery: 'archBest', stacker: 'stackBest', toss: 'tossBest', hoops: 'hoopBest', moles: 'moleBest', air: 'airBest', pool: 'poolBest', dance: 'danceBest', light: 'lightBest', roller: 'rollBest', shoot: 'shootBest', liar: 'liarBest' }[game];
      const score = Math.max(0, Math.min({ darts: 180, stacker: 250, toss: 500, hoops: 200, moles: 120, air: 90, pool: 240, dance: 300, light: 50, roller: 900, shoot: 1200, liar: 160 }[game] || 30, m.score | 0));
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, best = Math.max(st[key] || 0, score);
      await store.stat(socket.pid, { [key]: best, darts: (st.darts || 0) + 1 }); if (game === 'darts' && p) LIVE.record('darts', p.name, score);
      const xp = game === 'darts' ? Math.min(30, Math.round(score / 6)) + 5 : game === 'stacker' ? Math.min(30, score) + 5 : game === 'toss' || game === 'roller' || game === 'pool' || game === 'shoot' || game === 'liar' ? Math.min(30, Math.round(score / 10)) + 5 : Math.min(30, score) + 5;
      await xpNow(socket.pid, xp); await missionTick(socket.pid, 'skill', 1); await challengeTick(socket.pid, 'skill', 1); await challengeTick(socket.pid, game, score); await roadTick(socket.pid, game, score);
      const beat = await topTick(socket.pid, game, score), cbk = await comebackRound(socket.pid);
      cb && cb(Object.assign({ beat, score, best, xp, newBest: score > (st[key] || 0) }, await meOf(socket.pid), { quest: cbk }));
    }));
    // test-only (env FAIRPLAY_TEST=1, never set on the live server): give yourself spins/boxes/XP to test reward races
    if (process.env.FAIRPLAY_TEST === '1') socket.on('test.grant', wrapP(async (m, cb, pid) => {
      if (m.fast > 0) { await xpNow(pid, m.fast | 0, true); return cb && cb({ ok: true }); }
      const p = await store.get(pid), st = p.stats || {}, ps = passOf(st); ps.xp = (ps.xp || 0) + (m.xp | 0);
      await store.stat(pid, { freeSpins: (st.freeSpins || 0) + (m.freeSpins | 0), boxes: (st.boxes || 0) + (m.boxes | 0), pass: ps }); if (m.chips > 0) await store.add(pid, m.chips | 0); cb && cb({ ok: true });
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
      await store.stat(socket.pid, { pkBest: best, pkRuns: runs }); if (p) LIVE.record('skyrun', p.name, ms);
      await withP(socket.pid, async () => { await challengeTick(socket.pid, 'sky', ms); await missionTick(socket.pid, 'sky', 1); }).catch(e => console.error('ch', e));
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
      // up to 2 pictures (the game screenshot and/or one the player picked), small JPEG/PNG/WebP data URLs only
      const imgs = (Array.isArray(m.imgs) ? m.imgs : []).filter(x => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length < 240000).slice(0, 2);
      const kind = m.kind === 'idea' ? 'idea' : 'bug';
      const rec = { id: require('crypto').randomBytes(5).toString('hex'), at: t, kind, pid: socket.pid || null, name: (p && p.name) || String(m.name || '').slice(0, 24) || null, text, where: String(m.where || '').slice(0, 200), ua: String(socket.handshake.headers['user-agent'] || '').slice(0, 200), imgs };
      console.log(kind === 'idea' ? 'SUGGESTION' : 'BUG REPORT', JSON.stringify(Object.assign({}, rec, { imgs: imgs.length })));
      if (store.bug) await store.bug(rec);
      cb && cb({ ok: true });
    }));
    socket.on('comp.leaders', wrap(async (m, cb) => { cb && cb({ leaders: (await store.leaderboard(60)).filter(x => x.total >= LEAD_MIN).slice(0, 25) }); }));
    socket.on('comp.create', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const uid = getUid(); if (!uid) return fail(cb, 'Not connected.');
      const game = m.game === 'blackjack' ? 'blackjack' : m.game === 'inbetween' ? 'inbetween' : 'poker';
      const k = Math.max(0, Math.min((game === 'poker' ? POKER_STAKES : game === 'inbetween' ? IB_STAKES : BJ_STAKES).length - 1, m.stakes | 0));
      const pv = game === 'poker' && (m.pv === 'omaha' || m.pv === 'sng') ? m.pv : '', fee = SNG_FEES[Math.min(SNG_FEES.length - 1, k)];
      const S = pv === 'sng' ? { smallBlind: 10, bigBlind: 20, minBuy: fee, maxBuy: fee, botStack: FE.SNG.stack, label: FE.fmt(fee) + ' tournament' } : stakesOf(game, k), solo = !!m.solo;
      const settings = Object.assign({ comp: true, solo, stakes: k, startingStack: S.botStack, turnSeconds: 30, autoDeal: true, srvDrive: true,
        botLevel: 'pros', botRebuy: true, rebuys: false, listed: !solo && !!m.listed }, S);
      if (game === 'blackjack') settings.decks = 6; if (pv === 'omaha') settings.omaha = true; if (pv === 'sng') Object.assign(settings, { sngFee: fee, botRebuy: false, turnSeconds: 20 });
      delete settings.botStack; delete settings.label;
      const code = genCode(), now = Date.now();
      const r = FE.freshRoom(game, code, uid, null, settings, now);
      r.seats[0] = null; if (pv === 'sng') r.sng = { fee, n: 0, lvl: -1, out: [], done: false, at: now + (solo ? 2500 : 20000) };
      // the table starts nearly empty (poker and In-Between need one opponent); more players wander over from the floor (server/driver.js)
      const nb = game === 'blackjack' || pv === 'sng' ? 0 : 1;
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
      const k = m.stakes | 0, pv = String(m.pv || '');
      const cands = [];
      for (const [path, d] of docs) {
        if (!/^rooms\/[A-Z0-9]+$/.test(path)) continue;
        const r = d.data;
        if (!r || !isComp(r) || r.settings.solo || !r.settings.listed || r.game !== game || (r.settings.stakes | 0) !== k || pvOf(r) !== pv || (r.sng && r.sng.n)) continue;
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
    // a move at a competitive table (the server runs it; at most 20 a second per connection)
    socket.on('comp.move', (m, cb) => {
      const uid = getUid(); if (!uid || !m) return cb && cb({ error: 'Not connected.' });
      const t = Date.now(); socket._mv = (socket._mv || []).filter(x => t - x < 1000); if (socket._mv.length >= 20) return cb && cb({ error: 'Slow down a little.' }); socket._mv.push(t);
      const code = String(m.code || '').toUpperCase(); if (!/^[A-Z0-9]{3,8}$/.test(code)) return cb && cb({ error: 'invalid_argument' });
      cb && cb(applyMove(code, uid, String(m.mv || ''), m.a));
    });
    socket.on('comp.topup', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const code = String(m.code || '').toUpperCase(), uid = getUid();
      const d = docs.get(roomPath(code)); if (!d || !isComp(d.data)) return fail(cb, 'Not a competitive table.');
      if (own(code).get(uid) !== socket.pid) return fail(cb, 'That isn’t your seat.');
      const r = JSON.parse(JSON.stringify(d.data)), i = FE.findSeatOf(r, uid); if (i < 0) return fail(cb, 'You’re not seated.');
      if (r.sng) return fail(cb, 'No extra chips in a tournament.');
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

  // look-only (Kason, Dec 19): which other accounts share a browser (strong) or a fingerprint on the same network with the
  // moderator account and the accounts that got the Dec 18 gifts. Device keys stay on the server; only names come out,
  // with Device A, B... labels (A = the oldest key that account remembers, the last letter = the most recent).
  async function whoReview() {
    if (!store.allFull) return null;
    const all = await store.allFull(), byKey = new Map(), fpKey = new Map();
    for (const x of all) { const st = x.stats || {}; for (const k of (st.devs || [])) { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(x); } for (const k of (st.fps || [])) { if (!fpKey.has(k)) fpKey.set(k, []); fpKey.get(k).push(x); } }
    const info = x => ({ name: x.name, created: x.createdAt || null, hands: (x.stats || {}).hands || 0, bank: x.bank, banned: !!(x.stats || {}).banned });
    const targets = all.filter(x => ['kason', 'ben ahrendt', 'justin icker', 'charlie 1', 'charlie 2'].includes(String(x.name).toLowerCase()) || /mc ?k|kinl|kenl/i.test(x.name));
    return targets.map(t => {
      const st = t.stats || {}, devs = st.devs || [], out = { target: t.name, created: t.createdAt || null, devices: devs.length, strong: [], fp: [] };
      devs.forEach((k, i) => { for (const o of (byKey.get(k) || [])) if (o.id !== t.id) out.strong.push(Object.assign({ device: String.fromCharCode(65 + i) }, info(o))); });
      const seen = new Set(out.strong.map(o => o.name));
      for (const k of (st.fps || [])) for (const o of (fpKey.get(k) || [])) if (o.id !== t.id && !seen.has(o.name)) { seen.add(o.name); out.fp.push(info(o)); }
      out.fp = out.fp.slice(0, 40); out.strong = out.strong.slice(0, 80); return out;
    });
  }
  // the ban review as data, for /ban-review (index.js checks the key first)
  async function banReview() {
    const rev = (await store.kvGet('ban_review_1218')) || { lifted: [] };
    const still = (store.bannedAll ? await store.bannedAll() : []).map(x => ({ name: x.name, at: x.ban.at, by: x.ban.by || '', why: x.ban.why || '' })).sort((a, b) => b.at - a.at);
    const owner = await store.byName('Kason'), dayStart = LIFT_FROM;
    const signIns = owner && store.tokenTimes ? (await store.tokenTimes(owner.id)).filter(t => t >= dayStart) : [];
    const day = Math.floor(Date.now() / 86400000), ost = (owner && owner.stats) || {};
    const gifts = { utcDay: day, ownerGiftDay: ost.giftDay || null, ownerGiftOut: ost.giftOut || 0, ownerTips: { day: ost.begGiftDay || null, chips: ost.begGift || 0 },
      receivedDec18: store.giftsInDay ? await store.giftsInDay(20805) : [], receivedDec19: store.giftsInDay ? await store.giftsInDay(20806) : [], tipsDec18: store.tipsInDay ? await store.tipsInDay(20805) : [], tipsDec19: store.tipsInDay ? await store.tipsInDay(20806) : [] };
    const c2 = await store.byName('charlie 2');
    const security = { signoutDone: await store.kvGet('signout_done'), adminPinSet: !!(await store.kvGet('admin_pin_v')), charlieFix: await store.kvGet('fix_dec19_charlie'), secondPass: await store.kvGet('fix_dec19_b'), thirdPass: await store.kvGet('fix_dec19_c'),
      charlieBank: c2 ? c2.bank : null, who: await whoReview(), leaders: (await store.leaderboard(5)).map(x => ({ name: x.name, total: x.total })), fourthPass: await store.kvGet('fix_dec19_d'), economy: await store.kvGet('econ_div10_done'), economyX5: await store.kvGet('econ_x5_done'), fifthPass: await store.kvGet('fix_dec19_e'), sixthPass: await store.kvGet('fix_dec19_f'),
      watch: await Promise.all(['charlie 1', 'charlie 2', 'Ben Ahrendt', 'justin icker'].map(async nm => { const p = await store.byName(nm); if (!p) return { name: nm, missing: true }; const st = p.stats || {};
        return { name: p.name, bank: p.bank, held: st.held || 0, vault: st.vault || null, stocks: st.stocks || null, giftIn: st.giftIn || 0, giftInDay: st.giftInDay || null, giftOut: st.giftOut || 0, giftDay: st.giftDay || null,
          begRecv: st.begRecv || 0, begRecvDay: st.begRecvDay || null, linked: st.linked || null, created: p.createdAt, hands: st.hands || 0, banned: !!st.banned, out: st.out || 0, in: st.in || 0 }; })), modlog: ((await store.kvGet('modlog')) || []).slice(-200) };
    return { lifted: rev.lifted, doneAt: rev.doneAt || null, stillBanned: still, ownerSignInsToday: signIns, ownerBank: owner ? owner.bank : null, gifts, security, storage: store.kind };
  }
  return { banReview, isModUid, mailCsv: () => MAIL.csv(), redact, newDevCookie, cookieDev, lightning, LT_K, LT_M, check, after, closing, attach, lookOf, onlineCount: () => onlineP.size, rlWins, RL_RED, REF_HANDS, IB_STAKES, slotPay, SLOT_SYM, SLOT_W, SLOT_W_LUCKY, luckyAt, bugImg: async (id, n) => { const r = (store.bugs ? await store.bugs(500) : []).find(x => x.id === id); return r && (r.imgs || [])[n | 0]; }, bugs: async n => { const st = (await store.kvGet('report_status')) || {}; return (store.bugs ? await store.bugs(n) : []).map(x => Object.assign({}, x, { imgs: (x.imgs || []).length, status: (st[x.id] || {}).s || 'new' })); }, stakesOf, POKER_STAKES, BJ_STAKES, WHEEL, isComp };
};
