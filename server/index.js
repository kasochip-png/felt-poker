// FELT web server: serves the game and a tiny realtime document store over Socket.IO.
// The game logic runs in the browser (same engine as the Claude artifact); the server keeps
// room documents in memory, pushes changes to everyone watching, and hands out short write locks.
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const compression = require('compression');

const PORT = process.env.PORT || 3000;
const app = express();
app.disable('x-powered-by');
app.use(compression());
const moved = require('./moved.js'); moved.attach(app);   // the page itself lives at playfelt.onrender.com/online/
// The page and game code always revalidate (cheap 304s), so an update reaches everyone on the next load.
// Versioned files (?v=...) and the 3D library can be cached for a long time.
// fair play: a signed per-browser cookie, so the server can tell when one device makes lots of accounts
app.use((req, res, next) => {
  if ((req.path === '/' || req.path.endsWith('.html')) && COMP && !COMP.cookieDev(req.headers.cookie))
    res.append('Set-Cookie', 'fdv=' + COMP.newDevCookie() + '; Path=/; Max-Age=63072000; HttpOnly; SameSite=Lax' + (req.secure || req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''));
  next();
});
app.use(express.static(path.join(__dirname, '..', 'public'), { index: 'index.html', setHeaders(res, file) {
  if (/[\\/]vendor[\\/]|[\\/]img[\\/]/.test(file)) res.setHeader('Cache-Control', 'public, max-age=604800');
  else if (/[\\/]casino\.js$/.test(file) && res.req && res.req.query && res.req.query.v) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');   // URL carries the content hash
  else if (/[\\/]sw\.js$/.test(file)) res.setHeader('Cache-Control', 'no-cache');
  else res.setHeader('Cache-Control', 'no-cache');
} }));

const docs = new Map();      // path -> {data, at}
const leases = new Map();    // path -> {holder, exp}
const profiles = new Map();  // uid -> {id, name, color}
const stats = { started: Date.now(), connects: 0, writes: 0, peak: 0 };
let COMP = null;   // competitive mode (saved chips); set up below once pushDoc exists

app.get('/api/tables', (req, res) => {
  const t = Date.now(), out = [];
  for (const [k, v] of docs) {
    if (!ROOM.test(k)) continue;
    const r = v.data; if (!r || !r.settings || !r.settings.listed) continue;
    if (t - v.at > 15 * 60e3) continue;
    const here = children(k + '/presence').filter(p => p.data && t - (p.data.at || 0) < 90e3).length;
    if (!here) continue;
    const seats = r.seats || [];
    if (!seats.some(x => x && !x.bot)) continue;   // nobody real at the table
    const host = profiles.get(r.hostId);
    out.push({ code: r.code, game: r.game, phase: r.phase, host: host ? host.name : '', humans: seats.filter(x => x && !x.bot).length, bots: seats.filter(x => x && x.bot).length,
      open: seats.filter(x => !x).length, sb: r.settings.smallBlind, bb: r.settings.bigBlind, minBet: r.settings.minBet, maxBet: r.settings.maxBet, rebuys: r.settings.rebuys !== false, watching: here,
      comp: !!r.settings.comp, minBuy: r.settings.minBuy, maxBuy: r.settings.maxBuy, stakes: r.settings.stakes | 0, solo: !!r.settings.solo, pv: r.sng ? 'sng' : r.settings.omaha ? 'omaha' : '', on: r.sng ? !!r.sng.n : undefined,
      people: seats.filter(x => x && !x.bot).map(x => { const pr = profiles.get(x.id); return { name: pr ? pr.name : 'Player', look: COMP && COMP.lookOf(r.code, x.id), mod: (COMP && COMP.isModUid(x.id)) || undefined }; }) });
  }
  out.sort((a, b) => b.humans - a.humans || b.watching - a.watching);
  res.set('Cache-Control', 'no-store').json({ tables: out.slice(0, 40), online: io.engine.clientsCount, players: COMP ? COMP.onlineCount() : 0 });
});
app.get('/healthz', (req, res) => res.json({ ok: true }));
// bug reports from the in-game "Report a bug" form. Only works when ADMIN_KEY is set on the server: /bugs?key=ADMIN_KEY
app.get('/bugs', async (req, res) => {
  const want = process.env.ADMIN_KEY, got = String(req.query.key || '');
  const ok = want && got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok || !COMP) return res.status(404).send('Not found');
  try { res.set('Cache-Control', 'no-store').json(await COMP.bugs(Math.min(500, +req.query.n || 100))); } catch (e) { res.status(500).send('error'); }
});
// a screenshot attached to a report: /bugs/img?key=ADMIN_KEY&id=REPORT_ID&n=0
app.get('/bugs/img', async (req, res) => {
  const want = process.env.ADMIN_KEY, got = String(req.query.key || '');
  const ok = want && got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok || !COMP) return res.status(404).send('Not found');
  try { const d = await COMP.bugImg(String(req.query.id || ''), +req.query.n || 0); const m = d && /^data:(image\/[a-z]+);base64,(.*)$/.exec(d); if (!m) return res.status(404).send('Not found'); res.set('Content-Type', m[1]).send(Buffer.from(m[2], 'base64')); } catch (e) { res.status(500).send('error'); }
});
// the "if FELT moves" email list as a spreadsheet: /signups.csv?key=ADMIN_KEY (404 unless ADMIN_KEY is set)
app.get('/signups.csv', async (req, res) => {
  const want = process.env.ADMIN_KEY, got = String(req.query.key || '');
  const ok = want && got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok || !COMP) return res.status(404).send('Not found');
  try { res.set({ 'Cache-Control': 'no-store', 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="felt-emails.csv"' }).send(await COMP.mailCsv()); } catch (e) { res.status(500).send('error'); }
});
// ban review for the owner (Dec 18): /ban-review?key=... The key itself is not in the code, only its SHA-256.
app.get('/ban-review', async (req, res) => {
  const want = '251775f46743a5d1cdc23d7f2cc916ff3b707b69bcfa6ade9dfe5125c72ec73e';
  const got = require('crypto').createHash('sha256').update(String(req.query.key || '')).digest('hex');
  if (!COMP || !require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want))) return res.status(404).send('Not found');
  try { res.set('Cache-Control', 'no-store').json(await COMP.banReview()); } catch (e) { res.status(500).send('error'); }
});
app.get('/stats', (req, res) => {
  const rooms = [...docs.keys()].filter(k => /^rooms\/[A-Z0-9]+$/.test(k)).length;
  res.json({ online: io.engine.clientsCount, peak: stats.peak, rooms, connects: stats.connects, writes: stats.writes, upMinutes: Math.round((Date.now() - stats.started) / 60000) });
});

