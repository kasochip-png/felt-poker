// Saved chips for competitive mode. Uses Postgres (Neon) when DATABASE_URL is set,
// otherwise a local JSON file (fine for development; on Render's free plan that file is wiped on restart).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const START_BANK = 10000;   // season resets refill to this
// new accounts start at 0 (Kason, Dec 16): you earn your first chips from daily challenges, the comeback quest,
// golden chips and the Grand Wheel, so a fresh account is never worth making just for its chips
const NEW_BANK = Math.max(0, +(process.env.NEW_BANK || 0));

function hashPin(pin, salt) {
  salt = salt || crypto.randomBytes(12).toString('hex');
  const h = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return salt + ':' + h;
}
function checkPin(pin, stored) {
  const [salt, h] = String(stored || '').split(':');
  if (!salt || !h) return false;
  const h2 = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(h2, 'hex'));
}
const newId = () => 'p_' + crypto.randomBytes(9).toString('base64url');
const newToken = () => crypto.randomBytes(24).toString('base64url');
// chips parked in the Chip Bank vault or in stocks (server/markets.js keeps stats.held up to date)
const heldOf = p => Math.max(0, +((p && p.stats && p.stats.held) || 0));
const keyOf = name => String(name).trim().toLowerCase();
const pub = p => p && ({ id: p.id, name: p.name, bank: Number(p.bank), lastSpin: Number(p.last_spin || 0), createdAt: Number(p.created_at || 0), stats: p.stats || {} });