const server = http.createServer(app);
// Build id: changes on every deploy, so open games know to reload themselves
const BUILD = (() => { try { const h = require('crypto').createHash('sha1'); for (const f of ['index.html', 'casino.js']) h.update(require('fs').readFileSync(path.join(__dirname, '..', 'public', f))); return h.digest('hex').slice(0, 10); } catch (e) { return String(Date.now()); } })();
const io = new Server(server, { perMessageDeflate: { threshold: 600, serverMaxWindowBits: 13, zlibDeflateOptions: { level: 6, memLevel: 7 } }, pingInterval: 20000, pingTimeout: 25000, cors: moved.cors, maxHttpBufferSize: 640 * 1024 });

// Only these paths may be read or written.
const ROOM = /^rooms\/[A-Z0-9]{3,8}$/;
const PRES_COL = /^rooms\/[A-Z0-9]{3,8}\/presence$/;
const PRES = /^rooms\/[A-Z0-9]{3,8}\/presence\/[A-Za-z0-9_-]{4,64}$/;
const LOCK = /^locks\/[A-Z0-9]{3,8}$/;
const okDoc = p => typeof p === 'string' && (ROOM.test(p) || PRES.test(p));
const okCol = p => typeof p === 'string' && PRES_COL.test(p);
const okId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(id);
const MAX_DOC = 200 * 1024;

function children(col) {
  const pre = col + '/', out = [];
  for (const [k, v] of docs) if (k.startsWith(pre) && k.indexOf('/', pre.length) < 0) out.push({ path: k, data: v.data });
  return out;
}
// what this connection may see of a doc (competitive tables hide other players' cards and the deck)
const view = (p, data, uid) => (COMP && data && ROOM.test(p) && COMP.isComp(data)) ? COMP.redact(data, uid) : data;
function pushDoc(p) {
  const data = docs.has(p) ? docs.get(p).data : null;
  if (data && ROOM.test(p) && COMP && COMP.isComp(data)) {
    const ids = io.sockets.adapter.rooms.get('d:' + p);
    if (ids) for (const id of ids) { const sk = io.sockets.sockets.get(id); if (sk) sk.emit('doc', { path: p, data: COMP.redact(data, sk.data.uid) }); }
  } else io.to('d:' + p).emit('doc', { path: p, data });
  const col = p.slice(0, p.lastIndexOf('/'));
  if (okCol(col)) io.to('c:' + col).emit('col', { path: col, docs: children(col) });
}

COMP = require('./comp.js')({ io, docs, pushDoc, store: require('./store.js')(), profiles });
require('./driver.js')({ docs, pushDoc, COMP, children });

io.on('connection', socket => {
  socket.emit('ver', BUILD);
  const LAG = +process.env.LAG_MS || 0;
  if (LAG) { const on0 = socket.on.bind(socket); socket.on = (ev, fn) => on0(ev, (...a) => setTimeout(() => fn(...a.map(x => typeof x === 'function' ? (...r) => setTimeout(() => x(...r), LAG / 2) : x)), LAG / 2)); }
  stats.connects++; stats.peak = Math.max(stats.peak, io.engine.clientsCount);
  let uid = null;
  const presence = new Set();
  socket.on('hello', (m, cb) => {
    if (!m || !okId(m.id)) return cb && cb({ error: 'bad id' });
    uid = m.id; socket.data.uid = uid;
    const name = String(m.name || '').replace(/[\u0000-\u001f⁣<>]/g, '').trim().slice(0, 20) || 'Player';
    profiles.set(uid, { id: uid, name, avatarUrl: '', color: '' });
    cb && cb({ ok: true });
  });
  COMP.attach(socket, () => uid);
  socket.on('profiles', (ids, cb) => {
    const o = {};
    (Array.isArray(ids) ? ids.slice(0, 50) : []).forEach(id => { const p = profiles.get(id); o[id] = p || { id, name: '', avatarUrl: '', color: '' }; if (COMP && COMP.isModUid(id)) o[id] = Object.assign({}, o[id], { mod: true }); });
    cb && cb(o);
  });
  socket.on('get', (p, cb) => { if (!okDoc(p)) return cb && cb({ error: 'invalid_argument' }); cb && cb({ data: view(p, docs.has(p) ? docs.get(p).data : null, uid) }); });
  socket.on('set', (m, cb) => {
    if (!uid || !m || !okDoc(m.path)) return cb && cb({ error: 'invalid_argument' });
    if (PRES.test(m.path) && !m.path.endsWith('/' + uid)) return cb && cb({ error: 'invalid_argument' });
    let s;
    try { s = JSON.stringify(m.data); } catch (e) { return cb && cb({ error: 'invalid_argument' }); }
    if (!s || s.length > MAX_DOC) return cb && cb({ error: 'invalid_argument' });
    const prevSet = docs.has(m.path) ? docs.get(m.path).data : null, nextSet = JSON.parse(s);
    if (ROOM.test(m.path) && (COMP.isComp(prevSet) || COMP.isComp(nextSet))) return cb && cb({ error: 'invalid_argument', message: 'Competitive tables can only change through moves.' });
    docs.set(m.path, { data: nextSet, at: Date.now() });
    if (PRES.test(m.path)) presence.add(m.path);
    stats.writes++;
    pushDoc(m.path);
    cb && cb({ ok: true });
  });
  // compare-and-set: one round trip, no locks. Succeeds only if the stored rev is still the one the client built on.
  socket.on('cas', (m, cb) => {
    if (!uid || !m || !ROOM.test(m.path)) return cb && cb({ error: 'invalid_argument' });
    const curD = docs.has(m.path) ? docs.get(m.path).data : null, curRev = curD ? (curD.rev || 0) : 0;
    // competitive tables only change through server-run moves (comp.move), so nobody can write chips or cards
    if (COMP.isComp(curD) || (m.data && COMP.isComp(m.data))) return cb && cb({ error: 'refused', message: 'Competitive tables only change through moves.', data: view(m.path, curD, uid) });
    if ((curD ? curRev : -1) !== m.expect) return cb && cb({ conflict: true, data: view(m.path, curD, uid) });
    let s;
    try { s = JSON.stringify(m.data); } catch (e) { return cb && cb({ error: 'invalid_argument' }); }
    if (!s || s.length > MAX_DOC) return cb && cb({ error: 'invalid_argument' });
    const nextCas = JSON.parse(s), bad = COMP.check(m.path, curD, nextCas);
    if (bad) { console.log('comp refused', m.path, bad); return cb && cb({ error: 'refused', message: bad, data: view(m.path, curD, uid) }); }
    docs.set(m.path, { data: nextCas, at: Date.now() });
    if (process.env.DEBUG_ROOMS) console.log('W', uid.slice(0, 5), m.path, nextCas.rev, nextCas.handNumber, nextCas.phase, nextCas.pot, JSON.stringify((nextCas.seats || []).map(x => x && (x.bot ? 'b' : 'h') + x.stack + (x.allIn ? 'A' : '') + (x.folded ? 'F' : ''))));
    COMP.after(m.path, curD, nextCas);
    stats.writes++;
    cb && cb({ ok: true });   // ack first so the writer knows its move landed before the broadcast arrives
    pushDoc(m.path);
  });
  socket.on('del', (p, cb) => {
    if (!uid || !okDoc(p)) return cb && cb({ error: 'invalid_argument' });
    if (PRES.test(p) && !p.endsWith('/' + uid)) return cb && cb({ error: 'invalid_argument' });
    if (ROOM.test(p) && docs.has(p) && COMP.isComp(docs.get(p).data)) return cb && cb({ error: 'invalid_argument' });   // competitive tables close on their own
    if (ROOM.test(p) && docs.has(p)) COMP.closing(p.slice(6), docs.get(p).data);
    docs.delete(p); presence.delete(p); pushDoc(p);
    cb && cb({ ok: true });
  });
  socket.on('acquire', (m, cb) => {
    if (!uid || !m || !LOCK.test(m.path)) return cb && cb({ error: 'invalid_argument' });
    const t = Date.now(), l = leases.get(m.path), ttl = Math.min(5000, Math.max(200, +m.ttlMs || 1000));
    if (!l || l.exp < t || l.holder === m.holder) {
      leases.set(m.path, { holder: String(m.holder).slice(0, 100), exp: t + ttl });
      return cb && cb({ acquired: true, expiresAt: new Date(t + ttl).toISOString() });
    }
    cb && cb({ acquired: false, expiresAt: new Date(l.exp).toISOString() });
  });
  socket.on('sub', p => {
    if (okDoc(p)) { socket.join('d:' + p); socket.emit('doc', { path: p, data: view(p, docs.has(p) ? docs.get(p).data : null, uid) }); }
    else if (okCol(p)) { socket.join('c:' + p); socket.emit('col', { path: p, docs: children(p) }); }
  });
  socket.on('rtt', (x, cb) => { if (typeof cb === 'function') cb(Date.now()); });   // round-trip probe for the ping readout
  socket.on('unsub', p => { if (typeof p === 'string') { socket.leave('d:' + p); socket.leave('c:' + p); } });
  socket.on('disconnect', () => {
    // drop this tab's presence right away so bots/driver hand-off happens fast
    for (const p of presence) { docs.delete(p); pushDoc(p); }
  });
});