/* ---------------- Postgres ---------------- */
// Season reset (Monday grand update): which saved stats survive. Game counters go, cosmetics/friends/invites stay.
const GAME_STATS = ['in', 'out', 'tables', 'slots', 'slotBest', 'spins', 'rlBest', 'craps', 'rolls', 'crBest', 'pass', 'freeSpins', 'boxes', 'darts', 'dartsBest', 'axeBest', 'archBest', 'rollBest', 'pkBest', 'pkRuns', 'stackBest', 'tossBest', 'hoopBest', 'moleBest', 'airBest', 'poolBest', 'danceBest', 'sngWins', 'sngPlayed', 'lightBest', 'vault', 'stocks', 'held', 'ordEsc', 'sbOpen'];
function seasonStats(st, season, mode) {
  const o = Object.assign({}, st || {});
  GAME_STATS.forEach(k => delete o[k]);
  if (mode === 'outfits') { delete o.look; o.owned = (o.owned || []).filter(id => /^b_(ruby|plat|diamond)$/.test(id)); delete o.spent; }
  o.season = season; return o;
}
function pgStore(url) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: url, ssl: /sslmode=disable|@localhost|host=\/tmp/.test(url) ? false : { rejectUnauthorized: false }, max: 4, idleTimeoutMillis: 20000 });
  const q = (s, a) => pool.query(s, a);
  return {
    kind: 'postgres',
    async init() {
      await q(`create table if not exists felt_players(id text primary key, name text not null, name_key text unique not null, pin_hash text not null,
        bank bigint not null default 0, created_at bigint not null, last_spin bigint not null default 0, stats jsonb not null default '{}'::jsonb)`);
      await q(`create table if not exists felt_tokens(token text primary key, player_id text not null, created_at bigint not null)`);
      await q(`create table if not exists felt_kv(k text primary key, v jsonb not null)`);
      await q(`create table if not exists felt_escrow(code text not null, uid text not null, player_id text not null, amount bigint not null, at bigint not null, primary key(code, uid))`);
      await q(`create table if not exists felt_bugs(id bigserial primary key, at bigint not null, data jsonb not null)`);
      await q(`create table if not exists felt_mail(email_key text primary key, email text not null, name text not null default '', at bigint not null)`);
      await q(`create table if not exists felt_kv(k text primary key, v jsonb not null)`);
    },
    // small shared values (the slots megapot)
    async kvGet(k) { const r = await q('select v from felt_kv where k=$1', [k]); return r.rows[0] ? r.rows[0].v : null; },
    async kvSet(k, v) { await q('insert into felt_kv(k, v) values($1, $2::jsonb) on conflict (k) do update set v = excluded.v', [k, JSON.stringify(v)]); },
    async bug(rec) { await q('insert into felt_bugs(at,data) values($1,$2)', [rec.at, rec]); },
    async bugs(n) { const r = await q('select data from felt_bugs order by id desc limit $1', [n]); return r.rows.map(x => x.data); },
    // "if FELT moves" email list: email, display name, signup time only
    async mailAdd(k, email, name, at) { await q('insert into felt_mail(email_key,email,name,at) values($1,$2,$3,$4) on conflict (email_key) do update set email=excluded.email, name=excluded.name', [k, email, name || '', at]); },
    async mailDel(k) { await q('delete from felt_mail where email_key=$1', [k]); },
    async mailHas(k) { const r = await q('select 1 from felt_mail where email_key=$1', [k]); return r.rows.length > 0; },
    async mailCount() { const r = await q('select count(*)::int n from felt_mail'); return r.rows[0].n; },
    async mailAll() { const r = await q('select email, name, at from felt_mail order by at'); return r.rows.map(x => ({ email: x.email, name: x.name, at: Number(x.at) })); },
    async create(name, pin) {
      const id = newId(), t = Date.now();
      try {
        const r = await q('insert into felt_players(id,name,name_key,pin_hash,bank,created_at) values($1,$2,$3,$4,$5,$6) returning *', [id, name, keyOf(name), hashPin(pin), NEW_BANK, t]);
        const tok = newToken(); await q('insert into felt_tokens values($1,$2,$3)', [tok, id, t]);
        return { player: pub(r.rows[0]), token: tok };
      } catch (e) { if (e.code === '23505') return { error: 'taken' }; throw e; }
    },
    async login(name, pin) {
      const r = await q('select * from felt_players where name_key=$1', [keyOf(name)]);
      const p = r.rows[0]; if (!p || !checkPin(pin, p.pin_hash)) return { error: 'bad' };
      const tok = newToken(); await q('insert into felt_tokens values($1,$2,$3)', [tok, p.id, Date.now()]);
      return { player: pub(p), token: tok };
    },
    async byToken(tok) {
      const r = await q('select p.* from felt_tokens t join felt_players p on p.id=t.player_id where t.token=$1', [String(tok)]);
      return pub(r.rows[0]);
    },
    async get(id) { const r = await q('select * from felt_players where id=$1', [id]); return pub(r.rows[0]); },
    async raw(id) { const r = await q('select * from felt_players where id=$1', [id]); return r.rows[0] || null; },
    async restore(x) {
      const t = Date.now();
      try { await q('insert into felt_players(id,name,name_key,pin_hash,bank,created_at,last_spin,stats) values($1,$2,$3,$4,$5,$6,$7,$8)', [x.id, x.name, keyOf(x.name), x.pin_hash, Math.max(0, Math.round(x.bank)), x.created_at || t, x.last_spin || 0, JSON.stringify(x.stats || {})]); }
      catch (e) { if (e.code === '23505') return { error: 'taken' }; throw e; }
      const tok = newToken(); await q('insert into felt_tokens values($1,$2,$3)', [tok, x.id, t]); return { token: tok };
    },
    async names(prefix, n) { const r = await q("select name from felt_players where name_key like $1 order by name_key limit $2", [keyOf(prefix).replace(/[%_\\]/g, '') + '%', n]); return r.rows.map(x => x.name); },
    async byName(name) { const r = await q('select * from felt_players where name_key=$1', [keyOf(name)]); return pub(r.rows[0]); },
    // security: new sign-in code for one account (signs that account out everywhere), and sign every account out
    async setPin(id, pin) { await q('update felt_players set pin_hash=$2 where id=$1', [id, hashPin(pin)]); await q('delete from felt_tokens where player_id=$1', [id]); },
    // players change their own name or code (Dec 20). The account id never changes, so chips, bans, leaderboards and records stay with it.
    async verifyPin(id, pin) { const r = await q('select pin_hash from felt_players where id=$1', [id]); return !!r.rows[0] && checkPin(pin, r.rows[0].pin_hash); },
    async rename(id, name) {
      try { const r = await q('update felt_players set name=$2, name_key=$3 where id=$1 returning *', [id, name, keyOf(name)]); return r.rows[0] ? { player: pub(r.rows[0]) } : { error: 'gone' }; }
      catch (e) { if (e.code === '23505') return { error: 'taken' }; throw e; }
    },
    // new code: every saved sign-in for this account is dropped, and the device that changed it gets a fresh one
    async changePin(id, pin) { await this.setPin(id, pin); const tok = newToken(); await q('insert into felt_tokens values($1,$2,$3)', [tok, id, Date.now()]); return tok; },
    async signOutAll() { const r = await q('delete from felt_tokens'); return r.rowCount; },
    // every account with a ban on it (stats.banned set and not null), for the ban review (Dec 18)
    async bannedAll() { const r = await q("select id, name, stats->'banned' b from felt_players where stats ? 'banned' and jsonb_typeof(stats->'banned') = 'object'"); return r.rows.map(x => ({ id: x.id, name: x.name, ban: x.b })); },
    // who has received floor gifts on a given UTC day (name and total in), for the ban review (Dec 18)
    async tipsInDay(day) { const r = await q("select name, (stats->>'begRecv')::bigint n from felt_players where stats->>'begRecvDay' = $1 order by 2 desc limit 300", [String(day)]); return r.rows.map(x => ({ name: x.name, chips: Number(x.n || 0) })); },
    // the economy rebalance (Dec 19): every account's bank and stats, and an atomic write that runs only once per account
    async allFull() { const r = await q('select id, name, bank, stats from felt_players'); return r.rows.map(x => ({ id: x.id, name: x.name, bank: Number(x.bank), stats: x.stats || {} })); },
    async econSet5(id, bank, patch) { const r = await q("update felt_players set bank=$2, stats = stats || $3::jsonb where id=$1 and not (stats ? 'econ5')", [id, bank, JSON.stringify(patch)]); return r.rowCount; },
    async econSet(id, bank, patch) { const r = await q("update felt_players set bank=$2, stats = stats || $3::jsonb where id=$1 and not (stats ? 'econ10')", [id, bank, JSON.stringify(patch)]); return r.rowCount; },
    async giftsInDay(day) { const r = await q("select name, (stats->>'giftIn')::bigint n from felt_players where stats->>'giftInDay' = $1 order by 2 desc limit 300", [String(day)]); return r.rows.map(x => ({ name: x.name, chips: Number(x.n || 0) })); },
    // sign-in times for one account (one row per sign-in token)
    async tokenTimes(id) { const r = await q('select created_at from felt_tokens where player_id=$1 order by created_at desc limit 200', [id]); return r.rows.map(x => Number(x.created_at)); },
    async all() { const r = await q('select id, name, created_at from felt_players'); return r.rows.map(x => ({ id: x.id, name: x.name, createdAt: Number(x.created_at || 0) })); },
    async remove(id) { await q('delete from felt_tokens where player_id=$1', [id]); await q('delete from felt_escrow where player_id=$1', [id]); await q('delete from felt_players where id=$1', [id]); },
    // add (or take, if negative) chips; never lets the bank go below zero. Returns the new bank, or null if not enough.
    async add(id, delta) {
      const r = await q('update felt_players set bank=bank+$2 where id=$1 and bank+$2>=0 returning bank', [id, Math.round(delta)]);
      return r.rows[0] ? Number(r.rows[0].bank) : null;
    },
    async spin(id, prize, now, cooldownMs, brokeLimit) {
      // only one spin per cooldown, unless the player is broke (bank + chips on tables below the limit)
      const r = await q(`update felt_players p set bank=bank+$2, last_spin=$3 where id=$1 and ($3 - last_spin >= $4 or
        bank + coalesce((select sum(amount) from felt_escrow e where e.player_id=p.id),0) + coalesce((p.stats->>'held')::bigint,0) < $5) returning bank`, [id, prize, now, cooldownMs, brokeLimit]);
      return r.rows[0] ? Number(r.rows[0].bank) : null;
    },
    async stat(id, patch) { await q(`update felt_players set stats = stats || $2::jsonb where id=$1`, [id, JSON.stringify(patch)]); },
    // players whose saved device keys (stats.devs) or device+network keys (stats.fps) share any of these
    async linked(field, keys) {
      if (!keys.length) return [];
      const r = await q(`select * from felt_players where coalesce(stats->$1, '[]'::jsonb) ?| $2::text[] limit 50`, [field, keys]);
      return r.rows.map(pub);
    },
    async escrowSet(code, uid, pid, amount) {
      await q('insert into felt_escrow values($1,$2,$3,$4,$5) on conflict(code,uid) do update set amount=$4, player_id=$3, at=$5', [code, uid, pid, Math.round(amount), Date.now()]);
    },
    async escrowDel(code, uid) { await q('delete from felt_escrow where code=$1 and uid=$2', [code, uid]); },
    async escrowAll() { const r = await q('select * from felt_escrow'); return r.rows.map(x => ({ code: x.code, uid: x.uid, playerId: x.player_id, amount: Number(x.amount) })); },
    async onTables(id) { const r = await q('select coalesce(sum(amount),0) s from felt_escrow where player_id=$1', [id]); return Number(r.rows[0].s); },
    async resetSeason(season, before, mode) {
      if (mode === 'all') {
        const r = await q('delete from felt_players where created_at < $1 returning id', [before]);
        await q('delete from felt_tokens where player_id not in (select id from felt_players)');
        await q('delete from felt_escrow'); return r.rowCount;
      }
      const r = await q("select id, stats from felt_players where created_at < $1 and coalesce(stats->>'season','') <> $2", [before, season]);
      for (const x of r.rows) await q('update felt_players set bank=$2, last_spin=0, stats=$3 where id=$1', [x.id, START_BANK, JSON.stringify(seasonStats(x.stats, season, mode))]);
      await q('delete from felt_escrow'); return r.rows.length;
    },
    async kvGet(k) { const r = await q('select v from felt_kv where k=$1', [k]); return r.rows[0] ? r.rows[0].v : null; },
    async kvSet(k, v) { await q('insert into felt_kv values($1,$2) on conflict(k) do update set v=$2', [k, JSON.stringify(v)]); },
    // fastest (smallest) saved stat, e.g. Sky Run best times
    async statTop(key, n) {
      const r = await q(`select id, name, (stats->>$1)::bigint v from felt_players where (stats->>$1) is not null and (stats->>$1)::bigint > 0 and not (stats ? 'banned' and jsonb_typeof(stats->'banned') = 'object') order by v asc limit $2`, [key, n]);
      return r.rows.map(x => ({ id: x.id, name: x.name, v: Number(x.v) }));
    },
    async leaderboard(n) {
      const r = await q(`select p.id, p.name, p.bank + coalesce((p.stats->>'held')::bigint,0) + coalesce(sum(e.amount),0) total from felt_players p left join felt_escrow e on e.player_id=p.id
        where not (p.stats ? 'banned' and jsonb_typeof(p.stats->'banned') = 'object')
        group by p.id order by total desc limit $1`, [n]);
      return r.rows.map(x => ({ id: x.id, name: x.name, total: Number(x.total) }));
    }
  };
}