// Housekeeping: forget rooms idle for 6 hours, stale presence after 2 minutes.
setInterval(() => {
  const t = Date.now();
  for (const [k, v] of docs) {
    if (ROOM.test(k) && t - v.at > 6 * 3600e3) { COMP.closing(k.slice(6), v.data); docs.delete(k); pushDoc(k); }
    else if (ROOM.test(k) && !COMP.isComp(v.data) && !children(k + '/presence').some(p => p.data && t - (p.data.at || 0) < 90e3) &&
      ((!(v.data.seats || []).some(x => x && !x.bot) && t - v.at > 60e3) || t - v.at > 20 * 60e3)) {
      // casual table with nobody watching: bots-only for a minute, or idle 20 minutes -> close it
      docs.delete(k); pushDoc(k);
      for (const pk of [...docs.keys()]) if (pk.startsWith(k + '/')) docs.delete(pk);
    }
    else if (ROOM.test(k) && COMP.isComp(v.data) && t - v.at > 90e3 && !children(k + '/presence').some(p => p.data && t - (p.data.at || 0) < 90e3)) {
      // nobody is watching this competitive table any more: close it and send every chip home
      COMP.closing(k.slice(6), v.data); docs.delete(k); pushDoc(k);
    }
    else if (PRES.test(k) && t - v.at > 120e3) { docs.delete(k); pushDoc(k); }
  }
  for (const [k, l] of leases) if (l.exp < t - 60e3) leases.delete(k);
}, 30e3).unref();

// Deploys stop the server with SIGTERM. Nobody may lose chips to a restart (Kason, Dec 18): every module that holds bets in
// memory registers a refund in global.feltStop; then every socket is disconnected so the house games settle open hands
// (their 'disconnect' handlers), and only then does the process exit. Table chips are escrowed and come back on boot.
global.feltStop = global.feltStop || [];
let stopping = false;
async function feltShutdown(sig) {
  if (stopping) return; stopping = true; global.feltStopping = true; console.log('shutdown (' + sig + '): refunding open bets');
  const jobs = global.feltStop.map(f => Promise.resolve().then(f).catch(e => console.error('stop hook', e)));
  try { io.emit('felt.restart', { at: Date.now() }); io.disconnectSockets(true); } catch (e) { console.error('stop sockets', e); }
  await Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 8000))]);
  await new Promise(r => setTimeout(r, 1500));   // let disconnect handlers finish their bank writes
  console.log('shutdown done'); process.exit(0);
}
process.once('SIGTERM', () => feltShutdown('SIGTERM'));
process.once('SIGINT', () => feltShutdown('SIGINT'));
server.listen(PORT, () => console.log('FELT listening on ' + PORT));
module.exports = { server, io, docs };