/* ---------------- JSON file (dev / fallback) ---------------- */
function fileStore(file) {
  let D = { players: {}, tokens: {}, escrow: {} };
  try { D = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
  let t = null;
  const save = () => { clearTimeout(t); t = setTimeout(() => { try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(D)); } catch (e) { console.error('store save', e.message); } }, 300); };
  const ek = (c, u) => c + '|' + u;
  const onT = id => Object.values(D.escrow).filter(e => e.playerId === id).reduce((a, e) => a + e.amount, 0);
  return {
    kind: 'file',
    async init() {},
    async kvGet(k) { return (D.kv || {})[k] == null ? null : D.kv[k]; },
    async kvSet(k, v) { D.kv = D.kv || {}; D.kv[k] = v; save(); },
    async bug(rec) { (D.bugs = D.bugs || []).push(rec); if (D.bugs.length > 500) D.bugs.splice(0, D.bugs.length - 500); save(); },
    async bugs(n) { return (D.bugs || []).slice(-n).reverse(); },
    async mailAdd(k, email, name, at) { D.mail = D.mail || {}; const o = D.mail[k]; D.mail[k] = { email, name: name || '', at: o ? o.at : at }; save(); },
    async mailDel(k) { if (D.mail && D.mail[k]) { delete D.mail[k]; save(); } },
    async mailHas(k) { return !!(D.mail && D.mail[k]); },
    async mailCount() { return Object.keys(D.mail || {}).length; },
    async mailAll() { return Object.values(D.mail || {}).sort((a, b) => a.at - b.at).map(x => ({ email: x.email, name: x.name, at: x.at })); },
    async create(name, pin) {
      if (Object.values(D.players).some(p => p.name_key === keyOf(name))) return { error: 'taken' };
      const p = { id: newId(), name, name_key: keyOf(name), pin_hash: hashPin(pin), bank: NEW_BANK, created_at: Date.now(), last_spin: 0, stats: {} };
      D.players[p.id] = p; const tok = newToken(); D.tokens[tok] = p.id; save();
      return { player: pub(p), token: tok };
    },
    async login(name, pin) {
      const p = Object.values(D.players).find(x => x.name_key === keyOf(name));
      if (!p || !checkPin(pin, p.pin_hash)) return { error: 'bad' };
      const tok = newToken(); D.tokens[tok] = p.id; save(); return { player: pub(p), token: tok };
    },
    async byToken(tok) { return pub(D.players[D.tokens[String(tok)]]); },
    async get(id) { return pub(D.players[id]); },
    async raw(id) { return D.players[id] || null; },
    async restore(x) {
      if (D.players[x.id] || Object.values(D.players).some(p => p.name_key === keyOf(x.name))) return { error: 'taken' };
      D.players[x.id] = { id: x.id, name: x.name, name_key: keyOf(x.name), pin_hash: x.pin_hash, bank: Math.max(0, Math.round(x.bank)), created_at: x.created_at || Date.now(), last_spin: x.last_spin || 0, stats: x.stats || {} };
      const tok = newToken(); D.tokens[tok] = x.id; save(); return { token: tok };
    },
    async names(prefix, n) { const k = keyOf(prefix); return Object.values(D.players).filter(p => p.name_key.startsWith(k)).sort((a, b) => a.name_key < b.name_key ? -1 : 1).slice(0, n).map(p => p.name); },
    async byName(name) { return pub(Object.values(D.players).find(x => x.name_key === keyOf(name))); },
    async setPin(id, pin) { const p = D.players[id]; if (!p) return; p.pin_hash = hashPin(pin); for (const t of Object.keys(D.tokens)) if (D.tokens[t] === id) delete D.tokens[t]; save(); },
    async verifyPin(id, pin) { const p = D.players[id]; return !!p && checkPin(pin, p.pin_hash); },
    async rename(id, name) {
      const p = D.players[id]; if (!p) return { error: 'gone' };
      if (Object.values(D.players).some(x => x.id !== id && x.name_key === keyOf(name))) return { error: 'taken' };
      p.name = name; p.name_key = keyOf(name); save(); return { player: pub(p) };
    },
    async changePin(id, pin) { await this.setPin(id, pin); const tok = newToken(); D.tokens[tok] = id; save(); return tok; },
    async signOutAll() { const n = Object.keys(D.tokens).length; D.tokens = {}; save(); return n; },
    async bannedAll() { return Object.values(D.players).filter(x => x.stats && x.stats.banned && typeof x.stats.banned === 'object').map(x => ({ id: x.id, name: x.name, ban: x.stats.banned })); },
    async allFull() { return Object.values(D.players).map(x => ({ id: x.id, name: x.name, bank: Number(x.bank), stats: x.stats || {} })); },
    async econSet5(id, bank, patch) { const p = D.players[id]; if (!p || (p.stats || {}).econ5) return 0; p.bank = bank; p.stats = Object.assign({}, p.stats, patch); save(); return 1; },
    async econSet(id, bank, patch) { const p = D.players[id]; if (!p || (p.stats || {}).econ10) return 0; p.bank = bank; p.stats = Object.assign({}, p.stats, patch); save(); return 1; },
    async tipsInDay(day) { return Object.values(D.players).filter(x => x.stats && x.stats.begRecvDay === day).map(x => ({ name: x.name, chips: x.stats.begRecv || 0 })); },
    async giftsInDay(day) { return Object.values(D.players).filter(x => x.stats && x.stats.giftInDay === day).map(x => ({ name: x.name, chips: x.stats.giftIn || 0 })); },
    async tokenTimes() { return []; },
    async all() { return Object.values(D.players).map(x => ({ id: x.id, name: x.name, createdAt: Number(x.created_at || 0) })); },
    async remove(id) { delete D.players[id]; for (const t of Object.keys(D.tokens)) if (D.tokens[t] === id) delete D.tokens[t]; save(); },
    async add(id, delta) { const p = D.players[id]; if (!p || p.bank + delta < 0) return null; p.bank += Math.round(delta); save(); return p.bank; },
    async spin(id, prize, now, cd, broke) {
      const p = D.players[id]; if (!p) return null;
      if (now - p.last_spin < cd && p.bank + onT(id) + heldOf(p) >= broke) return null;
      p.bank += prize; p.last_spin = now; save(); return p.bank;
    },
    async stat(id, patch) { const p = D.players[id]; if (p) { p.stats = Object.assign({}, p.stats, patch); save(); } },
    async linked(field, keys) { return Object.values(D.players).filter(p => ((p.stats || {})[field] || []).some(k => keys.includes(k))).slice(0, 50).map(pub); },
    async escrowSet(code, uid, pid, amount) { D.escrow[ek(code, uid)] = { code, uid, playerId: pid, amount: Math.round(amount) }; save(); },
    async escrowDel(code, uid) { delete D.escrow[ek(code, uid)]; save(); },
    async escrowAll() { return Object.values(D.escrow); },
    async onTables(id) { return onT(id); },
    async resetSeason(season, before, mode) {
      let n = 0;
      for (const p of Object.values(D.players)) {
        if (Number(p.created_at || 0) >= before || (p.stats || {}).season === season) continue;
        n++;
        if (mode === 'all') { delete D.players[p.id]; continue; }
        p.bank = START_BANK; p.last_spin = 0; p.stats = seasonStats(p.stats, season, mode);
      }
      if (mode === 'all') for (const t of Object.keys(D.tokens)) if (!D.players[D.tokens[t]]) delete D.tokens[t];
      D.escrow = {}; save(); return n;
    },
    async kvGet(k) { return (D.kv || {})[k] || null; },
    async kvSet(k, v) { D.kv = D.kv || {}; D.kv[k] = JSON.parse(JSON.stringify(v)); save(); },
    async statTop(key, n) {
      return Object.values(D.players).filter(p => p.stats && p.stats[key] > 0 && !(p.stats.banned && typeof p.stats.banned === 'object')).map(p => ({ id: p.id, name: p.name, v: p.stats[key] })).sort((a, b) => a.v - b.v).slice(0, n);
    },
    async leaderboard(n) {
      return Object.values(D.players).filter(p => !(p.stats && p.stats.banned && typeof p.stats.banned === 'object')).map(p => ({ id: p.id, name: p.name, total: p.bank + onT(p.id) + heldOf(p) })).sort((a, b) => b.total - a.total).slice(0, n);
    }
  };
}

module.exports = function makeStore() {
  const url = process.env.DATABASE_URL;
  if (url) return pgStore(url);
  return fileStore(process.env.BANK_FILE || path.join(__dirname, '..', 'data', 'bank.json'));
};
module.exports.START_BANK = START_BANK;
module.exports.NEW_BANK = NEW_BANK;
module.exports.seasonStats = seasonStats;
