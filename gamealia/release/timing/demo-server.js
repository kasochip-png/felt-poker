(function(){
/* The FELT demo: the real game server, running inside the page instead of on a machine.
   These small stand-ins give server/*.js the few Node pieces it uses, so the demo plays by exactly the same rules and odds.
   Saves live in this browser only (localStorage). Built by demo/build.js. */
var global = globalThis, RND = new Uint32Array(1024), RND_AT = 1024;
var process = { env: { PORT: 0, NEW_BANK: '100000', FIRST_NIGHT: globalThis.FELT_SOLO ? '1' : '', BANK_FILE: '/bank.json', SPORTS_REAL: '0', FELT_DEMO: '1', TIP_MIN_AGE_MS: '0', AUC_CALL_MS: '15000', GOAL_TARGET: '40' }, once: function(){}, on: function(){}, exit: function(){}, uptime: function(){ return performance.now() / 1000; }, memoryUsage: function(){ return { rss: 0, heapUsed: 0 }; }, nextTick: function(f){ queueMicrotask(f); } };

// Node timers have .unref(); browser ones are plain numbers
var FELT_PENDING = new Map(), FELT_T = { st: globalThis.setTimeout.bind(globalThis), si: globalThis.setInterval.bind(globalThis), ct: globalThis.clearTimeout.bind(globalThis), ci: globalThis.clearInterval.bind(globalThis) };
function feltTimer(id){ var o = Object(id); o.unref = o.ref = function(){ return o; }; o.hasRef = function(){ return true; }; return o; }
function setTimeout(f, ms){ var a = [].slice.call(arguments, 2), id = FELT_T.st(function(){ FELT_PENDING.delete(id); f.apply(null, a); }, ms); if(!(ms > 1000)) FELT_PENDING.set(id, f); return feltTimer(id); }
function setInterval(f, ms){ var a = [].slice.call(arguments, 2); return feltTimer(FELT_T.si(function(){ f.apply(null, a); }, ms)); }
function clearTimeout(t){ if(t == null) return; FELT_PENDING.delete(+t); FELT_T.ct(+t); }
function clearInterval(t){ if(t != null) FELT_T.ci(+t); }
function setImmediate(f){ return setTimeout(f, 0); }

class Buffer extends Uint8Array {
  static from(x, enc){
    if(typeof x !== 'string') return new Buffer(x);
    if(enc === 'hex') return new Buffer((x.match(/../g) || []).map(function(h){ return parseInt(h, 16); }));
    if(enc === 'base64' || enc === 'base64url'){ var b = atob(x.replace(/-/g, '+').replace(/_/g, '/')); return new Buffer(Array.from(b, function(c){ return c.charCodeAt(0); })); }
    return new Buffer(new TextEncoder().encode(x));
  }
  static byteLength(s){ return new TextEncoder().encode(String(s)).length; }
  toString(enc){
    if(enc === 'hex') return Array.from(this, function(b){ return ('0' + b.toString(16)).slice(-2); }).join('');
    if(enc === 'base64' || enc === 'base64url'){ var s = btoa(String.fromCharCode.apply(null, this)); return enc === 'base64' ? s : s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    return new TextDecoder().decode(this);
  }
}
var FELT_SHIM = (function(){
  // SHA-256 (sync; the browser's own is async)
  var K = [], H0 = []; (function(){ var n = 2, c = 0; while(c < 64){ var p = true; for(var i = 2; i * i <= n; i++) if(n % i === 0){ p = false; break; } if(p){ if(c < 8) H0.push((Math.pow(n, 1/2) % 1) * 4294967296 | 0); K.push((Math.pow(n, 1/3) % 1) * 4294967296 | 0); c++; } n++; } })();
  function sha(m){
    var l = m.length, n = ((l + 8 >> 6) + 1) * 64, b = new Uint8Array(n), h = H0.slice(), w = new Int32Array(64); b.set(m); b[l] = 128; var dv = new DataView(b.buffer); dv.setUint32(n - 8, Math.floor(l / 536870912)); dv.setUint32(n - 4, (l * 8) >>> 0);
    for(var o = 0; o < n; o += 64){ for(var i = 0; i < 64; i++){ if(i < 16) w[i] = dv.getInt32(o + i * 4); else { var x = w[i-15], y = w[i-2]; w[i] = (w[i-16] + ((x>>>7|x<<25)^(x>>>18|x<<14)^(x>>>3)) + w[i-7] + ((y>>>17|y<<15)^(y>>>19|y<<13)^(y>>>10))) | 0; } }
      var a = h[0], B = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], q = h[7];
      for(i = 0; i < 64; i++){ var t1 = (q + ((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7)) + ((e&f)^(~e&g)) + K[i] + w[i]) | 0, t2 = (((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10)) + ((a&B)^(a&c)^(B&c))) | 0; q = g; g = f; f = e; e = (d + t1) | 0; d = c; c = B; B = a; a = (t1 + t2) | 0; }
      [a,B,c,d,e,f,g,q].forEach(function(v, k){ h[k] = (h[k] + v) | 0; }); }
    var out = new Buffer(32), od = new DataView(out.buffer); h.forEach(function(v, k){ od.setInt32(k * 4, v); }); return out;
  }
  var bytes = function(x){ return typeof x === 'string' ? Buffer.from(x) : new Uint8Array(x); };
  var cat = function(a, b){ var o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
  function hasher(fin){ var d = new Uint8Array(0); return { update: function(x){ d = cat(d, bytes(x)); return this; }, digest: function(enc){ var r = fin(d); return enc ? r.toString(enc) : r; } }; }
  function hmac(key, d){ var k = bytes(key); if(k.length > 64) k = sha(k); var i = new Uint8Array(64).fill(0x36), o = new Uint8Array(64).fill(0x5c); k.forEach(function(v, n){ i[n] ^= v; o[n] ^= v; }); return sha(cat(o, sha(cat(i, d)))); }
  var rb = function(n){ var b = new Buffer(n); globalThis.crypto.getRandomValues(b); return b; };
  var crypto = {
    randomBytes: rb,
    randomInt: function(a, b){ if(typeof b !== 'number'){ b = a; a = 0; } var r = b - a; if(!(r > 0)) throw new RangeError('randomInt'); var lim = Math.floor(9007199254740992 / r) * r, v; do { if(RND_AT >= RND.length){ globalThis.crypto.getRandomValues(RND); RND_AT = 0; } v = (RND[RND_AT] & 0x1fffff) * 4294967296 + RND[RND_AT + 1]; RND_AT += 2; } while(v >= lim); return a + v % r; },   // the same random numbers, fetched 512 at a time
    randomUUID: function(){ return globalThis.crypto.randomUUID(); },
    createHash: function(){ return hasher(sha); }, createHmac: function(_, key){ return hasher(function(d){ return hmac(key, d); }); },
    scryptSync: function(p, s){ return hmac(s, bytes(p)); },   // only guards a made-up guest on their own computer
    timingSafeEqual: function(a, b){ if(a.length !== b.length) throw new RangeError('length'); var x = 0; a.forEach(function(v, i){ x |= v ^ b[i]; }); return x === 0; }
  };
  var fs = {
    readFileSync: function(f){ var v = localStorage.getItem('felt.demo:' + f); if(v == null) throw new Error('ENOENT'); return v; },
    writeFileSync: function(f, d){ localStorage.setItem('felt.demo:' + f, d); }, mkdirSync: function(){}, existsSync: function(f){ return localStorage.getItem('felt.demo:' + f) != null; }
  };
  var path = { join: function(){ return [].slice.call(arguments).join('/').replace(/\/+/g, '/'); }, dirname: function(p){ return p.replace(/\/[^/]*$/, '') || '/'; } };
  var routes = {};
  var app = { disable: function(){}, use: function(){}, get: function(p, f){ routes[p] = f; } };
  function express(){ return app; } express.static = function(){ return null; };
  // the page asks for /api/... : answer from here
  var realFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = function(u, o){
    var p = String(u && u.url || u), q = p.split('?')[0], f = routes[q]; if(!f) return realFetch(u, o);
    return new Promise(function(res){ var code = 200, r = { set: function(){ return r; }, status: function(c){ code = c; return r; }, send: function(b){ res(new Response(b, { status: code })); }, json: function(b){ res(new Response(JSON.stringify(b), { status: code, headers: { 'Content-Type': 'application/json' } })); } }; f({ query: {}, headers: {}, path: q }, r); });
  };
  // socket.io, both ends in one page. Messages are copied, like on a wire, so neither side can touch the other's data.
  var copy = function(x){ return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); };
  var chan = new MessageChannel(), queue = []; chan.port1.onmessage = function(){ var f = queue.shift(); if(f) try { f(); } catch(e){ console.error(e); } };
  var later = function(f){ queue.push(f); chan.port2.postMessage(0); };
  var server = null;
  function Server(){
    var on = {}, rooms = new Map(), sockets = new Map(), io = server = {
      engine: { get clientsCount(){ return sockets.size; } }, sockets: { sockets: sockets, adapter: { rooms: rooms } },
      on: function(ev, f){ on[ev] = f; }, emit: function(){ var a = arguments; sockets.forEach(function(s){ s.emit.apply(s, a); }); }, disconnectSockets: function(){ sockets.forEach(function(s){ s.disconnect(); }); }
    };
    var to = function(names, not){ var t = { to: function(r){ return to(names.concat(r), not); }, except: function(r){ return to(names, (not || []).concat(r)); }, emit: function(){ var a = arguments, ids = new Set(); names.forEach(function(r){ (rooms.get(r) || []).forEach(function(i){ ids.add(i); }); }); (not || []).forEach(function(r){ ids.delete(r); (rooms.get(r) || []).forEach(function(i){ ids.delete(i); }); }); ids.forEach(function(i){ var s = sockets.get(i); if(s) s.emit.apply(s, a); }); } }; t.in = t.to; t.volatile = t; return t; };
    io.to = io.in = function(r){ return to([].concat(r)); }; io.except = function(r){ return to([...sockets.keys()], [].concat(r)); };
    io._connect = function(client){
      var h = {}, uses = [], id = rb(9).toString('base64url'), s = { id: id, data: {}, connected: true, rooms: new Set([id]), handshake: { address: '127.0.0.1', headers: { 'user-agent': navigator.userAgent, cookie: '' }, query: {}, auth: {} },
        on: function(ev, f){ (h[ev] = h[ev] || []).push(f); return s; }, once: function(ev, f){ return s.on(ev, f); }, use: function(f){ uses.push(f); },
        off: function(ev, f){ h[ev] = (h[ev] || []).filter(function(x){ return x !== f; }); }, removeListener: function(ev, f){ s.off(ev, f); },
        emit: function(ev){ var a = [].slice.call(arguments, 1).map(copy); if(s.connected) later(function(){ client._recv(ev, a); }); return true; },
        join: function(r){ [].concat(r).forEach(function(x){ s.rooms.add(x); if(!rooms.has(x)) rooms.set(x, new Set()); rooms.get(x).add(id); }); }, leave: function(r){ s.rooms.delete(r); var m = rooms.get(r); if(m){ m.delete(id); if(!m.size) rooms.delete(r); } },
        to: function(r){ return to([].concat(r), [id]); }, disconnect: function(){ if(!s.connected) return; s.connected = false; (h.disconnect || []).forEach(function(f){ f('server'); }); [...s.rooms].forEach(s.leave); sockets.delete(id); },
        _in: function(ev, a){ if(!s.connected) return; var pk = [ev].concat(a), i = 0; (function next(e){ if(e) return; var u = uses[i++]; if(u) return u(pk, next); (h[pk[0]] || []).slice().forEach(function(f){ f.apply(s, pk.slice(1)); }); })(); } };
      s.volatile = s; s.setMaxListeners = function(){ return s; }; s.broadcast = to([...sockets.keys()], [id]); sockets.set(id, s); s.join(id); on.connection && on.connection(s); return s;
    };
    return io;
  }
    globalThis.io = function(){
    var h = {}, srv = null, c = { connected: false, on: function(ev, f){ (h[ev] = h[ev] || []).push(f); if(ev === 'connect' && c.connected) later(f); return c; }, off: function(ev, f){ h[ev] = (h[ev] || []).filter(function(x){ return x !== f; }); }, connect: function(){},
      emit: function(ev){ var a = [].slice.call(arguments, 1).map(function(x){ return typeof x === 'function' ? function(){ var r = [].slice.call(arguments).map(copy); later(function(){ x.apply(null, r); }); } : copy(x); }); later(function(){ srv && srv._in(ev, a); }); return c; },
      _recv: function(ev, a){ (h[ev] || []).slice().forEach(function(f){ f.apply(c, a); }); } };
    c.volatile = c; c.io = { on: function(){}, engine: {} };
    later(function(){ srv = server._connect(c); c.connected = true; c.id = srv.id; c._recv('connect', []); }); return c;
  };
  globalThis.addEventListener('pagehide', function(){   // closing the page refunds open bets and saves, like a server restart does
    try { (globalThis.feltStop || []).forEach(function(f){ Promise.resolve().then(f).catch(function(){}); }); server.disconnectSockets(); } catch(e){}
    var n = 0; (function tick(){ if(n++ < 60) return Promise.resolve().then(tick); FELT_PENDING.forEach(function(f, id){ if(/writeFileSync/.test(String(f))) f(); }); })();
  });
  return { fs: fs, path: path, crypto: crypto, http: { createServer: function(){ return { listen: function(p, f){ f && f(); } }; } }, express: express, 'socket.io': { Server: Server }, compression: function(){ return null; } };
})();

var FELT_MODS = {
"server/index.js": function(module, exports, require, __dirname){
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const compression = require('compression');

const PORT = process.env.PORT || 3000;
const app = express();
app.disable('x-powered-by');
app.use(compression());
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
      comp: !!r.settings.comp, minBuy: r.settings.minBuy, maxBuy: r.settings.maxBuy, stakes: r.settings.stakes | 0, solo: !!r.settings.solo,
      people: seats.filter(x => x && !x.bot).map(x => { const pr = profiles.get(x.id); return { name: pr ? pr.name : 'Player', look: COMP && COMP.lookOf(r.code, x.id), mod: (COMP && COMP.isModUid(x.id)) || undefined }; }) });
  }
  out.sort((a, b) => b.humans - a.humans || b.watching - a.watching);
  res.set('Cache-Control', 'no-store').json({ tables: out.slice(0, 40), online: io.engine.clientsCount, players: COMP ? COMP.onlineCount() : 0 });
});
app.get('/healthz', (req, res) => res.json({ ok: true }));
app.get('/bugs', async (req, res) => {
  const want = process.env.ADMIN_KEY, got = String(req.query.key || '');
  const ok = want && got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok || !COMP) return res.status(404).send('Not found');
  try { res.set('Cache-Control', 'no-store').json(await COMP.bugs(Math.min(500, +req.query.n || 100))); } catch (e) { res.status(500).send('error'); }
});
app.get('/bugs/img', async (req, res) => {
  const want = process.env.ADMIN_KEY, got = String(req.query.key || '');
  const ok = want && got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok || !COMP) return res.status(404).send('Not found');
  try { const d = await COMP.bugImg(String(req.query.id || ''), +req.query.n || 0); const m = d && /^data:(image\/[a-z]+);base64,(.*)$/.exec(d); if (!m) return res.status(404).send('Not found'); res.set('Content-Type', m[1]).send(Buffer.from(m[2], 'base64')); } catch (e) { res.status(500).send('error'); }
});
app.get('/signups.csv', async (req, res) => {
  const want = process.env.ADMIN_KEY, got = String(req.query.key || '');
  const ok = want && got.length === want.length && require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(want));
  if (!ok || !COMP) return res.status(404).send('Not found');
  try { res.set({ 'Cache-Control': 'no-store', 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="felt-emails.csv"' }).send(await COMP.mailCsv()); } catch (e) { res.status(500).send('error'); }
});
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
const BUILD = (() => { try { const h = require('crypto').createHash('sha1'); for (const f of ['index.html', 'casino.js']) h.update(require('fs').readFileSync(path.join(__dirname, '..', 'public', f))); return h.digest('hex').slice(0, 10); } catch (e) { return String(Date.now()); } })();
const io = new Server(server, { perMessageDeflate: { threshold: 600, serverMaxWindowBits: 13, zlibDeflateOptions: { level: 6, memLevel: 7 } }, pingInterval: 20000, pingTimeout: 25000, maxHttpBufferSize: 640 * 1024 });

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

COMP = require("server/comp.js")({ io, docs, pushDoc, store: require("server/store.js")(), profiles });
require("server/driver.js")({ docs, pushDoc, COMP, children });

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
  socket.on('cas', (m, cb) => {
    if (!uid || !m || !ROOM.test(m.path)) return cb && cb({ error: 'invalid_argument' });
    const curD = docs.has(m.path) ? docs.get(m.path).data : null, curRev = curD ? (curD.rev || 0) : 0;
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
    for (const p of presence) { docs.delete(p); pushDoc(p); }
  });
});

setInterval(() => {
  const t = Date.now();
  for (const [k, v] of docs) {
    if (ROOM.test(k) && t - v.at > 6 * 3600e3) { COMP.closing(k.slice(6), v.data); docs.delete(k); pushDoc(k); }
    else if (ROOM.test(k) && !COMP.isComp(v.data) && !children(k + '/presence').some(p => p.data && t - (p.data.at || 0) < 90e3) &&
      ((!(v.data.seats || []).some(x => x && !x.bot) && t - v.at > 60e3) || t - v.at > 20 * 60e3)) {
      docs.delete(k); pushDoc(k);
      for (const pk of [...docs.keys()]) if (pk.startsWith(k + '/')) docs.delete(pk);
    }
    else if (ROOM.test(k) && COMP.isComp(v.data) && t - v.at > 90e3 && !children(k + '/presence').some(p => p.data && t - (p.data.at || 0) < 90e3)) {
      COMP.closing(k.slice(6), v.data); docs.delete(k); pushDoc(k);
    }
    else if (PRES.test(k) && t - v.at > 120e3) { docs.delete(k); pushDoc(k); }
  }
  for (const [k, l] of leases) if (l.exp < t - 60e3) leases.delete(k);
}, 30e3).unref();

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

},
"server/comp.js": function(module, exports, require, __dirname){
const crypto = require("crypto");
const FE = require("src/engine.js");
const SHOP = require("src/shop.js");
const CRAPS = require("src/craps.js");
const WAR = require("src/war.js");
const PULLTAB = require("src/pulltab.js");
const PAIGOW = require("src/paigow.js");
const UTH = require("src/uth.js");
const LIR = require("src/letitride.js");
const TCP = require("src/tcp.js");
const REDDOG = require("src/reddog.js");
const STIMULUS = 10000;   // one-time chips for players who started before the 3D casino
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
const LT_K = [[1, 30], [2, 30], [3, 20], [4, 12], [5, 8]], LT_M = [[50, 40], [100, 25], [150, 15], [200, 10], [300, 6], [500, 4]];
function wpick(t) { let x = crypto.randomInt(t.reduce((a, b) => a + b[1], 0)); for (const [v, w] of t) { if (x < w) return v; x -= w; } return t[0][0]; }
function lightning() { const k = wpick(LT_K), out = [], used = new Set(); while (out.length < k) { const n = crypto.randomInt(37); if (used.has(n)) continue; used.add(n); out.push({ n, x: wpick(LT_M) }); } return out; }
const RL_KINDS = ['n', 'red', 'black', 'odd', 'even', 'low', 'high', 'd1', 'd2', 'd3', 'c1', 'c2', 'c3'];
const RL_MIN = 10, RL_MAX = Infinity;   // no table limit: your bank is the limit

const POKER_STAKES = [[5, 10], [10, 20], [25, 50], [50, 100], [100, 200], [250, 500], [1000, 2000], [2500, 5000], [5000, 10000]];   // 7+ = High Limit salon only
const BJ_STAKES = [10, 25, 50, 100, 250, 500, 2000, 5000, 10000];
const WHEEL = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_W = [14, 14, 14, 12, 12, 10, 9, 7, 5, 3];
const SPIN_COOLDOWN = 4 * 3600e3;
const BROKE = 200;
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
const SLOT_W_LUCKY = [12, 12, 12, 12, 6, 4];
const LEAD_MIN = Math.max(0, +process.env.LEAD_MIN || 5000);
const LUCKY_EVERY = (+process.env.LUCKY_EVERY_MIN || 60) * 60e3, LUCKY_LEN = (+process.env.LUCKY_MIN || 10) * 60e3;
function luckyAt(t) { const into = t % LUCKY_EVERY, on = into < LUCKY_LEN; return { now: t, on, ends: on ? t - into + LUCKY_LEN : 0, next: on ? t - into + LUCKY_EVERY : t - into + LUCKY_EVERY }; }
const JACKPOT_SLOT_X = 50, JACKPOT_RL = 10000, JACKPOT_GAP = 4000;
const DAILY = [100, 150, 200, 250, 300, 400, 500];   // day 1..7+ of a login streak
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,15}$/;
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
const LOCKED = ['comp', 'bustBonus', 'doubleUp', 'anteUp', 'bombEvery', 'anteOnly', 'capBB', 'rsa', 'prog', 'aof', 'multiBox', 'ante', 'solo', 'smallBlind', 'bigBlind', 'minBet', 'maxBet', 'minBuy', 'maxBuy', 'stakes'];
const humansOf = r => { const m = new Map(); (r && r.seats || []).forEach((s, i) => { if (s && !s.bot) m.set(s.id, { i, s }); }); return m; };
const isComp = r => !!(r && r.settings && r.settings.comp);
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
  const acctTries = new Map(); // account id -> {n, t}  (wrong current code when changing name or code)
  const joinedAt = new Map();  // code|uid -> hand/round number when the seat was bought
  const looks = new Map();     // playerId -> character look (for the 3D casino)
  const onlineP = new Map();   // playerId -> number of open connections
  const pLock = new Map();
  function withP(pid, fn) {
    const prev = pLock.get(pid) || Promise.resolve();
    const job = prev.then(fn), tail = job.catch(() => {});
    pLock.set(pid, tail); tail.then(() => { if (pLock.get(pid) === tail) pLock.delete(pid); });
    return job;
  }
  const lastAt = new Map();   // pid|kind -> time of the last action (rate limits that hold across tabs)
  function devKeys(socket, m) {
    const c = cookieDev((socket.handshake.headers || {}).cookie), l = m && /^[A-Za-z0-9_-]{16,40}$/.test(String(m.dev || '')) ? String(m.dev) : null;
    const fp = m && /^[a-z0-9]{3,16}$/.test(String(m.fp || '')) ? String(m.fp) : null, ip = ipOf(socket);
    return { strong: [c && 'c:' + c, l && 'l:' + l].filter(Boolean), weak: fp && ip ? ['f:' + fp + '|' + ip] : [], ip: ip ? 'i:' + ip : null };
  }
  const addKeys = (old, add, n) => { const o = (old || []).filter(k => !add.includes(k)); return o.concat(add).slice(-n); };
  async function rememberDev(pid, K) {
    const p = await store.get(pid); if (!p) return; const st = p.stats || {};
    const devs = addKeys(st.devs, K.strong, 16), fps = addKeys(st.fps, K.weak, 8), ips = addKeys(st.ips, K.ip ? [K.ip] : [], 8);
    if (JSON.stringify([devs, fps, ips]) !== JSON.stringify([st.devs || [], st.fps || [], st.ips || []])) await store.stat(pid, { devs, fps, ips });
  }
  async function sameDevice(a, b) {
    const A = await store.get(a), B = await store.get(b); if (!A || !B) return false;
    const sa = A.stats || {}, sb = B.stats || {}, has = (x, y) => (x || []).some(k => (y || []).includes(k));
    return { strong: has(sa.devs, sb.devs), ip: has(sa.ips, sb.ips), fp: has(sa.fps, sb.fps) };   // fp = same browser fingerprint on the same network
  }
  const AD_PAY = Math.max(0, Math.floor(+process.env.AD_REWARD || 0)), AD_DAILY = Math.max(1, +process.env.AD_DAILY || 5), AD_MIN = +process.env.AD_MIN_MS || 5000, adTick = new Map();
  function tooSoon(pid, kind, ms) { const k = pid + '|' + kind, t = Date.now(); if (t - (lastAt.get(k) || 0) < ms) return true; lastAt.set(k, t); if (lastAt.size > 20000) lastAt.clear(); return false; }
  function tableOf(pid) {
    for (const [code, m] of seatsOf) for (const [, p] of m) if (p === pid) {
      const d = docs.get(roomPath(code)); if (!d || !d.data) continue; const r = d.data;
      return { code, game: r.game, stakes: r.settings.stakes | 0, solo: !!r.settings.solo };
    }
    return null;
  }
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
  const RESET_AT = +process.env.RESET_AT_MS || Date.parse('2026-12-14T06:00:00Z');
  const RESET_MODE = process.env.RESET_MODE || 'chips';   // chips | outfits | all
  const SEASON = 's' + new Date(RESET_AT).toISOString().slice(0, 10);
  const GRANTS = [];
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
    setTimeout(() => { io.emit('comp.reset', { at: RESET_AT }); setTimeout(() => process.exit(0), 3000); }, RESET_AT - Date.now() + 1000);
  }
  const NAMES = require("server/names.js");
  const ADMIN_IDS = String(process.env.ADMIN_IDS || '').split(',').map(x => x.trim()).filter(Boolean);
  const ADMIN_NAME = 'kason', ADMIN_BEFORE = +process.env.ADMIN_BEFORE_MS || Date.parse('2026-12-15T21:00:00Z');
  const isAdmin = p => !!p && (ADMIN_IDS.includes(p.id) || (String(p.name).toLowerCase() === ADMIN_NAME && (p.createdAt || 0) < ADMIN_BEFORE));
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
  const LIFT_FROM = Date.parse('2026-12-18T06:00:00Z'), LIFT_TO = Date.parse('2026-12-18T23:45:00Z');
  const liftedBan = b => !!b && +b.at >= LIFT_FROM && +b.at < LIFT_TO;
  const bannedNow = st => { const b = (st || {}).banned; return !!b && !liftedBan(b); };
  async function liftTodaysBans() {}
  const ready = (async () => {
    await store.init();
    await liftTodaysBans().catch(e => console.error('ban review', e));
    const esc = await store.escrowAll();
    for (const e of esc) { await store.add(e.playerId, e.amount); await store.escrowDel(e.code, e.uid); }
    if (esc.length) console.log('comp: returned chips from', esc.length, 'seats after restart');
    await seasonReset(); await grants().catch(e => console.error('grants', e));
    await security().catch(e => console.error('security', e));
    await nameSweep().catch(e => console.error('name sweep', e));
    console.log('comp: bank storage =', store.kind);
  })().catch(e => { console.error('comp init failed', e); });
  const SIGNOUT_ID = process.env.SIGNOUT_ALL || 'dec18-security';
  let adminPinSet = false;   // until Kason's new code (ADMIN_PIN) is applied, nobody can sign in to the moderator account
  async function security() {}
  let modQ = Promise.resolve();
  function modLog(rec) {
    modQ = modQ.then(async () => { const L = (await store.kvGet('modlog')) || []; L.push(Object.assign({ at: Date.now() }, rec)); await store.kvSet('modlog', L.slice(-3000)); }).catch(e => console.error('modlog', e));
    return modQ;
  }
  const LIVE = require("server/live.js")({ io, store, givePrize, grantFree, seatsOf, onlineP, ready });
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

  function check(path, prev, next) {
    if (!/^rooms\/[A-Z0-9]+$/.test(path)) return null;
    if (!isComp(prev) && !isComp(next)) return null;
    if (!prev) return 'Competitive tables can only be opened from the Competitive menu.';
    if (!next) return null;
    if (!isComp(next)) return 'Can’t change a competitive table into a casual one.';
    for (const k of LOCKED) if (JSON.stringify(prev.settings[k]) !== JSON.stringify(next.settings[k])) return 'Competitive table stakes can’t be changed.';
    for (const b of next.seats) if (b && b.bot && (b.skill !== 'expert' || b.pro === 'arthur')) return 'Competitive tables only use Expert bots.';
    const A = humansOf(prev), B = humansOf(next);
    let humanGain = 0;
    for (const [uid, x] of B) {
      const a = A.get(uid);
      if (!a) return 'Take a seat with a buy-in from your bank.';
      const gain = (x.s.stack || 0) - (a.s.stack || 0);
      if (next.game === 'blackjack') {
        if (gain > 0) {
          const settling = prev.phase !== 'settled' && next.phase === 'settled';
          const cap = settling ? Math.ceil(2.5 * (a.s.hands || []).reduce((t, h) => t + (h.bet || 0), 0)) : 0;
          if (gain > cap) { console.log('comp gain', next.game, prev.phase, '->', next.phase, 'gain', gain, 'cap', cap); return 'That chip count doesn’t add up.'; }
        }
      } else if (next.game === 'inbetween') {
        if (gain > 0) { const an = prev.settings.ante || 10;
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
  function after(path, prev, next) {
    if (!/^rooms\/[A-Z0-9]+$/.test(path) || !isComp(prev || next)) return;
    const code = path.slice(6), A = humansOf(prev), B = humansOf(next);
    for (const [uid, a] of A) if (!B.has(uid)) credit(code, uid, a.s.stack || 0, 'left ' + code, prev).catch(e => console.error(e));
    if (next) saveEscrowSoon(code);
    if (prev && next) passHands(code, prev, next);
  }
  function passHands(code, prev, next) {
    const m = seatsOf.get(code); if (!m) return;
    if (next.game === 'poker') {
      const r = next.result; if (!r || (prev.result && prev.result.id === r.id)) return;
      LIVE.onPokerResult(code, r, next);
      const bb = (next.settings && next.settings.bigBlind) || 10;
      next.seats.forEach((s, i) => { if (!s || s.bot) return; const pid = m.get(s.id); if (!pid) return; const w = (r.winners || []).find(x => x.seat === i);
        withP(pid, async () => { await xpNow(pid, PASS.xp.hand + (w ? PASS.xp.win : 0), true); await missionTick(pid, 'hand', 1); if (w) await missionTick(pid, 'pwin', 1); await challengeTick(pid, 'hand', 1); if (w) await challengeTick(pid, 'pwin', 1); }).catch(e => console.error('xp', e));
        if (w && w.amount >= bb * 25) { grantFree(pid, 'freeSpins', 1).then(() => io.to('p:' + pid).emit('comp.bank', { note: 'Big win! You earned a free Grand Wheel spin.' })).catch(() => {}); } });
      return;
    }
    const kind = next.game === 'blackjack' ? 'bj' : 'ib';
    if (handNo(next) > handNo(prev)) next.seats.forEach(s => { if (!s || s.bot) return; const pid = m.get(s.id); if (pid) withP(pid, async () => { await xpNow(pid, PASS.xp.round, true); await missionTick(pid, kind, 1); await challengeTick(pid, kind, 1); }).catch(e => console.error('xp', e)); });
  }
  function closing(code, data) {
    if (!isComp(data)) return;
    for (const [uid, a] of humansOf(data)) credit(code, uid, owned(data, a.s), 'table ' + code + ' closed', data).catch(e => console.error(e));
    seatsOf.delete(code);
  }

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
      const r = FE.bjBet(cur, i, Math.max(0, Math.round(+a.amount || 0))); if (r.error) return r; if (a.ready) return FE.bjReady(cur, i); cur.seats[i].ready = false; return cur; },
    ib(cur, i, a, t) { if (i < 0 || cur.game !== 'inbetween' || cur.turnId !== a.tid) return null; return FE.ibAct(cur, i, String(a.type), Math.max(0, Math.round(+a.amount || 0)), t); },
    sitout(cur, i) { if (i < 0) return null; const s = cur.seats[i]; s.sittingOut = !s.sittingOut; s.away = false; FE.logMsg(cur, '⁣' + s.id + '⁣ ' + (s.sittingOut ? 'is sitting out.' : 'is back in.')); return cur; },
    show(cur, i, a, t) { if (i < 0 || cur.game !== 'poker' || cur.phase !== 'between') return null; const s = cur.seats[i]; if (!s.cards || s.shown) return null;
      s.shown = true; FE.markAction(cur, i, 'Shows ' + s.cards.map(FE.cardStr).join(' '), t); FE.logMsg(cur, '⁣' + s.id + '⁣ shows ' + s.cards.map(FE.cardStr).join(' ') + '.'); return cur; },
    leave(cur, i, a, t, uid) { cur.seats.forEach(s => { if (s && s.claimBy === uid) s.claimBy = null; }); if (i < 0) return cur; const s = cur.seats[i];
      if (FE.seatBusy(cur, i)) { s.leaveAfter = 'remove'; s.away = true; FE.logMsg(cur, '⁣' + uid + '⁣ is leaving after this hand.'); } else { FE.logMsg(cur, '⁣' + uid + '⁣ left the table.'); cur.seats[i] = null; }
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

  function freeBotSeat(r) { for (let i = 0; i < r.seats.length; i++) { const s = r.seats[i]; if (s && s.bot && !FE.seatBusy(r, i)) return i; } return -1; }
  async function seatPlayer(code, uid, pid, amount, at) {
    const d = docs.get(roomPath(code)); if (!d) return { error: 'That table is gone.' };
    const r = JSON.parse(JSON.stringify(d.data));
    if (!isComp(r)) return { error: 'Not a competitive table.' };
    if (FE.findSeatOf(r, uid) >= 0) return { error: 'You already have a seat here.' };
    for (const [u, p] of own(code)) if (p === pid && u !== uid) return { error: 'You’re already sitting at this table on another device.' };
    if (!r.settings.solo) for (const [, p] of own(code)) if (p !== pid) { const sd = await sameDevice(p, pid); if (sd.strong || sd.fp) return { error: 'Another account from this device is already at this table.' }; }
    amount = Math.round(+amount || 0);
    if (amount < r.settings.minBuy || amount > r.settings.maxBuy) return { error: 'Buy-in must be between ' + r.settings.minBuy + ' and ' + r.settings.maxBuy + '.' };
    let i = (at != null && at >= 0 && at < r.seats.length && (!r.seats[at] || (r.seats[at].bot && !FE.seatBusy(r, at)))) ? at : FE.spreadEmpty(r);
    if (i < 0) i = freeBotSeat(r);
    if (i < 0) { if (!r.seats.some(s => s && s.bot)) return { error: 'The table is full.' }; return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    const bank = await store.add(pid, -amount);
    if (bank == null) return { error: 'Not enough chips in your bank.' };
    const p = await store.get(pid);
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
  const PASS = SHOP.PASS;
  if (process.env.PASS_S2_AT_MS) SHOP.PASS2.start = +process.env.PASS_S2_AT_MS;
  const passNow = () => SHOP.passFor(Date.now());
  const passId = D => D.id || SEASON;
  function passOf(st) { const id = passId(passNow()), p = (st && st.pass) || {}; return p.season === id ? p : { season: id, xp: 0, claimed: [], bonus: 0 }; }
  function oldPassOf(st) {
    const cur = passId(passNow()), o = st && (st.pass && st.pass.season !== cur ? st.pass : st.passOld); if (!o || o.done || o.season === cur) return null;
    const D = SHOP.passDef(o.season), lv = SHOP.passLevel(o.xp, D); let n = 0;
    for (let k = 0; k < lv; k++) if ((o.claimed || []).indexOf(k) < 0) n++;
    const bonus = Math.max(0, SHOP.passBonus(o.xp, D) - (o.bonus || 0));
    return n + bonus ? { o, D, lv, n, bonus } : null;
  }
  function doubleXP(t) {
    if (process.env.DOUBLE_XP === '1') return true; if (process.env.DOUBLE_XP === '0') return false;
    const d = new Date(t || Date.now()).toLocaleString('en-US', { timeZone: 'America/Chicago', weekday: 'short' });
    return d === 'Sat' || d === 'Sun';
  }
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
  const FIRST_PAY = { rocket: 5000, wheel: 5000, table: 10000, skill: 10000, pet: 25000 }, FIRST_OF = { cr: 'rocket', wheel: 'wheel', rl: 'table', skill: 'skill', pet: 'pet' }, firstBusy = new Map();
  const firstOf = st => process.env.FIRST_NIGHT === '1' ? { done: (st.first && st.first.done) || [], saves: (st.first && st.first.saves) || 0, pay: FIRST_PAY } : undefined;
  function firstTick(pid, kind, amt) {
    if (process.env.FIRST_NIGHT !== '1') return Promise.resolve();
    const run = (firstBusy.get(pid) || Promise.resolve()).then(async () => {
      const p = await store.get(pid); if (!p) return; const F = firstOf(p.stats || {}), step = FIRST_OF[kind];
      if (kind === 'bust') {
        if (F.done.includes('rocket') || F.saves >= 3) return; const saved = Math.min(1000, Math.floor(amt) || 0); if (saved < 1) return;
        await store.stat(pid, { first: { done: F.done, saves: F.saves + 1 } }); const bank = await store.add(pid, saved); io.to('p:' + pid).emit('felt.first', { saved, bank }); return;
      }
      if (!step || F.done.includes(step)) return;
      F.done = F.done.concat(step); await store.stat(pid, { first: { done: F.done, saves: F.saves } });
      const bank = await store.add(pid, FIRST_PAY[step]); io.to('p:' + pid).emit('felt.first', { step, chips: FIRST_PAY[step], bank, first: F });
    }).catch(() => {}).finally(() => { if (firstBusy.get(pid) === run) firstBusy.delete(pid); });
    firstBusy.set(pid, run); return run;
  }
  async function missionTick(pid, kind, n) {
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
    const D = passNow(), upd = { mis, wk }; let sweep = 0;
    if (D.sweepXP && done.length && !mis.swept && mis.ids.every(id => mis.done.includes(id))) {
      const ms = st.misStreak || {}, streak = ms.day === mis.day - 1 ? (ms.n || 0) + 1 : 1;
      sweep = D.sweepXP + D.sweepStep * Math.min(6, streak - 1); mis.swept = true; upd.misStreak = { day: mis.day, n: streak }; gain += sweep;
      done.push('All daily missions cleared (' + streak + '-day streak)');
    }
    await store.stat(pid, upd);
    if (gain) { await xpNow(pid, gain, true, true); io.to('p:' + pid).emit('comp.mission', { done, xp: gain, sweep }); }
  }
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
  function addXP(pid, n, quiet, kind) {
    if (!pid || !(n > 0)) return Promise.resolve();
    return withP(pid, async () => { await xpNow(pid, n, quiet); if (kind) await missionTick(pid, kind, 1); }).catch(e => console.error('xp', e));
  }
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
    const dup = items.filter(id => (st.owned || []).indexOf(id) >= 0).reduce((a, id) => a + Math.round((SHOP.BY[id].price || 5000) / 2), 0);
    if (dup) { await store.add(pid, dup); prize = Object.assign({}, prize, { dupChips: dup }); }
    if (items.length) upd.owned = (st.owned || []).concat(items.filter(id => (st.owned || []).indexOf(id) < 0));
    if (Object.keys(upd).length) await store.stat(pid, upd);
    return prize;
  }
  function stimulus(pid) { return withP(pid, async () => {
    {
      const p = await store.get(pid); if (!p || (p.stats || {}).stimulus) return;
      await store.stat(pid, { stimulus: true });
      const bank = await store.add(pid, STIMULUS);
      io.to('p:' + pid).emit('comp.bank', { bank, stimulus: STIMULUS, note: 'Stimulus check: +' + STIMULUS.toLocaleString('en-US') + ' chips to celebrate the new casino!' });
    }
  }); }
  const GIFT_START = +process.env.GIFT_START_MS || Date.parse('2026-12-14T06:00:00Z');
  function giftsOf(st, t) {
    const g = st.gifts || {}, opened = g.opened || [], day = Math.floor((t - GIFT_START) / 86400000);
    const today = day >= 0 && g.last === day;
    return { start: GIFT_START, day, opened, got: g.got || {}, today, canOpen: day >= 0 && !today && opened.length < SHOP.GIFTS.length,
      next: day < 0 ? GIFT_START - t : GIFT_START + (day + 1) * 86400000 - t };
  }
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
  const TREASURE_N = 24, TREASURE_PAY = 250, TREASURE_PER = 3;
  const tDay = t => Math.floor((t - 6 * 3600e3) / 864e5);
  function treasureSpots(day) { const out = []; let h = (day * 2654435761) >>> 0; while (out.length < TREASURE_PER) { h = (h * 1103515245 + 12345) >>> 0; const i = (h >>> 8) % TREASURE_N; if (!out.includes(i)) out.push(i); } return out; }
  function treasureOf(st, t) { const day = tDay(t); return { day, spots: treasureSpots(day), found: st.trDay === day ? (st.trFound || []) : [], pay: TREASURE_PAY }; }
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
    return { adPay: AD_PAY && !(st.adDay === Math.floor(Date.now() / 864e5) && (st.adN || 0) >= AD_DAILY) ? AD_PAY : 0, rank: RANK.get(pid) || 0, card: st.card || 0, tro: st.troOn || null, cars: st.cars || [], car: st.carOn || 0, pets: st.pets || [], pet: st.petOn || 0, first: firstOf(st), challenges: { ids: SHOP.challengesFor(CH.day).map(c => c.id), prog: CH.prog, done: CH.done, sweep: !!CH.sweep, bonus: SHOP.CH_SWEEP, resetIn: (dayNo() + 1) * 86400e3 + 6 * 3600e3 - Date.now() }, admin: isAdmin(p) || undefined, comeback, pass, ammo: SHOP.ammoOf(st), pranksOff: !!st.noPranks, titles, title, outfits: st.outfits || [], earned: st.earned || [], boxN: st.boxN || 0, stat: { hands: st.hands || 0, pranks: st.pranks || 0, spent: st.spent || 0, refCount: st.refCount || 0, streak: st.streak || 0 }, snap, wins: WINS, treasure: treasureOf(st, Date.now()), gifts: giftsOf(st, Date.now()), player: p, onTables, superIn: 5 - ((st.wheelSpins || 0) % 5), nextSpin: broke ? 0 : Math.max(0, p.lastSpin + SPIN_COOLDOWN - Date.now()), broke, refer, streak, look, owned, freq: (st.freq || []).length, nfriends: (st.friends || []).length };
  }

  let RANK = new Map();
  async function rankRefresh() { try { const L = (await store.leaderboard(60)).filter(x => x.total >= LEAD_MIN).slice(0, 25); RANK = new Map(L.map((x, i) => [x.id, i + 1])); } catch (e) { console.error('rank', e.message); } }
  rankRefresh(); setInterval(rankRefresh, +process.env.RANK_EVERY_MS || 60e3).unref();
  const LOBBY = new Map();   // playerId -> {id, name, look, x, y, z, yaw, sit, t, sid}
  const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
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
  const NOTICE = process.env.NOTICE === 'off' ? null : process.env.NOTICE ? { id: 'env' + process.env.NOTICE.length, text: process.env.NOTICE } : { id: 'n60', text: 'FELT 6.0 is here: a whole new casino. Tap Feedback any time to send an idea.' };
  const noticeNow = () => NOTICE;
  let lastJack = 0;
  const WINS = [];
  function bigWin(j) { WINS.unshift({ name: j.name, game: j.game, what: j.what || '', win: j.win, t: Date.now() }); WINS.length = Math.min(WINS.length, 8); io.emit('felt.wins', WINS); }
  function jackpot(socket, j) { bigWin(j); const t = Date.now(); if (t - lastJack < JACKPOT_GAP) return; lastJack = t; io.emit('felt.jackpot', j); }
  const GAMES = require("server/games.js")({ io, store, addXP, meOf, PASS, jackpot, luckyAt, firstTick });
  const LOUNGE = require("server/lounge.js")({ io, store, withP, sameDevice, isAdmin, addXP, onlineP, lookOf: pid => looks.get(pid) || null, ready });
  const MARKETS = require("server/markets.js")({ io, store, withP, addXP, jackpot });
  const KARTS = require("server/karts.js")({ io, store, withP, sameDevice, addXP, onlineP, lookOf: pid => looks.get(pid) || null, jackpot, ready });
  const SHOWS = [null, { price: 50000, ms: 20e3 }, { price: 250000, ms: 40e3 }, { price: 1000000, ms: 60e3 }], SCREEN = { until: 0, next: 0, show: null, GAP: +process.env.SCREEN_GAP_MS || 120e3 };
  const PET_PRICE = [75000, 600000, 3000000, 40000000];   // Mittens, Biscuit, Tux, Ember (same list as src/pets6.js)
  const CAR_PRICE = [750000, 7500000, 75000000];   // Comet, Midnight, Aurora (same list as src/cars6.js)
  const CARD_PRICE = [75000, 2500000, 100000000], cardSeen = new Map();   // Silver, Gold, Black (same list as src/card6.js)
  const RAIN = { MIN: 10000, until: 0, top: null };   // the money cannon
  let luckyWas = luckyAt(Date.now()).on;
  setInterval(() => { const lk = luckyAt(Date.now()); if (lk.on !== luckyWas) { luckyWas = lk.on; io.emit('felt.lucky', Object.assign({ change: true }, lk)); } }, 5000).unref();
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
  const WAGER = { 'comp.slot': 1, 'comp.roulette': 1, 'comp.buyin': 1, 'comp.topup': 1, 'comp.quick': 1, 'comp.create': 1, 'comp.pulltab': 1,
    'comp.war': 'deal', 'comp.reddog': 'deal', 'comp.tcp': 'deal', 'comp.lir': 'deal', 'comp.uth': 'deal', 'comp.paigow': 'deal', 'comp.craps': 'bets',
    'g.baccarat': 1, 'g.sicbo': 1, 'g.keno': 1, 'g.plinko': 1, 'g.pusher': 1, 'g.claw': 1, 'g.bingo.buy': 1, 'g.scratch': 1, 'g.vslot': 1, 'g.buyspins': 1, 'g.six': 1, 'g.race.bet': 1, 'g.crash.bet': 1,
    'g.vpoker': 'deal', 'g.hilo': 'start', 'g.show': 'start', 'g.tour': 'join', 'g.duel': 'start', 'sb.bet': 1, 'st.trade': 'buy', 'chess.ready': 'chess', 'chess.specBet': 1, 'chess.rematch': 'chess', 'kart.join': 'kart', 'kart.start': 'kart' };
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
  const MAIL = require("server/mail.js")({ store, isAdmin, ready, withP, io });
  const XMAS = require("server/xmas.js")({ io, store, isAdmin, ready });
  const PENT = require("server/penthouse.js")({ io, store, lookOf: (pid, p) => looks.get(pid) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, pid) });
  const SIGNS = require("server/tablenames.js")({ io, store });
  const HALL = require("server/statues.js")({ io, store, lookOf: (pid, p) => looks.get(pid) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, pid) });
  const AUC = require("server/auction.js")({ io, store, onWin: (pid, id) => { const e = LOBBY.get(pid); if (e) e.tro = id; } });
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
    socket.on('comp.auc', wrapP(async (m, cb) => {
      const pid = socket.pid; if (m.bid != null) { const r = await AUC.bid(pid, Math.floor(+m.bid || 0), +m.n || 0); if (typeof r === 'string') return fail(cb, r); return cb && cb({ bank: r.bank, a: await AUC.state() }); }
      const p = await store.get(pid), st = (p && p.stats) || {};
      if (m.wear !== undefined) { const id = m.wear && (st.tro || {})[m.wear] ? String(m.wear) : null; await store.stat(pid, { troOn: id }); st.troOn = id; const e = LOBBY.get(pid); if (e) e.tro = id; }
      cb && cb({ a: await AUC.state(), mine: st.tro || {}, on: st.troOn || null, items: AUC.ITEMS });
    }));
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
    socket.on('comp.statue', wrapP(async (m, cb) => {
      if (m.i == null) return cb && cb({ spots: await HALL.state(socket.pid) });
      const r = await HALL.raise(socket.pid, Math.floor(+m.i), +m.most || 0); if (typeof r === 'string') return fail(cb, r); cb && cb(r);
    }));
    socket.on('comp.pent', wrapP(async (m, cb) => {
      const pid = socket.pid; if (m.leave) { PENT.gone(pid); return cb && cb({ ok: true }); }
      const r = m.buy ? await PENT.buy(pid, null) : m.item != null ? await PENT.buy(pid, +m.item) : m.go ? await PENT.go(pid, m.go) : m.invite ? await PENT.invite(pid) : m.party ? await PENT.party(pid) : await PENT.state(pid);
      if (typeof r === 'string') return fail(cb, r); cb && cb(r);
    }));
    socket.on('comp.sign', wrapP(async (m, cb) => {
      if (m.n == null) return cb && cb({ tables: await SIGNS.state(socket.pid) });
      const r = await SIGNS.buy(socket.pid, Math.floor(+m.n), +m.most || 0); if (typeof r === 'string') return fail(cb, r); cb && cb(r);
    }));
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
      const bets = (Array.isArray(m.bets) ? m.bets : []).slice(0, 40).map(b => ({ k: String(b && b.k), n: b && +b.n, amt: Math.round(+(b && b.amt) || 0) }));
      if (!bets.length) return fail(cb, 'Place a bet first.');
      for (const b of bets) {
        if (!RL_KINDS.includes(b.k) || !(b.amt >= RL_MIN)) return fail(cb, 'Bets start at ' + RL_MIN + '.');
        if (b.k === 'n' && !(Number.isInteger(b.n) && b.n >= 0 && b.n <= 36)) return fail(cb, 'Pick a number from 0 to 36.');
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
    const refundOpen = (pid, amt, what) => { if (pid && amt > 0) store.add(pid, amt).then(() => console.log('deploy refund', what, amt)).catch(e => console.error('deploy refund', what, e)); };
    let lastWar = 0, warHand = null;
    socket.on('disconnect', () => { if (warHand && socket.pid) { const h = warHand; warHand = null; if (global.feltStopping) return refundOpen(h.pid, h.bet, 'war'); store.add(h.pid, WAR.surrender(h).back).catch(() => {}); } });   // leaving on a tie surrenders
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
      if ((b.pass || b.dont) && cs.p) return fail(cb, 'Pass and Don’t Pass go down before the point is set.');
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
    socket.on('comp.online', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const me = await store.get(socket.pid), ms = (me && me.stats) || {}, fr = new Set(ms.friends || []), sent = new Set(ms.fsent || []), out = [];
      for (const id of onlineP.keys()) { if (id === socket.pid || out.length >= 80) continue;
        const p = await store.get(id); if (!p) continue; const ps = p.stats || {};
        out.push({ id, name: p.name, at: tableOf(id), friend: fr.has(id), asked: (ps.freq || []).includes(socket.pid), wants: (ms.freq || []).includes(id), lobby: LOBBY.has(id) }); }
      out.sort((a, b) => (b.friend - a.friend) || (!!b.at - !!a.at) || a.name.localeCompare(b.name));
      cb && cb({ players: out, total: onlineP.size });
    }));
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
    const SAYS = { hi: 'Hi!', gg: 'Good game!', gl: 'Good luck!', nice: 'Nice!', ty: 'Thanks!', join: 'Want to play?' };
    socket.on('lobby.act', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - (socket._la || 0) < 700) return fail(cb, 'Slow down a little.'); socket._la = t;
      const me = LOBBY.get(socket.pid), kind = String(m.kind || '');
      if (!me) return fail(cb, 'Walk into the casino first.');
      if (kind === 'wave' || kind === 'say') {
        let text = kind === 'wave' ? null : SAYS[m.say];
        if (kind === 'say' && m.text && isAdmin(await store.get(me.id))) text = String(m.text).replace(/\s+/g, ' ').trim().slice(0, 120) || null;
        if (kind === 'say' && !text) return fail(cb, 'Pick something to say.');
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind, text, to: m.to || null });
        return cb && cb({ ok: true });
      }
      if (kind === 'prop') {
        const look = looks.get(me.id) || me.look || {}, id = String(m.id || '');
        if (!id || look.hand !== id || !SHOP.BY[id]) return fail(cb, 'Hold that prop first.');
        if (t - (socket._lpr || 0) < 1400) return fail(cb, 'One at a time.'); socket._lpr = t;
        const rnd = n => crypto.randomInt(n);
        const r = id === 'p_coin' ? [rnd(2)] : id === 'p_dice' ? [1 + rnd(6), 1 + rnd(6)] : [rnd(1e6)];
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'prop', prop: id, r });
        return cb && cb({ ok: true, r });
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
        if (to) io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'prank', prank: it.id, to: to.id, toName: to.name });
        return cb && cb({ ok: true, ammo });
      }
      if (kind === 'give') {
        const to = LOBBY.get(String(m.to || '')), amt = Math.round(+m.amount || 0);
        if (!to || to.id === me.id) return fail(cb, 'They walked away.');
        const owner = isAdmin(await store.get(me.id));
        if (Math.hypot(to.x - me.x, to.z - me.z) > (owner ? 16 : 6) || Math.abs((to.y || 0) - (me.y || 0)) > (owner ? 3 : 2)) return fail(cb, 'Walk up to them first.');
        if (!(amt >= 10 && (owner || amt <= 100000))) return fail(cb, 'Gifts are 10 to 100,000 chips.');
        { const tp = await store.get(to.id); if ((((tp && tp.stats) || {}).blocked || []).includes(me.id)) return fail(cb, 'They aren’t taking gifts right now.'); }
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
      const x = readSnap(m.snap);
      if (x && Date.now() >= RESET_AT && Number(x.created_at || 0) < RESET_AT && (x.stats || {}).season !== SEASON) {
        if (RESET_MODE === 'all') return fail(cb, 'This account was from before the fresh start. Make a new one.');
        x.bank = require("server/store.js").START_BANK; x.last_spin = 0; x.stats = require("server/store.js").seasonStats(x.stats, SEASON, RESET_MODE);
      }
      if (x && !(await store.get(x.id)) && !gone.has(x.id) && !NAMES.explicitName(x.name)) {
        const r = await store.restore(x);
        if (!r.error) { console.log('restored account', x.name); p = await auth(r.token, m); if (p) return cb && cb(Object.assign({ token: r.token, restored: true }, await meOf(p.id))); }
      }
      return fail(cb, 'signed_out');
    }));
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
      if (m.refTyped && String(m.ref || '').trim() && !ref) return fail(cb, 'No player has the invite code “' + String(m.ref).trim().slice(0, 16) + '”. Check the spelling, or leave it empty.');
      const K = devKeys(socket, m), strong = await store.linked('devs', K.strong);
      const linked = strong.concat((await store.linked('fps', K.weak)).filter(o => !strong.some(x => x.id === o.id)));
      if (ref && (linked.some(o => o.id === ref.id) || strong.length)) ref = null;   // no invite bonus for inviting yourself
      const r = await store.create(name, pin);
      if (r.error) return fail(cb, 'That name is taken. If it’s you, sign in instead.');
      const pid = r.player.id;
      await withP(pid, async () => {
        await store.stat(pid, { stimulus: true, starter: require("server/store.js").NEW_BANK });   // new players start at 0 and earn their first chips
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
      const p1 = await store.get(socket.pid), n = (((p1 && p1.stats) || {}).wheelSpins || 0) + 1, sup = n % 5 === 0 ? 2 + crypto.randomInt(0, 4) : 1;
      await store.stat(socket.pid, { wheelSpins: n }); if (sup > 1) await store.add(socket.pid, WHEEL[w] * (sup - 1));
      if (WHEEL[w] * sup >= 1000) { const p = await store.get(socket.pid); if (p) bigWin({ name: p.name, game: 'wheel', what: 'Grand Wheel', win: WHEEL[w] * sup }); }
      cb && cb(Object.assign({ wedge: w, prize: WHEEL[w] * sup, base: WHEEL[w], super: sup, wheel: WHEEL }, await meOf(socket.pid)));
    }));
    socket.on('comp.pass', wrapP(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, ps = passOf(st), PD = passNow();
      if (m.act === 'old') {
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
    socket.on('comp.darts', wrapP(async (m, cb) => {
      if (tooSoon(socket.pid, 'darts', 4000)) return fail(cb, 'Easy, grab your darts first.');
      const game = ['axe', 'archery', 'stacker', 'toss', 'hoops', 'moles', 'air', 'light', 'roller'].includes(m.game) ? m.game : 'darts', key = { darts: 'dartsBest', axe: 'axeBest', archery: 'archBest', stacker: 'stackBest', toss: 'tossBest', hoops: 'hoopBest', moles: 'moleBest', air: 'airBest', light: 'lightBest', roller: 'rollBest' }[game];
      const score = Math.max(0, Math.min({ darts: 180, stacker: 250, toss: 500, hoops: 200, moles: 120, air: 90, light: 50, roller: 900 }[game] || 30, m.score | 0));
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, best = Math.max(st[key] || 0, score);
      await store.stat(socket.pid, { [key]: best, darts: (st.darts || 0) + 1 }); if (game === 'darts' && p) LIVE.record('darts', p.name, score);
      const xp = game === 'darts' ? Math.min(30, Math.round(score / 6)) + 5 : game === 'stacker' ? Math.min(30, score) + 5 : game === 'toss' || game === 'roller' ? Math.min(30, Math.round(score / 10)) + 5 : Math.min(30, score) + 5;
      await xpNow(socket.pid, xp); await missionTick(socket.pid, 'skill', 1); await challengeTick(socket.pid, 'skill', 1); await challengeTick(socket.pid, game, score);
      const cbk = await comebackRound(socket.pid);
      cb && cb(Object.assign({ score, best, xp, newBest: score > (st[key] || 0) }, await meOf(socket.pid), { quest: cbk }));
    }));
    if (process.env.FAIRPLAY_TEST === '1') socket.on('test.grant', wrapP(async (m, cb, pid) => {
      if (m.fast > 0) { await xpNow(pid, m.fast | 0, true); return cb && cb({ ok: true }); }
      const p = await store.get(pid), st = p.stats || {}, ps = passOf(st); ps.xp = (ps.xp || 0) + (m.xp | 0);
      await store.stat(pid, { freeSpins: (st.freeSpins || 0) + (m.freeSpins | 0), boxes: (st.boxes || 0) + (m.boxes | 0), pass: ps }); if (m.chips > 0) await store.add(pid, m.chips | 0); cb && cb({ ok: true });
    }));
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
    socket.on('comp.bug', wrap(async (m, cb) => {
      const text = String(m.text || '').replace(/\s+$/, '').slice(0, 1500);
      if (text.trim().length < 5) return fail(cb, 'Tell us a little more about what went wrong.');
      const k = socket.pid || socket.handshake.address || socket.id, t = Date.now(), last = bugBusy.get(k) || [];
      const recent = last.filter(x => t - x < 3600e3); if (recent.length >= 5) return fail(cb, 'Thanks! That is plenty of reports for this hour.');
      recent.push(t); bugBusy.set(k, recent); if (bugBusy.size > 2000) bugBusy.clear();
      const p = socket.pid ? await store.get(socket.pid) : null;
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
      const S = stakesOf(game, k), solo = !!m.solo;
      const settings = Object.assign({ comp: true, solo, stakes: k, startingStack: S.botStack, turnSeconds: 30, autoDeal: true, srvDrive: true,
        botLevel: 'pros', botRebuy: true, rebuys: false, listed: !solo && !!m.listed }, S);
      if (game === 'blackjack') settings.decks = 6;
      delete settings.botStack; delete settings.label;
      const code = genCode(), now = Date.now();
      const r = FE.freshRoom(game, code, uid, null, settings, now);
      r.seats[0] = null;
      const nb = game === 'blackjack' ? 0 : 1;
      for (let k = 1; k <= nb; k++) { const i = Math.max(1, Math.min(r.seats.length - 1, Math.round(k * r.seats.length / (nb + 1)))); r.seats[r.seats[i] ? FE.spreadEmpty(r) : i] = (game === 'poker' && FE.rotateBot(r, now)) || FE.makeBot(r, now); }
      r.log.push('🏆 Competitive table (' + S.label + ').');
      docs.set(roomPath(code), { data: r, at: now });
      const res = await seatPlayer(code, uid, socket.pid, m.buyin, 0);
      if (res.error) { docs.delete(roomPath(code)); return fail(cb, res.error); }
      cb && cb({ ok: true, code });
    }));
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

  async function whoReview() { return null; }
  async function banReview() { return null; }
  return { banReview, isModUid, mailCsv: () => MAIL.csv(), redact, newDevCookie, cookieDev, lightning, LT_K, LT_M, check, after, closing, attach, lookOf, onlineCount: () => onlineP.size, rlWins, RL_RED, REF_HANDS, IB_STAKES, slotPay, SLOT_SYM, SLOT_W, SLOT_W_LUCKY, luckyAt, bugImg: async (id, n) => { const r = (store.bugs ? await store.bugs(500) : []).find(x => x.id === id); return r && (r.imgs || [])[n | 0]; }, bugs: async n => { const st = (await store.kvGet('report_status')) || {}; return (store.bugs ? await store.bugs(n) : []).map(x => Object.assign({}, x, { imgs: (x.imgs || []).length, status: (st[x.id] || {}).s || 'new' })); }, stakesOf, POKER_STAKES, BJ_STAKES, WHEEL, isComp };
};

},
"src/engine.js": function(module, exports, require, __dirname){
/* ================= FELT ENGINE (pure, no DOM) ================= */
var FE = (function(){
"use strict";

var SUITS = ['s','h','d','c'];
var SUIT_SYMBOL = {s:'♠', h:'♥', d:'♦', c:'♣'};
var RANK_LABEL = {14:'A',13:'K',12:'Q',11:'J',10:'10',9:'9',8:'8',7:'7',6:'6',5:'5',4:'4',3:'3',2:'2'};
var RANK_WORD = {14:'Ace',13:'King',12:'Queen',11:'Jack',10:'Ten',9:'Nine',8:'Eight',7:'Seven',6:'Six',5:'Five',4:'Four',3:'Three',2:'Two'};
var RANK_PL = {14:'Aces',13:'Kings',12:'Queens',11:'Jacks',10:'Tens',9:'Nines',8:'Eights',7:'Sevens',6:'Sixes',5:'Fives',4:'Fours',3:'Threes',2:'Twos'};
var CATS = ['High Card','Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush','Royal Flush'];
var POKER_SEATS = 8, BJ_SEATS = 5, RAISE_CAP = 4;
var BOT_NAMES = ['Ace','Belle','Chip','Deuce','Echo','Flo','Grit','Hex','Ivy','Jett','Kit','Lux'];
var BOT_STYLES = [
  {key:'rock',   label:'Tight',      loose:-0.06, aggr:0.35, bluff:0.03},
  {key:'shark',  label:'Sharp',      loose: 0.00, aggr:0.65, bluff:0.08},
  {key:'maniac', label:'Wild',       loose: 0.08, aggr:0.85, bluff:0.18},
  {key:'station',label:'Sticky',     loose: 0.10, aggr:0.20, bluff:0.02}
];

var SKILLS = [
  {key:'beginner', label:'Beginner', short:'Beginner'},
  {key:'regular',  label:'Regular',  short:'Regular'},
  {key:'expert',   label:'Expert',   short:'Expert'}
];
/* table default: settings.botLevel = beginner|regular|expert|mixed (legacy easy/normal/hard accepted) */
function normLevel(v){ return v==='easy'?'beginner':v==='hard'?'expert':v==='normal'?'regular':(v||'regular'); }
function pickSkill(st){
  var lv = normLevel(st.settings && st.settings.botLevel);
  if(lv==='mixed') return ['beginner','regular','expert'][randInt(3)];
  return SKILLS.some(function(k){ return k.key===lv; }) ? lv : 'regular';
}
function skillOf(st, s){
  if(s && s.skill) return s.skill;
  var lv = normLevel(st.settings && st.settings.botLevel);
  return lv==='pros' ? 'expert' : lv==='mixed' ? 'regular' : (SKILLS.some(function(k){ return k.key===lv; }) ? lv : 'regular');
}
function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }
function fmt(n){ n = Math.round(n||0); return n.toLocaleString('en-US'); }
function cardStr(c){ return RANK_LABEL[c.r]+SUIT_SYMBOL[c.s]; }
function buildDeck(n){
  var d=[]; n = n||1;
  for(var k=0;k<n;k++) for(var si=0;si<4;si++) for(var r=2;r<=14;r++) d.push({r:r, s:SUITS[si]});
  return d;
}
/* Cryptographically secure, unbiased RNG (Web Crypto). Falls back to Math.random only if crypto is missing. */
var _cr = (typeof globalThis!=='undefined' && globalThis.crypto && globalThis.crypto.getRandomValues) ? globalThis.crypto : null;
var _rb = new Uint32Array(128), _ri = 128;
function _u32(){ if(_ri>=128){ _cr.getRandomValues(_rb); _ri=0; } return _rb[_ri++]; }
function randInt(n){
  n = Math.floor(n); if(!(n > 1)) return 0;   // randInt(0), randInt(1), negatives or NaN: nothing to pick from (audit #2)
  if(!_cr) return Math.floor(Math.random()*n);
  var lim = 4294967296 - (4294967296 % n), x;
  do { x = _u32(); } while(x >= lim);   // rejection sampling: no modulo bias
  return x % n;
}
function rand(){ return _cr ? _u32()/4294967296 : Math.random(); }
function shuffle(a, rnd){
  for(var i=a.length-1;i>0;i--){ var j = rnd ? Math.floor(rnd()*(i+1)) : randInt(i+1); var t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
function logMsg(st, text){
  st.log = st.log || [];
  st.log.push(text);
  if(st.log.length>60) st.log = st.log.slice(-60);
}
function seatName(st, i){
  var s = st.seats[i]; if(!s) return 'Seat '+(i+1);
  return s.bot ? (s.botName||'Bot') : ('\u2063'+s.id+'\u2063');
}
function markAction(st, i, text, now){
  var s = st.seats[i]; if(!s) return;
  s.lastAction = {text:text, at:now||Date.now(), n:(st.actionSeq=(st.actionSeq||0)+1)};
}

/* ================= HAND EVALUATION ================= */
/* score = cat*15^5 + k1*15^4 + ... ; higher is better. cat 0..8 */
var P15 = [759375, 50625, 3375, 225, 15, 1];
function enc(cat, ks){
  var v = cat*P15[0];
  for(var i=0;i<5;i++) v += (ks[i]||0)*P15[i+1];
  return v;
}
function straightHigh(mask){
  if(mask & (1<<14)) mask |= 2; // ace low
  for(var h=14; h>=5; h--){
    var need = (31 << (h-4));
    if((mask & need) === need) return h;
  }
  return 0;
}
function topBits(mask, n){
  var out=[];
  for(var r=14; r>=2 && out.length<n; r--) if(mask & (1<<r)) out.push(r);
  return out;
}
function eval7(cards){
  var cnt = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  var sm = {s:0,h:0,d:0,c:0}, sc = {s:0,h:0,d:0,c:0};
  var all = 0, i, c;
  for(i=0;i<cards.length;i++){
    c = cards[i]; cnt[c.r]++; sm[c.s] |= (1<<c.r); sc[c.s]++; all |= (1<<c.r);
  }
  var fs = null;
  for(var k in sc){ if(sc[k]>=5){ fs=k; break; } }
  if(fs){
    var sf = straightHigh(sm[fs]);
    if(sf) return enc(8,[sf]);
  }
  var quads=[], trips=[], pairs=[], singles=[];
  for(var r=14;r>=2;r--){
    if(cnt[r]===4) quads.push(r);
    else if(cnt[r]===3) trips.push(r);
    else if(cnt[r]===2) pairs.push(r);
    else if(cnt[r]===1) singles.push(r);
  }
  if(quads.length){
    var q = quads[0];
    var kick = topBits(all & ~(1<<q), 1);
    return enc(7,[q, kick[0]||0]);
  }
  if(trips.length && (trips.length>1 || pairs.length)){
    var t = trips[0];
    var p = Math.max(trips.length>1?trips[1]:0, pairs.length?pairs[0]:0);
    return enc(6,[t,p]);
  }
  if(fs) return enc(5, topBits(sm[fs],5));
  var st = straightHigh(all);
  if(st) return enc(4,[st]);
  if(trips.length){
    var t2 = trips[0];
    return enc(3,[t2].concat(topBits(all & ~(1<<t2),2)));
  }
  if(pairs.length>=2){
    var a=pairs[0], b=pairs[1];
    return enc(2,[a,b].concat(topBits(all & ~(1<<a) & ~(1<<b),1)));
  }
  if(pairs.length===1){
    var pp = pairs[0];
    return enc(1,[pp].concat(topBits(all & ~(1<<pp),3)));
  }
  return enc(0, topBits(all,5));
}
function decode(score){
  var cat = Math.floor(score/P15[0]), rest = score - cat*P15[0], ks=[];
  for(var i=1;i<6;i++){ ks.push(Math.floor(rest/P15[i])); rest -= ks[i-1]*P15[i]; }
  return {cat:cat, ks:ks};
}
function handCategory(score){ var d=decode(score); return (d.cat===8 && d.ks[0]===14) ? 9 : d.cat; }
function handName(score){
  var d = decode(score), k = d.ks;
  switch(d.cat){
    case 8: return k[0]===14 ? 'Royal Flush' : 'Straight Flush, '+RANK_WORD[k[0]]+'-high';
    case 7: return 'Four of a Kind, '+RANK_PL[k[0]];
    case 6: return 'Full House, '+RANK_PL[k[0]]+' full of '+RANK_PL[k[1]];
    case 5: return 'Flush, '+RANK_WORD[k[0]]+'-high';
    case 4: return 'Straight, '+RANK_WORD[k[0]]+'-high';
    case 3: return 'Three of a Kind, '+RANK_PL[k[0]];
    case 2: return 'Two Pair, '+RANK_PL[k[0]]+' and '+RANK_PL[k[1]];
    case 1: return 'Pair of '+RANK_PL[k[0]];
    default: return RANK_WORD[k[0]]+'-high';
  }
}
/* idea #59: one plain line on why the winning hand beat the best losing hand */
var CAT_NAME = ['High card','Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush'];
function whyWins(w, l){
  if(!(w>l)) return '';
  var a = decode(w), b = decode(l), A = a.ks, B = b.ks, i = 0;
  if(a.cat!==b.cat) return (handCategory(w)===9?'Royal Flush':CAT_NAME[a.cat])+' beats '+(handCategory(l)===9?'Royal Flush':CAT_NAME[b.cat]);
  while(i<5 && A[i]===B[i]) i++;
  if(i>=5) return '';
  var c = a.cat, wd = RANK_WORD[A[i]], ld = RANK_WORD[B[i]], wp = RANK_PL[A[i]], lp = RANK_PL[B[i]];
  if(c===8 || c===4 || c===5) return wd+'-high '+CAT_NAME[c]+' beats '+ld+'-high '+CAT_NAME[c];
  if(c===6) return i===0 ? wp+' full beats '+lp+' full' : 'Both '+RANK_PL[A[0]]+' full: '+wp+' beat '+lp;
  if(i===0 && c>0) return CAT_NAME[c]+': '+wp+' beat '+lp;
  if(c===2 && i===1) return 'Both have '+RANK_PL[A[0]]+' up: second pair '+wp+' beat '+lp;
  if(c===0) return i===0 ? wd+'-high beats '+ld+'-high' : 'Same high cards until '+wd+' beats '+ld;
  return 'Same '+CAT_NAME[c].toLowerCase()+': '+wd+' kicker beats '+ld;
}
/* the five cards that make the best hand (for highlighting) */
function best5(cards){
  var target = eval7(cards), n=cards.length;
  if(n<=5) return cards.slice();
  for(var a=0;a<n;a++) for(var b=a+1;b<n;b++) for(var c=b+1;c<n;c++) for(var d=c+1;d<n;d++) for(var e=d+1;e<n;e++){
    var five=[cards[a],cards[b],cards[c],cards[d],cards[e]];
    if(eval7(five)===target) return five;
  }
  return cards.slice(0,5);
}
function sameCard(a,b){ return a && b && a.r===b.r && a.s===b.s; }

/* ================= EQUITY ================= */
function remainingDeck(known){
  var d = buildDeck(1);
  return d.filter(function(c){ return !known.some(function(k){ return sameCard(k,c); }); });
}
/* my win share vs nOpp random hands, Monte Carlo */
function equityVsRandom(hole, board, nOpp, iters){
  if(!hole || hole.length<2 || nOpp<1) return null;
  iters = iters || 600;
  var deck = remainingDeck(hole.concat(board));
  var need = 5 - board.length, total = 0;
  for(var it=0; it<iters; it++){
    var take = need + nOpp*2;
    for(var i=0;i<take;i++){ var j=i+Math.floor(Math.random()*(deck.length-i)); var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
    var full = board.concat(deck.slice(0,need));
    var mine = eval7(hole.concat(full));
    var best = mine, tie = 1, beaten=false;
    for(var o=0;o<nOpp;o++){
      var os = eval7([deck[need+o*2], deck[need+o*2+1]].concat(full));
      if(os>best){ beaten=true; break; }
      if(os===mine) tie++;
    }
    if(!beaten) total += 1/tie;
  }
  return total/iters;
}
/* my equity when each opponent's cards are drawn from their estimated range (top `w` share of hands, Chen-ranked).
   Uses only public info: my cards, the board, and each opponent's observed tendencies. */
function equityVsRanges(hole, board, widths, iters){
  if(!hole || hole.length<2 || !widths.length) return null;
  iters = iters || 600;
  var deck = remainingDeck(hole.concat(board)), need = 5-board.length, total = 0, n = deck.length;
  for(var it=0; it<iters; it++){
    for(var i=0;i<need;i++){ var j=i+Math.floor(Math.random()*(n-i)); var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
    var full = board.concat(deck.slice(0,need)), used = need, opp = [];
    for(var o=0;o<widths.length;o++){
      var w = widths[o], pick = null;
      for(var tries=0; tries<40; tries++){
        var a = used+Math.floor(Math.random()*(n-used)), b = used+Math.floor(Math.random()*(n-used));
        if(a===b) continue;
        var h = [deck[a], deck[b]];
        if(tries===39 || prePct(h) <= w){ pick=[a,b]; break; }
      }
      if(!pick) { pick=[used, used+1]; }
      var x = deck[pick[0]], y = deck[pick[1]];
      deck[pick[0]] = deck[used]; deck[used] = x; if(pick[1]===used) pick[1]=pick[0]; 
      deck[pick[1]] = deck[used+1]; deck[used+1] = y;
      opp.push([deck[used], deck[used+1]]); used += 2;
    }
    var mine = eval7(hole.concat(full)), tie = 1, beaten = false;
    for(var q=0;q<opp.length;q++){ var os = eval7(opp[q].concat(full)); if(os>mine){ beaten=true; break; } if(os===mine) tie++; }
    if(!beaten) total += 1/tie;
  }
  return total/iters;
}
/* draws: outs that improve to a likely-best hand (flush / straight) */
function drawOuts(hole, board){
  if(board.length>=5) return 0;
  var all = hole.concat(board), outs = 0;
  var sc = {}; all.forEach(function(c){ sc[c.s]=(sc[c.s]||0)+1; });
  var fd = Object.keys(sc).some(function(k){ return sc[k]===4 && hole.some(function(c){ return c.s===k; }); });
  if(fd) outs += 9;
  var rs = {}; all.forEach(function(c){ rs[c.r]=1; if(c.r===14) rs[1]=1; });
  var best = 0;
  for(var lo=1; lo<=10; lo++){ var have=0, miss=0; for(var r=lo;r<lo+5;r++){ if(rs[r]) have++; else miss++; } if(have===4 && miss===1) best = Math.max(best, (rs[lo]&&rs[lo+4])?4:8); }
  var oe = 0; for(var lo2=1; lo2<=10; lo2++){ var run=true; for(var r2=lo2;r2<lo2+4;r2++) if(!rs[r2]) run=false; if(run && lo2>1 && lo2+4<=14) oe=8; }
  outs += Math.max(best===8?8:best, oe) * (fd?0.75:1);
  return outs;
}

/* idea #57: exact outs to a straight or better on the flop or turn, counting only cards that improve your hand
   (not ones that make the same hand for everyone on the board), with the chance to hit by the river */
function outsHelp(hole, board){
  if(!hole || hole.length!==2 || (board.length!==3 && board.length!==4)) return null;
  var mine = hole.concat(board); if(decode(eval7(mine)).cat >= 4) return null;
  var left = remainingDeck(mine), outs = 0, fl = 0, st = 0;
  left.forEach(function(c){
    var cat = decode(eval7(mine.concat([c]))).cat; if(cat < 4) return;
    var bc = board.length + 1 >= 5 ? decode(eval7(board.concat([c]))).cat : -1; if(bc >= cat) return;
    outs++; if(cat===5 || cat===8) fl++; else st++;
  });
  if(!outs) return null;
  var n = left.length, pct = board.length===3 ? 1 - ((n-outs)*(n-outs-1))/(n*(n-1)) : outs/n;
  return { outs:outs, flush:fl, straight:st, pct:pct, kind: fl && st ? 'a straight or flush' : fl ? 'a flush' : st ? 'a straight' : 'a big hand' };
}

/* exact (or sampled preflop) equity for known hands — used for all-in runouts */
function equityKnown(hands, board){
  var known = board.slice(); hands.forEach(function(h){ known = known.concat(h); });
  var deck = remainingDeck(known), need = 5-board.length;
  var eq = hands.map(function(){ return 0; }), runs = 0;
  function score(full){
    var sc = hands.map(function(h){ return eval7(h.concat(full)); });
    var mx = Math.max.apply(null, sc), w = sc.filter(function(v){ return v===mx; }).length;
    sc.forEach(function(v,i){ if(v===mx) eq[i] += 1/w; });
    runs++;
  }
  if(need===0) score(board);
  else if(need===1){ deck.forEach(function(c){ score(board.concat([c])); }); }
  else if(need===2){ for(var a=0;a<deck.length;a++) for(var b=a+1;b<deck.length;b++) score(board.concat([deck[a],deck[b]])); }
  else {
    for(var it=0; it<2500; it++){
      for(var i=0;i<need;i++){ var j=i+Math.floor(Math.random()*(deck.length-i)); var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
      score(board.concat(deck.slice(0,need)));
    }
  }
  return eq.map(function(v){ return v/runs; });
}

/* ================= SEATS (shared) ================= */
function newSeat(o){
  return {
    id:o.id, name:o.name||null, bot:!!o.bot, botName:o.botName||null, style:o.style||null, skill:o.skill||null, pro:o.pro||null,
    stack:o.stack||0, buyIn:o.stack||0, sittingOut:false, away:false, timeouts:0,
    claimBy:null, claimName:null, leaveAfter:null,
    joinedAt:o.now||Date.now(), stats:{hands:0, won:0, best:0},
    inHand:false, folded:false, allIn:false, bet:0, contributed:0, acted:false, raiseLocked:false, cards:null,
    bjBet:0, lastBet:0, hands:[]
  };
}
function rotateBot(st, now){
  var seated = st.seats.filter(Boolean).map(function(x){ return x.pro; });
  var pool = PROS.filter(function(p){ return p.key!=='arthur' && seated.indexOf(p.key)<0; });
  if(!pool.length) return null;
  var p = pool[randInt(pool.length)];
  var b = makeBot(st, now, null, p.key); b.skill = 'expert'; return b;
}
function makeBot(st, now, skill, pro){
  if(!pro && !skill && normLevel(st.settings && st.settings.botLevel)==='pros'){
    var used0 = st.seats.filter(Boolean).map(function(x){ return x.pro; });
    var pros0 = PROS.filter(function(x){ return x.group!=='character'; });
    var free0 = pros0.filter(function(x){ return used0.indexOf(x.key)<0; });
    pro = (free0.length ? free0 : pros0)[randInt(free0.length || pros0.length)].key;
  }
  if(pro){
    var P0 = PROS.filter(function(x){ return x.key===pro; })[0];
    if(P0){
      var taken = st.seats.some(function(x){ return x && x.bot && x.botName===P0.name; });
      return newSeat({id:'bot_'+rand().toString(36).slice(2,9), bot:true, botName:taken?P0.name+' II':P0.name, style:P0.style, skill:P0.skill||'expert', pro:P0.key, stack:st.settings.startingStack, now:now});
    }
  }
  var used = st.seats.filter(Boolean).map(function(s){ return s.botName; });
  var free = BOT_NAMES.filter(function(n){ return used.indexOf(n)<0; });
  var name = free.length ? free[randInt(free.length)] : ('Bot '+(10+randInt(90)));
  var style = BOT_STYLES[randInt(BOT_STYLES.length)].key;
  return newSeat({id:'bot_'+rand().toString(36).slice(2,9), bot:true, botName:name, style:style, skill:skill||pickSkill(st), stack:st.settings.startingStack, now:now});
}
/* a bot the host built: tight 0-100 (100 = plays only good hands), aggr 0-100, bluff 0-100, banter quiet|chatty|spicy */
function customStyle(c){ var n = function(v){ v = +v; return isFinite(v) ? Math.max(0, Math.min(100, v)) / 100 : 0.5; };
  return { key:'custom', label:'Custom', loose: 0.12 - n(c.tight)*0.22, aggr: 0.1 + n(c.aggr)*0.85, bluff: n(c.bluff)*0.25 }; }
function makeCustomBot(st, now, c){
  c = c || {}; var name = String(c.name||'').replace(/[^\w '’.\-]/g,'').trim().slice(0,18) || 'Custom bot';
  var taken = st.seats.some(function(x){ return x && x.bot && x.botName===name; });
  var skill = {beginner:1, regular:1, expert:1}[c.skill] ? c.skill : 'regular';
  var cst = customStyle(c), style = cst.aggr > 0.7 ? 'maniac' : cst.loose < -0.04 ? 'rock' : cst.loose > 0.06 ? 'station' : 'shark';
  var b = newSeat({id:'bot_'+rand().toString(36).slice(2,9), bot:true, botName: taken ? name+' II' : name, style:style, skill:skill, stack:st.settings.startingStack, now:now});
  b.custom = { tight:+c.tight||50, aggr:+c.aggr||50, bluff:+c.bluff||30, banter: {quiet:1, chatty:1, spicy:1}[c.banter] ? c.banter : 'chatty' };
  return b;
}
function cycleSkill(s){
  var order = ['beginner','regular','expert'], k = order.indexOf(s.skill||'regular');
  s.skill = order[(k+1)%3]; return s.skill;
}
function firstEmpty(st){ for(var i=0;i<st.seats.length;i++) if(!st.seats[i]) return i; return -1; }
function spreadEmpty(st){
  var n = st.seats.length, best = -1, bd = -1, taken = [];
  for(var i=0;i<n;i++) if(st.seats[i]) taken.push(i);
  if(!taken.length) return firstEmpty(st);
  for(var j=0;j<n;j++){ if(st.seats[j]) continue; var d = n; for(var k=0;k<taken.length;k++){ var a = Math.abs(j-taken[k]); d = Math.min(d, a, n-a); } if(d>bd){ bd = d; best = j; } }
  return best;
}
function findSeatOf(st, id){ for(var i=0;i<st.seats.length;i++) if(st.seats[i] && st.seats[i].id===id && !st.seats[i].bot) return i; return -1; }
function seatBusy(st, i){
  var s = st.seats[i]; if(!s) return false;
  if(st.game==='blackjack') return (st.phase==='playing'||st.phase==='dealer') && s.hands && s.hands.length>0;
  if(st.game==='inbetween') return !!(st.ib && st.ib.seat===i && st.phase==='turn');
  return st.phase==='hand' && s.inHand && !s.folded;
}
function toHuman(s, id, name){
  s.id = id; s.name = null; s.bot = false; s.botName = null; s.style = null; s.skill = null; s.pro = null; s.custom = null; delete s.tell;
  s.away = false; s.timeouts = 0; s.claimBy = null; s.claimName = null; s.sittingOut = false;
  s.stats = {hands:0, won:0, best:0}; s.buyIn = s.stack;
}
function toBot(st, s){
  var b = makeBot(st);
  var prev = '\u2063'+s.id+'\u2063';
  s.bot = true; s.botName = b.botName; s.style = b.style; s.skill = b.skill; s.pro = null; s.custom = null; delete s.tell; s.id = b.id; s.away=false; s.timeouts=0; s.sittingOut=false;
  return prev;
}
/* applied between hands/rounds */
function applySeatChanges(st, now){
  for(var i=0;i<st.seats.length;i++){
    var s = st.seats[i]; if(!s) continue;
    if(s.leaveAfter==='remove'){ logMsg(st, seatName(st,i)+' left the table.'); st.seats[i]=null; continue; }
    if(st.settings.comp && !s.bot){
      if(s.away){ if(!s.awaySince) s.awaySince = now||0; if(!s.sittingOut){ s.sittingOut = true; s.autoOut = true; }
        if(now && now - s.awaySince > 15*60e3){ logMsg(st, seatName(st,i)+' was away too long; their chips went back to their bank.'); st.seats[i]=null; continue; } }
      else { s.awaySince = null; if(s.autoOut){ s.sittingOut = false; s.autoOut = false; } }
    }
    if(s.leaveAfter==='bot'){ s.leaveAfter=null; var prev=toBot(st, s); logMsg(st, 'Bot '+s.botName+' took over for '+(prev||'a player')+'.'); }
    if(s.claimBy){
      var nm = '\u2063'+s.claimBy+'\u2063', was = s.botName;
      toHuman(s, s.claimBy, nm);
      logMsg(st, nm+' took over '+(was||'a bot')+'’s seat.');
    }
    if(s.bot && st.settings.comp && st.game==='poker'){
      var broke = s.stack < (st.settings.bigBlind||10)*10, due = (st.handNumber||0) > 0 && (st.handNumber % 12 === 0) && i === (Math.floor((st.handNumber||0)/12) % st.seats.length);
      if(broke || due){ var was = s.botName, nb = rotateBot(st, now); if(nb){ st.seats[i] = nb; logMsg(st, was+' leaves. '+nb.botName+' sits down.'); continue; } }
    }
    if(s.bot && st.settings.botRebuy!==false){
      var low = st.game==='blackjack' ? (s.stack < (st.settings.minBet||10)) : st.game==='inbetween' ? (s.stack < (st.settings.ante||10)*3) : (s.stack<=0);
      if(low){ s.stack += st.settings.startingStack; s.buyIn += st.settings.startingStack; logMsg(st, s.botName+' re-buys.'); }
    }
  }
  var humans = st.seats.filter(function(s){ return s && !s.bot; });
  if(!humans.some(function(s){ return s.id===st.hostId; })){
    var co = (st.cohosts||[]).filter(function(id){ return humans.some(function(s){ return s.id===id; }); })[0];   // a co-host takes over first (#196)
    st.hostId = co || (humans.length ? humans[0].id : st.hostId);
  }
  if(st.cohosts) st.cohosts = st.cohosts.filter(function(id){ return id!==st.hostId; });
}

/* ================= ROOMS ================= */
var POLL_SECS = 60, POLLS = {
  blinds: {q:'Double the blinds?', games:['poker']},
  bomb:   {q:'Turn bomb pots on (every 10th hand)?', games:['poker']},
  bot:    {q:'Add a bot?', games:['poker','blackjack','inbetween']},
  rebuys: {q:'Turn re-buys off (last one standing wins)?', games:['poker','blackjack','inbetween']}
};
function pollVoters(st){ return st.seats.filter(function(z){ return z && !z.bot; }).map(function(z){ return z.id; }); }
function pollOpen(st, now){ return st.poll && !st.poll.done && (now - st.poll.at) < POLL_SECS*1000 ? st.poll : null; }
function pollStart(st, id, kind, now){
  if(st.settings.comp) return {error:'Votes are for casual tables.'};
  var P = POLLS[kind]; if(!P || P.games.indexOf(st.game)<0) return {error:'That vote isn’t available here.'};
  if(pollVoters(st).indexOf(id)<0) return {error:'Take a seat to start a vote.'};
  if(pollOpen(st, now)) return {error:'A vote is already running.'};
  if(kind==='bot' && firstEmpty(st)<0) return {error:'The table is full.'};
  st.poll = {id:(st.poll ? st.poll.id : 0)+1, kind:kind, q:P.q, by:id, at:now, yes:[], no:[], done:false};
  logMsg(st, seatName(st, findSeatOf(st, id))+' starts a vote: '+P.q);
  return pollVote(st, id, true, now);
}
function pollVote(st, id, yes, now){
  var p = pollOpen(st, now); if(!p) return {error:'No vote is running.'};
  var V = pollVoters(st); if(V.indexOf(id)<0) return {error:'Only seated players vote.'};
  p.yes = p.yes.filter(function(x){ return x!==id; }); p.no = p.no.filter(function(x){ return x!==id; });
  (yes ? p.yes : p.no).push(id);
  var need = Math.floor(V.length/2)+1;
  if(p.yes.length >= need){ p.done = true; p.passed = true; pollApply(st, p.kind, now); logMsg(st, 'Vote passed ('+p.yes.length+' of '+V.length+'): '+p.q.replace(/\?$/,'')+'.'); }
  else if(p.no.length > V.length - need){ p.done = true; p.passed = false; logMsg(st, 'Vote failed: '+p.q); }
  return {state:st};
}
function pollApply(st, kind, now){
  var S = st.settings;
  if(kind==='blinds'){ S.smallBlind = Math.min(100000, (S.smallBlind||1)*2); S.bigBlind = Math.min(200000, (S.bigBlind||2)*2); }
  else if(kind==='bomb') S.bombEvery = 10;
  else if(kind==='rebuys'){ S.rebuys = false; S.botRebuy = false; }
  else if(kind==='bot'){ var e = firstEmpty(st); if(e>=0){ var b = makeBot(st, now); if(st.game!=='poker') b.stack = S.startingStack||b.stack; st.seats[e] = b; } }
}
function freshRoom(game, code, host, hostName, settings, now){
  var st = {
    v:2, game:game, code:code, createdAt:now, updatedAt:now, hostId:host, phase:'lobby',
    settings:settings, seats:new Array(game==='blackjack'?BJ_SEATS:game==='inbetween'?IB_SEATS:POKER_SEATS).fill(null),
    handNumber:0, log:['Table created.'], actionSeq:0
  };
  if(game==='poker'){
    st.dealerSeat=-1; st.turnSeat=-1; st.turnId=0; st.bettingRound='preflop'; st.currentBet=0; st.minRaise=settings.bigBlind;
    st.pot=0; st.community=[]; st.deck=[]; st.result=null; st.runout=false;
  } else if(game==='inbetween'){
    st.pot=0; st.deck=[]; st.ib=null; st.turnId=0; st.round=0;
  } else {
    st.shoe=[]; st.cutAt=0; st.rc=0; st.dealer={cards:[], hole:true}; st.turn={seat:-1, hand:0}; st.turnId=0; st.round=0;
  }
  var s = newSeat({id:host, stack:settings.startingStack, now:now});
  st.seats[0] = s;
  return st;
}

/* ================= POKER ================= */
function idxs(st){ var a=[]; for(var i=0;i<st.seats.length;i++) a.push(i); return a; }
function after(st, from, pred){
  var n=st.seats.length, out=[];
  for(var k=1;k<=n;k++){ var i=((from+k)%n+n)%n; if(pred(i)) out.push(i); }
  return out;
}
function canAct(st,i){ var s=st.seats[i]; return !!(s && s.inHand && !s.folded && !s.allIn); }
function live(st,i){ var s=st.seats[i]; return !!(s && s.inHand && !s.folded); }
function liveIdx(st){ return idxs(st).filter(function(i){ return live(st,i); }); }
function actIdx(st){ return idxs(st).filter(function(i){ return canAct(st,i); }); }
function playable(st,i){ var s=st.seats[i]; return !!(s && !s.sittingOut && s.stack>0 && !s.leaveAfter); }

function pokerStart(st, now){
  if(st.phase==='hand') return {error:'A hand is already running.'};
  applySeatChanges(st, now);
  var ready = idxs(st).filter(function(i){ return playable(st,i); });
  if(ready.length<2) return {error:'Need at least 2 players with chips. Add a bot!'};
  st.seats.forEach(function(s,i){
    if(!s) return;
    s._seenPre=false; s._vp=false; s._pf=false;
    s.inHand = playable(st,i); s.folded=false; s.allIn=false; s.bet=0; s.contributed=0; s.acted=false; s.raiseLocked=false; s.raisedSt=false; s.cards=null; s.shown=false;
    if(s.inHand) s.stats.hands++;
    s.tbank = Math.min(40, (s.tbank==null ? 35 : s.tbank) + 5);   // time bank: refills 5s a hand, up to 40s
  });
  st.turnExtra = null;
  var order0 = after(st, st.dealerSeat>=0?st.dealerSeat:-1, function(i){ return st.seats[i] && st.seats[i].inHand; });
  st.dealerSeat = order0[0];
  var deck = shuffle(buildDeck(1));
  var inHand = after(st, st.dealerSeat, function(i){ return st.seats[i] && st.seats[i].inHand; });
  inHand.forEach(function(i){ st.seats[i].cards=[deck.pop()]; });
  inHand.forEach(function(i){ st.seats[i].cards.push(deck.pop()); });
  st.deck = deck; st.community=[]; st.bettingRound='preflop'; st.pot=0; st.currentBet=0;
  st.minRaise = st.settings.bigBlind; st.raises = 0; st.result=null; st.runout=false; st.runoutEq=null; st.pfAggr=-1; st.cbetOn=false; st.aggrSeat=-1; st.aggrRound=null;
  st.handNumber=(st.handNumber||0)+1; st.phase='hand'; st.collect=null;
  var sb, bb;
  if(inHand.length===2){ sb = st.dealerSeat; bb = inHand[0]===st.dealerSeat ? inHand[1] : inHand[0]; }
  else { sb = inHand[0]; bb = inHand[1]; }
  st.sbSeat=sb; st.bbSeat=bb; st.bomb = false;
  logMsg(st, '— Hand #'+st.handNumber+' — '+seatName(st,st.dealerSeat)+' has the button.');
  var casualRule = !st.settings.comp;
  if(aofOn(st)) casualRule = false;   // all-in or fold always plays with blinds
  if(casualRule && isBomb(st)){
    var bx = st.settings.bigBlind*BOMB_X; st.bomb = true;
    inHand.forEach(function(i){ post(st, i, bx, 'Bomb', now); });
    logMsg(st, 'BOMB POT! Everyone puts in '+fmt(bx)+' and the flop comes right away.');
    st.currentBet = bx;
    return {state:progress(st, now)};
  }
  if(casualRule && st.settings.anteOnly){
    var an = st.settings.smallBlind||1;
    inHand.forEach(function(i){ var z = st.seats[i], a = Math.min(z.stack, an); z.stack -= a; z.contributed += a; st.pot += a; if(z.stack===0) z.allIn = true; markAction(st, i, 'Ante '+fmt(a), now); });
    logMsg(st, 'Everyone antes '+fmt(an)+'.');
    st.currentBet = 0;
    var firstA = after(st, st.dealerSeat, function(i){ return canAct(st,i); });
    setTurn(st, firstA.length?firstA[0]:-1, now);
    if(actIdx(st).length<=1) return {state:progress(st, now)};
    return {state:st};
  }
  post(st, sb, st.settings.smallBlind, 'SB', now);
  post(st, bb, st.settings.bigBlind, 'BB', now);
  st.currentBet = st.settings.bigBlind;
  var first = after(st, bb, function(i){ return canAct(st,i); });
  setTurn(st, first.length?first[0]:-1, now);
  if(actIdx(st).length===0 || (actIdx(st).length===1 && st.seats[actIdx(st)[0]].bet>=st.currentBet)) return {state:progress(st, now)};
  return {state:st};
}
var BOMB_X = 5;
function isBomb(st){ var n = +st.settings.bombEvery||0; return n>=2 && !st.settings.comp && (st.handNumber||0) % n === 0; }
function post(st, i, amt, label, now){
  var s = st.seats[i], a = Math.min(s.stack, amt);
  s.stack-=a; s.bet+=a; s.contributed+=a; st.pot+=a;
  if(s.stack===0) s.allIn=true;
  markAction(st, i, label+' '+fmt(a), now);
}
function capOf(st){ var c = +st.settings.capBB||0; return (c>0 && !st.settings.comp && !aofOn(st)) ? c*(st.settings.bigBlind||1) : Infinity; }
function aofOn(st){ return !!(st.settings && st.settings.aof && !st.settings.comp); }
function capLeft(st, s){ return Math.max(0, capOf(st) - (s.contributed||0)); }
function capped(st, s){ return capOf(st)!==Infinity && (s.contributed||0) >= capOf(st); }
function setTurn(st, i, now){ st.turnSeat=i; st.turnStartedAt=now; st.turnId=(st.turnId||0)+1; }

function legal(st, i){
  var s = st.seats[i];
  if(!s || st.phase!=='hand' || st.turnSeat!==i || !canAct(st,i)) return null;
  var room = capLeft(st, s);   // cap-limit tables (idea #13): nobody puts in more than the cap in one hand
  var toCall = Math.min(Math.max(0, st.currentBet - s.bet), room);
  var maxTo = s.bet + Math.min(s.stack, room);
  var others = idxs(st).filter(function(j){ return j!==i && canAct(st,j); }).length;
  var canRaise = !s.raiseLocked && !s.raisedSt && (st.raises||0) < RAISE_CAP && maxTo > st.currentBet && (others>0 || toCall===0 && false);
  if(others===0) canRaise = false;
  var minTo = Math.min(maxTo, st.currentBet + st.minRaise);
  if(aofOn(st)){
    var shoved = st.bettingRound!=='preflop' || st.currentBet > (st.settings.bigBlind||0);
    return {toCall:Math.min(toCall, s.stack), canCheck:toCall===0, canCall:toCall>0 && shoved, canRaise:canRaise, minTo:maxTo, maxTo:maxTo, isBet:st.currentBet===0, aof:true};
  }
  return {toCall:Math.min(toCall, s.stack), canCheck:toCall===0, canCall:toCall>0, canRaise:canRaise, minTo:minTo, maxTo:maxTo, isBet:st.currentBet===0};
}

function readOf(st, s){
  st.reads = st.reads || {};
  var k = s.bot ? s.botName : s.id;
  return st.reads[k] || (st.reads[k] = {h:0, vp:0, pf:0, ag:0, pc:0, pfold:0, cbF:0, cbN:0});
}
function noteAction(st, i, type, L){
  var s = st.seats[i], R = readOf(st, s), pre = st.bettingRound==='preflop';
  var aggr = type==='raise'||type==='bet'||type==='allin';
  if(pre){
    if(!s._seenPre){ s._seenPre = true; R.h++; }
    if((aggr || (type==='call' && !L.canCheck)) && !s._vp){ s._vp = true; R.vp++; }
    if(aggr && !s._pf){ s._pf = true; R.pf++; }
    if(aggr) st.pfAggr = i;
  } else {
    if(aggr) R.ag++; else if(type==='call' && !L.canCheck) R.pc++; else if(type==='fold') R.pfold++;
    if(st.bettingRound==='flop' && st.cbetOn){ if(type==='fold'){ R.cbF++; R.cbN++; } else if(type!=='check'){ R.cbN++; } }
    if(aggr && st.bettingRound==='flop' && st.pfAggr===i && st.currentBet===0) st.cbetOn = true;
  }
  if(aggr){ st.aggrSeat = i; st.aggrRound = st.bettingRound; }
}
function pokerAct(st, i, type, amount, now){
  var L = legal(st, i);
  if(!L) return {error:'Not your turn.'};
  var s = st.seats[i];
  if((type==='raise'||type==='bet'||type==='allin') && !L.canRaise) return {error:'You can only call or fold here.'};
  if(type==='check' && !L.canCheck) return {error:'There is a bet to call.'};
  if(L.aof){ if(type==='raise' || type==='bet') type = 'allin'; if(type==='call' && !L.canCheck && !L.canCall) return {error:'All-in or fold only at this table.'}; }
  noteAction(st, i, type, L);
  if(type==='fold'){
    s.folded=true; s.acted=true; markAction(st,i,'Fold',now); logMsg(st, seatName(st,i)+' folds.');
  } else if(type==='check'){
    if(!L.canCheck) return {error:'There is a bet to call.'};
    s.acted=true; markAction(st,i,'Check',now); logMsg(st, seatName(st,i)+' checks.');
  } else if(type==='call'){
    if(L.canCheck){ s.acted=true; markAction(st,i,'Check',now); logMsg(st, seatName(st,i)+' checks.'); }
    else {
      var c = L.toCall;
      s.stack-=c; s.bet+=c; s.contributed+=c; st.pot+=c; if(s.stack===0) s.allIn=true; var cp = !s.allIn && capped(st, s); if(cp) s.allIn=true; s.acted=true;
      markAction(st,i,(cp?'Capped ':s.allIn?'All-in ':'Call ')+fmt(c),now); logMsg(st, seatName(st,i)+' calls '+fmt(c)+(cp?' (capped)':s.allIn?' (all-in)':'')+'.');
    }
  } else if(type==='raise' || type==='bet' || type==='allin'){
    if(!L.canRaise) return {error:'You can only call or fold here.'};
    var target = type==='allin' ? L.maxTo : Math.round(+amount);
    if(!isFinite(target)) return {error:'Enter an amount.'};   // NaN/Infinity used to slip through every check (audit #1)
    if(target>L.maxTo) target = L.maxTo;
    var isAll = target===L.maxTo;
    if(target<=st.currentBet) return {error:'Raise must be more than the current bet.'};
    if(target < st.currentBet+st.minRaise && !isAll) return {error:'Minimum is '+fmt(st.currentBet+st.minRaise)+'.'};
    var delta = target - s.bet, size = target - st.currentBet, full = size >= st.minRaise;
    var wasBet = st.currentBet===0;
    s.stack-=delta; s.bet=target; s.contributed+=delta; st.pot+=delta; if(s.stack===0) s.allIn=true; var cpR = !s.allIn && capped(st, s); if(cpR) s.allIn=true;
    if(full){
      st.minRaise = size;
      idxs(st).forEach(function(j){ if(j!==i && canAct(st,j)){ st.seats[j].acted=false; st.seats[j].raiseLocked=false; } });
    } else {
      idxs(st).forEach(function(j){ if(j!==i && canAct(st,j) && st.seats[j].acted){ st.seats[j].acted=false; st.seats[j].raiseLocked=true; } });
    }
    st.currentBet = target; s.acted=true; s.raisedSt=true; st.raises=(st.raises||0)+1;
    var word = cpR ? 'Capped at ' : s.allIn ? 'All-in ' : (wasBet ? 'Bet ' : 'Raise to ');
    markAction(st,i,word+fmt(target),now);
    logMsg(st, seatName(st,i)+(cpR?' raises to the cap, ':s.allIn?' goes all-in for ':(wasBet?' bets ':' raises to '))+fmt(target)+'.');
  } else return {error:'Unknown action.'};
  s.timeouts = 0;

  var lv = liveIdx(st);
  if(lv.length<=1) return {state:winByFold(st, lv[0], now)};
  var ta = actIdx(st);
  var done = ta.every(function(j){ return st.seats[j].acted && st.seats[j].bet===st.currentBet; });
  if(done) return {state:progress(st, now)};
  var nx = after(st, i, function(j){ return canAct(st,j) && !(st.seats[j].acted && st.seats[j].bet===st.currentBet); });
  setTurn(st, nx.length?nx[0]:-1, now);
  return {state:st};
}

function collectBets(st){
  var c = {};
  st.seats.forEach(function(s,i){ if(s && s.bet>0){ c[i]=s.bet; } if(s) s.bet=0; });
  st.collect = {id:(st.collect?st.collect.id:0)+1, from:c};
}

function is72(c){ return c && c.length===2 && c[0].s!==c[1].s && ((c[0].r===7 && c[1].r===2) || (c[0].r===2 && c[1].r===7)); }
function sevenDeuce(st, w, now){
  if(!st.settings.sevenDeuce) return 0;
  var s = st.seats[w]; if(!s || !is72(s.cards)) return 0;
  var bb = st.settings.bigBlind||10, got = 0;
  st.seats.forEach(function(o, j){ if(!o || j===w || !o.inHand) return; var a = Math.min(bb, Math.max(0, o.stack)); if(a>0){ o.stack -= a; got += a; } });
  if(!got) return 0;
  s.stack += got; s.shown = true;
  if(st.result) st.result.sevenDeuce = {seat:w, amount:got};
  markAction(st, w, '7-2 bounty +'+fmt(got), now);
  logMsg(st, seatName(st,w)+' wins with 7-2 offsuit and collects a '+fmt(got)+' bounty from the table!');
  return got;
}
function winByFold(st, w, now){
  collectBets(st);
  var s = st.seats[w], amt = st.pot;
  st.lastHand = {n:st.handNumber, board:st.community.slice(), pot:amt, shown:[], won:[{name:seatName(st,w), amount:amt, hand:'Everyone folded'}]};
  s.stack += amt; s.stats.won++; s.stats.best = Math.max(s.stats.best, amt);
  st.result = {id:st.handNumber, winners:[{seat:w, amount:amt, handName:'Everyone folded'}], revealed:[], pots:[{amount:amt, winners:[w], label:'Pot', handName:'Uncontested'}], potTotal:amt, uncontested:true};
  logMsg(st, seatName(st,w)+' wins '+fmt(amt)+' uncontested.');
  sevenDeuce(st, w, now);
  finishHand(st, now);
  return st;
}
function finishHand(st, now){
  st.phase='between'; st.bettingRound='done'; st.turnSeat=-1; st.pot=0; st.runout=false; st.resultAt=now;
  st.seats.forEach(function(s){ if(s){ s.bet=0; } });
}

function dealStreet(st){
  st.deck.pop(); // burn
  if(st.bettingRound==='preflop'){ st.community = [st.deck.pop(), st.deck.pop(), st.deck.pop()]; st.bettingRound='flop'; }
  else if(st.bettingRound==='flop'){ st.community.push(st.deck.pop()); st.bettingRound='turn'; }
  else if(st.bettingRound==='turn'){ st.community.push(st.deck.pop()); st.bettingRound='river'; }
  st.currentBet=0; st.minRaise=st.settings.bigBlind; st.cbetOn=false; st.raises=0;
  st.seats.forEach(function(s){ if(s && s.inHand && !s.folded){ s.acted = s.allIn; s.raiseLocked=false; s.raisedSt=false; } });
  logMsg(st, st.bettingRound.charAt(0).toUpperCase()+st.bettingRound.slice(1)+': '+st.community.map(cardStr).join(' '));
}

function progress(st, now){
  var lv = liveIdx(st);
  if(lv.length<=1) return winByFold(st, lv[0], now);
  collectBets(st);
  if(st.bettingRound==='river') return showdown(st, now);
  if(actIdx(st).length<=1){
    st.runout = true; st.turnSeat=-1; st.turnId=(st.turnId||0)+1; st.runoutAt = now;
    lv.forEach(function(i){ st.seats[i].shown = true; });
    computeRunoutEq(st);
    return st;
  }
  dealStreet(st);
  var order = after(st, st.dealerSeat, function(i){ return canAct(st,i); });
  setTurn(st, order.length?order[0]:-1, now);
  return st;
}
function computeRunoutEq(st){
  var lv = liveIdx(st);
  var eq = equityKnown(lv.map(function(i){ return st.seats[i].cards; }), st.community);
  st.runoutEq = {}; lv.forEach(function(i,k){ st.runoutEq[i] = Math.round(eq[k]*1000)/10; });
}
function runoutStep(st, now){
  if(!st.runout || st.phase!=='hand') return null;
  if(st.bettingRound==='river') return showdown(st, now);
  dealStreet(st); st.turnSeat=-1; st.runoutAt=now;
  computeRunoutEq(st);
  return st;
}

function buildPots(st){
  var layers = idxs(st).filter(function(i){ return st.seats[i] && st.seats[i].contributed>0; })
    .map(function(i){ return {i:i, amt:st.seats[i].contributed, folded:!!st.seats[i].folded || !st.seats[i].inHand}; });
  var pots = [];
  while(layers.some(function(p){ return p.amt>0; })){
    var pos = layers.filter(function(p){ return p.amt>0; });
    var lvl = Math.min.apply(null, pos.map(function(p){ return p.amt; }));
    var elig = pos.filter(function(p){ return !p.folded; }).map(function(p){ return p.i; });
    var amount = lvl*pos.length;
    if(pots.length && sameSet(pots[pots.length-1].eligible, elig)) pots[pots.length-1].amount += amount;
    else pots.push({amount:amount, eligible:elig, contributors:pos.map(function(p){return p.i;})});
    pos.forEach(function(p){ p.amt -= lvl; });
  }
  return pots;
}
function sameSet(a,b){ if(a.length!==b.length) return false; return a.every(function(x){ return b.indexOf(x)>=0; }); }

function showdown(st, now){
  if(st.community.length<5){ while(st.community.length<5){ st.deck.pop(); st.community.push(st.deck.pop()); } }
  st.bettingRound='showdown';
  var lv = liveIdx(st), scores = {};
  lv.forEach(function(i){ scores[i] = eval7(st.seats[i].cards.concat(st.community)); st.seats[i].shown=true; });
  var pots = buildPots(st), win = {}, out = [];
  var dealerOrder = after(st, st.dealerSeat, function(){ return true; });
  var sideN = 0;
  pots.forEach(function(p, pi){
    var elig = p.eligible.length ? p.eligible : lv;
    var best = -1, ws = [];
    elig.forEach(function(i){ if(scores[i]>best){ best=scores[i]; ws=[i]; } else if(scores[i]===best) ws.push(i); });
    var share = Math.floor(p.amount/ws.length), rem = p.amount - share*ws.length;
    dealerOrder.filter(function(i){ return ws.indexOf(i)>=0; }).forEach(function(i,k){
      var a = share + (k<rem?1:0); win[i]=(win[i]||0)+a; st.seats[i].stack += a;
    });
    var returned = p.contributors.length===1;
    var label = returned ? 'Returned' : (pi===0 ? 'Main pot' : 'Side pot '+(++sideN));
    out.push({amount:p.amount, winners:ws, label:label, handName: returned ? 'Uncalled bet' : handName(best)});
  });
  var revealed = lv.map(function(i){
    var all = st.community.concat(st.seats[i].cards);
    return {seat:i, cards:st.seats[i].cards, handName:handName(scores[i]), best:best5(all), score:scores[i]};
  });
  var winners = Object.keys(win).map(function(k){
    var i=+k; var r = revealed.filter(function(x){ return x.seat===i; })[0];
    return {seat:i, amount:win[i], handName:r?r.handName:''};
  });
  winners.forEach(function(w){
    var s = st.seats[w.seat];
    var real = out.filter(function(p){ return p.label!=='Returned' && p.winners.indexOf(w.seat)>=0; }).length;
    if(real){ s.stats.won++; s.stats.best=Math.max(s.stats.best, w.amount); }
    logMsg(st, seatName(st,w.seat)+' wins '+fmt(w.amount)+' with '+w.handName+'.');
  });
  var why = '';
  if(winners.length===1 && revealed.length>1){
    var ws0 = scores[winners[0].seat], next = -1;
    revealed.forEach(function(r){ if(r.seat!==winners[0].seat && r.score>next) next = r.score; });
    if(next>=0) why = whyWins(ws0, next);
  }
  st.result = {id:st.handNumber, winners:winners, revealed:revealed, pots:out, potTotal:st.pot, why:why};
  st.lastHand = {n:st.handNumber, board:st.community.slice(), pot:st.pot,
    shown:revealed.map(function(r){ return {name:seatName(st,r.seat), cards:r.cards, hand:r.handName}; }),
    won:winners.map(function(w){ return {name:seatName(st,w.seat), amount:w.amount, hand:w.handName}; })};
  winners.forEach(function(w){ if(out.some(function(p){ return p.label!=='Returned' && p.winners.indexOf(w.seat)>=0; })) sevenDeuce(st, w.seat, now); });
  finishHand(st, now);
  return st;
}

/* timeout / leave helpers */
function pokerTimeout(st, now){
  var i = st.turnSeat, s = st.seats[i]; if(!s) return null;
  var L = legal(st,i); if(!L) return null;
  s.timeouts = (s.timeouts||0)+1;
  var tcount = s.timeouts;
  var r = pokerAct(st, i, L.canCheck?'check':'fold', 0, now);
  if(r.error) return null;
  if(tcount>=2 && !s.bot){ s.away = true; logMsg(r.state, seatName(r.state,i)+' looks away — a bot is playing for them.'); }
  else s.timeouts = tcount;
  return r.state;
}

/* ================= POKER BOT ================= */
/* Preflop hand percentile (0 = best, 1 = worst) via the Chen formula over all 1326 combos */
function chen(a, b){
  var hi = Math.max(a.r,b.r), lo = Math.min(a.r,b.r);
  var base = hi===14?10:hi===13?8:hi===12?7:hi===11?6:hi/2;
  var sc;
  if(hi===lo) sc = Math.max(5, base*2);
  else {
    sc = base; if(a.s===b.s) sc += 2;
    var gap = hi-lo-1; sc -= gap===0?0:gap===1?1:gap===2?2:gap===3?4:5;
    if(gap<=1 && hi<12) sc += 1;
  }
  return Math.ceil(sc);
}
var PRE_PCT = (function(){
  var d = buildDeck(1), scores = [];
  for(var i=0;i<52;i++) for(var j=i+1;j<52;j++) scores.push(chen(d[i],d[j]));
  scores.sort(function(x,y){ return y-x; });
  var map = {}; // chen score -> percentile of hands strictly better + half of ties
  for(var k=0;k<scores.length;k++){ var v=scores[k]; if(!(v in map)){ var last = scores.lastIndexOf(v); map[v] = ((k + last)/2)/scores.length; } }
  return map;
})();
function prePct(cards){ return PRE_PCT[chen(cards[0], cards[1])]; }
/* how wide each style / skill plays preflop (share of hands it voluntarily plays) */
var STYLE_VPIP = {rock:0.17, shark:0.24, maniac:0.40, station:0.42};
/* Signature pro-style bots: original characters built on well-known professional playing styles.
   x = multipliers on the expert engine: bluff (bluff rate), cbet, size (bet sizing), trap (slow-play),
   call (calling down vs bets), raise (raising for value), threeb (preflop re-raise width). */
var PROS = [
  {key:'showman',  name:'The Showman',   style:'maniac', vpip:0.40, aggr:0.85, x:{pfr:1.0, bluff:1.7, cbet:1.25, size:1.5, trap:0.3, call:1.0, raise:1.25, threeb:1.4, open:1.15, barrel:1.8, lead:1.6},
   tag:'High-stakes pressure (LAG)', stats:'Plays ~30% of hands · raises ~23% · bets ~95% of the pot · aggression ~2',
   how:'Parody of a famous online-turned-TV high-stakes pro. Plays lots of hands, builds huge pots fast, fires two and three barrels and loves a giant river overbet with monsters and air alike. Call down lighter and trap him.'},
  {key:'grinder',  name:'The Grinder',   style:'rock',   vpip:0.20, aggr:0.6,  x:{pfr:1.0, bluff:0.4, cbet:0.9, size:0.9, trap:0.5, call:0.8, raise:1.05, threeb:0.8, open:1.0, barrel:0.6, lead:0.3},
   tag:'Tight tournament legend', stats:'Plays ~15% of hands · raises ~11% · rarely bluffs past the flop',
   how:'Parody of poker’s most famous “brat”. Waits for big hands, makes huge laydowns because he trusts his reads, and moans loudly about bad beats. When he finally bets big, believe it. Steal his blinds.'},
  {key:'maniac',   name:'The Maniac', style:'maniac', vpip:0.55, aggr:0.95, x:{pfr:1.0, bluff:2.2, cbet:1.6, size:1.2, trap:0.2, call:1.1, raise:1.4, threeb:2.0, open:1.0, barrel:1.5, lead:1.3},
   tag:'The Great Danish maniac', stats:'Plays ~45% of hands · raises ~36% · re-raises constantly',
   how:'Parody of a legendary fearless TV pro. Plays almost any two cards, re-raises constantly and bets nearly every flop. Swingy: he can bust you or spew it all. Tighten up and re-raise him with good hands.'},
  {key:'professor',name:'The Professor', style:'shark',  vpip:0.37, aggr:0.65, x:{pfr:0.9, bluff:1.0, cbet:1.1, size:0.7, trap:1.1, call:1.05, raise:1.0, threeb:0.85, open:0.8, barrel:1.0, lead:0.8},
   tag:'Small ball, reads your hand', stats:'Plays ~30% of hands · opens 2.1x · bets ~45% of the pot · adapts to you',
   how:'Parody of poker’s chattiest superstar. Plays lots of hands with small raises and small bets, keeps pots small, and tracks how you play to bluff the timid and value-bet the stubborn. Hard to push around.'},
  {key:'trapper',  name:'The Trapper',   style:'shark',  vpip:0.28, aggr:0.5,  x:{pfr:0.6, bluff:0.7, cbet:0.7, size:0.85, trap:3.0, call:1.15, raise:0.75, threeb:0.9, open:1.0, barrel:0.6, lead:0.4},
   tag:'The slow-play trapper', stats:'Plays ~21% of hands · raises only ~6% · checks big hands to check-raise',
   how:'Parody of a back-to-back world champion famous for one legendary final-table trap. Checks his monsters, lets you bet into him, then springs the check-raise. When he suddenly wakes up, slow down.'},
  {key:'sheriff',  name:'The Sheriff',   style:'station',vpip:0.42, aggr:0.4,  x:{pfr:0.45, bluff:0.3, cbet:0.85, size:0.95, trap:0.8, call:1.5, raise:0.85, threeb:0.85, open:1.0, barrel:0.6, lead:0.5},
   tag:'Talks nonstop, calls everything', stats:'Plays ~33% of hands · raises only ~6% · goes to showdown ~58%',
   how:'Parody of poker’s loudest talker. Hates being bluffed, calls down with one pair and rarely bluffs back, then tells the whole table about it. Don’t bluff him; bet your good hands big.'},
  {key:'highroller',name:'The High Roller', style:'maniac', vpip:0.62, aggr:0.7, x:{pfr:0.7, bluff:1.8, cbet:1.2, size:1.7, trap:0.6, call:1.45, raise:1.1, threeb:1.3, open:1.6, barrel:1.4, lead:1.2},
   tag:'Big-game gambler', stats:'Plays ~55% of hands · opens ~4x · bets ~full pot · calls down light',
   how:'Parody of a flashy private-game high roller. Here for the action: plays a huge share of hands, opens big, calls with any sliver of a chance and fires giant bluffs. Value-bet him relentlessly.'},
  {key:'wizard', name:'The Wizard', style:'shark', vpip:0.32, aggr:0.75, x:{pfr:1.05, bluff:1.15, cbet:1.0, size:1.0, trap:1.25, call:1.05, raise:1.05, threeb:1.3, open:0.85, barrel:1.1, lead:0.7},
   tag:'Balanced and silent', stats:'Plays ~25% of hands · opens 2.2x · mixes bet sizes',
   how:'Parody of the player many call the best all-rounder ever. Balanced ranges, mixed bet sizes, light 3-bets, and a stare that says nothing. Rarely makes a mistake; play solid and skip the fancy bluffs.'},
  {key:'bully', name:'The Bully', style:'maniac', vpip:0.44, aggr:0.85, x:{pfr:1.1, bluff:1.5, cbet:1.45, size:1.3, trap:0.4, call:0.9, raise:1.25, threeb:1.6, open:1.3, barrel:1.3, lead:1.0},
   tag:'Old-school Texas aggression', stats:'Plays ~35% of hands · raises ~29% · re-raises a lot',
   how:'Parody of the godfather of poker. Raises and re-raises to push the table around, and never folds his favorite hand, ten-deuce. Folds to real pushback more than he lets on.'},
  {key:'mason', group:'character', name:'Mason', style:'maniac', vpip:0.46, aggr:0.9, x:{pfr:1.1, bluff:3.2, cbet:1.7, size:1.25, trap:0.2, call:0.95, raise:1.2, threeb:1.6, open:1.1, barrel:2.2, lead:1.6},
   tag:'Bluffs a LOT', stats:'Plays ~35% of hands · raises ~30% · aggression ~3.5 (most at the table)',
   how:'Mason can’t help himself: he bets and raises with nothing all the time, and fires again on the turn and river. Sometimes he really has it. Call him down with any decent pair and let him bluff off his chips.'},
  {key:'shaun', group:'character', name:'“Suga” Shaun O’Mallet', style:'maniac', vpip:0.5, aggr:0.95, x:{pfr:1.2, bluff:2.4, cbet:1.5, size:1.7, trap:0.3, call:0.9, raise:1.4, threeb:1.8, open:1.3, barrel:1.8, lead:2.0},
   tag:'Fearless, flashy, all in', stats:'',
   how:'A comedy parody of a flashy, fearless fighter. Swings for the knockout every hand: big raises, huge bluffs and lots of all-ins, with trash talk to match. Wait for a real hand and let him run into it.'},
  {key:'arthur', group:'character', skill:'beginner', name:'Arthur', style:'station', vpip:0.75, aggr:0.2, x:{pfr:0.35, oops:3.0, bluff:1.0, cbet:1.0, size:1.0, trap:1.0, call:1.0, raise:1.0, threeb:0.6, open:1.0, barrel:1.0, lead:1.0},
   tag:'Still learning the rules', stats:'Plays ~55% of hands · almost never raises · loses ~3 big blinds a hand',
   how:'Arthur is new. He plays almost every hand, calls with anything, forgets what beats what, and folds good hands by mistake. He usually loses his chips. Bet your good hands and he’ll pay you.'}
];
/* table talk for the parody/character bots: short, original lines in each character's voice */
var BANTER = {
  _chatty:{big:['Feeling good about this one.','Let’s see who’s brave.','I’ll put a few more in.'], call:['I’ll take a look.','Sure, why not.'], fold:['Not this time.','You can have it.'], win:['Ooh, that’s nice!','My lucky night.'], lose:['Well played!','Good hand, friend.']},
  _spicy:{big:['You sure you want to keep going?','Pay up or go home.','I can smell fear.'], call:['I don’t believe you.','Nice try.'], fold:['Enjoy your tiny pot.','Saving my chips for a real hand.'], win:['Thanks for the donation!','Too easy.','Ship it!'], lose:['Lucky river…','Enjoy it while it lasts.']},
  showman:{big:['Let’s make it interesting.','I have a feeling about this one.','Big pot, big fun.'], win:['Thanks for the chips.','Variance is my friend.'], lose:['Nice hand. I’ll get it back.']},
  grinder:{big:['I can dodge bullets all day.'], fold:['I know you have it. Great laydown by me.'], win:['White magic, baby.','I read you like a book.'], lose:['How do you even call there?!','If there were no luck in poker, I’d win every hand.','Unbelievable. UN-BE-LIEVABLE.']},
  maniac:{big:['Any two cards can win!','Raise. Obviously.','Seven-deuce is a monster.'], win:['Told you.'], lose:['Worth it.']},
  professor:{big:['I put you on a pair of nines.','Small ball, small risk.','Let me guess… ace-jack?'], win:['Called it!'], lose:['Okay, didn’t see that coming.']},
  trapper:{big:['Surprise.','Did you think I was weak?'], win:['Patience pays.']},
  sheriff:{call:['I call. I always call.','I don’t believe you!'], win:['See?! I KNEW it!'], lose:['Unreal. Worst run of my life.']},
  highroller:{big:['Let’s gamble!','Run it up.'], win:['Just another day at the office.'], lose:['Pocket change.']},
  wizard:{big:['😐'], win:['…'], lose:['Hm.']},
  bully:{big:['Back in Texas we play every pot.','Ten-deuce, partner.'], win:['Never fold the ten-deuce.'], lose:['Well, I’ll be.']},
  mason:{big:['You don’t have it.','I definitely have it this time.','Fold. Trust me.'], win:['Bluff? Me? Never.'], lose:['…it was a good bluff though.']},
  shaun:{big:['Lights out. All in.','Too fast, too smooth.','Nobody sees these shots coming.'], win:['Sugaaa! Easy work.'], lose:['Lucky punch, bro.']},
  arthur:{big:['I’ll bet, I like these cards!'], call:['Wait, does a flush beat a straight?','Is it my turn? I call!'], win:['Oh! I won? I WON!'], lose:['Is that bad?']}
};
function botSay(st, i, kind, now, rnd){
  rnd = rnd || Math.random;
  var s = st.seats[i]; if(!s || !s.bot || (!s.pro && !s.custom)) return false;
  var B = BANTER[s.pro] || (s.custom && s.custom.banter && s.custom.banter!=='quiet' ? BANTER['_'+s.custom.banter] : null), lines = B && B[kind]; if(!lines || !lines.length) return false;
  if(s.saidHand && (st.handNumber||0) - s.saidHand < 2) return false;
  var chance = kind==='win' || kind==='lose' ? 0.55 : 0.3;
  if(rnd() > chance) return false;
  var text = lines[Math.floor(rnd()*lines.length)];
  s.saidHand = st.handNumber||0;
  s.say = {text:text, at:now||0, n:(st.actionSeq=(st.actionSeq||0)+1)};
  st.chat = st.chat || []; st.chat.push({id:s.id, name:s.botName, text:text, at:now||0}); if(st.chat.length>40) st.chat = st.chat.slice(-40);
  return true;
}
/* after a bot acts: maybe say something about it, or about how the hand ended */
/* tells (casual tables only): beginner bots, and now and then regular ones, give away a bluff or a monster with
   body language at the 3D table: fidgeting and tapping chips on a bluff, sitting up and leaning in with a big hand.
   Not every time, so it's a read, not a sure thing. Expert bots (and every competitive table) never give tells. */
function botTell(st, i, type, now, rnd){
  rnd = rnd || Math.random; var s = st.seats[i]; if(!s || !s.bot || !s.cards || st.game==='blackjack' || st.game==='inbetween') return;
  if(st.comp || (st.settings && st.settings.comp)) return;
  var sk = skillOf(st, s), p = sk==='beginner' ? 0.75 : sk==='regular' ? 0.3 : 0; if(!p || rnd() > p) return;
  if(type!=='raise' && type!=='bet' && type!=='allin' && type!=='call') return;
  var nOpp = Math.max(1, Math.min(4, liveIdx(st).length-1)), eq = equityVsRandom(s.cards, st.community || [], nOpp, 120);
  var k = (type!=='call' && eq < 0.32) ? 'bluff' : eq > 0.72 ? 'strong' : null;
  if(k) s.tell = { k: k, t: now || Date.now() }; else delete s.tell;
}
function botBanter(st, i, type, before, now, rnd){
  var bb = (st.settings && st.settings.bigBlind) || 10;
  try{ botTell(st, i, type, now, rnd); }catch(e){}
  if(type==='raise' || type==='bet' || type==='allin') botSay(st, i, 'big', now, rnd);
  else if(type==='call') botSay(st, i, 'call', now, rnd);
  else if(type==='fold') botSay(st, i, 'fold', now, rnd);
  if(st.phase==='between' && st.result && before){
    st.seats.forEach(function(s, k){
      if(!s || !s.bot || before[k]==null) return;
      var d = s.stack - before[k];
      if(d >= bb*15) botSay(st, k, 'win', now, rnd); else if(d <= -bb*15) botSay(st, k, 'lose', now, rnd);
    });
  }
}
function proOf(s){ if(!s || !s.pro) return null; for(var k=0;k<PROS.length;k++) if(PROS[k].key===s.pro) return PROS[k]; return null; }

var SKILL_P = {
  beginner:{noise:0.20, iters:140, margin:-0.10, multi:0.0, read:0.0,  aggrX:0.55, bluff:0.07, sizing:'wild',  pos:0,    oops:0.08, vpipAdd:0.22, posVpip:0,    defend:0.85, shoveCall:0.45, noLimp:false},
  regular: {noise:0.06, iters:350, margin: 0.03, multi:1.0, read:0.08, aggrX:1.0,  bluff:0,    sizing:'std',   pos:0.015, oops:0,   vpipAdd:0.0,  posVpip:0.04, defend:0.55, shoveCall:0.22, noLimp:false},
  expert:  {noise:0.015,iters:800, margin: 0.02, multi:1.0, read:0.10, aggrX:1.25, bluff:0.02, sizing:'value', pos:0.035, oops:0,   vpipAdd:-0.02,posVpip:0.08, defend:0.5,  shoveCall:0.16, noLimp:true}
};
function oppWidth(st, j, pre){
  var o = st.seats[j], R = readOf(st, o);
  var vpip = (R.vp + 0.30*8) / (R.h + 8), pfr = (R.pf + 0.15*8) / (R.h + 8);
  var w = vpip;
  if(o._pf) w = Math.max(0.06, pfr);            // they raised preflop: narrower
  if(st.aggrSeat===j && !pre) w *= 0.8;          // they bet this street
  return clamp(w, 0.04, 1);
}
function expertDecide(st, i, rnd){
  var s = st.seats[i], L = legal(st,i), bb = st.settings.bigBlind;
  var opps = liveIdx(st).filter(function(j){ return j!==i; });
  var widths = opps.map(function(j){ return oppWidth(st, j, false); });
  var eq = equityVsRanges(s.cards, st.community, widths, 700);
  var pot = st.pot, river = st.bettingRound==='river', flop = st.bettingRound==='flop';
  var outs = drawOuts(s.cards, st.community);
  var draw = outs >= 8 && !river;
  var order = after(st, st.dealerSeat, function(k){ return canAct(st,k); });
  var ip = order.length && order[order.length-1]===i;            // last to act = in position
  var sticky = opps.reduce(function(a,j){ var R=readOf(st, st.seats[j]); return a + (R.pc+1)/(R.pc+R.pfold+R.ag+3); }, 0)/Math.max(1,opps.length);
  var foldy = opps.reduce(function(a,j){ var R=readOf(st, st.seats[j]); return a + (R.cbF+1)/(R.cbN+3); }, 0)/Math.max(1,opps.length);
  function size(f){ var t = st.currentBet + Math.max(st.minRaise, Math.round((pot + L.toCall)*f)); var q = bb>=10?5:1; return clamp(Math.round(t/q)*q, L.minTo, L.maxTo); }
  var multi = opps.length;
  var X = (proOf(s)||{x:{}}).x, xb = X.bluff||1, xc = X.cbet||1, xs = X.size||1, xt = X.trap||1, xk = X.call||1, xr = X.raise||1, xbar = X.barrel||1, xl = X.lead||1;
  var size0 = size; size = function(f){ return size0(f*xs); };
  if(L.canCheck){
    if(eq > 0.72){
      if(eq > 0.85 && rnd()<Math.min(0.75, 0.18*xt*(ip?1:0.8)) && !river) return {type:'check'};
      return {type:L.isBet?'bet':'raise', amount:size(river ? 0.7+rnd()*0.3 : 0.55+rnd()*0.2)};
    }
    if(eq > 0.56 - sticky*0.08 && rnd()<0.75) return {type:L.isBet?'bet':'raise', amount:size(0.45+rnd()*0.15)};
    if(flop && st.pfAggr===i && L.isBet){
      var freq = (multi===1 ? 0.62 : multi===2 ? 0.38 : 0.18) + (foldy-0.4)*0.6 - sticky*0.2;
      if(rnd() < freq*xc) return {type:'bet', amount:size(0.33+rnd()*0.15)};
    }
    if(st.aggrSeat===i && st.aggrRound && st.aggrRound!==st.bettingRound && st.aggrRound!=='preflop' && L.isBet && multi<=2){
      if(rnd() < clamp((eq>0.45?0.55:0.18)*xbar*(1-sticky*0.5), 0, 0.92)) return {type:'bet', amount:size(river?0.75:0.6)};
    }
    if(flop && st.pfAggr>=0 && st.pfAggr!==i && L.isBet && (eq>0.5||draw) && rnd() < 0.12*xl) return {type:'bet', amount:size(0.5)};
    if(draw && rnd() < Math.min(0.9,(ip?0.6:0.45)*Math.sqrt(xb))) return {type:L.isBet?'bet':'raise', amount:size(0.5+rnd()*0.2)};
    if(river && eq < 0.2 && L.isBet && multi<=2){
      var b = 0.66, bluffShare = b/(1+2*b);
      if(rnd() < bluffShare*0.9*(1-sticky)*xb) return {type:'bet', amount:size(b)};
    }
    if(ip && L.isBet && multi===1 && rnd() < 0.3*(1-sticky)*xb) return {type:'bet', amount:size(0.4)};
    return {type:'check'};
  }
  var potOdds = L.toCall/(pot + L.toCall);
  var bettor = st.aggrSeat>=0 ? st.seats[st.aggrSeat] : null;
  var bR = bettor ? readOf(st, bettor) : null;
  var bAgg = bR ? (bR.ag+1)/(bR.ag+bR.pc+3) : 0.35;                     // how often they're the aggressor postflop
  var big = L.toCall/Math.max(1,pot - L.toCall);                          // bet size relative to the pot before it
  var eqAdj = eq - Math.max(0, (0.5 - bAgg))*0.18*Math.min(1.5, big);    // passive players betting big usually have it
  var implied = draw ? Math.min(0.12, (outs/47) * Math.min(1, (s.stack - L.toCall)/Math.max(1,pot)) * 0.6) : 0;
  var allIn = L.toCall >= s.stack;
  if(eqAdj > 0.78 && L.canRaise && !allIn && rnd()<Math.min(0.95, 0.7*xr*(xt>1.5?1.2:1))) return {type:'raise', amount: size(river?0.9:0.75)};
  if(draw && L.canRaise && !allIn && !river && big < 0.8 && rnd() < 0.22) return {type:'raise', amount:size(0.8)};
  if(flop && st.pfAggr!==i && L.canRaise && !allIn && multi===1 && big < 0.5 && eq > 0.3 && rnd() < 0.06*(1+foldy)*xb) return {type:'raise', amount:size(0.9)}; // occasional check-raise bluff
  if(eqAdj*(0.85+0.15*xk) + implied + (xk-1)*0.08 >= potOdds + 0.01) return {type:'call'};
  if(big <= 0.4 && eqAdj + implied >= potOdds - 0.06 && !allIn) return {type:'call'};
  return {type:'fold'};
}
function botDecide(st, i, rnd){
  var d = botDecide0(st, i, rnd), L = legal(st, i);
  if(!d || !L || !L.aof) return d;
  var s = st.seats[i], pc = s.cards ? prePct(s.cards) : 0.5, pre = st.bettingRound==='preflop';
  if(d.type==='raise' || d.type==='bet' || d.type==='allin') return L.canRaise ? {type:'allin'} : (L.canCall ? {type:'call'} : {type: L.canCheck ? 'check' : 'fold'});
  if(d.type==='call' && !L.canCheck && !L.canCall) return (pre && pc < 0.22 && L.canRaise) ? {type:'allin'} : {type:'fold'};
  if(d.type==='call' && L.canCall && pre && pc > 0.3) return {type:'fold'};   // calling a shove needs a real hand
  if(d.type==='check' && pre && L.canRaise && pc < 0.12) return {type:'allin'};
  return d;
}
function botDecide0(st, i, rnd){
  rnd = rnd || Math.random;
  var s = st.seats[i], L = legal(st,i); if(!L) return null;
  if(skillOf(st, s)==='expert' && st.bettingRound!=='preflop' && s.cards){
    var xd = expertDecide(st, i, rnd);
    if(xd && (xd.type==='bet'||xd.type==='raise'||xd.type==='allin') && !L.canRaise) xd = {type: L.canCheck ? 'check' : 'call'};
    return xd;
  }
  var style = s.custom ? customStyle(s.custom) : BOT_STYLES.filter(function(x){ return x.key===s.style; })[0] || BOT_STYLES[1];
  var sk = skillOf(st, s), P = SKILL_P[sk] || SKILL_P.regular;
  var nLive = Math.max(1, liveIdx(st).length-1);
  var nOpp = Math.max(1, Math.round(1 + (nLive-1)*P.multi));
  var eq = equityVsRandom(s.cards, st.community, Math.min(nOpp,5), P.iters);
  var pre = st.bettingRound==='preflop';
  eq = eq + (rnd()-0.5)*P.noise*2 + style.loose*(pre?1:0.5);
  var order = after(st, st.dealerSeat, function(k){ return canAct(st,k); });
  var posLate = order.length && (order[order.length-1]===i || (order.length>2 && order[order.length-2]===i));
  if(posLate) eq += P.pos;
  var pot = st.pot + L.toCall;
  if(L.toCall>0) eq -= P.read * Math.min(1.2, L.toCall/Math.max(1, st.pot));
  eq = clamp(eq, 0, 1);
  var fair = 1/(nOpp+1);
  var potOdds = L.toCall>0 ? L.toCall/(pot) : 0;
  var bb = st.settings.bigBlind;
  var strong = eq > Math.max(fair*1.75, 0.62);
  var good = eq > fair*1.25;
  var aggr = clamp(style.aggr*P.aggrX, 0, 0.95), bluff = style.bluff + P.bluff;
  function round5(v){ var q = bb>=10?5:1; return Math.round(v/q)*q; }
  function sizeTo(frac){
    if(P.sizing==='wild'){
      var r = rnd();   // beginners: min-raise, random pot-ish, or a panicky shove
      if(r<0.35) return L.minTo;
      if(r<0.45 && strong) return L.maxTo;
      frac = 0.3 + rnd()*1.4;
    }
    if(P.sizing==='value') frac = strong ? Math.max(frac, 0.7) : frac;
    var base = st.currentBet + Math.max(st.minRaise, Math.round((st.pot + L.toCall)*frac));
    var PRo = proOf(s);
    if(pre && st.currentBet<=bb) base = PRo ? Math.round(bb*(2.2+rnd()*0.8)*PRo.x.open) : Math.max(base, Math.round(bb*(2.5+rnd()*1.0)));
    return clamp(round5(base), L.minTo, L.maxTo);
  }
  var PRx = proOf(s);
  if(P.oops && rnd()<P.oops*(PRx && PRx.x.oops || 1)){
    if(L.canCheck) return {type:'check'};
    if(rnd()<0.5 && L.toCall < s.stack) return {type:'call'};
    return {type:'fold'};
  }
  if(pre && s.cards && s.pro==='bully' && L.canRaise){
    var tr = s.cards.map(function(c){ return c.r; }).sort(function(a,b){ return a-b; });
    if(tr[0]===2 && tr[1]===10) return {type:'raise', amount:Math.min(L.maxTo, Math.max(L.minTo, st.currentBet*3))};
  }
  if(pre && s.cards){
    var pct = prePct(s.cards);
    var PR = proOf(s);
    var vpip = (PR ? PR.vpip : (STYLE_VPIP[s.style] || 0.25)) + (PR ? 0 : P.vpipAdd) + (posLate ? P.posVpip : 0);
    if(PR) aggr = PR.aggr;
    var nAct = st.seats.filter(function(x){ return x && x.inHand; }).length;
    vpip = clamp(vpip * (nAct<=3 ? 1.6 : nAct<=5 ? 1.2 : 1), 0.05, 0.95);   // short tables play wider
    var raised = st.currentBet > bb;
    var facing = raised ? (st.currentBet / bb) : 1;
    var cont = raised ? vpip * clamp(P.defend * (PR ? Math.sqrt(PR.x.threeb) : 1) / Math.sqrt(Math.max(1, facing/3)), 0.05, 1) : vpip;
    var allInFace = L.toCall >= s.stack;
    if(allInFace) cont = vpip * P.shoveCall;
    var jitter = (rnd()-0.5) * P.noise;
    var p2 = clamp(pct + jitter, 0, 1);
    if(p2 > cont){ return L.canCheck ? {type:'check'} : {type:'fold'}; }
    if(allInFace) return {type:'call'};
    var raiseTop = (raised ? cont*0.3*(PR?PR.x.threeb:1) : vpip*0.55) * (0.6 + aggr*0.8) * (PR?PR.x.pfr:1);
    if(L.canRaise && p2 < raiseTop && rnd() < 0.85) return {type:'raise', amount:sizeTo(raised?0.9:0.6)};
    if(P.noLimp && !(PR && PR.x.pfr<1) && !raised && L.canRaise && !L.canCheck && rnd()<0.8) return p2 < vpip*0.8 ? {type:'raise', amount:sizeTo(0.6)} : {type:'fold'};
    return L.canCheck ? {type:'check'} : {type:'call'};
  }
  if(L.canCheck){
    if(L.canRaise && strong && rnd()<aggr+0.15) return {type:L.isBet?'bet':'raise', amount:sizeTo(0.55+rnd()*0.4)};
    if(L.canRaise && good && rnd()<aggr*0.45) return {type:L.isBet?'bet':'raise', amount:sizeTo(0.4+rnd()*0.3)};
    if(L.canRaise && rnd()<bluff) return {type:L.isBet?'bet':'raise', amount:sizeTo(0.5)};
    return {type:'check'};
  }
  var allInCall = L.toCall >= s.stack;
  if(eq < potOdds + P.margin && !(L.toCall<=bb && eq>fair*0.8 && pre)){
    if(L.canRaise && rnd()<bluff*0.5 && !allInCall && st.bettingRound!=='river') return {type:'raise', amount:sizeTo(0.7)};
    return {type:'fold'};
  }
  if(allInCall) return {type: eq > potOdds + (sk==='beginner'?-0.05:0.04) ? 'call':'fold'};
  if(L.canRaise && strong && rnd()<aggr){
    var big = eq>0.8 && rnd()<0.25;
    return {type:'raise', amount: big ? L.maxTo : sizeTo(0.6+rnd()*0.5)};
  }
  return {type:'call'};
}

/* ================= BLACKJACK ================= */
function bjValue(cards){
  var t=0, aces=0;
  cards.forEach(function(c){ if(c.r===14){ aces++; t+=11; } else t += c.r>=10?10:c.r; });
  while(t>21 && aces){ t-=10; aces--; }
  return {total:t, soft:aces>0 && t<=21};
}
function isBJ(cards){ return cards.length===2 && bjValue(cards).total===21; }
function cardVal(c){ return c.r===14?11:(c.r>=10?10:c.r); }
function hiLo(c){ var v=cardVal(c); return v<=6 ? 1 : (v>=10 ? -1 : 0); }

function bjShuffle(st){
  var n = st.settings.decks||6;
  st.shoe = shuffle(buildDeck(n));
  st.cutAt = Math.floor(st.shoe.length*0.25);
  st.rc = 0; st.shuffledRound = (st.round||0)+1;
  logMsg(st, 'Dealer shuffles a fresh '+n+'-deck shoe.');
}
function bjInPlay(st){ var out=[]; (st.dealer && st.dealer.cards || []).forEach(function(c){ out.push(c); }); st.seats.forEach(function(s){ if(s && s.hands) s.hands.forEach(function(h){ (h.cards||[]).forEach(function(c){ out.push(c); }); }); }); return out; }
function bjDraw(st, faceUp){
  if(!st.shoe.length){ bjShuffle(st); var used = bjInPlay(st); used.forEach(function(c){ for(var k=0;k<st.shoe.length;k++){ if(st.shoe[k].r===c.r && st.shoe[k].s===c.s){ st.shoe.splice(k,1); break; } } }); }
  var c = st.shoe.pop(); if(faceUp!==false) st.rc += hiLo(c); return c;
}
function bjStartBetting(st, now){
  applySeatChanges(st, now);
  if(!st.shoe || st.shoe.length <= st.cutAt) bjShuffle(st);
  st.phase='betting'; st.bettingStartedAt=now; st.round=(st.round||0)+1; st.turnId=(st.turnId||0)+1;
  st.dealer={cards:[], hole:true}; st.turn={seat:-1,hand:0}; st.result=null;
  st.seats.forEach(function(s){
    if(!s) return;
    s.hands=[]; s.bjBet=0; s.ready=false; s.bjSide=0; s.bust=null;
    if(s.bot && !s.sittingOut) bjBotBet(st, s);
  });
  return {state:st};
}
function bjBotBet(st, s){
  var mb = st.settings.minBet, opts=[1,1,2,2,3,4,5];
  var b = Math.min(mb*opts[randInt(opts.length)], st.settings.maxBet, s.stack);
  if(b>=mb){ s.bjBet=b; s.ready=true; }
}
function bjBet(st, i, amount){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  amount = Math.round(+amount);
  if(!isFinite(amount) || amount<0) return {error:'Enter a bet.'};   // audit #17
  if(amount===0){ s.bjBet=0; s.ready=false; return {state:st}; }
  if(amount!==s.bjBet && !s.bot) s.ready=false;   // a changed bet needs Ready again (audit #18)
  if(amount<st.settings.minBet) return {error:'Minimum bet is '+fmt(st.settings.minBet)+'.'};
  if(amount>st.settings.maxBet) return {error:'Maximum bet is '+fmt(st.settings.maxBet)+'.'};
  if(amount*boxesOf(st, s)>s.stack) return {error:'Not enough chips'+(boxesOf(st, s)>1?' for '+boxesOf(st, s)+' boxes':'')+'.'};
  s.bjBet = amount; return {state:st};
}
function boxesOf(st, s){ return (st.settings && st.settings.multiBox && !st.settings.comp && s && !s.bot) ? Math.max(1, Math.min(3, Math.floor(+s.boxes||1))) : 1; }
function bjBoxes(st, i, n){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  if(!st.settings.multiBox || st.settings.comp) return {error:'This table plays one box each.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  n = Math.floor(+n); if(!(n>=1 && n<=3)) return {error:'Pick 1 to 3 boxes.'};
  if(s.bjBet && s.bjBet*n + (s.bjSide||0) > s.stack) return {error:'Not enough chips for '+n+' boxes.'};
  s.boxes = n; if(!s.bot) s.ready = false; return {state:st};
}
var BUST_PAY_S17 = {3:1, 4:2, 5:9, 6:50, 7:100, 8:250}, BUST_PAY_H17 = {3:1, 4:2, 5:8, 6:40, 7:100, 8:250};
function bustPays(st){ return st.settings && st.settings.h17 ? BUST_PAY_H17 : BUST_PAY_S17; }
function bustMult(st, n){ var P = bustPays(st); return P[Math.min(8, n)] || 0; }
function bjSide(st, i, amount){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  if(!st.settings.bustBonus || st.settings.comp) return {error:'This table has no Bust bonus.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  amount = Math.round(+amount);
  if(!isFinite(amount) || amount<0) return {error:'Enter a bet.'};
  if(amount===0){ s.bjSide=0; return {state:st}; }
  if(amount<st.settings.minBet) return {error:'The Bust bonus starts at '+fmt(st.settings.minBet)+'.'};
  if(amount>s.bjBet) return {error:'The Bust bonus can’t be more than your main bet.'};
  if(s.bjBet*boxesOf(st, s)+amount>s.stack) return {error:'Not enough chips.'};
  s.bjSide = amount; return {state:st};
}
var PROG_CUT = 0.8, PROG_SEED = 100;
function progPrice(st){ return st.settings.minBet||10; }
function progOk(st){ return !!(st.settings && st.settings.prog && !st.settings.comp); }
function progSeed(st){ var m = progPrice(st)*PROG_SEED; if((st.progPot||0) < m){ st.house = (st.house||0) - (m - (st.progPot||0)); st.progPot = m; } }
function progHit(cards){
  var a = cards[0], b = cards[1]; if(!a || !b) return null;
  var rs = [a.r, b.r].sort(function(x,y){ return x-y; }).join();
  if(rs==='11,14' && a.s===b.s) return a.s==='s' ? {kind:'A♠ J♠', share:1} : {kind:'Suited A-J', share:0.1};
  if(rs==='7,7' && a.s==='s' && b.s==='s') return {kind:'Two 7♠', share:0.25};
  return null;
}
function bjProg(st, i, on){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  if(!progOk(st)) return {error:'This table has no progressive.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  s.progOn = !!on; return {state:st};
}
function bjReady(st, i){
  var s=st.seats[i]; if(!s || st.phase!=='betting') return {error:'Betting is closed.'};
  if(s.bjBet<st.settings.minBet) return {error:'Place a bet first.'};
  s.ready = true; s.timeouts=0; return {state:st};
}
function bjAllReady(st){
  var players = st.seats.filter(function(s){ return s && !s.sittingOut && !s.away && s.stack>=st.settings.minBet; });
  var anyBet = st.seats.some(function(s){ return s && s.ready && s.bjBet>0; });
  return anyBet && players.every(function(s){ return s.ready; });
}
function bjDeal(st, now){
  if(st.phase!=='betting') return {error:'Not betting.'};
  var players = idxs(st).filter(function(i){ var s=st.seats[i]; return s && !s.sittingOut && s.bjBet>=st.settings.minBet && s.bjBet*boxesOf(st, s)<=s.stack && s.bjBet<=st.settings.maxBet; });
  if(!players.length) return {error:'Nobody has bet yet.'};
  if(!st.shoe || st.shoe.length < players.length*8 + 8) bjShuffle(st);
  st.seats.forEach(function(s,i){
    if(!s) return;
    if(players.indexOf(i)<0){ s.hands=[]; return; }
    var nb = boxesOf(st, s); s.stack -= s.bjBet*nb; s.lastBet = s.bjBet; s.stats.hands++;
    s.bust = null;
    if(s.bjSide>0 && st.settings.bustBonus && !st.settings.comp && s.bjSide<=s.bjBet && s.bjSide<=s.stack){ s.stack -= s.bjSide; s.bust = {bet:s.bjSide}; }
    s.bjSide = 0;
    s.prog = null;
    if(s.progOn && progOk(st) && s.stack>=progPrice(st)){ var pp = progPrice(st); s.stack -= pp; progSeed(st); var add = Math.floor(pp*PROG_CUT); st.progPot += add; st.house = (st.house||0) + (pp - add); s.prog = {bet:pp, pay:0}; }
    s.hands=[]; for(var bx=0; bx<nb; bx++) s.hands.push({cards:[], bet:s.bjBet, done:false, doubled:false, split:false, result:null, payout:0, box:bx});
  });
  st.dealer={cards:[], hole:true};
  for(var r=0;r<2;r++){
    players.forEach(function(i){ st.seats[i].hands.forEach(function(hb){ hb.cards.push(bjDraw(st)); }); });
    st.dealer.cards.push(bjDraw(st, r===0));
  }
  players.forEach(function(i){ st.seats[i].hands.forEach(function(h){ if(isBJ(h.cards)){ h.done=true; h.bj=true; } }); });
  players.forEach(function(i){ var z = st.seats[i]; if(!z.prog) return; var hit = progHit(z.hands[0].cards); if(!hit) return;
    var pay = Math.floor((st.progPot||0)*hit.share); st.progPot -= pay; z.stack += pay; z.prog.pay = pay; z.prog.kind = hit.kind; z.stats.best = Math.max(z.stats.best, pay);
    st.lastProg = {round:st.round, seat:i, amount:pay, kind:hit.kind, at:now};
    logMsg(st, seatName(st,i)+' hits the progressive with '+hit.kind+' and wins '+fmt(pay)+'!'); progSeed(st); });
  st.phase='playing'; st.dealtAt=now;
  logMsg(st, 'Round '+st.round+': dealer shows '+cardStr(st.dealer.cards[0])+'.');
  var up = cardVal(st.dealer.cards[0]);
  if((up===11 || up===10) && isBJ(st.dealer.cards)){
    st.dealer.hole=false; st.rc += hiLo(st.dealer.cards[1]);
    logMsg(st, 'Dealer has Blackjack.');
    return {state:bjSettle(st, now)};
  }
  bjNextTurn(st, -1, now);
  return {state:st};
}
function bjNextTurn(st, fromSeat, now){
  for(var i=Math.max(0,fromSeat); i<st.seats.length; i++){
    var s = st.seats[i]; if(!s || !s.hands) continue;
    for(var h=0; h<s.hands.length; h++){
      if(!s.hands[h].done){ st.turn={seat:i, hand:h}; st.turnStartedAt=now; st.turnId=(st.turnId||0)+1; return; }
    }
  }
  st.turn={seat:-1,hand:0}; st.turnId=(st.turnId||0)+1;
  st.phase='dealer'; st.dealer.hole=false; st.rc += hiLo(st.dealer.cards[1]); st.dealerStepAt=now;
  logMsg(st, 'Dealer turns over '+cardStr(st.dealer.cards[1])+' ('+bjValue(st.dealer.cards).total+').');
}
function boxHands(s, h){ var b = h.box||0; return s.hands.filter(function(x){ return (x.box||0)===b; }).length; }
function bjLegal(st, i){
  if(st.phase!=='playing' || st.turn.seat!==i) return null;
  var s = st.seats[i], h = s.hands[st.turn.hand]; if(!h || h.done) return null;
  var two = h.cards.length===2;
  if(h.rsaOpen) return {hit:false, stand:true, double:false, split: boxHands(s, h)<4 && s.stack>=h.bet};
  return {
    hit:true, stand:true,
    double: two && s.stack>=h.bet && !h.splitAces,
    split: two && cardVal(h.cards[0])===cardVal(h.cards[1]) && boxHands(s, h)<4 && s.stack>=h.bet && !h.splitAces
  };
}
function bjAct(st, i, type, now){
  var L = bjLegal(st, i); if(!L) return {error:'Not your turn.'};
  var s = st.seats[i], hi = st.turn.hand, h = s.hands[hi];
  if(h.rsaOpen && type!=='split'){ h.rsaOpen=false; h.done=true; markAction(st,i,'Stand '+bjValue(h.cards).total,now); s.timeouts=0; bjNextTurn(st, i, now); return {state:st}; }
  if(type==='hit'){
    h.cards.push(bjDraw(st));
    var v = bjValue(h.cards).total;
    markAction(st,i,'Hit',now);
    if(v>21){ h.done=true; h.result='bust'; markAction(st,i,'Bust',now); logMsg(st, seatName(st,i)+' busts with '+v+'.'); }
    else if(st.settings.charlie && h.cards.length>=6){ h.done=true; h.charlie=true; markAction(st,i,'6-Card Charlie',now); logMsg(st, seatName(st,i)+' has a 6-Card Charlie ('+v+').'); }
    else if(v===21) h.done=true;
  } else if(type==='stand'){
    h.done=true; markAction(st,i,'Stand '+bjValue(h.cards).total,now);
  } else if(type==='double'){
    if(!L.double) return {error:'Can’t double now.'};
    s.stack -= h.bet; h.bet*=2; h.doubled=true; h.cards.push(bjDraw(st)); h.done=true;
    var dv = bjValue(h.cards).total; if(dv>21) h.result='bust';
    markAction(st,i,'Double → '+dv,now); logMsg(st, seatName(st,i)+' doubles to '+fmt(h.bet)+' and gets '+dv+'.');
  } else if(type==='split'){
    if(!L.split) return {error:'Can’t split now.'};
    s.stack -= h.bet;
    var aces = h.cards[0].r===14;
    var nh = {cards:[h.cards.pop()], bet:h.bet, done:false, doubled:false, split:true, result:null, payout:0, box:h.box||0};
    h.split = true;
    h.cards.push(bjDraw(st)); nh.cards.push(bjDraw(st));
    s.hands.splice(hi+1, 0, nh);
    if(h.rsaOpen){ h.rsaOpen=false; }
    if(aces){ h.splitAces=nh.splitAces=true; h.done=nh.done=true;
      if(st.settings.rsa && !st.settings.comp) [h,nh].forEach(function(x){ if(x.cards[1].r===14 && boxHands(s, x)<4){ x.done=false; x.rsaOpen=true; } }); }
    [h,nh].forEach(function(x){ if(!x.done && bjValue(x.cards).total===21) x.done=true; });
    markAction(st,i,'Split',now); logMsg(st, seatName(st,i)+' splits.');
  } else return {error:'Unknown action.'};
  s.timeouts=0;
  bjNextTurn(st, i, now);
  return {state:st};
}
function bjDealerStep(st, now){
  if(st.phase!=='dealer') return null;
  var anyLive = st.seats.some(function(s){ return s && ((s.hands && s.hands.some(function(h){ return h.result!=='bust' && !(h.bj); })) || (s.bust && s.bust.bet>0)); });
  var v = bjValue(st.dealer.cards);
  if(anyLive && (v.total<17 || (st.settings.h17 && v.total===17 && v.soft))){
    st.dealer.cards.push(bjDraw(st)); st.dealerStepAt=now;
    return st;
  }
  return bjSettle(st, now);
}
function bjSettle(st, now){
  var d = bjValue(st.dealer.cards).total, dbj = isBJ(st.dealer.cards) && st.dealer.cards.length===2;
  var summary = [];
  st.seats.forEach(function(s,i){
    if(!s || !s.hands || !s.hands.length) return;
    var net = 0;
    s.hands.forEach(function(h){
      var v = bjValue(h.cards).total, pbj = h.bj && !h.split;
      if(h.result==='bust'){ h.payout=0; }
      else if(pbj && !dbj){ h.result='bj'; h.payout = h.bet + Math.floor(h.bet*1.5); }
      else if(pbj && dbj){ h.result='push'; h.payout=h.bet; }
      else if(dbj){ h.result='lose'; h.payout=0; }
      else if(h.charlie){ h.result='win'; h.payout=h.bet*2; }
      else if(d>21 || v>d){ h.result='win'; h.payout=h.bet*2; }
      else if(v===d){ h.result='push'; h.payout=h.bet; }
      else { h.result='lose'; h.payout=0; }
      s.stack += h.payout; net += h.payout - h.bet;
    });
    if(s.bust && s.bust.bet>0){
      var bn = st.dealer.cards.length, bm = (!dbj && d>21) ? bustMult(st, bn) : 0, bp = bm ? s.bust.bet*(1+bm) : 0;
      s.bust.cards = bn; s.bust.mult = bm; s.bust.pay = bp; s.stack += bp; net += bp - s.bust.bet;
      if(bm) logMsg(st, seatName(st,i)+'’s Bust bonus pays '+bm+' to 1 (dealer busts with '+bn+' cards).');
    }
    if(net>0){ s.stats.won++; s.stats.best=Math.max(s.stats.best, net); }
    s.stats.streak = net>0 ? (s.stats.streak||0)+1 : net<0 ? 0 : (s.stats.streak||0);
    summary.push({seat:i, net:net});
    logMsg(st, seatName(st,i)+(net>0?' wins '+fmt(net):net<0?' loses '+fmt(-net):' pushes')+'.');
  });
  st.result = {id:st.round, dealer:d, dealerBJ:dbj, summary:summary};
  st.phase='settled'; st.resultAt=now; st.turn={seat:-1,hand:0}; st.dealer.hole=false;
  return st;
}
function bjTimeout(st, now){
  if(st.phase!=='playing') return null;
  var i = st.turn.seat, s = st.seats[i]; if(!s) return null;
  s.timeouts=(s.timeouts||0)+1; var tc=s.timeouts;
  var r = bjAct(st, i, 'stand', now); if(r.error) return null;
  if(tc>=2 && !s.bot){ s.away=true; logMsg(st, seatName(st,i)+' looks away — a bot is playing for them.'); } else s.timeouts=tc;
  return r.state;
}
/* basic strategy, multi-deck, dealer stands soft 17, double after split */
function bjBasic(cards, up, canDouble, canSplit){
  var u = cardVal(up); if(u===11) u = 11;
  var v = bjValue(cards), t = v.total;
  function D(alt){ return canDouble ? 'double' : alt; }
  if(canSplit && cards.length===2 && cardVal(cards[0])===cardVal(cards[1])){
    var p = cardVal(cards[0]);
    if(p===11 || p===8) return 'split';
    if(p===9 && [7,10,11].indexOf(u)<0) return 'split';
    if((p===7 || p===3 || p===2) && u<=7) return 'split';
    if(p===6 && u<=6) return 'split';
    if(p===4 && (u===5||u===6)) return 'split';
  }
  if(v.soft && cards.length>=2){
    if(t>=20) return 'stand';
    if(t===19) return u===6 ? D('stand') : 'stand';
    if(t===18){ if(u<=6) return D('stand'); if(u<=8) return 'stand'; return 'hit'; }
    if(t===17) return (u>=3&&u<=6) ? D('hit') : 'hit';
    if(t===16||t===15) return (u>=4&&u<=6) ? D('hit') : 'hit';
    if(t===14||t===13) return (u>=5&&u<=6) ? D('hit') : 'hit';
  }
  if(t>=17) return 'stand';
  if(t>=13) return u<=6 ? 'stand' : 'hit';
  if(t===12) return (u>=4&&u<=6) ? 'stand' : 'hit';
  if(t===11) return u<=10 ? D('hit') : 'hit';
  if(t===10) return u<=9 ? D('hit') : 'hit';
  if(t===9) return (u>=3&&u<=6) ? D('hit') : 'hit';
  return 'hit';
}

/* bot move at blackjack: experts play perfect basic strategy, regulars slip now and then, beginners play "never bust" */
function bjBotMove(st, i, rnd){
  rnd = rnd || Math.random;
  var s = st.seats[i], Lg = bjLegal(st, i); if(!Lg) return null;
  var h = s.hands[st.turn.hand], up = st.dealer.cards[0];
  var best = bjBasic(h.cards, up, Lg.double, Lg.split), sk = skillOf(st, s);
  if(sk==='expert') return best;
  var v = bjValue(h.cards);
  if(sk==='regular') return rnd()<0.06 ? (v.total>=12 && v.total<=16 ? (best==='hit'?'stand':'hit') : best) : best;
  if(rnd()<0.75){
    if(Lg.split && h.cards.length===2 && cardVal(h.cards[0])===cardVal(h.cards[1])) return (cardVal(h.cards[0])===11 && rnd()<0.6) ? 'split' : (v.total>=12?'stand':'hit');
    if(v.soft) return v.total>=19 ? 'stand' : 'hit';
    if(v.total===11 && Lg.double && rnd()<0.5) return 'double';
    return v.total>=12 ? 'stand' : 'hit';
  }
  return best;
}

/* ================= IN-BETWEEN (Acey Deucey), house-backed =================
   On your turn you get two face-up "posts". Bet anything from the table minimum up to your whole stack that the next card lands
   strictly between them. The house pays the odds shown, worked out from the cards left in the deck (fair odds less 5%,
   at most 15 to 1), so a tight gap pays big and a wide gap pays small. Outside: you lose the bet.
   Hit a post: you lose the bet and pay the same again into the JACKPOT.
   A pair of posts deals a free third card: make three of a kind and you win the whole jackpot.
   Posts right next to each other (like 6-7) can't win, so the turn passes. Everyone antes into the jackpot once a round.
   Aces are high. One deck, reshuffled only before the posts are dealt. */
var IB_SEATS = 6, IB_EDGE = 0.05, IB_CAP = 15, IB_MAXX = 50, IB_SEEDX = 20;
function ibActive(st){ return idxs(st).filter(function(i){ var s=st.seats[i]; return s && !s.sittingOut && !s.away && s.stack>0; }); }
function ibFresh(st){ st.deck = shuffle(buildDeck(1)); logMsg(st, 'Fresh deck shuffled.'); }
function ibDraw(st){ if(!st.deck || !st.deck.length) ibFresh(st); return st.deck.pop(); }
function ibSeed(st){ var a = st.settings.ante||10; if((st.pot||0) < a*IB_SEEDX){ st.house = (st.house||0) - (a*IB_SEEDX - (st.pot||0)); st.pot = a*IB_SEEDX; } }
var IB_ANTE_EVERY = 10, IB_ANTE_CAPX = 8;
function ibAnteNow(st){ var a = st.settings.ante||10; if(!st.settings.anteUp || st.settings.comp) return a; return a*Math.min(IB_ANTE_CAPX, Math.pow(2, Math.floor(Math.max(0,(st.round||1)-1)/IB_ANTE_EVERY))); }
function ibAnte(st){
  var a = ibAnteNow(st), n=0, paid=[];
  if(a !== (st.ibAnteWas||st.settings.ante||10) && st.settings.anteUp) logMsg(st, 'Round '+(st.round||1)+': the ante goes up to '+fmt(a)+'.');
  st.ibAnteWas = a;
  st.seats.forEach(function(s, i){
    if(!s || s.sittingOut) return;
    if(s.stack < a){ if(!s.bot){ s.sittingOut = true; logMsg(st, seatName(st,i)+' is out of chips for the ante.'); } return; }
    s.stack -= a; st.pot += a; n++; paid.push(i); markAction(st, i, 'Ante '+fmt(a));
  });
  st.ibAnteBy = paid;
  st.anteRound = (st.anteRound||0)+1;
  logMsg(st, 'Everyone antes '+fmt(a)+' into the jackpot. Jackpot '+fmt(st.pot)+'.');
  return n;
}
function ibRefund(st){ var act = (st.ibAnteBy||[]).filter(function(i){ return st.seats[i]; }); if(!act.length) act = ibActive(st); if(!act.length || !(st.pot>0)) return; var each = Math.floor(st.pot/act.length), rest = st.pot - each*act.length; act.forEach(function(i, k){ st.seats[i].stack += each + (k===0?rest:0); }); st.pot = 0; }
function ibStart(st, now){
  if(st.phase!=='lobby') return {error:'Already started.'};
  applySeatChanges(st, now);
  if(ibActive(st).length<2) return {error:'In-Between needs at least two players.'};
  if(ibActive(st).filter(function(i){ return st.seats[i].stack >= ibAnteNow(st); }).length<2) return {error:'In-Between needs at least two players who can cover the ante.'};
  st.pot = st.pot||0; st.round = 1; st.handNumber = 0; st.dealerSeat = -1; st.ibAnteWas = 0; st.survivor = null;
  ibSeed(st); ibAnte(st);
  ibTurn(st, ibActive(st)[0], now);
  return {state:st};
}
function ibTurn(st, i, now){
  var s = st.seats[i];
  if(!st.deck || st.deck.length<3) ibFresh(st);
  var a = ibDraw(st), b = ibDraw(st);
  if(a.r > b.r){ var t=a; a=b; b=t; }
  st.handNumber = (st.handNumber||0)+1; st.turnId = (st.turnId||0)+1; st.turnStartedAt = now;
  st.ib = {seat:i, lo:a, hi:b, mid:null, bet:0, outcome:null, paid:0, at:now};
  st.phase = 'turn';
  s.stats.hands++;
  if(a.r===b.r){
    var c = ibDraw(st); st.ib.mid = c; st.phase='reveal';
    if(c.r===a.r){
      var jp = st.pot; s.stack += jp; st.pot = 0; st.ib.outcome='jackpot'; st.ib.paid=jp; s.stats.won++; s.stats.best=Math.max(s.stats.best, jp);
      st.lastJackpot = {n:st.handNumber, seat:i, amount:jp, at:now};
      markAction(st, i, 'JACKPOT +'+fmt(jp), now); logMsg(st, seatName(st,i)+' makes three '+RANK_LABEL[a.r]+'s and wins the '+fmt(jp)+' JACKPOT!');
      ibSeed(st);
    } else { st.ib.outcome='pair'; markAction(st, i, 'Pair', now); logMsg(st, seatName(st,i)+' gets a pair of '+RANK_LABEL[a.r]+'s, draws '+cardStr(c)+': no jackpot this time.'); }
  } else if(b.r - a.r === 1){
    st.ib.outcome='close'; st.phase='reveal';
    markAction(st, i, 'No gap', now); logMsg(st, seatName(st,i)+' gets '+cardStr(a)+' and '+cardStr(b)+': no card fits between, turn passes.');
  }
}
function ibOdds(st){
  var ib = st.ib; if(!ib) return null;
  var left = (st.deck||[]).filter(function(c){ return c && c.r; }), n = left.length, win=0, post=0;
  left.forEach(function(c){ if(c.r>ib.lo.r && c.r<ib.hi.r) win++; else if(c.r===ib.lo.r || c.r===ib.hi.r) post++; });
  if(!n){ var gap = ib.hi.r-ib.lo.r-1; win = gap*4; post = 6; n = 50; }
  var mercy = !!(st.settings && st.settings.mercy);   // host's mercy rule: a post costs the bet once, so the odds are a little lower
  var fair = win ? (n - win + (mercy ? 0 : post))/win : 0;   // pays this many to 1 for an even game (a post costs double unless mercy)
  var pays = win ? Math.max(0.1, Math.min(IB_CAP, Math.floor(fair*(1-IB_EDGE)*20)/20)) : 0;
  return {win:win/n, post:post/n, lose:(n-win-post)/n, pays:pays};
}
function ibLegal(st, i){
  if(st.phase!=='turn' || !st.ib || st.ib.seat!==i) return null;
  var s = st.seats[i], a = st.settings.ante||10, o = ibOdds(st);
  var max = s.stack;   // no table maximum (Kason: no max bets); the house edge is priced into every bet
  return {min:Math.min(a, max), max:max, canBet:max>0 && o.pays>0, pays:o.pays};
}
function ibAct(st, i, type, amount, now){
  var Lg = ibLegal(st, i); if(!Lg) return {error:'Not your turn.'};
  var s = st.seats[i], ib = st.ib;
  s.timeouts = 0;
  if(type==='pass' || !Lg.canBet){
    ib.outcome='pass'; st.phase='reveal'; ib.at=now; markAction(st, i, 'Pass', now); logMsg(st, seatName(st,i)+' passes.');
    return {state:st};
  }
  amount = Math.round(+amount||0); if(!isFinite(amount)) amount = 0;
  if(amount < Lg.min) return {error:'Minimum bet is '+fmt(Lg.min)+'.'};
  if(amount > Lg.max) return {error:'You can bet up to '+fmt(Lg.max)+'.'};
  ib.bet = amount; ib.pays = Lg.pays; s.stack -= amount;
  var c = ibDraw(st); ib.mid = c; ib.at = now; st.phase='reveal';
  if(c.r>ib.lo.r && c.r<ib.hi.r){
    var w = Math.floor(amount*Lg.pays);
    s.stack += amount + w; st.house = (st.house||0) - w; ib.outcome='win'; ib.paid=w;
    s.stats.won++; s.stats.best=Math.max(s.stats.best, w);
    markAction(st, i, 'Win +'+fmt(w), now); logMsg(st, seatName(st,i)+' bets '+fmt(amount)+' at '+Lg.pays+' to 1, draws '+cardStr(c)+' and wins '+fmt(w)+'.');
  } else if(c.r===ib.lo.r || c.r===ib.hi.r){
    var extra = (st.settings && st.settings.mercy) ? 0 : Math.min(amount, s.stack); s.stack -= extra; st.house = (st.house||0) + amount; st.pot += extra; ib.outcome='post'; ib.paid=-(amount+extra);
    markAction(st, i, 'Post −'+fmt(amount+extra), now); logMsg(st, seatName(st,i)+' bets '+fmt(amount)+', hits the post with '+cardStr(c)+(extra ? ' and pays '+fmt(extra)+' more into the jackpot.' : ' (mercy rule: no extra).'));
  } else {
    st.house = (st.house||0) + amount; ib.outcome='lose'; ib.paid=-amount;
    markAction(st, i, 'Lose −'+fmt(amount), now); logMsg(st, seatName(st,i)+' bets '+fmt(amount)+', draws '+cardStr(c)+' and loses.');
  }
  return {state:st};
}
function ibDoubleOk(st, i){
  var ib = st.ib; if(st.phase!=='reveal' || !ib || ib.seat!==i || ib.outcome!=='win' || ib.dbl) return false;
  if(!st.settings || !st.settings.doubleUp || st.settings.comp) return false;
  var s = st.seats[i]; return !!(s && ib.paid>0 && s.stack>=ib.paid);
}
function ibDouble(st, i, pick, now, rnd){
  if(!ibDoubleOk(st, i)) return {error:'Double or nothing is not open right now.'};
  if(pick!=='red' && pick!=='black' && pick!=='keep') return {error:'Pick red or black.'};
  var ib = st.ib, s = st.seats[i], w = ib.paid;
  if(pick==='keep'){ ib.dbl = {pick:'keep'}; logMsg(st, seatName(st,i)+' keeps the '+fmt(w)+'.'); return {state:st}; }
  rnd = rnd || Math.random;
  var c = {r:2+Math.floor(rnd()*13), s:SUITS[Math.floor(rnd()*4)]}, red = (c.s==='h' || c.s==='d'), won = (pick==='red')===red;
  if(won){ s.stack += w; st.house = (st.house||0) - w; ib.paid = w*2; s.stats.best = Math.max(s.stats.best, ib.paid); markAction(st, i, 'Double +'+fmt(w*2), now); }
  else { s.stack -= w; st.house = (st.house||0) + w; ib.paid = 0; markAction(st, i, 'Double lost', now); }
  ib.dbl = {pick:pick, card:c, won:won, amt:w, at:now};
  logMsg(st, seatName(st,i)+' risks '+fmt(w)+' on '+pick+', flips '+cardStr(c)+(won ? ' and doubles it to '+fmt(w*2)+'.' : ' and loses it.'));
  return {state:st};
}
function h2hDelta(st, me){
  var R = st.result, M = st.seats[me]; if(st.game!=='poker' || !R || !M) return null;
  var pot = 0, won = {};
  st.seats.forEach(function(s){ if(s) pot += s.contributed||0; });
  (R.winners||[]).forEach(function(w){ won[w.seat] = (won[w.seat]||0) + (w.amount||0); });
  if(!(pot>0) || !((M.contributed||0)>0)) return null;
  var out = {};
  st.seats.forEach(function(s, j){
    if(!s || j===me || s.bot || !((s.contributed||0)>0)) return;
    var d = (s.contributed*(won[me]||0) - M.contributed*(won[j]||0))/pot;
    out[s.id] = {name:s.name, net:Math.round(d)};
  });
  return out;
}
function ibSurvive(st){
  if(st.settings.rebuys!==false || st.settings.comp || !(st.pot>0)) return null;
  var a = ibAnteNow(st), seated = idxs(st).filter(function(i){ return st.seats[i]; });
  var alive = seated.filter(function(i){ return st.seats[i].stack >= a; });
  if(seated.length<2 || alive.length>1) return null;
  if(!alive.length){   // the ante went up and nobody can cover it: the biggest stack is the last one standing
    var top = Math.max.apply(null, seated.map(function(i){ return st.seats[i].stack; }));
    alive = seated.filter(function(i){ return st.seats[i].stack===top; });
    if(alive.length>1){   // a dead heat: the tied players split it
      var pot = st.pot, each = Math.floor(pot/alive.length);
      alive.forEach(function(i, k){ st.seats[i].stack += each + (k===0 ? pot - each*alive.length : 0); });
      st.pot = 0; st.survivor = {seat:alive[0], id:st.seats[alive[0]].id, ids:alive.map(function(i){ return st.seats[i].id; }), won:each, round:st.round||1};
      logMsg(st, 'Nobody can cover the ante. '+alive.map(function(i){ return seatName(st,i); }).join(' and ')+' tie on chips and split the '+fmt(pot)+' jackpot.');
      return st.survivor;
    }
  }
  var w = alive[0], won = st.pot;
  st.seats[w].stack += won; st.pot = 0; st.survivor = {seat:w, id:st.seats[w].id, ids:[st.seats[w].id], won:won, round:st.round||1};
  logMsg(st, seatName(st,w)+' is the last one standing and takes the '+fmt(won)+' jackpot.');
  return st.survivor;
}
function ibNext(st, now){
  if(st.phase!=='reveal') return null;
  var from = st.ib ? st.ib.seat : -1;
  applySeatChanges(st, now);
  var act = ibActive(st);
  if(act.length<2){ st.phase='lobby'; st.ib=null; if(!ibSurvive(st)) logMsg(st, 'Waiting for more players.'); return st; }
  var nxt = act.filter(function(i){ return i>from; })[0];
  if(nxt==null){ nxt = act[0]; st.round = (st.round||0)+1; ibAnte(st); act = ibActive(st); if(act.indexOf(nxt)<0 || act.length<2){ if(act.length<2){ st.phase='lobby'; st.ib=null; ibSurvive(st); return st; } nxt = act[0]; } }
  ibSeed(st);
  ibTurn(st, nxt, now);
  return st;
}
function ibTimeout(st, now){
  if(st.phase!=='turn' || !st.ib) return null;
  var i = st.ib.seat, s = st.seats[i]; if(!s) return null;
  s.timeouts = (s.timeouts||0)+1; var tc = s.timeouts;
  ibAct(st, i, 'pass', 0, now);
  if(tc>=2 && !s.bot){ s.away=true; logMsg(st, seatName(st,i)+' looks away.'); } else s.timeouts = tc;
  return st;
}
/* bots: the house has a small edge on every bet, so bots play like people do: they like wide gaps and the odd long shot,
   size up when they feel good, and pass most tight gaps. Gamblers take more long shots. */
function ibBotDecide(st, i, rnd){
  rnd = rnd || Math.random;
  var Lg = ibLegal(st, i); if(!Lg || !Lg.canBet) return {type:'pass'};
  var s = st.seats[i], P = proOf(s), sk = skillOf(st, s), o = ibOdds(st);
  var wild = P ? ((P.x && P.x.bluff) || 1) : 1, unit = Math.max(1, st.settings.ante||10);
  var r = function(x){ return Math.max(Lg.min, Math.min(Lg.max, Math.round(x/unit)*unit || Lg.min)); };
  if(o.win >= 0.6) return {type:'bet', amount:r(unit*(2 + rnd()*6*(sk==='expert'?1.5:1)))};
  if(o.win >= 0.4) return rnd() < 0.75 ? {type:'bet', amount:r(unit*(1 + rnd()*3))} : {type:'pass'};
  if(rnd() < 0.12*wild + (sk==='beginner'?0.1:0)) return {type:'bet', amount:r(unit*(1 + rnd()*2))};   // a long shot for fun
  return {type:'pass'};
}

return {
  RAISE_CAP:RAISE_CAP, IB_SEATS:IB_SEATS, ibStart:ibStart, ibTurn:ibTurn, ibOdds:ibOdds, ibLegal:ibLegal, ibAct:ibAct, ibNext:ibNext, ibTimeout:ibTimeout, ibDouble:ibDouble, pollStart:pollStart, pollVote:pollVote, pollOpen:pollOpen, POLLS:POLLS, POLL_SECS:POLL_SECS, isBomb:isBomb, capOf:capOf, aofOn:aofOn, BOMB_X:BOMB_X, ibDoubleOk:ibDoubleOk, ibAnteNow:ibAnteNow, ibAnte:ibAnte, ibSurvive:ibSurvive, h2hDelta:h2hDelta, IB_ANTE_EVERY:IB_ANTE_EVERY, ibBotDecide:ibBotDecide, ibActive:ibActive,
  PROS:PROS, proOf:proOf, SKILLS:SKILLS, SKILL_P:SKILL_P, prePct:prePct, equityVsRanges:equityVsRanges, drawOuts:drawOuts, outsHelp:outsHelp, readOf:readOf, skillOf:skillOf, pickSkill:pickSkill, cycleSkill:cycleSkill, normLevel:normLevel, randInt:randInt, rand:rand, bjBotMove:bjBotMove,
  SUITS:SUITS, SUIT_SYMBOL:SUIT_SYMBOL, RANK_LABEL:RANK_LABEL, CATS:CATS, BOT_STYLES:BOT_STYLES,
  POKER_SEATS:POKER_SEATS, BJ_SEATS:BJ_SEATS,
  clamp:clamp, fmt:fmt, cardStr:cardStr, buildDeck:buildDeck, shuffle:shuffle, logMsg:logMsg, seatName:seatName,
  eval7:eval7, decode:decode, handName:handName, whyWins:whyWins, handCategory:handCategory, best5:best5, sameCard:sameCard,
  equityVsRandom:equityVsRandom, equityKnown:equityKnown,
  newSeat:newSeat, makeBot:makeBot, firstEmpty:firstEmpty, spreadEmpty:spreadEmpty, findSeatOf:findSeatOf, seatBusy:seatBusy,
  toHuman:toHuman, toBot:toBot, applySeatChanges:applySeatChanges, freshRoom:freshRoom,
  pokerStart:pokerStart, pokerAct:pokerAct, legal:legal, liveIdx:liveIdx, actIdx:actIdx, buildPots:buildPots,
  runoutStep:runoutStep, makeCustomBot:makeCustomBot, customStyle:customStyle, pokerTimeout:pokerTimeout, botDecide:botDecide, markAction:markAction,
  botBanter:botBanter, botSay:botSay, rotateBot:rotateBot, bjValue:bjValue, isBJ:isBJ, cardVal:cardVal, bjStartBetting:bjStartBetting, bjBet:bjBet, bjReady:bjReady,
  bjAllReady:bjAllReady, bjDeal:bjDeal, bjAct:bjAct, bjLegal:bjLegal, bjDealerStep:bjDealerStep,
  bjSettle:bjSettle, bjSide:bjSide, bjProg:bjProg, bjBoxes:bjBoxes, boxesOf:boxesOf, progHit:progHit, progPrice:progPrice, PROG_SEED:PROG_SEED, PROG_CUT:PROG_CUT, bustMult:bustMult, BUST_PAY_S17:BUST_PAY_S17, BUST_PAY_H17:BUST_PAY_H17, bjTimeout:bjTimeout, bjBotBet:bjBotBet, bjBasic:bjBasic, bjShuffle:bjShuffle
};
})();
if(typeof module!=='undefined') module.exports = FE;

},
"src/shop.js": function(module, exports, require, __dirname){
(function (root) {
  var ITEMS = [
    { id: 'b_mint', slot: 'body', name: 'Mint', price: 0, col: '#4fd1a5' },
    { id: 'b_sky', slot: 'body', name: 'Sky', price: 0, col: '#5aa9ff' },
    { id: 'b_coral', slot: 'body', name: 'Coral', price: 0, col: '#ff7a6b' },
    { id: 'b_sun', slot: 'body', name: 'Sunny', price: 0, col: '#ffc94a' },
    { id: 'b_grape', slot: 'body', name: 'Grape', price: 0, col: '#9b7bff' },
    { id: 'b_snow', slot: 'body', name: 'Snow', price: 0, col: '#dfe4ea' },
    { id: 'b_tux', slot: 'body', name: 'Tuxedo', price: 4000, col: '#1b1d22', trim: '#ffffff' },
    { id: 'b_neon', slot: 'body', name: 'Neon', price: 9000, col: '#29f0ff', glow: true },
    { id: 'b_gold', slot: 'body', name: 'Solid gold', price: 40000, col: '#e9bd55', metal: true },
    { id: 'e_bear', slot: 'ears', name: 'Bear ears', price: 1500 },
    { id: 'e_cat', slot: 'ears', name: 'Cat ears', price: 1500 },
    { id: 'e_bunny', slot: 'ears', name: 'Bunny ears', price: 2500 },
    { id: 'e_antenna', slot: 'ears', name: 'Antenna', price: 3000 },
    { id: 'e_horns', slot: 'ears', name: 'Little horns', price: 5000 },
    { id: 'h_cap', slot: 'hat', name: 'Ball cap', price: 800 },
    { id: 'h_beanie', slot: 'hat', name: 'Beanie', price: 1200 },
    { id: 'h_party', slot: 'hat', name: 'Party hat', price: 2000 },
    { id: 'h_cowboy', slot: 'hat', name: 'Cowboy hat', price: 4500 },
    { id: 'h_visor', slot: 'hat', name: 'Dealer visor', price: 3500 },
    { id: 'h_top', slot: 'hat', name: 'Top hat', price: 8000 },
    { id: 'h_viking', slot: 'hat', name: 'Viking helmet', price: 12000 },
    { id: 'h_crown', slot: 'hat', name: 'Crown', price: 50000 },
    { id: 'f_shades', slot: 'face', name: 'Shades', price: 2500 },
    { id: 'f_stache', slot: 'face', name: 'Mustache', price: 3000 },
    { id: 'f_star', slot: 'face', name: 'Star glasses', price: 6000 },
    { id: 'f_monocle', slot: 'face', name: 'Monocle', price: 7500 },
    { id: 'x_bow', slot: 'extra', name: 'Bow tie', price: 1500 },
    { id: 'x_scarf', slot: 'extra', name: 'Scarf', price: 2500 },
    { id: 'x_chain', slot: 'extra', name: 'Gold chain', price: 15000 },
    { id: 'x_cape', slot: 'extra', name: 'Hero cape', price: 20000 },
    { id: 'x_duck', slot: 'extra', name: 'Pool duck', price: 9000 },
    { id: 'x_parrot', slot: 'extra', name: 'Parrot buddy', price: 30000 },
    { id: 'p_coin', slot: 'hand', name: 'Lucky coin', price: 1500, verb: 'Flip the coin' },
    { id: 'p_dice', slot: 'hand', name: 'Pocket dice', price: 2500, verb: 'Roll the dice' },
    { id: 'p_balloon', slot: 'hand', name: 'Balloon', price: 3000, verb: 'Pop the balloon' },
    { id: 'p_popper', slot: 'hand', name: 'Party popper', price: 4000, verb: 'Pop it' },
    { id: 'p_fan', slot: 'hand', name: 'Card fan', price: 5000, verb: 'Fan the cards' },
    { id: 'p_sparkler', slot: 'hand', name: 'Sparkler', price: 6000, verb: 'Light it' },
    { id: 'p_trophy', slot: 'hand', name: 'Mini trophy', price: 25000, verb: 'Raise the trophy' },
    { id: 'p_rose', slot: 'hand', name: 'Red rose', price: 2000, verb: 'Toss the rose' },
    { id: 'p_foam', slot: 'hand', name: 'Foam finger', price: 3000, verb: 'We’re number one' },
    { id: 'p_chicken', slot: 'hand', name: 'Rubber chicken', price: 3500, verb: 'Squeeze it' },
    { id: 'p_horn', slot: 'hand', name: 'Air horn', price: 5000, verb: 'Honk' },
    { id: 'p_bubbles', slot: 'hand', name: 'Bubble wand', price: 6500, verb: 'Blow bubbles' },
    { id: 'p_wand', slot: 'hand', name: 'Magic wand', price: 18000, verb: 'Cast a spell' },
    { id: 'p_boombox', slot: 'hand', name: 'Boombox', price: 24000, verb: 'Drop the beat' },
    { id: 'p_rocket', slot: 'hand', name: 'Firework', price: 35000, verb: 'Launch it' },
    { id: 'p_moneygun', slot: 'hand', name: 'Money gun', price: 150000, verb: 'Make it rain' },
    { id: 'p_confetti', slot: 'hand', name: 'Confetti cannon', price: 6000, verb: 'Fire the confetti' },
    { id: 'p_umbrella', slot: 'hand', name: 'Lucky umbrella', price: 8000, verb: 'Twirl the umbrella' },
    { id: 'p_globe', slot: 'hand', name: 'Snow globe', price: 9000, verb: 'Shake the snow globe' },
    { id: 'p_camera', slot: 'hand', name: 'Selfie camera', price: 12000, verb: 'Snap a selfie' },
    { id: 'p_cake', slot: 'hand', name: 'Party cake', price: 15000, verb: 'Blow out the candles' },
    { id: 'b_lava', slot: 'body', name: 'Lava', price: 18000, col: '#ff5a1f', glow: true },
    { id: 'b_chrome', slot: 'body', name: 'Chrome', price: 60000, col: '#dfe5ee', metal: true },
    { id: 'b_galaxy', slot: 'body', name: 'Galaxy', price: 120000, col: '#6a3cff', glow: true },
    { id: 'b_rainbow', slot: 'body', name: 'Rainbow', price: 250000, col: '#ff4fa3', glow: true, rainbow: true },
    { id: 'h_chef', slot: 'hat', name: 'Chef hat', price: 5000 },
    { id: 'h_pirate', slot: 'hat', name: 'Pirate hat', price: 9000 },
    { id: 'h_prop', slot: 'hat', name: 'Propeller cap', price: 11000 },
    { id: 'h_wizard', slot: 'hat', name: 'Wizard hat', price: 16000 },
    { id: 'h_halo', slot: 'hat', name: 'Halo', price: 35000 },
    { id: 'h_dcrown', slot: 'hat', name: 'Diamond crown', price: 300000 },
    { id: 'e_fox', slot: 'ears', name: 'Fox ears', price: 3500 },
    { id: 'e_unicorn', slot: 'ears', name: 'Unicorn horn', price: 22000 },
    { id: 'f_clown', slot: 'face', name: 'Clown nose', price: 1000 },
    { id: 'f_heart', slot: 'face', name: 'Heart glasses', price: 4500 },
    { id: 'f_pixel', slot: 'face', name: 'Pixel shades', price: 14000 },
    { id: 'f_mask', slot: 'face', name: 'Masquerade mask', price: 20000 },
    { id: 'x_lei', slot: 'extra', name: 'Flower lei', price: 3500 },
    { id: 'x_cat', slot: 'extra', name: 'Cat buddy', price: 28000 },
    { id: 'x_wings', slot: 'extra', name: 'Angel wings', price: 45000 },
    { id: 'x_jetpack', slot: 'extra', name: 'Jetpack', price: 90000 },
    { id: 'x_dragon', slot: 'extra', name: 'Baby dragon', price: 180000 },
    { id: 't_sparkle', slot: 'trail', name: 'Sparkles', price: 7500, cols: ['#fff3c4', '#ffd27a', '#ffffff'] },
    { id: 't_hearts', slot: 'trail', name: 'Hearts', price: 12000, cols: ['#ff4f7b', '#ff8fa0', '#ff2d55'] },
    { id: 't_bubbles', slot: 'trail', name: 'Bubbles', price: 15000, cols: ['#bfefff', '#e8fbff', '#9fe8ff'] },
    { id: 't_fire', slot: 'trail', name: 'Fire', price: 45000, cols: ['#ffb020', '#ff5a1f', '#ffe08a'] },
    { id: 't_chips', slot: 'trail', name: 'Chip trail', price: 100000, cols: ['#e9bd55', '#d62839', '#1f75fe', '#1b1d22'] },
    { id: 't_rainbow', slot: 'trail', name: 'Rainbow', price: 200000, cols: ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de'] },
    { id: 'ex_smirk', slot: 'expr', name: 'Smirk', price: 1500 },
    { id: 'ex_cool', slot: 'expr', name: 'Cool', price: 3000 },
    { id: 'ex_sleepy', slot: 'expr', name: 'Sleepy', price: 3000 },
    { id: 'ex_wink', slot: 'expr', name: 'Wink', price: 4000 },
    { id: 'ex_hyped', slot: 'expr', name: 'Hyped', price: 6000 },
    { id: 'ex_stars', slot: 'expr', name: 'Starstruck', price: 12000 },
    { id: 'ex_grumpy', slot: 'expr', name: 'Grumpy', price: 5000 },
    { id: 's_hoodie', slot: 'suit', name: 'Hoodie', price: 6000, col: '#3b4a6b' },
    { id: 's_letter', slot: 'suit', name: 'Letterman jacket', price: 15000, col: '#9b1b30' },
    { id: 's_puffer', slot: 'suit', name: 'Puffer jacket', price: 18000, col: '#ff8a1a' },
    { id: 's_tux', slot: 'suit', name: 'Tux with tails', price: 40000, col: '#15161a' },
    { id: 's_robe', slot: 'suit', name: 'Wizard robe', price: 55000, col: '#33206b' },
    { id: 's_gold', slot: 'suit', name: 'Gold suit', price: 150000, col: '#e9bd55' },
    { id: 'c_dance', slot: 'cele', name: 'Victory dance', price: 5000, verb: 'Dance' },
    { id: 'c_flip', slot: 'cele', name: 'Backflip', price: 12000, verb: 'Backflip' },
    { id: 'c_mic', slot: 'cele', name: 'Mic drop', price: 20000, verb: 'Mic drop' },
    { id: 'c_rain', slot: 'cele', name: 'Chip shower', price: 60000, verb: 'Chip shower' },
    { id: 'h_laurel', slot: 'hat', name: 'Laurel wreath', price: 0, gift: true, ach: { k: 'hands', n: 500, label: 'Play 500 hands' } },
    { id: 't_cards', slot: 'trail', name: 'Card suits', price: 0, gift: true, ach: { k: 'hands', n: 250, label: 'Play 250 hands' }, cols: ['#f4f4f4', '#e0303f'] },
    { id: 'b_holo', slot: 'body', name: 'Hologram', price: 0, gift: true, ach: { k: 'pranks', n: 50, label: 'Pull 50 pranks' }, col: '#5ff2ff', glow: true },
    { id: 'f_goldshades', slot: 'face', name: 'Gold shades', price: 0, gift: true, ach: { k: 'owned', n: 30, label: 'Own 30 items' } },
    { id: 'h_jester', slot: 'hat', name: 'Jester hat', price: 14000, drop: true },
    { id: 'x_guitar', slot: 'extra', name: 'Rock guitar', price: 26000, drop: true },
    { id: 'k_snow', slot: 'prank', name: 'Snowballs', price: 1000, pack: 10, secs: 4, verb: 'threw a snowball at {n}' },
    { id: 'k_water', slot: 'prank', name: 'Water balloons', price: 1500, pack: 5, secs: 7, verb: 'soaked {n} with a water balloon' },
    { id: 'k_pie', slot: 'prank', name: 'Cream pies', price: 2500, pack: 5, secs: 12, verb: 'hit {n} with a cream pie' },
    { id: 'k_whoopee', slot: 'prank', name: 'Whoopee cushions', price: 2500, pack: 5, secs: 4, verb: 'slid a whoopee cushion under {n}' },
    { id: 'k_stink', slot: 'prank', name: 'Stink bombs', price: 3000, pack: 3, secs: 12, verb: 'stink-bombed {n}' },
    { id: 'k_glitter', slot: 'prank', name: 'Glitter bombs', price: 4000, pack: 3, secs: 25, verb: 'glitter-bombed {n}' },
    { id: 'k_clown', slot: 'prank', name: 'Clown makeover', price: 6000, pack: 3, secs: 40, verb: 'turned {n} into a clown' },
    { id: 'k_shrink', slot: 'prank', name: 'Shrink ray', price: 8000, pack: 3, secs: 20, verb: 'shrank {n}' },
    { id: 'k_chicken', slot: 'prank', name: 'Chicken suit', price: 10000, pack: 2, secs: 30, verb: 'put {n} in a chicken suit' },
    { id: 'k_slime', slot: 'prank', name: 'Slime bucket', price: 5000, pack: 3, secs: 6, screen: 'slime', verb: 'slimed {n}' },
    { id: 'k_ink', slot: 'prank', name: 'Ink splat', price: 4000, pack: 3, secs: 5, screen: 'ink', verb: 'splatted ink on {n}' },
    { id: 'k_dizzy', slot: 'prank', name: 'Dizzy potion', price: 7500, pack: 2, secs: 6, screen: 'dizzy', verb: 'made {n} dizzy' },
    { id: 'k_party', slot: 'prank', name: 'Confetti cannon', price: 3000, pack: 5, secs: 5, screen: 'party', verb: 'blasted {n} with confetti' },
    { id: 'b_frost', slot: 'body', name: 'Frosty', price: 0, gift: true, col: '#cdeeff' },
    { id: 'b_ruby', slot: 'body', name: 'Ruby', price: 0, gift: true, ref: 3, col: '#c4122f', metal: true },
    { id: 'b_plat', slot: 'body', name: 'Platinum', price: 0, gift: true, ref: 5, col: '#d9dee6', metal: true },
    { id: 'b_diamond', slot: 'body', name: 'Diamond', price: 0, gift: true, ref: 10, col: '#9fe8ff', glow: true },
    { id: 'h_santa', slot: 'hat', name: 'Santa hat', price: 0, gift: true },
    { id: 'h_elf', slot: 'hat', name: 'Elf hat', price: 0, gift: true },
    { id: 'e_antlers', slot: 'ears', name: 'Reindeer antlers', price: 0, gift: true },
    { id: 'x_xscarf', slot: 'extra', name: 'Candy cane scarf', price: 0, gift: true },
    { id: 'x_penguin', slot: 'extra', name: 'Penguin pal', price: 0, gift: true },
    { id: 'b_emerald', slot: 'body', name: 'Emerald', price: 0, gift: true, pass: 10, col: '#1f9d55', metal: true },
    { id: 'b_sunset', slot: 'body', name: 'Sunset', price: 0, gift: true, pass: 20, col: '#ff8a3d', glow: true },
    { id: 'b_onyx', slot: 'body', name: 'Onyx', price: 0, gift: true, pass: 30, col: '#2a2d34', metal: true },
    { id: 'b_sapphire', slot: 'body', name: 'Sapphire', price: 0, gift: true, pass: 35, col: '#2f5fd0', metal: true },
    { id: 'b_rose', slot: 'body', name: 'Rose gold', price: 0, gift: true, pass: 40, col: '#e8a38f', metal: true },
    { id: 'b_aurora', slot: 'body', name: 'Aurora', price: 0, gift: true, pass: 45, col: '#7af5d2', glow: true },
    { id: 'b_royal', slot: 'body', name: 'Royal flush', price: 0, gift: true, pass: 50, col: '#ffcf4a', glow: true, metal: true },
    { id: 'b_frost2', slot: 'body', name: 'Frostbite', price: 0, gift: true, pass: 10, s2: true, col: '#bfe8ff', metal: true },
    { id: 'b_jade', slot: 'body', name: 'Jade', price: 0, gift: true, pass: 20, s2: true, col: '#2fa36b', metal: true },
    { id: 'b_ember', slot: 'body', name: 'Ember', price: 0, gift: true, pass: 30, s2: true, col: '#ff6a2a', glow: true },
    { id: 'b_amethyst', slot: 'body', name: 'Amethyst', price: 0, gift: true, pass: 40, s2: true, col: '#9b5cff', metal: true },
    { id: 'b_midnight', slot: 'body', name: 'Midnight', price: 0, gift: true, pass: 50, s2: true, col: '#1b2440', metal: true },
    { id: 'b_neon2', slot: 'body', name: 'Neon lime', price: 0, gift: true, pass: 60, s2: true, col: '#39ff88', glow: true },
    { id: 'b_reef', slot: 'body', name: 'Coral reef', price: 0, gift: true, pass: 70, s2: true, col: '#ff7f6a', glow: true },
    { id: 'b_titan', slot: 'body', name: 'Titanium', price: 0, gift: true, pass: 80, s2: true, col: '#c9ced6', metal: true },
    { id: 'b_galaxy2', slot: 'body', name: 'Deep galaxy', price: 0, gift: true, pass: 90, s2: true, col: '#5b3cff', glow: true, metal: true },
    { id: 'b_prism', slot: 'body', name: 'Prism', price: 0, gift: true, pass: 100, s2: true, col: '#e8f7ff', glow: true, metal: true }
  ];
  var REF_MILES = [ { n: 1, chips: 0 }, { n: 3, chips: 5000, item: 'b_ruby' }, { n: 5, chips: 10000, item: 'b_plat' }, { n: 10, chips: 25000, item: 'b_diamond' } ];
  var GIFTS = [
    { item: 'h_santa' }, { chips: 2500 }, { item: 'e_antlers' }, { item: 'b_frost' }, { chips: 5000 },
    { item: 'x_penguin' }, { item: 'x_xscarf' }, { item: 'h_elf' }, { chips: 10000 }
  ];
  var PASS = { name: 'Season 1 · Grand Update', base: 500, step: 0, big: 5, daily: 3, weeks: 1, per: 500, bonusPer: 1000, tiers: [
    { chips: 1000 }, { spin: 1 }, { box: 1 }, { item: 'h_cap' }, { chips: 2500 },
    { box: 1 }, { item: 'f_shades' }, { spin: 1 }, { chips: 3000 }, { item: 'b_emerald' },
    { box: 1 }, { item: 'x_bow' }, { spin: 1 }, { chips: 5000 }, { item: 'h_cowboy' },
    { box: 2 }, { item: 'e_horns' }, { spin: 1 }, { chips: 7500 }, { item: 'b_sunset' },
    { box: 1 }, { item: 'p_sparkler' }, { spin: 2 }, { chips: 10000 }, { item: 'h_top' },
    { box: 2 }, { item: 'x_chain' }, { spin: 2 }, { chips: 12500 }, { item: 'b_onyx' },
    { box: 2 }, { item: 'f_monocle' }, { spin: 2 }, { chips: 15000 }, { item: 'b_sapphire' },
    { box: 2 }, { item: 'x_cape' }, { spin: 3 }, { chips: 20000 }, { item: 'b_rose' },
    { box: 3 }, { item: 'p_trophy' }, { spin: 3 }, { chips: 25000 }, { item: 'b_aurora' },
    { box: 3 }, { item: 'x_parrot' }, { spin: 5 }, { chips: 50000 }, { item: 'h_crown', also: 'b_royal' }
  ], xp: { hand: 15, win: 15, round: 10, slot: 3, spin: 5, roll: 5, daily: 150, gift: 50, darts: 1, wheel: 20 } };
  var S2_LOOKS = ['b_frost2', 'b_jade', 'b_ember', 'b_amethyst', 'b_midnight', 'b_neon2', 'b_reef', 'b_titan', 'b_galaxy2', 'b_prism'];
  var S2_FILL = ['h_cap', 'f_shades', 'x_bow', 'h_cowboy', 'e_horns', 'p_sparkler', 'h_top', 'x_chain', 'f_monocle', 'x_cape', 'p_trophy', 'x_parrot', 'h_crown', 'b_emerald', 'b_sunset', 'b_onyx', 'b_sapphire', 'b_rose', 'b_aurora', 'b_royal'];
  var PASS2 = { id: 's2', name: 'Season 2 · High Roller', start: Date.UTC(2027, 0, 1, 6), end: Date.UTC(2027, 2, 1, 6), base: 600, step: 20, big: 5, daily: 4, weeks: 3,
    cap: 2500, slow: 0.25, sweepXP: 250, sweepStep: 50, bonusPer: 2500, xp: PASS.xp, tiers: [] };
  for (var t = 1; t <= 100; t++) {
    PASS2.tiers.push(t % 10 === 0 ? { item: S2_LOOKS[t / 10 - 1], chips: t * 250, spin: t >= 50 ? 2 : 1 }
      : t % 5 === 0 ? { chips: 2000 + t * 150, box: t >= 50 ? 2 : 1 }
      : t % 5 === 1 ? { chips: 500 + t * 40 }
      : t % 5 === 2 ? { box: t > 50 ? 2 : 1 }
      : t % 5 === 3 ? { item: S2_FILL[Math.floor(t / 5) % S2_FILL.length] }
      : { spin: t > 60 ? 2 : 1 });
  }
  function passFor(t) { return (t || Date.now()) >= PASS2.start ? PASS2 : PASS; }
  function passDef(id) { return id === PASS2.id ? PASS2 : PASS; }
  function tierStart(D, k) { D = D || PASS; return k * D.base + D.step * k * (k - 1) / 2; }
  var MISSIONS = [
    { id: 'hands', kind: 'hand', n: 10, xp: 200, text: 'Play 10 hands of Hold’em' },
    { id: 'pwin', kind: 'pwin', n: 3, xp: 250, text: 'Win 3 Hold’em pots' },
    { id: 'bj', kind: 'bj', n: 8, xp: 200, text: 'Play 8 rounds of blackjack' },
    { id: 'ib', kind: 'ib', n: 6, xp: 200, text: 'Play 6 rounds of In-Between' },
    { id: 'slot', kind: 'slot', n: 15, xp: 150, text: 'Spin the slots 15 times' },
    { id: 'rl', kind: 'rl', n: 5, xp: 150, text: 'Play 5 spins of roulette' },
    { id: 'cr', kind: 'cr', n: 8, xp: 150, text: 'Roll the craps dice 8 times' },
    { id: 'skill', kind: 'skill', n: 3, xp: 200, text: 'Play 3 rounds of darts, axes or archery' },
    { id: 'wheel', kind: 'wheel', n: 1, xp: 100, text: 'Spin the Grand Wheel' },
    { id: 'game', kind: 'game', n: 10, xp: 200, s2: true, text: 'Play 10 rounds of any arcade game (baccarat, keno, plinko, crash…)' },
    { id: 'sky', kind: 'sky', n: 1, xp: 300, s2: true, text: 'Finish the Sky Run' },
    { id: 'gold', kind: 'gold', n: 1, xp: 250, s2: true, text: 'Find a golden chip hidden on the floor' },
    { id: 'chess', kind: 'chess', n: 1, xp: 250, s2: true, text: 'Finish a rated game of chess' },
    { id: 'pwin5', kind: 'pwin', n: 6, xp: 350, s2: true, text: 'Win 6 Hold’em pots' },
    { id: 'hands25', kind: 'hand', n: 25, xp: 350, s2: true, text: 'Play 25 hands of Hold’em' }
  ];
  var WEEKLY = [
    { id: 'w_any', kind: 'any', n: 100, xp: 1500, text: 'Play 100 hands or rounds at any table' },
    { id: 'w_pwin', kind: 'pwin', n: 25, xp: 1500, text: 'Win 25 Hold’em pots' },
    { id: 'w_skill', kind: 'skill', n: 15, xp: 1200, text: 'Play 15 rounds of darts, axes or archery' },
    { id: 'w_game', kind: 'game', n: 60, xp: 1500, s2: true, text: 'Play 60 rounds of arcade games' },
    { id: 'w_sky', kind: 'sky', n: 5, xp: 2000, s2: true, text: 'Finish the Sky Run 5 times' },
    { id: 'w_gold', kind: 'gold', n: 6, xp: 1800, s2: true, text: 'Find 6 golden chips' },
    { id: 'w_bj', kind: 'bj', n: 60, xp: 1500, s2: true, text: 'Play 60 rounds of blackjack' },
    { id: 'w_hands', kind: 'hand', n: 150, xp: 2000, s2: true, text: 'Play 150 hands of Hold’em' }
  ];
  var CHALLENGES = [
    { id: 'c_darts', g: 0, kind: 'darts', min: 75, n: 1, chips: 6000, text: 'Score 75+ in one round of darts' },
    { id: 'c_axe', g: 0, kind: 'axe', min: 18, n: 1, chips: 6000, text: 'Score 18+ in one round of axe throwing' },
    { id: 'c_arch', g: 0, kind: 'archery', min: 18, n: 1, chips: 6000, text: 'Score 18+ in one round of archery' },
    { id: 'c_skill', g: 0, kind: 'skill', n: 5, chips: 6000, text: 'Play 5 rounds of darts, axes or archery' },
    { id: 'c_pwin', g: 1, kind: 'pwin', n: 5, chips: 7500, text: 'Win 5 Hold’em pots' },
    { id: 'c_hands', g: 1, kind: 'hand', n: 25, chips: 7500, text: 'Play 25 hands of Hold’em' },
    { id: 'c_bj', g: 1, kind: 'bj', n: 15, chips: 7500, text: 'Play 15 rounds of blackjack' },
    { id: 'c_ib', g: 1, kind: 'ib', n: 10, chips: 7500, text: 'Play 10 rounds of In-Between' },
    { id: 'c_sky', g: 2, kind: 'sky', n: 1, chips: 10000, text: 'Finish the Sky Run (the parkour course)' },
    { id: 'c_skyfast', g: 2, kind: 'sky', max: 180000, n: 1, chips: 10000, text: 'Finish the Sky Run in under 3 minutes' },
    { id: 'c_sky2', g: 2, kind: 'sky', n: 2, chips: 10000, text: 'Finish the Sky Run twice' },
    { id: 'c_gold', g: 2, kind: 'gold', n: 2, chips: 10000, text: 'Find 2 golden chips hidden on the floor' }
  ], CH_SWEEP = 5000;
  function challengesFor(day) {
    var out = []; for (var g = 0; g < 3; g++) { var id = seedPick('ch|' + day + '|' + g, CHALLENGES.filter(function (c) { return c.g === g; }), 1)[0]; out.push(CHALLENGES.filter(function (c) { return c.id === id; })[0]); }
    return out;
  }
  function seedPick(seed, list, k, skip) {
    var h = 0, s = String(seed); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    var pool = list.filter(function (m) { return !skip || skip.indexOf(m.id) < 0; }), out = [];
    while (out.length < k && pool.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice(h % pool.length, 1)[0].id); }
    return out;
  }
  var WEEK0 = Date.UTC(2026, 11, 14), WEEK = 604800000;
  function weekNo(t) { return Math.floor(((t || Date.now()) - WEEK0) / WEEK); }
  function weekly(t) {
    var w = weekNo(t), pool = ITEMS.filter(function (it) { return it.price >= 2000 && !it.gift && !it.pack && !it.drop; }).map(function (it) { return it.id; });
    var seed = (w * 2654435761 + 12345) >>> 0, rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
    var drops = ITEMS.filter(function (it) { return it.drop; });
    return { week: w, ends: WEEK0 + (w + 1) * WEEK, sale: pool.slice(0, 5), drop: drops.length ? drops[((w % drops.length) + drops.length) % drops.length].id : null, off: 30 };
  }
  function priceOf(it, t) { if (!it) return 0; var wk = weekly(t); return wk.sale.indexOf(it.id) >= 0 ? Math.round(it.price * (100 - wk.off) / 100 / 100) * 100 : it.price; }
  function forSale(it, t) { return !!it && it.price > 0 && !it.gift && (!it.drop || weekly(t).drop === it.id); }
  var TITLES = [
    { id: 'rookie', name: 'Rookie', k: 'hands', n: 0 }, { id: 'regular', name: 'Regular', k: 'hands', n: 100 }, { id: 'grinder', name: 'Grinder', k: 'hands', n: 1000 },
    { id: 'prankster', name: 'Prankster', k: 'pranks', n: 25 }, { id: 'fashion', name: 'Fashionista', k: 'owned', n: 20 }, { id: 'vault', name: 'Vault Keeper', k: 'owned', n: 50 },
    { id: 'spender', name: 'Big Spender', k: 'spent', n: 250000 }, { id: 'recruiter', name: 'Recruiter', k: 'refCount', n: 3 }, { id: 'streak', name: 'Daily Devotee', k: 'streak', n: 7 },
    { id: 'collector', name: 'Completionist', k: 'owned', n: 90 },
    { id: 's2_high', name: 'High Roller', k: 'top_s2', n: 50 }, { id: 's2_legend', name: 'Season 2 Legend', k: 'top_s2', n: 100 }
  ];
  function statOf(st, k) { st = st || {}; return k === 'owned' ? (st.owned || []).length : k === 'pranks' ? st.pranks || 0 : st[k] || 0; }
  function titlesOf(st) { return TITLES.filter(function (x) { return statOf(st, x.k) >= x.n; }).map(function (x) { return x.id; }); }
  function achDue(st) { var own = (st && st.owned) || []; return ITEMS.filter(function (it) { return it.ach && own.indexOf(it.id) < 0 && statOf(st, it.ach.k) >= it.ach.n; }).map(function (it) { return it.id; }); }
  function passLevel(xp, D) { D = D || PASS; var k = 0, N = D.tiers.length; xp = xp || 0; while (k < N && tierStart(D, k + 1) <= xp) k++; return k; }
  function passBonus(xp, D) { D = D || PASS; return Math.max(0, Math.floor(((xp || 0) - tierStart(D, D.tiers.length)) / D.bonusPer)); }
  function passProg(xp, D) {
    D = D || PASS; xp = xp || 0; var lv = passLevel(xp, D), N = D.tiers.length;
    if (lv >= N) { var e = (xp - tierStart(D, N)) % D.bonusPer; return { lv: lv, into: e, need: D.bonusPer, pct: Math.round(e / D.bonusPer * 100), max: true }; }
    var a = tierStart(D, lv), b = tierStart(D, lv + 1); return { lv: lv, into: xp - a, need: b - a, pct: Math.round((xp - a) / (b - a) * 100), max: false };
  }
  var SLOTS = [
    { key: 'body', name: 'Color' }, { key: 'hat', name: 'Hats' }, { key: 'ears', name: 'Ears' },
    { key: 'face', name: 'Face' }, { key: 'extra', name: 'Extras' }, { key: 'expr', name: 'Expressions' }, { key: 'suit', name: 'Suits' }, { key: 'trail', name: 'Trails' }, { key: 'hand', name: 'Props' }, { key: 'cele', name: 'Celebrate' }
  ];
  var START_AMMO = { k_snow: 5 };
  function ammoOf(st) { return (st && st.ammo) || Object.assign({}, START_AMMO); }
  var BY = {}; ITEMS.forEach(function (it) { if (BY[it.id]) throw new Error('two shop items share the id ' + it.id); BY[it.id] = it; });
  var BODIES = ITEMS.filter(function (it) { return it.slot === 'body' && !it.price && !it.gift; });
  function defaultLook(seed) {
    var h = 0, s = String(seed || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return { body: BODIES[h % BODIES.length].id, hat: null, ears: null, face: null, extra: null, trail: null, hand: null, expr: null, suit: null, cele: null };
  }
  var CC = {
    colors: ['#f2c8a0', '#e0a77e', '#c68655', '#9a6440', '#6e4630', '#4a2f22', '#ffb3c1', '#ff7a6b', '#ffc94a', '#4fd1a5', '#5aa9ff', '#9b7bff', '#dfe4ea', '#7ed957', '#ff9f43', '#3ec1d3', '#e85d9b', '#8d99ae'],
    shapes: ['Regular', 'Tall', 'Short', 'Round', 'Broad'],
    hair: ['None', 'Short', 'Spiky', 'Long', 'Curly', 'Mohawk', 'Bun', 'Swoop', 'Buzz'],
    hairCol: ['#1b1510', '#3b2414', '#6b4423', '#a8743a', '#e3c27a', '#f0e6d2', '#b83a2a', '#e8559c', '#4a7bff', '#7ad36b'],
    brows: ['None', 'Soft', 'Bold', 'Angry', 'Worried'],
    eyes: ['Round', 'Big', 'Small', 'Lashes', 'Sleepy'],
    tops: ['None', 'T-shirt', 'Long sleeve', 'Tank top', 'Sweater', 'Polo'],
    topCol: ['#f4f4f4', '#1d1e23', '#c8202f', '#2f6df6', '#1f9d55', '#ffd23f', '#ff8a3d', '#8e44ad', '#ff7ab6', '#5f6b7a', '#7a5232', '#20c5c5'],
    pants: ['#26324a', '#1d1e23', '#3d3126', '#bfa77c', '#34443a', '#545a66', '#6b2e2e', '#d9d9d9', '#3a6ea5', '#7a5c99'],
    shoes: ['#121212', '#eeeeee', '#3a2416', '#c8202f', '#2f6df6', '#ffd23f', '#5b3a22', '#1f9d55']
  };
  var CC_KEYS = { c: 'colors', s: 'shapes', hr: 'hair', hc: 'hairCol', br: 'brows', ey: 'eyes', tp: 'tops', tc: 'topCol', p: 'pants', sh: 'shoes' };
  function cleanCC(cc) {
    if (!cc || typeof cc !== 'object') return null; var out = {}, any = false;
    for (var k in CC_KEYS) { var v = cc[k]; if (typeof v === 'number' && v >= 0 && v < CC[CC_KEYS[k]].length && Math.floor(v) === v) { out[k] = v; any = true; } }
    return any ? out : null;
  }
  function cleanLook(look, owned, seed) {
    var out = defaultLook(seed), has = {};
    (owned || []).forEach(function (id) { has[id] = 1; });
    if (look) SLOTS.forEach(function (sl) {
      var id = look[sl.key]; if (id == null) { if (sl.key !== 'body') out[sl.key] = null; return; }
      var it = BY[id]; if (it && it.slot === sl.key && ((!it.price && !it.gift) || has[id])) out[sl.key] = id;
    });
    var cc = look && cleanCC(look.cc); if (cc) out.cc = cc;
    return out;
  }
  var api = { CC: CC, CC_KEYS: CC_KEYS, cleanCC: cleanCC, CHALLENGES: CHALLENGES, CH_SWEEP: CH_SWEEP, challengesFor: challengesFor, weekly: weekly, priceOf: priceOf, forSale: forSale, TITLES: TITLES, titlesOf: titlesOf, achDue: achDue, statOf: statOf, ammoOf: ammoOf, START_AMMO: START_AMMO, PASS: PASS, PASS2: PASS2, passFor: passFor, passDef: passDef, tierStart: tierStart, passProg: passProg, passLevel: passLevel, passBonus: passBonus, MISSIONS: MISSIONS, WEEKLY: WEEKLY, seedPick: seedPick, ITEMS: ITEMS, SLOTS: SLOTS, BY: BY, GIFTS: GIFTS, REF_MILES: REF_MILES, defaultLook: defaultLook, cleanLook: cleanLook };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_SHOP = api;
})(this);

},
"src/craps.js": function(module, exports, require, __dirname){
(function (root) {
  var KINDS = ['pass', 'dont', 'place6', 'place8', 'field', 'any7', 'craps', 'yo', 'horn', 'ce', 'hard4', 'hard6', 'hard8', 'hard10', 'buy4', 'buy10', 'lay4', 'lay10'];
  var LINE = ['pass', 'dont', 'place6', 'place8', 'hard4', 'hard6', 'hard8', 'hard10', 'buy4', 'buy10', 'lay4', 'lay10'];   // bets that stay on the table between rolls
  var ONE = ['field', 'any7', 'craps', 'yo', 'horn', 'ce'];   // one-roll bets
  var HARD = { hard4: [7, 4], hard10: [7, 10], hard6: [9, 6], hard8: [9, 8] };   // [pays to 1, number]
  var MIN = 10, MAX = 1e9;   // no table maximum (Kason: no max bets); your bank is the limit
  function blank() { return { p: 0, pass: 0, dont: 0, place6: 0, place8: 0, hard4: 0, hard6: 0, hard8: 0, hard10: 0, buy4: 0, buy10: 0, lay4: 0, lay10: 0 }; }
  function clean(s) { var o = blank(); if (s) { o.p = [4, 5, 6, 8, 9, 10].indexOf(+s.p) >= 0 ? +s.p : 0; for (var i = 0; i < LINE.length; i++) o[LINE[i]] = Math.max(0, Math.round(+s[LINE[i]] || 0)); } return o; }
  function roll(st, one, d) {
    if (!d || d.length !== 2 || d.some(function (x) { return x !== Math.floor(x) || x < 1 || x > 6; })) return { error: 'Bad dice.', back: 0, st: clean(st), lines: [], sum: 0 };
    var o1 = {}; for (var q in (one || {})) { var v = Math.round(+one[q]); o1[q] = isFinite(v) && v > 0 ? v : 0; } one = o1;
    var s = d[0] + d[1], back = 0, lines = [], n = clean(st);
    function res(k, amt, mult) { if (!amt) return; var won = mult > 0 ? Math.floor(amt * mult) : mult === 0 ? 0 : -amt; back += mult >= 0 ? amt + (mult > 0 ? Math.floor(amt * mult) : 0) : 0; lines.push({ k: k, amt: amt, won: won }); }
    if (one.field) res('field', one.field, s === 2 ? 2 : s === 12 ? 3 : [3, 4, 9, 10, 11].indexOf(s) >= 0 ? 1 : -1);
    if (one.any7) res('any7', one.any7, s === 7 ? 4 : -1);
    if (one.craps) res('craps', one.craps, s === 2 || s === 3 || s === 12 ? 7 : -1);
    if (one.yo) res('yo', one.yo, s === 11 ? 15 : -1);
    if (one.horn) res('horn', one.horn, s === 2 || s === 12 ? 27 / 4 : s === 3 || s === 11 ? 3 : -1);
    if (one.ce) res('ce', one.ce, s === 2 || s === 3 || s === 12 ? 3 : s === 11 ? 7 : -1);
    Object.keys(HARD).forEach(function (k) { if (!n[k]) return; var pay = HARD[k][0], num = HARD[k][1];
      if (s === num && d[0] === d[1]) { var w = n[k] * pay; back += w; lines.push({ k: k, amt: n[k], won: w, stay: true }); }
      else if (s === 7 || s === num) { res(k, n[k], -1); n[k] = 0; } });
    if (n.p) {
      [6, 8].forEach(function (x) { var k = 'place' + x; if (!n[k]) return; if (s === x) { var w = Math.floor(n[k] * 7 / 6); back += w; lines.push({ k: k, amt: n[k], won: w, stay: true }); } else if (s === 7) { res(k, n[k], -1); n[k] = 0; } });
      [4, 10].forEach(function (x) { var k = 'buy' + x, l = 'lay' + x, w;
        if (n[k]) { if (s === x) { w = Math.floor(n[k] * 1.95); back += w; lines.push({ k: k, amt: n[k], won: w, stay: true }); } else if (s === 7) { res(k, n[k], -1); n[k] = 0; } }
        if (n[l]) { if (s === 7) { w = Math.floor(n[l] * 0.475); back += w; lines.push({ k: l, amt: n[l], won: w, stay: true }); } else if (s === x) { res(l, n[l], -1); n[l] = 0; } } });
      if (s === n.p) { res('pass', n.pass, 1); res('dont', n.dont, -1); n.pass = n.dont = 0; n.p = 0; }
      else if (s === 7) { res('pass', n.pass, -1); res('dont', n.dont, 1); n.pass = n.dont = 0; n.p = 0; }
    } else {
      if (s === 7 || s === 11) { res('pass', n.pass, 1); res('dont', n.dont, -1); n.pass = n.dont = 0; }
      else if (s === 2 || s === 3) { res('pass', n.pass, -1); res('dont', n.dont, 1); n.pass = n.dont = 0; }
      else if (s === 12) { res('pass', n.pass, -1); res('dont', n.dont, 0); n.pass = n.dont = 0; }
      else if (n.pass || n.dont || n.place6 || n.place8 || n.buy4 || n.buy10 || n.lay4 || n.lay10) n.p = s;
    }
    if (!n.pass && !n.dont && !n.place6 && !n.place8 && !n.buy4 && !n.buy10 && !n.lay4 && !n.lay10) n.p = 0;   // hardways don't hold the puck
    return { back: back, st: n, lines: lines, sum: s };
  }
  function onTable(st) { var t = 0; for (var i = 0; i < LINE.length; i++) t += (st && st[LINE[i]]) || 0; return t; }
  var api = { KINDS: KINDS, LINE: LINE, ONE: ONE, HARD: HARD, MIN: MIN, MAX: MAX, blank: blank, clean: clean, roll: roll, onTable: onTable };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_CRAPS = api;
})(this);

},
"src/war.js": function(module, exports, require, __dirname){
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  function shoe(rnd) { var s = []; for (var d = 0; d < 6; d++) for (var r = 2; r <= 14; r++) for (var k = 0; k < 4; k++) s.push(r); for (var i = s.length - 1; i > 0; i--) { var j = rnd(i + 1), t = s[i]; s[i] = s[j]; s[j] = t; } return s; }
  function deal(bet, rnd) { var s = shoe(rnd), you = s.pop(), dealer = s.pop(); return { bet: bet, you: you, dealer: dealer, shoe: s, outcome: you > dealer ? 'win' : you < dealer ? 'lose' : 'tie', back: you > dealer ? bet * 2 : 0 }; }
  function war(h) { h.shoe.pop(); h.shoe.pop(); h.shoe.pop(); var y = h.shoe.pop(), d = h.shoe.pop(); var won = y >= d; return { you2: y, dealer2: d, outcome: won ? 'warwin' : 'warlose', back: won ? h.bet * 3 : 0, stake: h.bet * 2 }; }
  function surrender(h) { return { outcome: 'surrender', back: Math.floor(h.bet / 2) }; }
  var api = { BETS: BETS, deal: deal, war: war, surrender: surrender };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_WAR = api;
})(this);

},
"src/pulltab.js": function(module, exports, require, __dirname){
(function (root) {
  var PRICES = [10, 25, 100, 500];
  var SYMS = ['clover', 'lemon', 'cherry', 'bell', 'star', 'gem', 'seven'];
  var MULTS = [1, 2, 5, 10, 25, 100, 500];
  var ODDS = [1800, 1100, 360, 140, 36, 5, 1];   // per 10,000 tickets
  function ticket(price, rnd) {
    var roll = rnd(10000), win = -1, acc = 0;
    for (var i = 0; i < ODDS.length; i++) { acc += ODDS[i]; if (roll < acc) { win = i; break; } }
    var rows = [], at = win >= 0 ? rnd(5) : -1;
    for (var w = 0; w < 5; w++) {
      if (w === at) { rows.push([win, win, win]); continue; }
      var r;
      do { r = [rnd(SYMS.length), rnd(SYMS.length), rnd(SYMS.length)]; } while (r[0] === r[1] && r[1] === r[2]);
      rows.push(r);
    }
    return { price: price, rows: rows, line: at, win: win >= 0 ? MULTS[win] * price : 0, sym: win };
  }
  function rtp() { var s = 0; for (var i = 0; i < ODDS.length; i++) s += ODDS[i] * MULTS[i]; return s / 10000; }
  var api = { PRICES: PRICES, SYMS: SYMS, MULTS: MULTS, ODDS: ODDS, ticket: ticket, rtp: rtp };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_PULLTAB = api;
})(this);

},
"src/paigow.js": function(module, exports, require, __dirname){
(function (root) {
  var BETS = [20, 40, 100, 200, 500, 1000];   // multiples of 20, so the 5% commission is always a whole chip
  var COMMISSION = 0.05;
  var NAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush', 'Five Aces'];
  var B = 15, B5 = B * B * B * B * B;
  var SUITS = 'shdc';
  function isJ(c) { return c && c.r === 0; }
  function plain5(c) {
    var r = c.map(function (x) { return x.r; }).sort(function (a, b) { return b - a; });
    var fl = c.every(function (x) { return x.s === c[0].s; });
    var cnt = {}; r.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; });
    var groups = Object.keys(cnt).map(Number).sort(function (a, b) { return cnt[b] - cnt[a] || b - a; });
    var shape = groups.map(function (g) { return cnt[g]; }).join('');
    var top = 0;
    if (groups.length === 5) {
      if (r[0] - r[4] === 4) top = r[0];
      else if (r[0] === 14 && r[1] === 5 && r[4] === 2) top = 5;
    }
    var cls, keys;
    if (top && fl) { cls = top === 14 ? 9 : 8; keys = [top]; }
    else if (shape === '41') { cls = 7; keys = groups; }
    else if (shape === '32') { cls = 6; keys = groups; }
    else if (fl) { cls = 5; keys = r; }
    else if (top) { cls = 4; keys = [top]; }
    else if (shape === '311') { cls = 3; keys = groups; }
    else if (shape === '221') { cls = 2; keys = groups; }
    else if (shape === '2111') { cls = 1; keys = groups; }
    else { cls = 0; keys = r; }
    var v = 0; for (var i = 0; i < 5; i++) v = v * B + (keys[i] || 0);
    return cls * B5 + v;
  }
  function eval5(c) {
    var j = -1; for (var i = 0; i < 5; i++) if (isJ(c[i])) j = i;
    if (j < 0) return plain5(c);
    var rest = c.filter(function (x, k) { return k !== j; });
    if (rest.every(function (x) { return x.r === 14; })) return 10 * B5 + 14;   // Five Aces
    var best = -1, have = {}; rest.forEach(function (x) { have[x.r + x.s] = 1; });
    for (var si = 0; si < 4; si++) for (var r = 2; r <= 14; r++) {
      var s = SUITS[si]; if (have[r + s]) continue;
      var v = plain5(rest.concat([{ r: r, s: s }])), cls = Math.floor(v / B5);
      if (r === 14 || cls === 4 || cls === 5 || cls === 8 || cls === 9) { if (v > best) best = v; }
    }
    if (best < 0) { // every Ace already out (four Aces in hand would be Five Aces above), so use it as the best plain Ace-high
      best = plain5(rest.concat([{ r: 14, s: 'x' }]));
    }
    return best;
  }
  function eval2(c) {
    var a = isJ(c[0]) ? 14 : c[0].r, b = isJ(c[1]) ? 14 : c[1].r;
    if (a === b) return 1000 + a;
    return Math.max(a, b) * B + Math.min(a, b);
  }
  function name5(v) { return NAMES[Math.floor(v / B5)]; }
  function name2(v) { if (v >= 1000) return 'Pair of ' + RN(v - 1000) + 's'; return RN(Math.floor(v / B)) + ' high'; }
  function RN(r) { return { 14: 'Ace', 13: 'King', 12: 'Queen', 11: 'Jack', 10: 'Ten' }[r] || String(r); }
  function legal(hv, lv) {
    var cls = Math.floor(hv / B5), rest = hv % B5;
    var k1 = Math.floor(rest / (B * B * B * B)), k2 = Math.floor(rest / (B * B * B)) % B;
    if (lv >= 1000) { var p = lv - 1000; if (cls >= 2) return true; if (cls === 1) return k1 >= p; return false; }
    if (cls >= 1) return true;
    var h = Math.floor(lv / B), l = lv % B;
    return k1 > h || (k1 === h && k2 >= l);
  }
  function split(seven, low) {
    var lo = [seven[low[0]], seven[low[1]]], hi = seven.filter(function (x, k) { return k !== low[0] && k !== low[1]; });
    var hv = eval5(hi), lv = eval2(lo);
    return { hi: hi, lo: lo, hv: hv, lv: lv, ok: legal(hv, lv), low: low.slice() };
  }
  function splits(seven) {
    var out = [];
    for (var i = 0; i < 7; i++) for (var j = i + 1; j < 7; j++) out.push(split(seven, [i, j]));
    return out;
  }
  var QH = null, QL = null;
  function below(q, v) { // share of dealer hands strictly below v
    if (!q) return 0.5;
    var lo = 0, hi = q.length; while (lo < hi) { var m = (lo + hi) >> 1; if (q[m] < v) lo = m + 1; else hi = m; }
    return lo / q.length;
  }
  function score(s) {
    var ph = below(QH, s.hv), pl = below(QL, s.lv);
    return ph * pl * (1 - COMMISSION) - (1 - ph) * (1 - pl);
  }
  function houseWay(seven) {
    var best = null, bs = -1e9;
    splits(seven).forEach(function (s) {
      if (!s.ok) return;
      var v = QH ? score(s) : Math.floor(s.hv / B5) * 1e6 + s.lv;   // before the tables exist: keep the best High class, then the best Low
      if (v > bs + 1e-12 || (Math.abs(v - bs) <= 1e-12 && best && s.hv > best.hv)) { bs = v; best = s; }
    });
    return best;
  }
  function deck() { var d = []; for (var si = 0; si < 4; si++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[si] }); d.push({ r: 0, s: 'j' }); return d; }
  function deal(rnd) {
    var d = deck();
    for (var i = 0; i < 14; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; }
    return { you: d.slice(0, 7), dealer: d.slice(7, 14) };
  }
  function settle(you, dealer, bet) {
    var wh = you.hv > dealer.hv, wl = you.lv > dealer.lv;
    var outcome = wh && wl ? 'win' : (!wh && !wl ? 'lose' : 'push');
    var back = outcome === 'win' ? bet + Math.floor(bet * (1 - COMMISSION)) : outcome === 'push' ? bet : 0;
    return { outcome: outcome, back: back, high: wh ? 'you' : 'dealer', low: wl ? 'you' : 'dealer' };
  }
  function setTables(qh, ql) { QH = qh; QL = ql; }
  var api = { BETS: BETS, COMMISSION: COMMISSION, NAMES: NAMES, B5: B5, eval5: eval5, eval2: eval2, name5: name5, name2: name2, legal: legal, split: split, splits: splits,
    houseWay: houseWay, deal: deal, deck: deck, settle: settle, setTables: setTables, below: below };
  setTables([527687,578297,581687,581913,625322,628938,632297,632522,632552,635672,635912,636137,636169,675947,682922,683162,683177,686072,686313,686538,686553,686762,686777,686778,686793,689447,689672,689688,689927,690138,690347,690393,693047,693722,730172,733803,737178,737417,740312,740553,740762,740777,740792,740795,740988,741003,741017,741018,741032,741035,743672,743688,743897,743912,743927,743928,743929,744122,744137,744152,744153,744154,744167,744169,744347,744362,744377,744392,744395,744408,744411,744604,744634,746822,747062,747063,747288,747303,747497,747527,747543,747767,748007,881820,885195,885435,885660,888570,889020,889245,889275,892185,892620,892890,895785,896265,896520,899640,902550,929055,932655,936030,936255,936300,939435,939675,939885,942780,943050,943275,943515,946410,946860,947100,950010,950685,954075,983280,986205,986880,989580,990255,990300,990525,993420,993870,994095,996795,997455,997725,1000620,1001100,1003545,1004730,1033455,1036830,1037070,1037520,1040430,1040895,1041120,1043580,1044285,1044540,1044780,1047855,1048140,1048365,1051245,1051770,1054395,1055370,1077330,1080945,1087680,1087905,1087935,1091070,1091295,1091745,1094430,1094685,1095150,1095405,1098480,1098750,1099005,1101885,1102530,1105245,1106010,1109835,1131555,1134705,1134945,1135170,1141455,1141905,1142145,1144830,1145295,1145535,1145985,1148445,1148910,1149390,1151805,1152720,1153020,1155675,1156770,1159770,1178580,1182195,1185570,1185795,1188705,1189155,1189185,1189395,1195455,1195920,1196160,1196385,1199280,1199550,1200180,1202430,1203150,1203780,1206255,1207230,1209885,1211040,1232805,1236180,1236420,1239555,1239780,1239810,1240020,1242705,1243155,1243380,1243425,1243635,1249905,1250160,1250415,1252830,1253550,1254000,1256430,1257375,1258035,1261155,1263180,1279830,1286580,1287045,1290180,1290420,1290630,1290660,1293330,1293780,1293810,1294035,1294245,1296705,1297170,1297425,1297830,1303905,1304370,1304805,1307280,1308015,1308675,1311150,1312110,1314060,1315425,1334070,1337445,1337685,1341030,1341255,1341285,1343955,1344405,1344435,1344645,1344855,1344900,1347555,1348005,1348245,1348470,1350930,1351425,1351875,1357455,1358400,1358865,1360830,1362000,1362885,1364880,1365390,1365870,1384455,1388055,1388295,1391205,1391655,1391880,1391910,1394580,1395030,1395060,1395270,1395480,1395510,1397955,1398405,1398645,1398885,1399125,1401795,1402245,1402530,1404945,1405635,1406085,1411680,1412625,1413090,1415070,1415970,1416420,1416750,1435080,1438680,1438920,1442055,1442295,1442505,1442535,1445430,1445655,1445685,1445895,1445925,1446135,1448580,1449030,1449270,1449510,1449750,1452405,1452855,1453125,1455330,1456260,1456710,1456980,1459650,1460310,1465905,1466415,1466865,1467255,1467525,1485705,1489080,1489320,1489560,1492680,1492905,1492935,1493145,1493175,1496070,1496280,1496310,1496505,1496535,1496730,1496745,1496775,1499205,1499445,1499670,1499685,1499895,1499910,1500105,1500135,1500330,1500375,1502805,1503255,1503480,1503540,1503750,1503975,1506180,1506645,1506885,1507140,1507365,1507620,1509810,1510275,1510680,1510935,1511160,1512945,1513620,1513905,1514310,1514520,1514760,1678500,1728675,1731825,1779300,1782450,1786050,1831050,1835325,1840050,1882800,1887750,1892925,1932075,1938825,1944900,1982025,1986300,1994400,2004075,2040075,2049750,2087325,2104200,2152800,2396925,2407050,2417175,2450700,2458575,2476125,2504925,2518200,2545200,2559150,2576925,2605950,2616075,2631825,2653425,2666700,2693700,2704500,2718450,2744325,2755125,2778075,2801925,2809125,2830275,2855700,2866050,2899575,2910375,2923650,2960775,2997450,3018600,3032325,3290625,3290625,3290625,3341250,3341250,3341250,3341250,3391875,3391875,3391875,3391875,3442500,3442500,3442500,3442500,3493125,3493125,3493125,3543750,3543750,3543750,3543750,3594375,3594375,3594375,3645000,3645000,3645000,3695625,3695625,3695625,3695625,3746250,3746250,4335378,4389572,4440003,4443619,4487267,4494020,4497618,4534262,4541013,4544597,4547312,4548501,4551410,4552052,4552323,5474250],
    [47,62,77,78,79,92,93,93,95,107,108,109,109,111,123,123,126,127,137,139,139,140,140,141,141,141,142,143,143,152,152,153,154,154,155,155,155,155,156,158,158,158,159,159,159,159,159,159,159,159,159,167,167,168,168,168,168,169,169,170,170,171,171,172,173,173,173,173,173,174,174,174,174,174,174,174,174,174,174,175,175,175,175,175,175,175,175,175,175,175,175,175,175,175,175,182,183,183,184,184,184,184,184,185,186,186,187,187,188,188,188,188,188,188,188,189,189,189,189,189,189,189,189,189,189,190,190,190,190,190,190,190,190,190,190,190,190,190,190,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,197,198,198,199,199,199,199,200,201,202,202,202,202,202,203,203,203,203,203,204,204,204,204,204,204,204,204,204,205,205,205,205,205,205,205,205,205,205,205,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,212,213,213,214,215,215,216,216,217,217,217,218,218,218,219,219,219,219,219,219,219,219,220,220,220,220,220,220,220,220,220,220,220,220,220,220,220,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1005,1005,1005,1005,1005,1005,1005,1005,1005,1005,1005,1006,1006,1006,1006,1006,1006,1006,1006,1006,1006,1006,1006,1007,1007,1007,1007,1007,1007,1007,1007,1007,1007,1007,1008,1008,1008,1008,1008,1008,1008,1008,1008,1008,1008,1009,1009,1009,1009,1009,1009,1009,1009,1009,1009,1010,1010,1010,1010,1010,1010,1010,1010,1011,1011,1011,1011,1011,1011,1011,1012,1012,1012,1012,1012,1012,1013,1013,1013,1013,1013,1013,1014,1014,1014,1014,1014]);
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FELT_PAIGOW = api;
})(typeof window !== 'undefined' ? window : this);

},
"src/uth.js": function(module, exports, require, __dirname){
(function (root) {
  var FE = root && root.FE ? root.FE : (typeof require === 'function' ? require("src/engine.js") : null);
  var BETS = [10, 25, 50, 100, 250];
  var BLIND = { 4: 1, 5: 1.5, 6: 3, 7: 10, 8: 50, 9: 500 };
  var TRIPS = { 3: 3, 4: 5, 5: 6, 6: 8, 7: 30, 8: 40, 9: 50 };
  var SUITS = ['s', 'h', 'd', 'c'];
  function deal(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[s] }); for (var i = 0; i < 9; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; } return { you: d.slice(0, 2), dealer: d.slice(2, 4), board: d.slice(4, 9) }; }
  function settle(h, ante, trips, play) {
    var ys = FE.eval7(h.you.concat(h.board)), ds = FE.eval7(h.dealer.concat(h.board)), yc = FE.handCategory(ys), dc = FE.handCategory(ds);
    var tw = trips && TRIPS[yc] ? trips * (TRIPS[yc] + 1) : 0, opens = dc >= 1, back = 0, out;
    if (!play) out = 'fold';
    else {
      var c = ys > ds ? 1 : ys < ds ? -1 : 0; out = c > 0 ? 'win' : c < 0 ? 'lose' : 'push';
      if (c > 0) back = (opens ? 2 * ante : ante) + 2 * play + (BLIND[yc] ? Math.floor(ante * (BLIND[yc] + 1)) : ante);
      else if (c === 0) back = 2 * ante + play;
      else back = opens ? 0 : ante;
    }
    return { outcome: out, you: h.you, dealer: h.dealer, board: h.board, yourHand: FE.handName(ys), dealerHand: FE.handName(ds), opens: opens, tripsWin: tw, back: back + tw, staked: 2 * ante + trips + play };
  }
  function pairWithHole(you, board) { var rs = {}; board.forEach(function (c) { rs[c.r] = (rs[c.r] || 0) + 1; }); return you[0].r === you[1].r || you.some(function (c) { return rs[c.r]; }); }
  function hint(you, board) {
    var hi = Math.max(you[0].r, you[1].r), lo = Math.min(you[0].r, you[1].r), suited = you[0].s === you[1].s;
    if (!board.length) return (hi === lo && hi >= 3) || hi === 14 || (hi === 13 && (suited || lo >= 10)) || (hi === 13 && suited && lo >= 5) || (hi === 12 && (lo >= 8 || (suited && lo >= 6))) || (hi === 11 && suited && lo >= 10) ? 4 : 0;
    var cat = FE.handCategory(FE.eval7(you.concat(board))), bc = board.length >= 5 ? FE.handCategory(FE.eval7(board)) : -1;
    if (board.length === 3) return cat >= 2 && cat > bc || (cat === 1 && pairWithHole(you, board) && !(hi === lo && hi === 2)) ? 2 : 0;
    var seen = you.concat(board), left = [], ys = FE.eval7(seen), w = 0, t = 0, n = 0;
    for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) if (!seen.some(function (c) { return c.r === r && c.s === SUITS[s]; })) left.push({ r: r, s: SUITS[s] });
    var opensL = 0, winQ = 0, winN = 0;
    for (var a = 0; a < left.length; a++) for (var b = a + 1; b < left.length; b++) { var ds = FE.eval7([left[a], left[b]].concat(board)), op = FE.handCategory(ds) >= 1; n++;
      if (ys > ds) { if (op) winQ++; else winN++; } else if (ys === ds) t++; else if (!op) opensL++; }
    var ev = (winQ * 2 + winN * 1 - (n - winQ - winN - t - opensL) * 3 - opensL * 2) / n;
    return ev > -2 ? 1 : 0;
  }
  var api = { BETS: BETS, BLIND: BLIND, TRIPS: TRIPS, deal: deal, settle: settle, hint: hint };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_UTH = api;
})(this);

},
"src/letitride.js": function(module, exports, require, __dirname){
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500];
  var PAY = [['royal', 'Royal Flush', 1000], ['sflush', 'Straight Flush', 200], ['quads', 'Four of a Kind', 50], ['full', 'Full House', 11], ['flush', 'Flush', 8],
    ['straight', 'Straight', 5], ['trips', 'Three of a Kind', 3], ['twopair', 'Two Pair', 2], ['tens', 'Tens or Better', 1]];
  var SUITS = ['s', 'h', 'd', 'c'];
  function classify(h) {
    var cnt = {}, fl = true, rs = [];
    for (var i = 0; i < 5; i++) { cnt[h[i].r] = (cnt[h[i].r] || 0) + 1; rs.push(h[i].r); if (h[i].s !== h[0].s) fl = false; }
    rs.sort(function (a, b) { return a - b; });
    var uniq = Object.keys(cnt).length, st = uniq === 5 && (rs[4] - rs[0] === 4 || (rs[4] === 14 && rs[3] === 5));
    var c = Object.keys(cnt).map(function (k) { return cnt[k]; }).sort(function (a, b) { return b - a; });
    var key = '';
    if (st && fl) key = rs[0] === 10 ? 'royal' : 'sflush';
    else if (c[0] === 4) key = 'quads';
    else if (c[0] === 3 && c[1] === 2) key = 'full';
    else if (fl) key = 'flush';
    else if (st) key = 'straight';
    else if (c[0] === 3) key = 'trips';
    else if (c[0] === 2 && c[1] === 2) key = 'twopair';
    else if (c[0] === 2) { for (var k in cnt) if (cnt[k] === 2 && +k >= 10) key = 'tens'; }
    for (var p = 0; p < PAY.length; p++) if (PAY[p][0] === key) return { key: key, name: PAY[p][1], mult: PAY[p][2] };
    return { key: '', name: 'No win', mult: 0 };
  }
  function deal(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[s] }); for (var i = 0; i < 5; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; } return { you: d.slice(0, 3), board: d.slice(3, 5) }; }
  function settle(you, board, bet, riding) { var c = classify(you.concat(board)); return { key: c.key, name: c.name, mult: c.mult, back: c.mult ? riding * bet * (c.mult + 1) : 0 }; }
  function hint(cards) {
    var n = cards.length, cnt = {}, suits = {}, rs = [];
    cards.forEach(function (x) { cnt[x.r] = (cnt[x.r] || 0) + 1; suits[x.s] = (suits[x.s] || 0) + 1; if (rs.indexOf(x.r) < 0) rs.push(x.r); });
    var pairs = 0; for (var k in cnt) { if (cnt[k] >= 3 || (cnt[k] === 2 && +k >= 10)) return true; if (cnt[k] === 2) pairs++; }   // already paid
    if (pairs >= 2) return true;                                    // two pair
    var suited = Object.keys(suits).some(function (s) { return suits[s] === n; });
    rs.sort(function (a, b) { return a - b; }); var span = rs[rs.length - 1] - rs[0], low = rs.slice(); if (low[low.length - 1] === 14) { low.pop(); low.unshift(1); }
    var lspan = low[low.length - 1] - low[0], uniq = rs.length === n;
    if (n === 3) {
      if (!uniq) return false; var tight = Math.min(span, lspan);
      var high = rs.filter(function (r) { return r >= 10; }).length;
      if (suited && rs[0] >= 10) return true;                         // three to a royal
      if (suited && tight === 2 && rs[0] >= 3) return true;           // three suited in a row, 3-4-5 or higher
      if (suited && tight === 3 && high >= 1) return true;            // suited, one gap, one ten or higher
      if (suited && tight === 4 && high >= 2) return true;            // suited, two gaps, two tens or higher
      return false;
    }
    if (n === 4) {
      if (Object.keys(cnt).some(function (r) { return cnt[r] === 2 && +r >= 10; })) return true;
      if (suited) return true;                                        // four to a flush
      if (uniq && span === 3 && rs[3] >= 10 && rs[3] < 14) return true;   // four to an outside straight, ten high or better
      if (uniq && rs[0] >= 10) return true;                          // four high cards toward a straight
      return false;
    }
    return false;
  }
  var api = { BETS: BETS, PAY: PAY, classify: classify, deal: deal, settle: settle, hint: hint };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_LIR = api;
})(this);

},
"src/tcp.js": function(module, exports, require, __dirname){
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500];
  var NAMES = ['High card', 'Pair', 'Flush', 'Straight', 'Three of a kind', 'Straight flush'];
  var PP = { 1: 1, 2: 4, 3: 6, 4: 30, 5: 40 };
  var BONUS = { 3: 1, 4: 4, 5: 5 };
  function rank(c) {
    var r = c.map(function (x) { return x.r; }).sort(function (a, b) { return b - a; });
    var fl = c[0].s === c[1].s && c[1].s === c[2].s;
    var top = 0;
    if (r[0] - r[1] === 1 && r[1] - r[2] === 1) top = r[0];
    else if (r[0] === 14 && r[1] === 3 && r[2] === 2) top = 3;
    if (r[0] === r[1] && r[1] === r[2]) return [4, r[0]];
    if (top) return [fl ? 5 : 3, top];
    if (fl) return [2, r[0], r[1], r[2]];
    if (r[0] === r[1]) return [1, r[0], r[2]];
    if (r[1] === r[2]) return [1, r[1], r[0]];
    return [0, r[0], r[1], r[2]];
  }
  function cmp(a, b) { for (var i = 0; i < Math.max(a.length, b.length); i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; }
  function qualifies(k) { return k[0] > 0 || k[1] >= 12; }
  function deal(rnd) {
    var d = []; 'shdc'.split('').forEach(function (s) { for (var r = 2; r <= 14; r++) d.push({ r: r, s: s }); });
    for (var i = 0; i < 6; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; }
    return { you: d.slice(0, 3), dealer: d.slice(3, 6) };
  }
  function settle(h, ante, pp, play) {
    var yk = rank(h.you), dk = rank(h.dealer), back = 0, out;
    var ppWin = pp && PP[yk[0]] ? pp * (PP[yk[0]] + 1) : 0;
    var bonus = play && BONUS[yk[0]] ? ante * BONUS[yk[0]] : 0;
    if (!play) out = 'fold';
    else if (!qualifies(dk)) { out = 'noqual'; back = ante * 2 + ante; }
    else { var c = cmp(yk, dk); out = c > 0 ? 'win' : c < 0 ? 'lose' : 'push'; back = c > 0 ? ante * 4 : c === 0 ? ante * 2 : 0; }
    return { outcome: out, you: h.you, dealer: h.dealer, yourHand: NAMES[yk[0]], dealerHand: NAMES[dk[0]], qualified: qualifies(dk), ppWin: ppWin, bonus: bonus, back: back + bonus + ppWin, staked: ante + pp + (play ? ante : 0) };
  }
  function shouldPlay(cards) { return cmp(rank(cards), [0, 12, 6, 4]) >= 0; }
  var api = { BETS: BETS, NAMES: NAMES, PP: PP, BONUS: BONUS, rank: rank, cmp: cmp, qualifies: qualifies, deal: deal, settle: settle, shouldPlay: shouldPlay };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_TCP = api;
})(this);

},
"src/reddog.js": function(module, exports, require, __dirname){
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  var PAY = function (spread) { return spread === 1 ? 5 : spread === 2 ? 4 : spread === 3 ? 2 : 1; };
  function shoe(rnd) { var s = []; for (var d = 0; d < 6; d++) for (var r = 2; r <= 14; r++) for (var k = 0; k < 4; k++) s.push(r); for (var i = s.length - 1; i > 0; i--) { var j = rnd(i + 1), t = s[i]; s[i] = s[j]; s[j] = t; } return s; }
  function deal(bet, rnd) {
    var s = shoe(rnd), a = s.pop(), b = s.pop(), lo = Math.min(a, b), hi = Math.max(a, b);
    var h = { bet: bet, c1: a, c2: b, shoe: s, spread: hi - lo - 1, done: false };
    if (hi - lo === 1) { h.done = true; h.outcome = 'push'; h.back = bet; h.stake = bet; }
    else if (hi === lo) { var c = s.pop(); h.c3 = c; h.done = true; h.stake = bet; if (c === a) { h.outcome = 'trips'; h.back = bet * 12; } else { h.outcome = 'push'; h.back = bet; } }
    return h;
  }
  function finish(h, raise) {
    if (h.done) return h;
    var c = h.shoe.pop(), lo = Math.min(h.c1, h.c2), hi = Math.max(h.c1, h.c2);
    h.c3 = c; h.raised = !!raise; h.stake = raise ? h.bet * 2 : h.bet; h.done = true;
    if (c > lo && c < hi) { h.outcome = 'win'; h.pay = PAY(h.spread); h.back = h.stake * (1 + h.pay); }
    else { h.outcome = 'lose'; h.back = 0; }
    return h;
  }
  var api = { BETS: BETS, PAY: PAY, deal: deal, finish: finish };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_REDDOG = api;
})(this);

},
"server/names.js": function(module, exports, require, __dirname){
const WORDS = ['fuck', 'fuk', 'fck', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'penis', 'vagina', 'boob', 'tits', 'titty', 'porn', 'sex', 'nude', 'naked',
  'horny', 'cum', 'jizz', 'semen', 'anal', 'anus', 'butthole', 'blowjob', 'handjob', 'rimjob', 'dildo', 'vibrator', 'orgasm', 'erect', 'milf', 'hentai', 'rape',
  'molest', 'pedo', 'incest', 'slut', 'whore', 'hoe', 'nigg', 'niga', 'nigr', 'fag', 'retard', 'tranny', 'kike', 'spic', 'chink', 'wetback', 'coon', 'nazi',
  'hitler', 'kkk', 'heil', 'asshole', 'wank', 'twat', 'bollock', 'testicle', 'deez', 'ligma', 'sugma', 'kys', 'killyourself', 'thot', 'pornhub', 'onlyfans', 'xxx'];
const MILD = ['bastard', 'arse', 'prick', 'douche', 'balls', 'nut', 'suicide', 'cocaine', 'meth', 'weed', 'stfu', 'gtfo', 'wtf', '69', '420'];
const OK = ['scunthorpe', 'cocktail', 'peacock', 'hancock', 'dickens', 'shitake', 'assess', 'class', 'pass', 'grass', 'bass', 'glass', 'mass', 'sussex', 'essex',
  'hoedown', 'shoe', 'hoey', 'phoenix', 'cumbia', 'cucumber', 'document', 'circum', 'cumul', 'scum', 'analy', 'canal', 'banal', 'spice', 'spick', 'raccoon', 'cocoon',
  'tycoon', 'nutmeg', 'donut', 'peanut', 'walnut', 'coconut', 'butter', 'peanut', 'hello', 'arsenal', 'parse', 'sparse', 'therapist', 'grape', 'drape', 'rapes', 'scrape',
  'sexton'];
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '8': 'b', '@': 'a', '$': 's', '!': 'i', '|': 'l' };
function fold(name, leet) {
  let s = String(name || '').toLowerCase().replace(/[ _.\-]/g, '');
  if (leet) s = s.replace(/[0134578@$!|]/g, c => LEET[c]);
  return s.replace(/(.)\1+/g, '$1$1');
}
function hit(s, list) {
  let t = s; for (const w of OK) t = t.split(w).join('#');
  return list.some(w => t.includes(w) || (w.length > 3 && t.replace(/(.)\1/g, '$1').includes(w)));
}
function test(name, list) { const raw = fold(name, false), lt = fold(name, true); return hit(raw, list) || (lt !== raw && hit(lt.replace(/\d/g, ''), list)); }
const badName = name => test(name, WORDS.concat(MILD)), explicitName = name => test(name, WORDS);
const RESERVED = ['kason', 'admin', 'moderator', 'owner', 'staff', 'official', 'system'];
function reservedName(name) {
  const words = String(name || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (words.some(w => /^m[o0]ds?$/.test(w))) return true;
  const raw = fold(name, false), lt = fold(name, true);
  return RESERVED.some(w => raw.includes(w) || lt.includes(w) || lt.replace(/(.)\1/g, '$1').includes(w));
}
module.exports = { badName, explicitName, reservedName };

},
"server/live.js": function(module, exports, require, __dirname){
const WEEK = 7 * 86400e3, WEEK0 = Date.parse('2026-12-14T06:00:00Z');   // weeks start Monday midnight Central
const GOAL_TARGET = +process.env.GOAL_TARGET || 2500, GOAL_MIN = 5, GOAL_REL = 'grand-1';      // hands everyone plays together / hands you need to share the reward
const HOT_MS = +process.env.HOT_MS || 30 * 60e3;
const MILES = [
  { k: 'h100', hands: 100, title: '100 hands!', sub: 'You’re a regular now.' },
  { k: 'h1000', hands: 1000, title: '1,000 hands!', sub: 'Seasoned pro. The dealers know your name.' },
  { k: 'h5000', hands: 5000, title: '5,000 hands!', sub: 'Legend of the felt.' },
  { k: 'b100k', bank: 100000, title: '100,000 chips!', sub: 'Six figures in the bank.' },
  { k: 'b1m', bank: 1000000, title: 'Millionaire!', sub: '1,000,000 chips in the bank.' },
  { k: 'b10m', bank: 10000000, title: '10 million chips!', sub: 'High roller status.' }
];
const REC = {   // what the Hall of Records keeps; low = smaller is better
  pot: { label: 'Biggest poker pot' }, slot: { label: 'Biggest slot win' }, roulette: { label: 'Biggest roulette win' },
  craps: { label: 'Biggest craps win' }, darts: { label: 'Best darts round' }, skyrun: { label: 'Fastest Sky Run', low: true },
  bank: { label: 'Richest bank ever' }
};
const FIRSTS = { royal: 'First Royal Flush', m1: 'First to 1,000,000 chips' };
const weekOf = t => Math.floor((t - WEEK0) / WEEK);

module.exports = function live({ io, store, givePrize, grantFree, seatsOf, onlineP, ready: base }) {
  let goal = null, records = null, hot = null, dirty = false;
  const ready = (async () => {
    await base;
    try {
      goal = await store.kvGet('goal'); records = (await store.kvGet('records')) || { best: {}, firsts: {} }; hot = await store.kvGet('hot');
    } catch (e) { console.error('live load', e.message); records = { best: {}, firsts: {} }; }
    rollWeek();
  })();
  function rollWeek() {
    const w = weekOf(Date.now());
    if (!goal || goal.week !== w || goal.rel !== GOAL_REL) { goal = { week: w, n: 0, target: GOAL_TARGET, done: false, who: {}, rel: GOAL_REL }; dirty = true; }
    else if (goal.done) { goal.stage = (goal.stage || 1) + 1; goal.from = goal.n; goal.target = goal.n + GOAL_TARGET * goal.stage; goal.done = false; goal.who = {}; dirty = true; }   // a goal finished before stages existed
  }
  setInterval(() => { if (!dirty) return; dirty = false; store.kvSet('goal', goal).catch(e => console.error('goal save', e.message)); store.kvSet('records', records).catch(() => {}); }, 15000).unref();
  const goalPub = () => goal && { n: Math.min(goal.n, goal.target) - (goal.from || 0), target: goal.target - (goal.from || 0), stage: goal.stage || 1, done: goal.done, ends: WEEK0 + (goal.week + 1) * WEEK, players: Object.keys(goal.who).length };

  async function onHands(pid, n, total) {
    await ready; rollWeek();
    goal.n += n; goal.who[pid] = (goal.who[pid] || 0) + n; dirty = true;
    milestone(pid, { hands: total });
    if (!goal.done && goal.n >= goal.target) {
      const lucky = Object.keys(goal.who).filter(id => goal.who[id] >= GOAL_MIN);
      io.to('lobby').emit('live.goal', Object.assign({ hit: true }, goalPub(), { n: goal.target - (goal.from || 0), done: true }));
      goal.stage = (goal.stage || 1) + 1; goal.from = goal.n; goal.target = goal.n + GOAL_TARGET * goal.stage; goal.done = false; goal.who = {}; goal.last = Date.now(); dirty = true;
      for (const id of lucky) {
        await givePrize(id, { spin: 1, box: 1 }).catch(() => {});
        io.to('p:' + id).emit('comp.bank', { note: (process.env.FELT_DEMO ? 'Weekly goal reached! You get' : 'Community goal reached! You helped, so you get') + ' a free Grand Wheel spin and a Lucky Box.' });
      }
      io.to('lobby').emit('live.goal', goalPub());
    } else if (GOAL_TARGET < 500 || goal.n % 25 < n) io.to('lobby').volatile.emit('live.goal', goalPub());
  }

  function record(key, name, v, extra) {
    if (!records || !REC[key] || !(v > 0) || !name) return;
    const cur = records.best[key], better = !cur || (REC[key].low ? v < cur.v : v > cur.v);
    if (!better) return;
    records.best[key] = Object.assign({ name, v, at: Date.now() }, extra || {}); dirty = true;
    if (cur && cur.name !== name) io.to('lobby').emit('live.record', { key, label: REC[key].label, name, v });
  }
  function first(key, name) {
    if (!records || !FIRSTS[key] || records.firsts[key] || !name) return;
    records.firsts[key] = { name, at: Date.now() }; dirty = true;
    io.emit('live.record', { key, label: FIRSTS[key], name, first: true });
  }
  function onPokerResult(code, r, room) {
    const m = seatsOf.get(code); if (!m || !r) return;
    for (const w of r.winners || []) {
      const s = room.seats[w.seat]; if (!s || s.bot) continue; const pid = m.get(s.id); if (!pid) continue;
      nameOf(pid).then(name => { record('pot', name, r.potTotal || w.amount); if (/Royal Flush/.test(w.handName || '')) first('royal', name); }).catch(() => {});
    }
    h2hHand(m, r, room).catch(e => console.error('h2h', e));
  }
  async function h2hHand(m, r, room) {
    const ps = []; room.seats.forEach((s, i) => { if (!s || s.bot || s.sittingOut) return; const pid = m.get(s.id); if (pid && !ps.some(x => x.pid === pid)) ps.push({ pid, i }); });
    if (ps.length < 2) return;
    const won = new Set((r.winners || []).map(w => w.seat)), t = Date.now();
    for (const a of ps) {
      const p = await store.get(a.pid); if (!p) continue;
      const h = Object.assign({}, (p.stats || {}).h2h || {});
      for (const b of ps) { if (b === a) continue; const e = h[b.pid] || [0, 0, 0, 0, '']; e[0]++; if (won.has(a.i) && !won.has(b.i)) e[1]++; if (won.has(b.i) && !won.has(a.i)) e[2]++; e[3] = t; e[4] = (await nameOf(b.pid)) || e[4]; h[b.pid] = e; }
      const keep = Object.keys(h).sort((x, y) => h[y][3] - h[x][3]).slice(0, 40), out = {}; for (const k of keep) out[k] = h[k];
      await store.stat(a.pid, { h2h: out });
    }
  }
  const names = new Map();
  async function nameOf(pid) { if (names.has(pid)) return names.get(pid); const p = await store.get(pid); const n = p && p.name; if (n) names.set(pid, n); return n; }

  async function milestone(pid, have) {
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, got = st.ms || [], hands = have.hands != null ? have.hands : st.hands || 0, bank = have.bank != null ? have.bank : p.bank;
    if (bank >= 1e6) first('m1', p.name);
    record('bank', p.name, bank);
    const fresh = MILES.filter(x => got.indexOf(x.k) < 0 && ((x.hands && hands >= x.hands) || (x.bank && bank >= x.bank)));
    if (!fresh.length) return;
    await store.stat(pid, { ms: got.concat(fresh.map(x => x.k)) });
    const top = fresh[fresh.length - 1];
    io.to('p:' + pid).emit('live.milestone', { title: top.title, sub: top.sub, k: top.k });
  }

  async function onDaily(pid, p, st, today) {
    const notes = [];
    if (st.lastDaily && today - st.lastDaily >= 14) {
      await store.add(pid, 1000); await grantFree(pid, 'freeSpins', 1);
      notes.push('Welcome back! Here’s a care package: +1,000 chips and a free Grand Wheel spin.');
    }
    const c = new Date(p.createdAt || 0), n = new Date(today * 86400e3), yrs = n.getUTCFullYear() - c.getUTCFullYear();
    if (p.createdAt && yrs >= 1 && c.getUTCMonth() === n.getUTCMonth() && c.getUTCDate() === n.getUTCDate() && st.anniv !== n.getUTCFullYear()) {
      await store.stat(pid, { anniv: n.getUTCFullYear() }); await grantFree(pid, 'boxes', 1);
      notes.push('Happy FELT anniversary! ' + yrs + ' year' + (yrs > 1 ? 's' : '') + ' with us. A Lucky Box is waiting for you.');
    }
    for (const note of notes) io.to('p:' + pid).emit('comp.bank', { note });
  }

  async function hotSeat() {
    await ready;
    const seated = new Set(); for (const m of seatsOf.values()) for (const pid of m.values()) seated.add(pid);
    const list = [...seated]; if (!list.length) return;
    const pid = list[require('crypto').randomInt(list.length)], name = await nameOf(pid); if (!name) return;
    await givePrize(pid, { box: 1 });
    hot = { name, at: Date.now() }; store.kvSet('hot', hot).catch(() => {});
    io.to('lobby').emit('live.hot', { name, you: false });
    io.to('p:' + pid).emit('live.hot', { name, you: true });
  }
  setInterval(() => hotSeat().catch(e => console.error('hot seat', e)), HOT_MS).unref();

  async function profileOf(meId, p) {
    const st = p.stats || {}, me = meId ? await store.get(meId) : null, ms = (me && me.stats) || {}, h = (ms.h2h || {})[p.id];
    const held = records ? Object.keys(records.best).filter(k => records.best[k].name === p.name).map(k => REC[k].label).concat(Object.keys(records.firsts).filter(k => records.firsts[k].name === p.name).map(k => FIRSTS[k])) : [];
    return { id: p.id, name: p.name, look: st.look || null, joined: p.createdAt, hands: st.hands || 0, streak: st.streak || 0, online: !!(onlineP && onlineP.get(p.id)),
      best: { darts: st.dartsBest || 0, skyrun: st.pkBest || 0, slot: st.slotBest || 0, roulette: st.rlBest || 0 }, records: held,
      milestones: (st.ms || []).map(k => (MILES.find(x => x.k === k) || {}).title).filter(Boolean),
      me: meId === p.id, friend: (ms.friends || []).includes(p.id), sent: ((st.freq || []).includes(meId)), blocked: (ms.blocked || []).includes(p.id),
      h2h: h ? { hands: h[0], mine: h[1], theirs: h[2], at: h[3] } : null };
  }
  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { await ready; await fn(m || {}, cb); } catch (e) { console.error('social', e); fail(cb, 'Server problem, try again.'); } };
    socket.on('social.profile', wrap(async (m, cb) => {
      const p = m.id ? await store.get(String(m.id)) : await store.byName(String(m.name || '').trim());
      if (!p) return fail(cb, 'No player by that name.');
      cb && cb(await profileOf(socket.pid, p));
    }));
    socket.on('social.recent', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, h = st.h2h || {}, fr = st.friends || [];
      const list = Object.keys(h).sort((a, b) => h[b][3] - h[a][3]).slice(0, 15).map(id => ({ id, name: h[id][4], hands: h[id][0], mine: h[id][1], theirs: h[id][2], at: h[id][3], friend: fr.includes(id), online: !!(onlineP && onlineP.get(id)) }));
      const blocked = []; for (const id of (st.blocked || [])) { const b = await store.get(id); if (b) blocked.push({ id, name: b.name }); }
      cb && cb({ recent: list, blocked });
    }));
    socket.on('social.block', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const id = String(m.id || ''), p = await store.get(socket.pid), o = await store.get(id); if (!p || !o || o.id === p.id) return fail(cb, 'That player is gone.');
      const st = p.stats || {}; let bl = (st.blocked || []).filter(x => x !== id); const upd = {};
      if (m.on) { bl = bl.concat(id).slice(-200); upd.friends = (st.friends || []).filter(x => x !== id); upd.freq = (st.freq || []).filter(x => x !== id);
        const os = o.stats || {}; if ((os.friends || []).includes(p.id)) await store.stat(o.id, { friends: os.friends.filter(x => x !== p.id) }); }
      upd.blocked = bl; await store.stat(p.id, upd);
      cb && cb({ ok: true, blocked: bl, note: m.on ? o.name + ' is blocked. You won’t see their messages, requests or gifts.' : o.name + ' is unblocked.' });
    }));

    socket.on('live.state', async (m, cb) => {
      try { await ready; rollWeek(); cb && cb({ goal: goalPub(), records: { best: Object.keys(REC).map(k => Object.assign({ key: k, label: REC[k].label, low: !!REC[k].low }, records.best[k] || {})), firsts: Object.keys(FIRSTS).map(k => Object.assign({ key: k, label: FIRSTS[k] }, records.firsts[k] || {})) }, hot, hotEvery: HOT_MS, next: hotNext() }); }
      catch (e) { cb && cb({ error: 'Server problem, try again.' }); }
    });
  }
  const t0 = Date.now(); const hotNext = () => HOT_MS - ((Date.now() - t0) % HOT_MS);
  return { onHands, onPokerResult, record, milestone, onDaily, attach, hotSeat, forgetName: pid => names.delete(pid) };
};
module.exports.MILES = MILES;

},
"server/games.js": function(module, exports, require, __dirname){
const crypto = require('crypto');
const G = require("src/games.js");
const rnd = n => crypto.randomInt(n);
const BIG_WIN = 10000;            // net wins this big are announced to the whole casino ('felt.jackpot')
const SPIN_PRICE = 400;           // one Grand Wheel spin (the wheel averages 391.5 chips a spin)
const SPIN_PACKS = [[1, 400], [5, 1950], [20, 7600]];   // [spins, chips]

module.exports = function games({ io, store, addXP, meOf, PASS, jackpot, luckyAt, firstTick }) {
  const LUCKY_X = 1.25;
  const boost = game => (luckyAt && luckyAt(Date.now()).on ? LUCKY_X : 1);
  const xp = (pid, n) => addXP ? addXP(pid, n, true, 'game').catch(() => {}) : null;
  async function stat(pid, key, net, extra) {
    const p = await store.get(pid), st = (p && p.stats) || {}, gs = Object.assign({}, st.games || {});
    const g = Object.assign({ n: 0, best: 0 }, gs[key] || {}); g.n++; g.best = Math.max(g.best, net); gs[key] = g;
    await store.stat(pid, Object.assign({ games: gs }, extra || {}));
  }
  const GAME_NAME = { baccarat: 'Baccarat', sicbo: 'Sic Bo', vpoker: 'Video Poker', keno: 'Keno', hilo: 'Hi-Lo', plinko: 'Plinko', six: 'Money Wheel', scratch: 'Scratch-Offs', crash: 'Blast Off', vslot: 'Video Slots', race: 'Horse Racing', pusher: 'Coin Falls', claw: 'The Claw', bingo: 'Bingo', show: 'The Big Spin', tour: 'Slot Tournament', duel: 'Darts Duel' };
  async function announce(socket, pid, game, net, text) {
    if (net < BIG_WIN) return;
    const p = await store.get(pid); if (!p) return;
    const j = { name: p.name, game, what: GAME_NAME[game] + (text ? ' · ' + text : ''), win: net };
    if (jackpot && socket) jackpot(socket, j); else io.emit('felt.jackpot', j);
  }
  async function play(socket, cb, game, stake, run) {
    const pid = socket.pid;
    if (!(stake > 0)) return cb && cb({ error: 'Place a bet first.' });
    const b0 = await store.add(pid, -stake); if (b0 == null) return cb && cb({ error: 'Not enough chips in your bank.' });
    let r; try { r = run(); } catch (e) { await store.add(pid, stake); throw e; }
    let back = r.back || 0; const bx = boost(game);
    if (bx > 1 && back > stake) back = stake + Math.floor((back - stake) * bx);
    const bank = back ? await store.add(pid, back) : b0;
    await stat(pid, game, back - stake); xp(pid, 3);
    announce(socket, pid, game, back - stake, r.text).catch(() => {});
    return cb && cb(Object.assign({}, r, { back, bet: stake, bank, boost: bx > 1 ? bx : 0 }));
  }
  const limiter = () => { const last = {}; return (k, ms) => { const t = Date.now(); if (t - (last[k] || 0) < ms) return false; last[k] = t; return true; }; };

  /* ---------------- crash: one shared round for the whole casino ---------------- */
  const CR = { id: 0, phase: 'bet', t0: Date.now(), point: 0, bets: new Map(), hist: [] };
  let watchers = 0;
  function crashPublic() {
    const t = Date.now(), list = [];
    for (const [pid, b] of CR.bets) list.push({ id: pid, name: b.name, amt: b.amt, out: b.out || 0, auto: b.auto || 0 });
    list.sort((a, b) => b.amt - a.amt);
    return { id: CR.id, phase: CR.phase, now: t, t0: CR.t0, betMs: G.CRASH.BET_MS, point: CR.phase === 'end' ? CR.point : 0, players: list.slice(0, 30), count: list.length, hist: CR.hist.slice(0, 12) };
  }
  const crashSend = () => io.to('g:crash').emit('g.crash', crashPublic());
  function crashNew() { CR.id++; CR.phase = 'bet'; CR.t0 = Date.now(); CR.point = CR.forceNext || G.crashPoint(rnd); CR.forceNext = 0; CR.bets = new Map(); crashSend(); }
  async function crashCash(pid, at) {
    const b = CR.bets.get(pid); if (!b || b.out) return null;
    b.out = at; const back = Math.floor(b.amt * at), bx = boost('crash'), pay = bx > 1 ? b.amt + Math.floor((back - b.amt) * bx) : back;
    b.paid = pay; const bank = await store.add(pid, pay);
    await stat(pid, 'crash', pay - b.amt); if (firstTick) firstTick(pid, 'cr'); xp(pid, 3); announce(b.socket, pid, 'crash', pay - b.amt, at.toFixed(2) + 'x').catch(() => {});
    io.to('p:' + pid).emit('g.crash.paid', { id: CR.id, at, back: pay, bank });
    return { at, back: pay, bank };
  }
  CR.point = G.crashPoint(rnd);
  function crashForce(x) { x = Math.max(1.01, Math.min(1000, +x || 11)); if (CR.phase === 'bet') { CR.point = x; return 'now'; } CR.forceNext = x; return 'next'; }
  (global.feltStop = global.feltStop || []).push(async () => {
    const jobs = [];
    if (CR.phase === 'bet' || CR.phase === 'run') { for (const [pid, b] of CR.bets) if (!b.out && b.amt > 0) { b.out = -1; jobs.push(store.add(pid, b.amt).catch(() => {})); } }
    if (RC.phase !== 'end') for (const [pid, b] of RC.bets) if (b.won == null) { const stake = Object.values(b.bets).reduce((a, x) => a + x, 0); b.won = stake; if (stake > 0) jobs.push(store.add(pid, stake).catch(() => {})); }
    await Promise.all(jobs); if (jobs.length) console.log('crash/race: refunded ' + jobs.length + ' open bets before shutdown');
    if (store.kvSet) await store.kvSet('megapot', { pot: MP.pot, last: MP.last }).catch(() => {});
  });
  setInterval(() => {
    const t = Date.now();
    if (CR.phase === 'bet') {
      if (t - CR.t0 < G.CRASH.BET_MS) return;
      if (!CR.bets.size && !watchers) { CR.t0 = t; return; }   // nobody around: hold the betting window open
      CR.phase = 'run'; CR.t0 = t; crashSend(); return;
    }
    if (CR.phase === 'run') {
      const ms = t - CR.t0, cur = G.crashAt(ms);
      for (const [pid, b] of CR.bets) if (!b.out && b.auto && b.auto <= CR.point && G.crashMs(b.auto) <= ms) crashCash(pid, b.auto).then(crashSend).catch(e => console.error('crash', e));
      if (ms >= G.crashMs(CR.point) || cur >= CR.point) {
        CR.phase = 'end'; CR.t0 = t; CR.hist.unshift(CR.point); if (CR.hist.length > 30) CR.hist.pop();
        for (const [pid, b] of CR.bets) if (!b.out) { stat(pid, 'crash', -b.amt).catch(() => {}); if (firstTick) firstTick(pid, 'bust', b.amt); }
        crashSend();
      }
      return;
    }
    if (CR.phase === 'end' && t - CR.t0 > 3500) crashNew();
  }, 50).unref();


  /* ---------------- bingo: one shared draw for the whole casino (src/bingo6.js) ---------------- */
  const BG = { id: 1, phase: 'idle', t0: 0, balls: [], n: 0, cards: new Map(), busy: false };
  const bingoPublic = () => ({ id: BG.id, phase: BG.phase, balls: BG.phase === 'draw' || BG.phase === 'end' ? BG.balls.slice(0, BG.n) : [], left: BG.phase === 'buy' ? Math.max(0, G.BINGO.BUY_MS - (Date.now() - BG.t0)) : 0, players: BG.cards.size });
  const bingoSend = () => io.to('g:bingo').emit('g.bingo', bingoPublic());
  const bingoMine = pid => { const b = BG.cards.get(pid); return [0, 1, 2].map(i => (b && b.c[i]) || null); };
  async function bingoBall() {
    BG.n++; BG.t0 = Date.now(); const called = BG.balls.slice(0, BG.n); bingoSend(); let open = 0;
    for (const [pid, b] of BG.cards) for (const c of b.c) if (c && !c.at) {
      const line = G.bingoLine(c.n, called); if (!line) { open++; continue; }
      c.at = BG.n; c.line = line; let pay = Math.floor(c.bet * G.bingoPays(BG.n)); const bx = boost('bingo'); if (bx > 1 && pay > c.bet) pay = c.bet + Math.floor((pay - c.bet) * bx); c.pay = pay;
      const bank = await store.add(pid, pay); await stat(pid, 'bingo', pay - c.bet).catch(() => {}); xp(pid, 3); announce(b.socket, pid, 'bingo', pay - c.bet, BG.n + ' balls').catch(() => {});
      io.to('p:' + pid).emit('g.bingo.paid', { id: BG.id, cards: bingoMine(pid), bank, pay, at: BG.n, bet: c.bet });
      if (BG.cards.size > 1) io.to('g:bingo').emit('g.bingo.win', { name: b.name, at: BG.n, pay });
    }
    if (!open || BG.n >= G.BINGO.CALLS) { for (const [pid, b] of BG.cards) for (const c of b.c) if (c && !c.at) stat(pid, 'bingo', -c.bet).catch(() => {}); BG.phase = 'end'; BG.t0 = Date.now(); bingoSend(); }
  }
  setInterval(() => {
    const t = Date.now(); if (BG.busy || BG.phase === 'idle' || global.feltStopping) return;
    if (BG.phase === 'buy' && t - BG.t0 >= G.BINGO.BUY_MS) { BG.phase = 'draw'; BG.balls = G.bingoBalls(rnd); BG.n = 0; BG.t0 = t; bingoSend(); }
    else if (BG.phase === 'draw' && t - BG.t0 >= G.BINGO.BALL_MS) { BG.busy = true; bingoBall().catch(e => console.error('bingo', e)).then(() => { BG.busy = false; }); }
    else if (BG.phase === 'end' && t - BG.t0 >= G.BINGO.END_MS) { BG.id++; BG.phase = 'idle'; BG.balls = []; BG.n = 0; BG.cards = new Map(); bingoSend(); }
  }, 100).unref();
  (global.feltStop = global.feltStop || []).push(async () => { if (BG.phase !== 'buy' && BG.phase !== 'draw') return; const jobs = []; for (const [pid, b] of BG.cards) for (const c of b.c) if (c && !c.at) { c.at = -1; jobs.push(store.add(pid, c.bet).catch(() => {})); } await Promise.all(jobs); if (jobs.length) console.log('bingo: refunded ' + jobs.length + ' cards before shutdown'); });

  /* ---------------- slot tournaments: heats of six; real players take the seats, the regulars fill what is left (src/tour6.js) ---------------- */
  const HEAT = new Map(), TR = G.TOUR; let heatN = 1; const heatOf = pid => { for (const h of HEAT.values()) if (h.seats.some(s => s.pid === pid)) return h; return null; };
  const heatEnd = h => h.t0 + (h.phase === 'join' ? TR.JOIN_MS : h.phase === 'play' ? TR.PLAY_MS : TR.END_MS);
  const heatPub = (h, pid) => ({ id: h.id, phase: h.phase, left: Math.max(0, heatEnd(h) - Date.now()), seats: h.seats.map(s => ({ n: s.n, s: s.s, k: s.k, place: s.place || 0, me: !!pid && s.pid === pid })) });
  const heatSend = h => { for (const s of h.seats) if (s.pid) io.to('p:' + s.pid).emit('g.tour', heatPub(h, s.pid)); };
  const heatPull = s => { const r = G.tourSpin(rnd), pts = G.tourPts(r); s.k++; s.s += pts; s.best = Math.max(s.best, pts); return { r, pts }; };
  const seat = (n, pid, bet, socket) => ({ n, pid, bet, socket, s: 0, k: 0, best: 0, lot: rnd(1e9) });
  async function heatDone(h) {
    h.phase = 'end'; h.t0 = Date.now(); for (const s of h.seats) while (s.k < TR.SPINS) heatPull(s); h.seats.slice().sort((a, b) => b.s - a.s || b.best - a.best || b.lot - a.lot).forEach((s, i) => { s.place = i + 1; });
    for (const s of h.seats) if (s.pid) { let back = Math.floor(s.bet * (TR.PAY[s.place - 1] || 0)); const bx = boost('tour'); if (bx > 1 && back > s.bet) back = s.bet + Math.floor((back - s.bet) * bx); s.paid = true; const bank = back ? await store.add(s.pid, back) : (await store.get(s.pid) || {}).bank; await stat(s.pid, 'tour', back - s.bet).catch(() => {}); xp(s.pid, 6); if (s.place === 1) announce(s.socket, s.pid, 'tour', back - s.bet, 'won a slot tournament').catch(() => {}); io.to('p:' + s.pid).emit('g.tour.paid', { id: h.id, bank, back, bet: s.bet, place: s.place, score: s.s }); }
    heatSend(h);
  }
  setInterval(() => {
    if (global.feltStopping) return; const t = Date.now();
    for (const h of HEAT.values()) {
      if (h.busy) continue; const u = t - h.t0;
      if (h.phase === 'join' && u >= TR.JOIN_MS) { const free = TR.NAMES.filter(n => !h.seats.some(s => s.n === n)); while (h.seats.length < TR.SEATS) h.seats.splice(rnd(h.seats.length + 1), 0, seat(free.splice(rnd(free.length), 1)[0], null, 0)); for (const s of h.seats) if (!s.pid) { s.pace = TR.PLAY_MS * (0.5 + rnd(1000) / 1000 * 0.42) / TR.SPINS; s.next = 700 + rnd(1500); } h.phase = 'play'; h.t0 = t; heatSend(h); }
      else if (h.phase === 'play') { let moved = false; for (const s of h.seats) if (!s.pid && s.k < TR.SPINS && u >= s.next) { heatPull(s); s.next += s.pace * (0.6 + rnd(1000) / 1250); moved = true; } if (u >= TR.PLAY_MS || h.seats.every(s => s.k >= TR.SPINS)) { if (h.seats.some(s => s.pid && t - (s.last || 0) < 1400) && u < TR.PLAY_MS + 1500) { if (moved) heatSend(h); continue; } h.busy = true; heatDone(h).catch(e => console.error('tour', e)).then(() => { h.busy = false; }); } else if (moved) heatSend(h); }
      else if (h.phase === 'end' && u >= TR.END_MS) HEAT.delete(h.id);
    }
  }, 200).unref();
  (global.feltStop = global.feltStop || []).push(async () => { const jobs = []; for (const h of HEAT.values()) if (h.phase !== 'end') for (const s of h.seats) if (s.pid && !s.paid) { s.paid = true; jobs.push(store.add(s.pid, s.bet).catch(() => {})); } await Promise.all(jobs); if (jobs.length) console.log('slot tournament: refunded ' + jobs.length + ' entries before shutdown'); });

  /* ---------------- horse racing: one shared race for the whole casino (everyone sees the same race) ---------------- */
  const RC = { id: 1, phase: 'bet', t0: Date.now(), field: G.raceField(rnd), run: null, bets: new Map(), hist: [] };
  let rcWatch = 0;
  function racePublic() {
    const list = []; let pool = [0, 0, 0, 0, 0, 0];
    for (const [pid, b] of RC.bets) for (const h in b.bets) { list.push({ name: b.name, h: +h, amt: b.bets[h], won: b.won || 0 }); pool[h] += b.bets[h]; }
    list.sort((a, b) => b.amt - a.amt);
    const live = RC.phase !== 'bet';
    return { id: RC.id, phase: RC.phase, now: Date.now(), t0: RC.t0, betMs: G.RACE.BET_MS, endMs: G.RACE.END_MS,
      field: RC.field.map(h => ({ name: h.name, silk: h.silk, odds: h.odds })), plan: live ? RC.run.plan : null, ms: live ? RC.run.ms : 0,
      order: RC.phase === 'end' ? RC.run.order : null, players: list.slice(0, 30), count: RC.bets.size, pool, hist: RC.hist.slice(0, 10) };
  }
  let rcSent = 0;
  const raceSend = all => { rcSent = Date.now(); (all ? io : io.to('g:race')).emit('g.race', racePublic()); };
  async function raceSettleAll() {
    const order = RC.run.order, w = order[0];
    RC.hist.unshift({ id: RC.id, name: RC.field[w].name, silk: RC.field[w].silk, odds: RC.field[w].odds }); if (RC.hist.length > 20) RC.hist.pop();
    for (const [pid, b] of RC.bets) {
      const stake = Object.values(b.bets).reduce((a, x) => a + x, 0);
      let back = G.raceSettle(b.bets, RC.field, order); const bx = boost('race'); if (bx > 1 && back > stake) back = stake + Math.floor((back - stake) * bx);
      b.won = back; let bank = null; if (back) bank = await store.add(pid, back);
      await stat(pid, 'race', back - stake).catch(() => {}); xp(pid, 3);
      announce(b.socket, pid, 'race', back - stake, RC.field[w].name + ' at ' + RC.field[w].odds + 'x').catch(() => {});
      io.to('p:' + pid).emit('g.race.paid', { id: RC.id, back, stake, bank, boost: bx > 1 ? bx : 0 });
    }
  }
  setInterval(() => {
    const t = Date.now();
    if (RC.phase === 'bet') {
      if (t - RC.t0 < G.RACE.BET_MS) return;
      if (!RC.bets.size && !rcWatch) { RC.t0 = t; return; }   // nobody around: keep the betting window open
      RC.run = G.raceRun(RC.field, rnd); RC.phase = 'run'; RC.t0 = t + 1500; raceSend(true); return;   // 1.5 s "and they're off" lead-in
    }
    if (RC.phase === 'run') {
      if (t - RC.t0 < RC.run.ms + 800) return;
      RC.phase = 'settling'; raceSettleAll().catch(e => console.error('race', e)).then(() => { RC.phase = 'end'; RC.t0 = Date.now(); raceSend(true); });
      return;
    }
    if (RC.phase === 'end' && t - RC.t0 > G.RACE.END_MS) { RC.id++; RC.phase = 'bet'; RC.t0 = t; RC.field = G.raceField(rnd); RC.run = null; RC.bets = new Map(); raceSend(true); }
  }, 100).unref();

  /* ---------------- 5-reel slots and the casino-wide megapot ---------------- */
  const MP = { pot: G.VS.SEED, frac: 0, dirty: false, last: null };
  if (store.kvGet) store.kvGet('megapot').then(v => { if (v && v.pot >= G.VS.SEED) { MP.pot = v.pot; MP.last = v.last || null; } }).catch(() => {});
  let mpSent = 0;
  setInterval(() => {
    if (!MP.dirty) return; MP.dirty = false;
    if (store.kvSet) store.kvSet('megapot', { pot: MP.pot, last: MP.last }).catch(e => console.error('megapot save', e.message));
    if (Date.now() - mpSent > 2500) { mpSent = Date.now(); io.emit('g.megapot', { pot: MP.pot }); }
  }, 3000).unref();

  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { if (!socket.pid) return fail(cb, 'signed_out'); await fn(m || {}, cb); } catch (e) { console.error('games', e); fail(cb, 'Server problem, try again.'); } };
    const ok = limiter();
    const busy = new Set();
    const once = fn => async (m, cb) => { const pid = socket.pid; if (busy.has(pid)) return fail(cb, 'One thing at a time.'); busy.add(pid); try { await fn(m, cb); } finally { busy.delete(pid); } };

    socket.on('g.baccarat', wrap(once(async (m, cb) => {
      if (!ok('bac', 1500)) return fail(cb, 'The cards are still out.');
      const bets = {}; let total = 0;
      for (const k of G.BAC.KINDS) { const a = G.clampBet((m.bets || {})[k], G.BAC.MIN, G.BAC.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.BAC.MIN + '.'); bets[k] = a; total += a; }
      if (bets.player && bets.banker) return fail(cb, 'Pick Player or Banker, not both.');
      await play(socket, cb, 'baccarat', total, () => { const d = G.bacDeal(rnd), s = G.bacSettle(bets, d); return Object.assign({ deal: d, lines: s.lines, back: s.back }, { text: d.win === 'tie' ? 'Tie ' + d.pt : d.win + ' ' + Math.max(d.pt, d.bt) }); });
    })));

    socket.on('g.sicbo', wrap(once(async (m, cb) => {
      if (!ok('sb', 1500)) return fail(cb, 'The dice are still shaking.');
      const bets = {}; let total = 0, n = 0;
      for (const k in (m.bets || {})) { if (++n > 60) return fail(cb, 'Too many bets.'); if (!G.sbValid(k)) return fail(cb, 'Unknown bet.'); const a = G.clampBet(m.bets[k], G.SICBO.MIN, G.SICBO.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.SICBO.MIN + '.'); if (a) { bets[k] = a; total += a; } }
      await play(socket, cb, 'sicbo', total, () => { const d = G.sbRoll(rnd), s = G.sbSettle(bets, d); return { dice: d, lines: s.lines, back: s.back, text: d.join(' · ') }; });
    })));

    socket.on('g.vpoker', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {}, cur = st.vp;
      if (m.act === 'peek') return cb && cb({ hand: cur ? cur.deck.slice(0, 5) : null, bet: cur ? cur.bet : 0, bank: p.bank });
      if (m.act === 'deal') {
        if (cur) return cb && cb({ hand: cur.deck.slice(0, 5), bet: cur.bet, bank: p.bank, resumed: true });
        const bet = G.clampBet(m.bet, G.VP.BETS[0], G.VP.BETS[G.VP.BETS.length - 1]); if (bet <= 0) return fail(cb, 'Bets go from ' + G.VP.BETS[0] + ' to ' + G.VP.BETS[G.VP.BETS.length - 1].toLocaleString('en-US') + '.');   // any whole amount: chips can make totals like 35
        const deck = G.vpDeck(rnd), bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        await store.stat(pid, { vp: { deck, bet } });
        const pre = G.vpPays(deck.slice(0, 5), bet);
        return cb && cb({ hand: deck.slice(0, 5), bet, bank, pre: pre.i });
      }
      if (m.act === 'draw') {
        if (!cur) return fail(cb, 'Deal first.');
        const hold = [0, 1, 2, 3, 4].map(i => !!(m.hold || [])[i]), h = G.vpDraw(cur.deck, hold), r = G.vpPays(h, cur.bet);
        await store.stat(pid, { vp: null });
        let back = r.back; const bx = boost('vpoker'); if (bx > 1 && back > cur.bet) back = cur.bet + Math.floor((back - cur.bet) * bx);
        const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank;
        await stat(pid, 'vpoker', back - cur.bet); xp(pid, 3); announce(socket, pid, 'vpoker', back - cur.bet, r.name).catch(() => {});
        return cb && cb({ hand: h, win: r.i, name: r.name, back, bet: cur.bet, bank, boost: bx > 1 ? bx : 0 });
      }
      return fail(cb, 'Unknown.');
    })));

    socket.on('g.keno', wrap(once(async (m, cb) => {
      if (!ok('keno', 2500)) return fail(cb, 'The balls are still drawing.');
      const picks = (m.picks || []).map(Number); if (!G.kenoValid(picks)) return fail(cb, 'Pick 1 to 10 numbers.');
      const bet = G.clampBet(m.bet, G.KENO.MIN, G.KENO.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.KENO.MIN + '.');
      await play(socket, cb, 'keno', bet, () => { const balls = G.kenoDraw(rnd), r = G.kenoPays(picks, balls, bet); return { balls, hits: r.hits, mult: r.mult, back: r.back, text: r.hits + ' of ' + picks.length }; });
    })));

    socket.on('g.tour', wrap(once(async (m, cb) => {
      const pid = socket.pid, h = heatOf(pid);
      if (m.act === 'join') {
        if (h && h.phase !== 'end') return fail(cb, 'You are already in this one.'); if (h) for (const s of h.seats) if (s.pid === pid) s.pid = null;
        const bet = G.clampBet(m.bet, TR.MIN, TR.MAX); if (bet <= 0) return fail(cb, 'Entries start at ' + TR.MIN + '.'); const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const p = await store.get(pid); let q = [...HEAT.values()].find(x => x.phase === 'join' && x.seats.length < TR.SEATS && TR.JOIN_MS - (Date.now() - x.t0) > 1500); if (!q) { q = { id: heatN++, phase: 'join', t0: Date.now(), seats: [] }; HEAT.set(q.id, q); } q.seats.push(seat(p.name, pid, bet, socket)); heatSend(q); return cb && cb({ bank, st: heatPub(q, pid) });
      }
      if (m.act === 'spin') {
        const s = h && h.seats.find(x => x.pid === pid), t = Date.now(); if (!s || h.phase !== 'play' || h.busy) return fail(cb, 'The heat is not running.'); if (s.k >= TR.SPINS) return fail(cb, 'That was your last spin.'); if (t - h.t0 > TR.PLAY_MS) return fail(cb, 'Time is up.'); if (t - (s.last || 0) < TR.GAP) return fail(cb, 'The reels are still turning.');
        s.last = t; s.socket = socket; const x = heatPull(s); return cb && cb({ r: x.r, pts: x.pts, s: s.s, k: s.k });
      }
      return cb && cb({ st: h ? heatPub(h, pid) : null });
    })));

    socket.on('g.duel', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).duel, D = G.DUEL;
      if (m.act === 'peek') return cb && cb({ run: cur || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: cur, bank: p.bank, resumed: true });
        const who = Number(m.who); if (!Number.isInteger(who) || !D.RIVALS[who]) return fail(cb, 'Pick a rival.');
        const bet = G.clampBet(m.bet, D.MIN, D.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + D.MIN + '.');
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const run = { bet, who, me: [], op: [] }; await store.stat(pid, { duel: run }); return cb && cb({ run, bank });
      }
      if (m.act !== 'throw' || !cur) return fail(cb, 'Start a match first.');
      if (typeof m.x !== 'number' || typeof m.y !== 'number' || !isFinite(m.x) || !isFinite(m.y)) return fail(cb, 'Aim at the board.');
      const cl = v => Math.max(-1.4, Math.min(1.4, v)), rival = D.RIVALS[cur.who], hit = G.duelDart(cl(m.x), cl(m.y), D.SD, rnd), op = G.duelDart(0, -0.61, rival.sd, rnd), run = { bet: cur.bet, who: cur.who, me: cur.me.concat(hit), op: cur.op.concat(op) };
      if (run.me.length < D.DARTS) { await store.stat(pid, { duel: run }); return cb && cb({ run, hit, op, bank: p.bank }); }
      const a = G.duelSum(run.me), b = G.duelSum(run.op), won = a > b, tie = a === b; let back = won ? Math.floor(run.bet * rival.pay + 1e-6) : tie ? run.bet : 0; const bx = boost('duel'); if (bx > 1 && back > run.bet) back = run.bet + Math.floor((back - run.bet) * bx);
      await store.stat(pid, { duel: null }); const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank; await stat(pid, 'duel', back - run.bet); xp(pid, 5); if (won) announce(socket, pid, 'duel', back - run.bet, 'beat ' + rival.n + ' at darts').catch(() => {});
      return cb && cb({ run, hit, op, end: { won, tie, back, a, b }, bank });
    })));

    socket.on('g.show', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).show;
      if (m.act === 'peek') return cb && cb({ run: cur || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: cur, bank: p.bank, resumed: true });
        const bet = G.clampBet(m.bet, G.SHOW.MIN, G.SHOW.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.SHOW.MIN + '.');
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const n = G.SHOW.NAMES.slice(), a = n.splice(rnd(n.length), 1)[0], b = n[rnd(n.length)], me = rnd(3), rows = [0, 1, 2].map(i => ({ n: i === me ? p.name : i < me && i === 0 || (me === 0 && i === 1) ? a : b, v: [] }));
        for (let k = 0; k < me; k++) rows[k].v = G.showHouse(k, rows, rnd); const run = { bet, me, rows }; await store.stat(pid, { show: run }); return cb && cb({ run, bank });
      }
      if (!cur) return fail(cb, 'Start a round first.'); const rows = cur.rows.map(r => ({ n: r.n, v: r.v.slice() })), mine = rows[cur.me].v;
      if (m.act === 'spin') { if (mine.length > 1) return fail(cb, 'Two spins is the most.'); mine.push(G.showSpin(rnd)); }
      else if (m.act !== 'stay' || !mine.length) return fail(cb, 'Spin the wheel first.');
      const run = { bet: cur.bet, me: cur.me, rows }, tot = G.showTotal(mine);
      if (m.act === 'spin' && mine.length < 2 && tot !== 100) { await store.stat(pid, { show: run }); return cb && cb({ run, bank: p.bank }); }
      const k0 = run.me + 1; for (let k = k0; k < 3; k++) rows[k].v = G.showHouse(k, rows, rnd); const end = G.showOff(rows, rnd), won = end.win === run.me; let back = G.showPay(run.bet, won, tot); const bx = boost('show'); if (bx > 1 && back > run.bet) back = run.bet + Math.floor((back - run.bet) * bx);
      await store.stat(pid, { show: null }); const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank; await stat(pid, 'show', back - run.bet); xp(pid, 3); announce(socket, pid, 'show', back - run.bet, won ? 'won the Big Spin' : 'spun 100').catch(() => {});
      return cb && cb({ run, end: Object.assign(end, { won, back, hundred: tot === 100 }), bank });
    })));

    socket.on('g.hilo', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {}, cur = st.hilo;
      if (m.act === 'peek') return cb && cb({ run: cur || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: cur, bank: p.bank, resumed: true });
        const bet = G.clampBet(m.bet, G.HILO.MIN, G.HILO.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.HILO.MIN + '.');
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const run = { bet, card: G.hiloCard(rnd), mult: 1, steps: 0, trail: [] }; await store.stat(pid, { hilo: run });
        return cb && cb({ run, bank });
      }
      if (!cur) return fail(cb, 'Start a run first.');
      if (m.act === 'guess') {
        const dir = m.dir === 'lo' ? 'lo' : 'hi', pr = G.hiloP(cur.card.r, dir);
        if (pr >= 1 || pr <= 0) return fail(cb, 'That guess can’t lose or can’t win. Pick the other one.');
        if (cur.steps >= G.HILO.MAXSTEPS) return fail(cb, 'Max streak reached. Cash out!');
        const next = G.hiloCard(rnd), won = G.hiloOk(cur.card, next, dir);
        if (!won) { await store.stat(pid, { hilo: null }); await stat(pid, 'hilo', -cur.bet); xp(pid, 2); return cb && cb({ next, won: false, run: null, lost: cur.bet, bank: (await store.get(pid)).bank }); }
        const run = { bet: cur.bet, card: next, mult: Math.floor(cur.mult * G.hiloMult(cur.card.r, dir) * 100) / 100, steps: cur.steps + 1, trail: cur.trail.concat([cur.card]).slice(-12) };
        await store.stat(pid, { hilo: run }); return cb && cb({ next, won: true, run, bank: p.bank });
      }
      if (m.act === 'skip') {   // swap the card for a fresh one (free, once per step) when it's an Ace or a 2
        if (cur.card.r !== 14 && cur.card.r !== 2) return fail(cb, 'You can only skip an Ace or a 2.');
        const run = Object.assign({}, cur, { card: G.hiloCard(rnd), trail: cur.trail.concat([cur.card]).slice(-12) }); await store.stat(pid, { hilo: run }); return cb && cb({ run, bank: p.bank });
      }
      if (m.act === 'cash') {
        if (!cur.steps) return fail(cb, 'Make at least one guess first.');
        await store.stat(pid, { hilo: null });
        let back = Math.floor(cur.bet * cur.mult); const bx = boost('hilo'); if (bx > 1 && back > cur.bet) back = cur.bet + Math.floor((back - cur.bet) * bx);
        const bank = await store.add(pid, back); await stat(pid, 'hilo', back - cur.bet); xp(pid, 3); announce(socket, pid, 'hilo', back - cur.bet, cur.mult + 'x').catch(() => {});
        return cb && cb({ back, bank, mult: cur.mult, run: null });
      }
      return fail(cb, 'Unknown.');
    })));

    socket.on('g.plinko', wrap(async (m, cb) => {
      if (!ok('pl', 220)) return fail(cb, 'One chip at a time.');
      const rows = G.PLINKO.ROWS.includes(+m.rows) ? +m.rows : 12, risk = G.PLINKO.RISK.includes(m.risk) ? m.risk : 'medium';
      const bet = G.clampBet(m.bet, G.PLINKO.MIN, G.PLINKO.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.PLINKO.MIN + '.');
      await play(socket, cb, 'plinko', bet, () => { const d = G.plinkoDrop(rows, rnd), x = G.PLINKO.M[rows][risk][d.slot]; return { path: d.path, slot: d.slot, mult: x, rows, risk, back: Math.floor(bet * x), text: x + 'x' }; });
    }));

    socket.on('g.bingo.watch', (m, cb) => { if (m && m.on) socket.join('g:bingo'); else socket.leave('g:bingo'); cb && cb({ st: bingoPublic(), cards: bingoMine(socket.pid) }); });
    socket.on('g.bingo.buy', wrap(once(async (m, cb) => {
      if (BG.phase !== 'idle' && BG.phase !== 'buy') return fail(cb, 'This game has started. Buy in when it ends.');
      const pid = socket.pid, i = Math.floor(+m.i); if (!(i >= 0 && i < 3)) return fail(cb, 'Pick a card.'); const b = BG.cards.get(pid), c = b && b.c[i];
      if (m.back) { if (!c) return fail(cb, 'No card there.'); b.c[i] = null; const bank = await store.add(pid, c.bet); return cb && cb({ bank, cards: bingoMine(pid), st: bingoPublic() }); }
      const amt = G.clampBet(m.amt, G.BINGO.MIN, G.BINGO.MAX); if (amt <= 0) return fail(cb, 'Cards start at ' + G.BINGO.MIN + '.'); if (c && c.bet + amt > G.BINGO.MAX) return fail(cb, 'The most on one card is ' + G.BINGO.MAX.toLocaleString('en-US') + '.');
      const id = BG.id, bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (BG.id !== id || (BG.phase !== 'idle' && BG.phase !== 'buy')) { await store.add(pid, amt); return fail(cb, 'This game has started. Buy in when it ends.'); }   // the draw began while the chips were moving
      const p = await store.get(pid), B = BG.cards.get(pid) || { name: p.name, c: [null, null, null] }; B.socket = socket; const now = B.c[i]; if (now) now.bet += amt; else B.c[i] = { n: G.bingoCard(rnd), bet: amt, at: 0, pay: 0 }; BG.cards.set(pid, B);
      if (BG.phase === 'idle') { BG.phase = 'buy'; BG.t0 = Date.now(); } bingoSend(); cb && cb({ bank, cards: bingoMine(pid), st: bingoPublic() });
    })));

    socket.on('g.claw', wrap(async (m, cb) => {
      if (!ok('cw', 2500)) return fail(cb, 'The claw is still moving.');
      const k = Math.floor(+m.kind), toy = G.CLAW.TOYS[k]; if (!toy) return fail(cb, 'Pick a toy.');
      const bet = G.clampBet(m.bet, G.CLAW.MIN, G.CLAW.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.CLAW.MIN + '.');
      await play(socket, cb, 'claw', bet, () => { const d = G.clawGrab(k, rnd); return { win: d.win, kind: k, mult: d.mult, back: bet * d.mult, text: 'a ' + toy[0].toLowerCase() }; });
    }));
    socket.on('g.pusher', wrap(async (m, cb) => {
      if (!ok('pu', 450)) return fail(cb, 'One coin at a time.');
      const bet = G.clampBet(m.bet, G.PUSHER.MIN, G.PUSHER.MAX); if (bet <= 0) return fail(cb, 'Coins start at ' + G.PUSHER.MIN + '.');
      await play(socket, cb, 'pusher', bet, () => { const d = G.pusherDrop(rnd); return { n: d.n, bar: d.bar, mult: d.mult, back: bet * d.mult, text: d.bar ? 'the gold bar' : d.n + ' coins' }; });
    }));

    socket.on('g.six', wrap(once(async (m, cb) => {
      if (!ok('six', 3000)) return fail(cb, 'The wheel is still turning.');
      const bets = {}; let total = 0;
      for (const k of G.SIX.SYMS) { const a = G.clampBet((m.bets || {})[k], G.SIX.MIN, G.SIX.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.SIX.MIN + '.'); if (a) { bets[k] = a; total += a; } }
      await play(socket, cb, 'six', total, () => { const stop = G.sixSpin(rnd), sym = G.SIX.STOPS[stop], a = bets[sym] || 0; return { stop, sym, back: a ? a * (G.SIX.PAY[sym] + 1) : 0, text: sym === 'felt' || sym === 'star' ? 'the ' + sym.toUpperCase() + ' (40 to 1)' : sym + ' to 1' }; });
    })));

    socket.on('g.scratch', wrap(async (m, cb) => {
      if (!ok('sc', 600)) return fail(cb, 'Finish this ticket first.');
      const t = G.SCRATCH.BY[m.id]; if (!t) return fail(cb, 'Pick a ticket.');
      await play(socket, cb, 'scratch', t.price, () => { const r = G.scratchBuy(t, rnd); return { cells: r.cells, prize: r.prize, back: r.prize, id: t.id, text: t.name }; });
    }));

    socket.on('g.buyspins', wrap(once(async (m, cb) => {
      const pack = SPIN_PACKS.find(x => x[0] === (m.n | 0)); if (!pack) return fail(cb, 'Pick a pack.');
      const bank = await store.add(socket.pid, -pack[1]); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { freeSpins: (st.freeSpins || 0) + pack[0], boughtSpins: (st.boughtSpins || 0) + pack[0] });
      cb && cb(Object.assign({ spins: (st.freeSpins || 0) + pack[0], bank }, meOf ? await meOf(socket.pid) : {}));
    })));


    socket.on('g.megapot', (m, cb) => { cb && cb({ pot: MP.pot, last: MP.last }); });
    socket.on('g.vslot', wrap(async (m, cb) => {
      if (!ok('vs', 900)) return fail(cb, 'The reels are still spinning.');
      const bet = +m.bet; if (!G.VS.BETS.includes(bet)) return fail(cb, 'Pick a bet.');
      const pid = socket.pid, b0 = await store.add(pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      MP.frac += bet * G.VS.CUT; const inc = Math.floor(MP.frac); MP.frac -= inc; MP.pot += inc; MP.dirty = true;
      const r = G.vsPlay(bet, rnd);
      let back = r.back; const bx = boost('vslot'); if (bx > 1 && back > bet) back = bet + Math.floor((back - bet) * bx);
      let mega = 0;
      if (r.mega) { mega = Math.floor(MP.pot * G.vsMegaShare(bet)); MP.pot = Math.max(G.VS.SEED, MP.pot - mega); MP.dirty = true; }
      const p = await store.get(pid);
      if (mega) { MP.last = { name: p ? p.name : 'Player', win: mega, at: Date.now() }; io.emit('g.megapot', { pot: MP.pot, hit: MP.last }); mpSent = Date.now();
        const j = { name: MP.last.name, game: 'megapot', what: 'the MEGAPOT', win: mega }; if (jackpot) jackpot(socket, j); }
      const bank = back + mega ? await store.add(pid, back + mega) : b0;
      await stat(pid, 'vslot', back + mega - bet); xp(pid, 3);
      if (!mega) announce(socket, pid, 'vslot', back - bet, r.spins.length > 1 ? (r.spins.length - 1) + ' free spins' : '').catch(() => {});
      cb && cb({ spins: r.spins, back, mega, bet, bank, pot: MP.pot, boost: bx > 1 ? bx : 0 });
    }));

    socket.on('g.race.watch', (m, cb) => { const on = !!(m && m.on); if (on && !socket._rcw) { socket._rcw = true; rcWatch++; socket.join('g:race'); } if (!on && socket._rcw) { socket._rcw = false; rcWatch--; socket.leave('g:race'); } cb && cb(racePublic()); });
    socket.on('disconnect', () => { if (socket._rcw) { socket._rcw = false; rcWatch--; } });
    socket.on('g.race.bet', wrap(once(async (m, cb) => {
      if (RC.phase !== 'bet' || Date.now() - RC.t0 > G.RACE.BET_MS - 300) return fail(cb, 'Betting is closed. Next race soon.');
      const h = Math.floor(+m.h); if (!(h >= 0 && h < G.RACE.N)) return fail(cb, 'Pick a horse.');
      const amt = G.clampBet(m.amt, G.RACE.MIN, G.RACE.MAX); if (amt <= 0) return fail(cb, 'Bets start at ' + G.RACE.MIN + '.');
      const id = RC.id, bank = await store.add(socket.pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (RC.phase !== 'bet' || RC.id !== id) { await store.add(socket.pid, amt); return fail(cb, 'Too late, they’re off.'); }
      let b = RC.bets.get(socket.pid); if (!b) { const p = await store.get(socket.pid); b = { name: p ? p.name : 'Player', bets: {}, socket }; RC.bets.set(socket.pid, b); }
      b.bets[h] = (b.bets[h] || 0) + amt; b.socket = socket;
      if (Date.now() - rcSent > 400) raceSend(); cb && cb({ ok: true, bank, id: RC.id, mine: b.bets });
    })));
    socket.on('g.race.state', (m, cb) => { const b = RC.bets.get(socket.pid); cb && cb(Object.assign(racePublic(), { mine: b ? b.bets : null })); });
    socket.on('g.crash.watch', (m, cb) => { const on = !!(m && m.on); if (on && !socket._crw) { socket._crw = true; watchers++; socket.join('g:crash'); } if (!on && socket._crw) { socket._crw = false; watchers--; socket.leave('g:crash'); } cb && cb(crashPublic()); });
    socket.on('disconnect', () => { if (socket._crw) { socket._crw = false; watchers--; } });
    socket.on('g.crash.bet', wrap(once(async (m, cb) => {
      if (CR.phase !== 'bet') return fail(cb, 'Wait for the next round.');
      if (CR.bets.has(socket.pid)) return fail(cb, 'You’re already in this round.');
      const amt = G.clampBet(m.amt, G.CRASH.MIN, G.CRASH.MAX); if (amt <= 0) return fail(cb, 'Bets start at ' + G.CRASH.MIN + '.');
      const auto = +m.auto >= 1.01 ? Math.min(G.CRASH.MAXX, Math.floor(+m.auto * 100) / 100) : 0;
      const bank = await store.add(socket.pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (CR.phase !== 'bet') { await store.add(socket.pid, amt); return fail(cb, 'Too late, the round started.'); }
      const p = await store.get(socket.pid); CR.bets.set(socket.pid, { amt, auto, name: p ? p.name : 'Player', socket });
      crashSend(); cb && cb({ ok: true, bank, id: CR.id });
    })));
    socket.on('g.crash.out', wrap(async (m, cb) => {
      if (CR.phase !== 'run') return fail(cb, 'Not running.');
      const at = G.crashAt(Date.now() - CR.t0); if (at >= CR.point) return fail(cb, 'Crashed!');
      const r = await crashCash(socket.pid, at); if (!r) return fail(cb, 'You’re not in this round.');
      crashSend(); cb && cb(r);
    }));
  }
  return { attach, SPIN_PACKS, SPIN_PRICE, crashForce, crashState: crashPublic, raceState: racePublic };
};

},
"src/games.js": function(module, exports, require, __dirname){
(function (root) {
  var SUITS = ['s', 'h', 'd', 'c'];
  function shoe(decks) { var a = []; for (var d = 0; d < decks; d++) for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) a.push({ r: r, s: SUITS[s] }); return a; }
  function draw(decks, k, rnd) { var a = shoe(decks), out = []; for (var i = 0; i < k; i++) { var j = i + rnd(a.length - i), t = a[i]; a[i] = a[j]; a[j] = t; out.push(a[i]); } return out; }
  function clampBet(v, min, max) { v = Math.round(+v || 0); return v < 0 ? -1 : v === 0 ? 0 : v < min ? -1 : v > max ? -1 : v; }

  /* ===================== BACCARAT (Punto Banco, 8 decks) =====================
     Player pays 1 to 1. Banker pays 0.95 to 1 (5% commission). Tie pays 8 to 1, and Player/Banker bets push on a tie.
     Player Pair / Banker Pair (first two cards same rank) pay 11 to 1.
     Third cards: a natural 8 or 9 on either side stands both. Player draws on 0-5 and stands on 6-7.
     If the Player stood, the Banker draws on 0-5. If the Player drew a third card, the Banker follows the standard tableau. */
  var BAC = { MIN: 10, MAX: 1000000, KINDS: ['player', 'banker', 'tie', 'ppair', 'bpair'] };
  function bacVal(c) { return c.r >= 10 && c.r <= 13 ? 0 : c.r === 14 ? 1 : c.r; }
  function bacTotal(h) { var t = 0; for (var i = 0; i < h.length; i++) t += bacVal(h[i]); return t % 10; }
  function bankerDraws(b, p3) {   // p3 = value of the Player's third card, or -1 if the Player stood
    if (p3 < 0) return b <= 5;
    if (b <= 2) return true;
    if (b === 3) return p3 !== 8;
    if (b === 4) return p3 >= 2 && p3 <= 7;
    if (b === 5) return p3 >= 4 && p3 <= 7;
    if (b === 6) return p3 === 6 || p3 === 7;
    return false;
  }
  function bacDeal(rnd) {
    var c = draw(8, 6, rnd), k = 4, P = [c[0], c[2]], B = [c[1], c[3]], pt = bacTotal(P), bt = bacTotal(B);
    if (pt < 8 && bt < 8) {
      var p3 = -1;
      if (pt <= 5) { P.push(c[k++]); p3 = bacVal(P[2]); }
      if (bankerDraws(bt, p3)) B.push(c[k++]);
    }
    pt = bacTotal(P); bt = bacTotal(B);
    return { P: P, B: B, pt: pt, bt: bt, win: pt > bt ? 'player' : bt > pt ? 'banker' : 'tie', ppair: P[0].r === P[1].r, bpair: B[0].r === B[1].r };
  }
  function bacSettle(bets, d) {
    var back = 0, lines = [];
    function pay(k, amt, back1) { if (!amt) return; back += back1; lines.push({ k: k, amt: amt, back: back1 }); }
    pay('player', bets.player, d.win === 'player' ? bets.player * 2 : d.win === 'tie' ? bets.player : 0);
    pay('banker', bets.banker, d.win === 'banker' ? bets.banker + Math.floor(bets.banker * 0.95) : d.win === 'tie' ? bets.banker : 0);
    pay('tie', bets.tie, d.win === 'tie' ? bets.tie * 9 : 0);
    pay('ppair', bets.ppair, d.ppair ? bets.ppair * 12 : 0);
    pay('bpair', bets.bpair, d.bpair ? bets.bpair * 12 : 0);
    return { back: back, lines: lines };
  }

  /* ===================== SIC BO (three dice) =====================
     Small 4-10 / Big 11-17 pay 1 to 1, lose on any triple. Odd / Even pay 1 to 1, lose on any triple.
     Totals: 4 or 17 pay 60, 5 or 16 pay 30, 6 or 15 pay 17, 7 or 14 pay 12, 8 or 13 pay 8, 9-12 pay 6 (the generous Atlantic City table).
     Single number: 1 to 1 per die showing it (3 to 1 if all three). Specific double 11 to 1. Any triple 30 to 1.
     Specific triple 180 to 1. Two-dice combination (e.g. 1 and 3) 6 to 1. */
  var SICBO = { MIN: 10, MAX: 1000000, TOTAL: { 4: 60, 5: 30, 6: 17, 7: 12, 8: 8, 9: 6, 10: 6, 11: 6, 12: 6, 13: 8, 14: 12, 15: 14, 16: 18, 17: 50 } };
  function sbValid(k) { return /^(small|big|odd|even|anytriple|t(4|5|6|7|8|9|1[0-7])|n[1-6]|d[1-6]|r[1-6]|c[1-6][1-6])$/.test(k) && (k[0] !== 'c' || k.length !== 3 || +k[1] < +k[2]); }
  function sbWins(k, d) {
    var s = d[0] + d[1] + d[2], tri = d[0] === d[1] && d[1] === d[2], cnt = function (n) { return (d[0] === n) + (d[1] === n) + (d[2] === n); };
    if (k === 'small') return !tri && s >= 4 && s <= 10 ? 1 : 0;
    if (k === 'big') return !tri && s >= 11 && s <= 17 ? 1 : 0;
    if (k === 'odd') return !tri && s % 2 === 1 ? 1 : 0;
    if (k === 'even') return !tri && s % 2 === 0 ? 1 : 0;
    if (k === 'anytriple') return tri ? 30 : 0;
    var t = k[0], n = +k.slice(1);
    if (t === 't') return s === n ? SICBO.TOTAL[n] : 0;
    if (t === 'n') { var c = cnt(n); return c === 3 ? 3 : c; }
    if (t === 'd') return cnt(n) >= 2 ? 11 : 0;
    if (t === 'r') return cnt(n) === 3 ? 180 : 0;
    if (t === 'c') { var a = +k[1], b = +k[2]; return cnt(a) >= 1 && cnt(b) >= 1 ? 6 : 0; }
    return 0;
  }
  function sbRoll(rnd) { return [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]; }
  function sbSettle(bets, d) { var back = 0, lines = []; for (var k in bets) { var a = bets[k]; if (!a) continue; var x = sbWins(k, d), b = x ? a * (x + 1) : 0; back += b; lines.push({ k: k, amt: a, back: b }); } return { back: back, lines: lines }; }

  /* ===================== VIDEO POKER: Jacks or Better, full-pay 9/6 (99.54% with perfect play) ===================== */
  var VP = { BETS: [5, 10, 25, 50, 100, 250, 500, 1000, 5000, 25000, 100000],
    PAY: [['Royal Flush', 800], ['Straight Flush', 50], ['Four of a Kind', 25], ['Full House', 9], ['Flush', 6], ['Straight', 4], ['Three of a Kind', 3], ['Two Pair', 2], ['Jacks or Better', 1]] };
  function vpRank(h) {
    var rs = h.map(function (c) { return c.r; }).sort(function (a, b) { return a - b; }), cnt = {}, i;
    for (i = 0; i < 5; i++) cnt[rs[i]] = (cnt[rs[i]] || 0) + 1;
    var groups = Object.keys(cnt).map(function (r) { return [cnt[r], +r]; }).sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; });
    var flush = h.every(function (c) { return c.s === h[0].s; });
    var uniq = groups.length === 5, wheel = uniq && rs[4] === 14 && rs[0] === 2 && rs[3] === 5, straight = uniq && (rs[4] - rs[0] === 4 || wheel);
    if (straight && flush) return rs[0] === 10 ? 0 : 1;
    if (groups[0][0] === 4) return 2;
    if (groups[0][0] === 3 && groups[1][0] === 2) return 3;
    if (flush) return 4;
    if (straight) return 5;
    if (groups[0][0] === 3) return 6;
    if (groups[0][0] === 2 && groups[1][0] === 2) return 7;
    if (groups[0][0] === 2 && groups[0][1] >= 11) return 8;
    return -1;
  }
  function vpDeck(rnd) { return draw(1, 10, rnd); }
  function vpDraw(deck, hold) { var h = deck.slice(0, 5), k = 5; for (var i = 0; i < 5; i++) if (!hold[i]) h[i] = deck[k++]; return h; }
  function vpPays(h, bet) { var i = vpRank(h); return { i: i, name: i >= 0 ? VP.PAY[i][0] : '', back: i >= 0 ? bet * VP.PAY[i][1] : 0 }; }

  /* ===================== KENO: pick 1-10 of 80, 20 balls drawn ===================== */
  var KENO = { MIN: 10, MAX: 100000, PAY: {
    1: [0, 3.8],
    2: [0, 1, 9],
    3: [0, 0, 3, 38],
    4: [0, 0, 1.5, 7, 100],
    5: [0, 0, 1, 3, 14, 400],
    6: [0, 0, 0, 2, 8, 80, 1500],
    7: [0, 0, 0, 1, 3, 20, 400, 6500],
    8: [0, 0, 0, 0, 3, 13, 85, 1000, 20000],
    9: [0, 0, 0, 0, 2, 6, 40, 250, 3000, 40000],
    10: [2, 0, 0, 0, 0, 3, 24, 140, 1000, 5000, 100000]
  } };
  function kenoDraw(rnd) { var a = []; for (var i = 1; i <= 80; i++) a.push(i); for (i = 0; i < 20; i++) { var j = i + rnd(80 - i), t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, 20); }
  function kenoPays(picks, balls, bet) { var hit = 0; for (var i = 0; i < picks.length; i++) if (balls.indexOf(picks[i]) >= 0) hit++; var x = (KENO.PAY[picks.length] || [])[hit] || 0; return { hits: hit, mult: x, back: Math.floor(bet * x) }; }
  function kenoValid(p) { if (!Array.isArray(p) || p.length < 1 || p.length > 10) return false; var seen = {}; for (var i = 0; i < p.length; i++) { var n = p[i]; if (!(Number.isInteger(n) && n >= 1 && n <= 80) || seen[n]) return false; seen[n] = 1; } return true; }

  /* ===================== HI-LO card streak =====================
     One card shows. Guess whether the next is Higher-or-same or Lower-or-same (Aces high, 2 low), each card from a fresh deck.
     Every right guess multiplies your stake by 0.97 / chance, so each guess returns 97%. Cash out any time. */
  var HILO = { MIN: 10, MAX: 1000000, EDGE: 0.97, MAXSTEPS: 25 };
  function hiloP(r, dir) { return dir === 'hi' ? (15 - r) / 13 : (r - 1) / 13; }   // r 2..14: chance next rank >= r (hi) or <= r (lo)
  function hiloMult(r, dir) { var p = hiloP(r, dir); return p >= 1 ? 1 : Math.floor(HILO.EDGE / p * 100) / 100; }
  function hiloCard(rnd) { var c = rnd(52); return { r: 2 + (c % 13), s: SUITS[c / 13 | 0] }; }
  function hiloOk(prev, next, dir) { return dir === 'hi' ? next.r >= prev.r : next.r <= prev.r; }

  /* ===================== PLINKO =====================
     The chip bounces left or right at every row (50/50), landing in slot = number of right bounces. Multipliers are the
     well-known 8/12/16-row tables; every one returns 98.9-99.2%. */
  var PLINKO = { MIN: 10, MAX: 100000, ROWS: [8, 12, 16], RISK: ['low', 'medium', 'high'], M: {
    8: { low: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6], medium: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13], high: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29] },
    12: { low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10], medium: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33], high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170] },
    16: { low: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16], medium: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110], high: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000] }
  } };
  /* ===================== BINGO =====================
     75 balls, 5x5 cards with a free middle. Forty balls are called; a card pays once, at its first line, and an early line pays more.
     About 45% of cards get there. Returns 92.2% (counted over 400,000 cards). */
  var BINGO = { MIN: 10, MAX: 100000, CALLS: 40, BUY_MS: 15000, BALL_MS: 1150, END_MS: 7000, PAY: [[12, 50], [20, 9], [27, 3], [34, 1.5], [40, 1]] };
  /* The Big Spin (src/show6.js): three contestants, one or two spins each, closest to 100 without going over. The house pair play the book. */
  var SHOW = { MIN: 10, MAX: 1e12, WIN: 2.6, HUNDRED: 1, WHEEL: [100, 45, 75, 10, 60, 30, 85, 50, 5, 70, 35, 95, 20, 65, 40, 80, 15, 55, 90, 25], NAMES: ['Echo', 'Belle', 'Ozzy', 'Nova', 'Jett', 'Ivy'], SECOND: { 11: 11, 12: 12, 13: 13, 14: 13, 15: 14, 16: 15, 17: 16, 18: 17, 19: 18, 20: 19 } };
  /* The Slot Tournament (src/tour6.js): six seats, SPINS free spins each, points only. Everyone draws from the same reels, and spins left over when time runs out are played for you, so each seat has the same one in six chance. */
  var TOUR = { MIN: 10, MAX: 1e12, SEATS: 6, SPINS: 15, JOIN_MS: 12000, PLAY_MS: 45000, END_MS: 9000, GAP: 900, PAY: [3, 1.7, 1], W: [5, 4, 3, 2, 1], THREE: [100, 150, 300, 800, 3000], TWO: [20, 30, 50, 90, 200], NAMES: ['Echo', 'Belle', 'Ozzy', 'Nova', 'Jett', 'Ivy', 'Hex', 'Flo', 'Kit', 'Pip'] };
  /* Darts Duel (src/duel6.js): five darts each, turn by turn, highest total wins. You choose where to aim; the server adds the scatter (SD, in
     board widths from the middle to the outside wire), so no aim is better than a perfect one. A perfect aim returns about 95% against each rival. */
  var DUEL = { MIN: 10, MAX: 1e12, DARTS: 5, SD: 0.09, RIVALS: [{ n: 'Pip', t: 'Rookie', sd: 0.2, pay: 1.15 }, { n: 'Ozzy', t: 'Regular', sd: 0.12, pay: 1.4 }, { n: 'Nova', t: 'Champion', sd: 0.075, pay: 2.6 }], ORD: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], BULL: 0.05, RING: 0.12, T0: 0.57, T1: 0.65, D0: 0.92 };
  function duelPts(x, y) { var r = Math.sqrt(x * x + y * y), n; if (r <= DUEL.BULL) return 50; if (r <= DUEL.RING) return 25; if (r > 1) return 0; n = DUEL.ORD[Math.round(Math.atan2(x, -y) / (Math.PI * 2) * 20 + 20) % 20]; return n * (r >= DUEL.T0 && r <= DUEL.T1 ? 3 : r >= DUEL.D0 ? 2 : 1); }
  function duelDart(x, y, sd, rnd) { var u = (rnd(1000000) + 1) / 1000001, a = rnd(1000000) / 1000000 * Math.PI * 2, m = Math.sqrt(-2 * Math.log(u)) * sd; x = Math.round((x + Math.cos(a) * m) * 1e4) / 1e4; y = Math.round((y + Math.sin(a) * m) * 1e4) / 1e4; return { x: x, y: y, s: duelPts(x, y) }; }
  function duelSum(l) { return l.reduce(function (a, d) { return a + d.s; }, 0); }
  function tourSpin(rnd) { return [0, 1, 2].map(function () { var x = rnd(15), i = 0; while (x >= TOUR.W[i]) x -= TOUR.W[i++]; return i; }); }
  function tourPts(r) { if (r[0] === r[1] && r[1] === r[2]) return TOUR.THREE[r[0]]; var p = r[0] === r[1] || r[0] === r[2] ? r[0] : r[1] === r[2] ? r[1] : -1; return p < 0 ? 5 : TOUR.TWO[p]; }
  function showSpin(rnd) { return SHOW.WHEEL[rnd(20)]; }
  function showTotal(v) { var t = v.reduce(function (a, b) { return a + b; }, 0); return t > 100 ? 0 : t; }
  function showAgain(k, s, done) {
    if (s >= 100) return false; if (k === 0) return s < 70; var best = Math.max.apply(null, done), t = done.filter(function (x) { return x === best; }).length;
    if (k === 1) return s / 5 <= (SHOW.SECOND[best / 5] || 10);
    return s < best || (s === best && best > 0 && (100 - s) / 100 > 1 / (t + 1));
  }
  function showHouse(k, rows, rnd) { var v = [showSpin(rnd)]; if (showAgain(k, v[0], rows.slice(0, k).map(function (r) { return showTotal(r.v); }))) v.push(showSpin(rnd)); return v; }
  function showOff(rows, rnd) { var tot = rows.map(function (r) { return showTotal(r.v); }), best = Math.max.apply(null, tot), left = [0, 1, 2].filter(function (i) { return tot[i] === best; }), off = []; while (left.length > 1) { var o = left.map(function (i) { return [i, showSpin(rnd)]; }), hi = Math.max.apply(null, o.map(function (q) { return q[1]; })); off.push(o); left = o.filter(function (q) { return q[1] === hi; }).map(function (q) { return q[0]; }); } return { off: off, win: left[0] }; }
  function showPay(bet, won, total) { return Math.floor(bet * ((won ? SHOW.WIN : 0) + (total === 100 ? SHOW.HUNDRED : 0)) + 1e-6); }
  function bingoCard(rnd) { var c = []; for (var k = 0; k < 5; k++) { var p = []; for (var i = 1; i <= 15; i++) p.push(k * 15 + i); for (var r = 0; r < 5; r++) { var j = r + rnd(15 - r), x = p[r]; p[r] = p[j]; p[j] = x; c[r * 5 + k] = p[r]; } } c[12] = 0; return c; }
  function bingoBalls(rnd) { var b = []; for (var i = 1; i <= 75; i++) b.push(i); for (i = 74; i > 0; i--) { var j = rnd(i + 1), x = b[i]; b[i] = b[j]; b[j] = x; } return b.slice(0, BINGO.CALLS); }
  var BINGO_LINES = (function () { var L = [], r, k; for (r = 0; r < 5; r++) { var a = [], b = []; for (k = 0; k < 5; k++) { a.push(r * 5 + k); b.push(k * 5 + r); } L.push(a, b); } L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]); return L; })();
  function bingoLine(card, called) { var on = {}; called.forEach(function (n) { on[n] = 1; }); for (var i = 0; i < BINGO_LINES.length; i++) if (BINGO_LINES[i].every(function (q) { return q === 12 || on[card[q]]; })) return BINGO_LINES[i]; return null; }
  function bingoPays(at) { for (var i = 0; i < BINGO.PAY.length; i++) if (at <= BINGO.PAY[i][0]) return BINGO.PAY[i][1]; return 0; }
  /* ===================== THE CLAW =====================
     Pick a toy; the grip holds or slips. Every toy returns 93%, the better ones just slip more often. */
  var CLAW = { MIN: 10, MAX: 100000, TOYS: [['Duck', 2], ['Bear', 4], ['Robot', 10], ['Diamond', 50]], RTP: 0.93 };
  function clawGrab(k, rnd) { var x = CLAW.TOYS[k][1], win = rnd(100000) < Math.round(CLAW.RTP * 100000 / x); return { win: win, mult: win ? x : 0 }; }
  /* ===================== COIN FALLS (coin pusher) =====================
     One coin in, n coins out (each worth your bet), and now and then the gold bar worth 20. Returns 93.2%:
     25% x1 + 11% x2 + 5% x3 + 2.5% x4 + 1.2% x6 + 0.4% x10 + 0.5% bar x20. */
  var PUSHER = { MIN: 10, MAX: 100000, BAR: 20, OUT: [[1, 250], [2, 110], [3, 50], [4, 25], [6, 12], [10, 4], ['bar', 5]] };   // out of 1,000
  function pusherDrop(rnd) { var r = rnd(1000); for (var i = 0; i < PUSHER.OUT.length; i++) { r -= PUSHER.OUT[i][1]; if (r < 0) return PUSHER.OUT[i][0] === 'bar' ? { n: 0, bar: true, mult: PUSHER.BAR } : { n: PUSHER.OUT[i][0], bar: false, mult: PUSHER.OUT[i][0] }; } return { n: 0, bar: false, mult: 0 }; }
  function plinkoDrop(rows, rnd) { var path = [], slot = 0; for (var i = 0; i < rows; i++) { var b = rnd(2); path.push(b); slot += b; } return { path: path, slot: slot }; }

  /* ===================== MONEY WHEEL (Big Six) =====================
     Pay to spin: put chips on a symbol, the wheel picks one of 54 stops. A win pays its number to 1.
     Stops: 1 x24, 2 x15, 5 x7, 10 x4, 20 x2, FELT x1 (40 to 1), STAR x1 (40 to 1). Standard Big Six wheel. */
  var SIX = { MIN: 10, MAX: 1000000, SYMS: ['1', '2', '5', '10', '20', 'felt', 'star'], PAY: { 1: 1, 2: 2, 5: 5, 10: 10, 20: 20, felt: 40, star: 40 }, COUNT: { 1: 24, 2: 15, 5: 7, 10: 4, 20: 2, felt: 1, star: 1 } };
  SIX.STOPS = (function () {
    var big = ['star', '5', '10', '5', '20', '5', '10', '5', 'felt', '5', '10', '5', '20', '5', '10'], other = [], out = [];
    for (var i = 0; i < 15; i++) other.push(big[i], '2');
    var skip = { 4: 1, 9: 1, 14: 1, 19: 1, 24: 1, 29: 1 };
    for (i = 0; i < 30; i++) { out.push(other[i]); if (!skip[i]) out.push('1'); }
    return out;
  })();
  function sixSpin(rnd) { return rnd(54); }

  /* ===================== SCRATCH-OFFS =====================
     Buy a ticket, scratch 9 squares; three matching prize amounts win that amount. The prize is picked first from the
     ticket's odds table, then the card is filled in to show it (with near-misses, never a second winning line). */
  var SCRATCH = { RTP: 0.92, TICKETS: [
    { id: 'lucky', name: 'Lucky Sevens', price: 100, odds: [[100, 1500], [200, 700], [500, 200], [1000, 80], [5000, 12], [25000, 2]] },
    { id: 'gold', name: 'Gold Rush', price: 1000, odds: [[1000, 1500], [2000, 700], [5000, 220], [10000, 80], [50000, 10], [250000, 1.5]] },
    { id: 'diamond', name: 'Diamond Deluxe', price: 10000, odds: [[10000, 1500], [20000, 700], [50000, 220], [100000, 80], [500000, 10], [5000000, 1]] }
  ] };
  SCRATCH.TICKETS.forEach(function (t) { var w = 0, ev = 0; t.odds.forEach(function (o) { w += o[1]; ev += o[0] * o[1]; }); t.odds.unshift([0, Math.round(ev / (SCRATCH.RTP * t.price) - w)]); t.odds.forEach(function (o) { o[1] = Math.round(o[1] * 2); }); });
  SCRATCH.BY = {}; SCRATCH.TICKETS.forEach(function (t) { SCRATCH.BY[t.id] = t; });
  function scratchBuy(t, rnd) {
    var tot = 0, i; for (i = 0; i < t.odds.length; i++) tot += t.odds[i][1];
    var x = rnd(tot), prize = 0; for (i = 0; i < t.odds.length; i++) { if (x < t.odds[i][1]) { prize = t.odds[i][0]; break; } x -= t.odds[i][1]; }
    var vals = t.odds.map(function (o) { return o[0]; }).filter(function (v) { return v > 0; }), cells = [], n = {};
    if (prize) { for (i = 0; i < 3; i++) cells.push(prize); n[prize] = 3; }
    while (cells.length < 9) { var v = vals[rnd(vals.length)]; if (v === prize || (n[v] || 0) >= 2) continue; n[v] = (n[v] || 0) + 1; cells.push(v); }
    for (i = 8; i > 0; i--) { var j = rnd(i + 1), tt = cells[i]; cells[i] = cells[j]; cells[j] = tt; }
    return { prize: prize, cells: cells };
  }

  /* ===================== CRASH =====================
     A multiplier climbs from 1.00x; cash out before it crashes. Crash point = 0.99 / (1 - u), floored to 2 decimals, so
     cashing out at any target x pays x with chance 0.99 / x (99% return). The point is fixed before bets close. */
  var CRASH = { MIN: 10, MAX: 1000000, BET_MS: 8000, GROW: 0.00009, MAXX: 10000 };
  function crashPoint(rnd) { var u = rnd(1e9) / 1e9; var x = Math.floor(0.99 / (1 - u) * 100) / 100; return Math.max(1, Math.min(CRASH.MAXX, x)); }
  function crashAt(ms) { return Math.floor(Math.exp(CRASH.GROW * Math.max(0, ms)) * 100) / 100; }   // multiplier after ms
  function crashMs(x) { return Math.log(x) / CRASH.GROW; }   // ms until the multiplier reaches x


  /* ===================== 5-REEL VIDEO SLOTS (20 lines) + MEGAPOT =====================
     Five reels, three rows, 20 fixed lines paid left to right. W (wild) stands in for any symbol except B (bonus) and 7.
     Three or more B anywhere pay the total bet x2 / x10 / x50 and start 8 / 12 / 20 free spins (same bet, can retrigger, max 50).
     Five 7s on a line win the MEGAPOT (the full pot at a total bet of 1,000 or more, a share of it below that).
     Every spin adds 1% of the bet to the pot. The machines share the math; themes only change the art. */
  var VS = { BETS: [20, 50, 100, 200, 500, 1000, 2500, 10000, 50000], SEED: 250000, CUT: 0.01, FULL: 1000, MAXFREE: 50,
    SYMS: ['10', 'J', 'Q', 'K', 'A', 'H4', 'H3', 'H2', 'H1', 'W', 'B', '7'],
    PAY: { '10': [20, 62, 200], J: [20, 62, 200], Q: [22, 78, 280], K: [34, 100, 400], A: [34, 100, 400], H4: [40, 156, 600], H3: [62, 200, 800], H2: [80, 325, 1250], H1: [100, 400, 2000], W: [100, 400, 2000], '7': [200, 800, 0] },
    SCAT: { 3: [2, 8], 4: [10, 12], 5: [50, 20] },   // [x total bet, free spins]
    LINES: [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[0,2,2,2,0]] };
  VS.REELS = [0, 1, 2, 3, 4].map(function (i) {
    var n = { '10': 9, J: 9, Q: 8, K: 7, A: 7, H4: 5, H3: 4, H2: 4, H1: 3, W: (i >= 1 && i <= 3) ? 2 : 0, B: 2, '7': 3 }, strip = [], k;
    for (k in n) for (var j = 0; j < n[k]; j++) strip.push(k);
    var seed = 7 + i * 13; for (var a = strip.length - 1; a > 0; a--) { seed = (seed * 9301 + 49297) % 233280; var b = Math.floor(seed / 233280 * (a + 1)), t = strip[a]; strip[a] = strip[b]; strip[b] = t; }
    return strip;
  });
  function vsSpin(rnd) { var stops = [], grid = []; for (var i = 0; i < 5; i++) { var R = VS.REELS[i], s = rnd(R.length); stops.push(s); grid.push([R[s], R[(s + 1) % R.length], R[(s + 2) % R.length]]); } return { stops: stops, grid: grid }; }
  function vsEval(grid) {
    var out = [], tot = 0, mega = false;
    for (var li = 0; li < VS.LINES.length; li++) {
      var L = VS.LINES[li], seq = L.map(function (r, i) { return grid[i][r]; }), best = null;
      var cands = {}; for (var i = 0; i < 5; i++) if (seq[i] !== 'W') { cands[seq[i]] = 1; break; } cands.W = 1;
      for (var sym in cands) {
        if (sym === 'B') continue;
        var n = 0; for (i = 0; i < 5; i++) { var c = seq[i]; if (c === sym || (c === 'W' && sym !== '7')) n++; else break; }
        if (n < 3) continue;
        if (sym === '7' && n === 5) { mega = true; best = { i: li, sym: '7', n: 5, pay: 0, mega: true }; break; }
        var p = VS.PAY[sym][n - 3]; if (!best || p > best.pay) best = { i: li, sym: sym, n: n, pay: p };
      }
      if (best) { out.push(best); tot += best.pay; }
    }
    var sc = 0; for (var r = 0; r < 5; r++) for (var w = 0; w < 3; w++) if (grid[r][w] === 'B') sc++;
    var S = VS.SCAT[Math.min(5, sc)] || null;
    return { lines: out, line: tot, scat: sc, scatPay: S ? S[0] : 0, free: S ? S[1] : 0, mega: mega };
  }
  function vsMegaShare(bet) { return Math.min(1, bet / VS.FULL); }
  function vsPlay(bet, rnd) {
    var lineBet = bet / 20, spins = [], back = 0, freeLeft = 0, megaHit = false, total = 0;
    function one(free) { var s = vsSpin(rnd), e = vsEval(s.grid), win = Math.floor(e.line * lineBet + e.scatPay * bet); back += win; if (e.mega) megaHit = true;
      spins.push({ grid: s.grid, stops: s.stops, lines: e.lines, scat: e.scat, win: win, free: free, add: e.free }); if (e.free) freeLeft = Math.min(VS.MAXFREE - total, freeLeft + e.free); }
    one(false);
    while (freeLeft > 0 && total < VS.MAXFREE) { freeLeft--; total++; one(true); }
    return { spins: spins, back: back, mega: megaHit };
  }

  /* ---------- horse racing: one shared race for the whole casino ---------- */
  var RACE = { N: 6, RTP: 0.93, FLOOR: 0.04, MIN: 10, MAX: 1e9, BET_MS: 30000, END_MS: 9000, PTS: 24,
    NAMES: ['Velvet Thunder', 'Lucky Lantern', 'Midnight Ledger', 'Copper Comet', 'Silk Road Sally', 'River Card', 'Blue Chip Bandit', 'Neon Mustang',
      "Dealer's Choice", 'Golden Gamble', 'High Card Harry', 'Snake Eyes', 'Felt Express', 'Royal Rush', 'All-In Annie', 'Big Blind Betty',
      'Wild Card Willow', 'Jackpot Jim', 'Double Down Dan', 'Stardust Sprint', 'Paper Moon', 'Ruby Rail', 'Quicksilver Queen', 'Last Call Lou'],
    SILKS: ['#d8343f', '#2f6fe0', '#f2c230', '#27a35a', '#9b4fd8', '#f07a22'] };
  function raceU(rnd) { return (rnd(1000000) + 0.5) / 1000000; }
  function raceField(rnd) {
    var pool = RACE.NAMES.slice(), out = [], s = [], tot = 0;
    for (var i = 0; i < RACE.N; i++) { var j = rnd(pool.length); out.push({ name: pool.splice(j, 1)[0], silk: RACE.SILKS[i] });
      var g = Math.sqrt(-2 * Math.log(raceU(rnd))) * Math.cos(2 * Math.PI * raceU(rnd)); s.push(Math.exp(g * 0.6)); tot += s[i]; }
    var free = 1 - RACE.FLOOR * RACE.N;
    for (i = 0; i < RACE.N; i++) { var p = RACE.FLOOR + free * s[i] / tot; out[i].p = p; out[i].odds = Math.max(1.1, Math.floor(RACE.RTP / p * 10) / 10); }
    return out;
  }
  function racePick(ws, rnd) { var t = 0, i; for (i = 0; i < ws.length; i++) t += ws[i]; var u = raceU(rnd) * t; for (i = 0; i < ws.length; i++) { u -= ws[i]; if (u <= 0) return i; } return ws.length - 1; }
  function raceRun(field, rnd) {
    var left = field.map(function (h, i) { return i; }), order = [];
    while (left.length) { var k = racePick(left.map(function (i) { return field[i].p; }), rnd); order.push(left.splice(k, 1)[0]); }
    var fin = [], t = 16000 + rnd(2000);
    order.forEach(function (h, r) { if (r) t += 120 + rnd(r === 1 ? 500 : 900); fin[h] = t; });
    var plan = field.map(function (h, i) {
      var inc = [], tot = 0, style = rnd(3);   // 0 = front runner, 1 = even, 2 = closer
      for (var k = 0; k < RACE.PTS; k++) { var f = k / RACE.PTS, base = style === 0 ? 1.25 - f * 0.5 : style === 2 ? 0.75 + f * 0.5 : 1; var v = base * (0.7 + raceU(rnd) * 0.6); inc.push(v); tot += v; }
      var pts = [0], c = 0; for (k = 0; k < RACE.PTS; k++) { c += inc[k] / tot; pts.push(k === RACE.PTS - 1 ? 1 : c); }
      return { fin: fin[i], pts: pts.map(function (x) { return Math.round(x * 10000) / 10000; }) };
    });
    return { order: order, plan: plan, ms: Math.max.apply(null, fin) };
  }
  function raceAt(plan, ms) {
    if (ms <= 0) return 0; if (ms >= plan.fin) return 1 + (ms - plan.fin) / plan.fin * 0.15;
    var x = ms / plan.fin * RACE.PTS, k = Math.floor(x), f = x - k; return plan.pts[k] + (plan.pts[k + 1] - plan.pts[k]) * f;
  }
  function raceSettle(bets, field, order) { var back = 0; for (var h in bets) if (+h === order[0]) back += Math.floor(bets[h] * field[h].odds); return back; }

  var api = { SUITS: SUITS, draw: draw, clampBet: clampBet,
    BAC: BAC, bacVal: bacVal, bacTotal: bacTotal, bankerDraws: bankerDraws, bacDeal: bacDeal, bacSettle: bacSettle,
    SICBO: SICBO, sbValid: sbValid, sbWins: sbWins, sbRoll: sbRoll, sbSettle: sbSettle,
    VP: VP, vpRank: vpRank, vpDeck: vpDeck, vpDraw: vpDraw, vpPays: vpPays,
    KENO: KENO, kenoDraw: kenoDraw, kenoPays: kenoPays, kenoValid: kenoValid,
    HILO: HILO, hiloP: hiloP, hiloMult: hiloMult, hiloCard: hiloCard, hiloOk: hiloOk,
    DUEL: DUEL, duelPts: duelPts, duelDart: duelDart, duelSum: duelSum, TOUR: TOUR, tourSpin: tourSpin, tourPts: tourPts, SHOW: SHOW, showSpin: showSpin, showTotal: showTotal, showAgain: showAgain, showHouse: showHouse, showOff: showOff, showPay: showPay,
    BINGO: BINGO, bingoCard: bingoCard, bingoBalls: bingoBalls, bingoLine: bingoLine, bingoPays: bingoPays, CLAW: CLAW, clawGrab: clawGrab, PUSHER: PUSHER, pusherDrop: pusherDrop, PLINKO: PLINKO, plinkoDrop: plinkoDrop,
    SIX: SIX, sixSpin: sixSpin,
    SCRATCH: SCRATCH, scratchBuy: scratchBuy,
    CRASH: CRASH, crashPoint: crashPoint, crashAt: crashAt, crashMs: crashMs,
    VS: VS, vsSpin: vsSpin, vsEval: vsEval, vsPlay: vsPlay, vsMegaShare: vsMegaShare,
    RACE: RACE, raceField: raceField, raceRun: raceRun, raceAt: raceAt, raceSettle: raceSettle };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_GAMES = api;
})(this);

},
"server/lounge.js": function(module, exports, require, __dirname){
//
const crypto = require('crypto');
const CH = require("src/chess.js");
const CFG = require("src/lounge-config.js");
const { explicitName } = (() => { try { return require("server/names.js"); } catch (e) { return {}; } })();

const DAY = 86400000;
const dayNo = t => Math.floor(t / DAY);
const weekNo = t => Math.floor((t - 4 * DAY) / (7 * DAY));   // weeks start Monday (UTC)
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const TC_SCALE = +process.env.CHESS_TC_SCALE || 1;   // tests only: shrink the clocks
const TC = id => { const t = CFG.TIME_CONTROLS.find(x => x.id === id); return t && TC_SCALE !== 1 && t.baseSec ? Object.assign({}, t, { baseSec: t.baseSec * TC_SCALE }) : t; };
const isInt = n => typeof n === 'number' && Number.isInteger(n);

module.exports = function lounge({ io, store, withP, sameDevice, isAdmin, addXP, onlineP, lookOf, ready }) {
  const N = Math.max(3, Math.min(5, +process.env.CHESS_BOARDS || CFG.CHESS_BOARDS_COUNT));
  const ABANDON_MS = +process.env.CHESS_ABANDON_MS || CFG.CHESS_UNTIMED_ABANDON_MIN * 60000;
  const GRACE_MS = +process.env.CHESS_GRACE_MS || CFG.CHESS_ABANDON_GRACE_SEC * 1000;
  const ABORT_MS = +process.env.CHESS_ABORT_MS || CFG.CHESS_MOVE1_ABORT_SEC * 1000;
  const TIP_AGE = process.env.TIP_MIN_AGE_MS != null ? +process.env.TIP_MIN_AGE_MS : DAY;
  const TIP_HANDS = process.env.TIP_MIN_HANDS != null ? +process.env.TIP_MIN_HANDS : 25;
  const BOT_DELAY = process.env.CHESS_BOT_MS != null ? +process.env.CHESS_BOT_MS : 700;
  const log = (...a) => { if (!process.env.QUIET_LOUNGE) console.log('[lounge]', ...a); };

  /* ======================================================= chess ======================================================= */
  const boards = [];
  for (let i = 0; i < N; i++) boards.push(fresh(i + 1));
  function fresh(id) {
    const theme = CFG.BOARD_THEME_ORDER[(id - 1) % 5], vip = id === 5;
    return { id, theme, vip, seats: { w: null, b: null }, setup: { tc: CFG.CHESS_DEFAULT_TIME, wager: 0, rated: true, rev: 1 }, ready: { w: false, b: false },
      phase: 'open', g: CH.newGame(), clock: null, turnAt: 0, firstAt: 0, abortAt: 0, pot: 0, stakes: null, spec: [], settled: false, result: null,
      drawOffer: null, drawAt: { w: 0, b: 0 }, abandon: null, rev: 0, streak: null, q: Promise.resolve(), botT: null, away: {}, emote: null };
  }
  const maxWager = bd => bd.vip ? CFG.CHESS_MAX_WAGER_VIP : CFG.CHESS_MAX_WAGER_STANDARD;
  function bq(bd, fn) { const job = bd.q.then(fn); bd.q = job.catch(() => {}); return job; }
  const colorOfPid = (bd, pid) => bd.seats.w && bd.seats.w.pid === pid ? 'w' : bd.seats.b && bd.seats.b.pid === pid ? 'b' : null;
  const plies = bd => bd.g.hist.length;
  function specOpen(bd, t) {
    if (bd.seats.w && bd.seats.w.bot || bd.seats.b && bd.seats.b.bot) return false;
    if (bd.phase === 'setup') return true;
    if (bd.phase !== 'active') return false;
    if (plies(bd) >= CFG.CHESS_SPEC_LOCK_MOVE * 2 - 1) return false;
    if (!TC(bd.setup.tc).baseSec && bd.firstAt && t - bd.firstAt > CFG.CHESS_SPEC_LOCK_UNTIMED_SEC * 1000) return false;
    return true;
  }
  function clockNow(bd, t) {
    if (!bd.clock) return null;
    const c = { w: bd.clock.w, b: bd.clock.b, run: bd.clock.run };
    if (c.run && bd.phase === 'active') c[c.run] = Math.max(0, c[c.run] - (t - bd.turnAt));
    return c;
  }
  function pub(bd) {
    const t = Date.now(), od = CH.poolOdds(bd.spec), last = bd.g.hist[bd.g.hist.length - 1];
    const seat = s => s && { pid: s.bot ? null : s.pid, name: s.name, elo: s.elo, bot: !!s.bot, level: s.level || null, look: s.bot ? null : (lookOf && lookOf(s.pid)) || null, away: !!bd.away[s.pid] };
    return { id: bd.id, theme: bd.theme, vip: bd.vip, phase: bd.phase, seats: { w: seat(bd.seats.w), b: seat(bd.seats.b) }, setup: bd.setup, ready: bd.ready,
      fen: CH.toFEN(bd.g.s), moves: bd.g.hist.map(h => [h.from, h.to, h.san]), last: last ? [last.from, last.to] : null, check: CH.inCheck(bd.g.s) ? bd.g.s.turn : null,
      clock: clockNow(bd, t), now: t, pot: bd.pot, abortAt: bd.abortAt || 0, drawOffer: bd.drawOffer, abandon: bd.abandon, result: bd.result, streak: bd.streak,
      spec: { open: specOpen(bd, t), pools: od.pools, total: od.total, count: bd.spec.length, x: od.x, lockAt: !TC(bd.setup.tc).baseSec && bd.firstAt ? bd.firstAt + CFG.CHESS_SPEC_LOCK_UNTIMED_SEC * 1000 : 0 },
      rev: bd.rev, emote: bd.emote };
  }
  function send(bd) { bd.rev++; io.to('lounge').emit('chess.state', pub(bd)); }
  const toPid = (pid, ev, d) => { if (pid) io.to('p:' + pid).emit(ev, d); };

  let journalT = null;
  function journal() {
    clearTimeout(journalT);
    journalT = setTimeout(() => {
      const J = {}; for (const bd of boards) { const e = []; if (bd.stakes) for (const c of ['w', 'b']) if (bd.stakes[c]) e.push([bd.stakes[c].pid, bd.stakes[c].amt]); for (const s of bd.spec) e.push([s.pid, s.amount]); for (const o of bd.owed || []) e.push([o[0], o[1]]); if (e.length) J[bd.id] = e; }
      store.kvSet('lounge.escrow', J).catch(e => console.error('lounge journal', e));
    }, 50);
  }
  async function journalNow() { clearTimeout(journalT); const J = {}; for (const bd of boards) { const e = []; if (bd.stakes) for (const c of ['w', 'b']) if (bd.stakes[c]) e.push([bd.stakes[c].pid, bd.stakes[c].amt]); for (const s of bd.spec) e.push([s.pid, s.amount]); for (const o of bd.owed || []) e.push([o[0], o[1]]); if (e.length) J[bd.id] = e; } await store.kvSet('lounge.escrow', J); }
  const booted = (async () => {
    await ready;
    const J = (await store.kvGet('lounge.escrow')) || {};
    let n = 0, chips = 0;
    for (const id of Object.keys(J)) for (const [pid, amt] of J[id]) { if (amt > 0 && await withP(pid, () => store.add(pid, amt)) != null) { n++; chips += amt; } }
    await store.kvSet('lounge.escrow', {});
    if (n) log('restart recovery: refunded ' + n + ' open chess stakes / side bets (' + fmt(chips) + ' chips)');
  })().catch(e => console.error('lounge boot', e));

  async function seatOf(pid) {
    const p = await store.get(pid); if (!p) return null; const c = ((p.stats || {}).chess) || {};
    return { pid, name: p.name, elo: c.elo || CFG.CHESS_ELO_START, games: c.games || 0 };
  }
  function resetToOpen(bd) {
    const keepStreak = bd.streak, keepSeats = bd.seats;
    Object.assign(bd, fresh(bd.id), { streak: keepStreak, q: bd.q, seats: keepSeats, rev: bd.rev });
    bd.phase = (bd.seats.w || bd.seats.b) ? 'setup' : 'open';
  }
  async function refundSpec(bd, why) {
    const list = bd.spec; bd.spec = [];
    for (const s of list) { const bank = await withP(s.pid, () => store.add(s.pid, s.amount)); toPid(s.pid, 'comp.bank', { bank, note: 'Side bet refunded (' + fmt(s.amount) + ' chips)' + (why ? ': ' + why : '') + '.' }); }
    journal();
  }

  async function tryStart(bd) {
    const W = bd.seats.w, B = bd.seats.b; if (!W || !B || !bd.ready.w || !bd.ready.b || bd.phase !== 'setup') return null;
    const amt = bd.setup.wager | 0, bot = W.bot || B.bot;
    if (amt > 0) {
      if (bot) return 'Bot games are free play.';
      const pw = await store.get(W.pid), pb = await store.get(B.pid);
      if (!pw || !pb) return 'A player left.';
      const short = [pw, pb].filter(p => p.bank < amt).map(p => p.name);
      if (short.length) { bd.ready = { w: false, b: false }; return short.join(' and ') + (short.length > 1 ? ' don’t' : ' doesn’t') + ' have ' + fmt(amt) + ' chips in the bank.'; }
      const sd = sameDevice ? await sameDevice(W.pid, B.pid) : null;
      if (sd && sd.strong) { bd.ready = { w: false, b: false }; return 'Wagered games need two different devices. Play this one for free.'; }
      const day = dayNo(Date.now()), key = [W.pid, B.pid].sort().join('|'), used = (pairDay.d === day ? pairDay.m.get(key) : 0) || 0;
      if (used + amt > CFG.CHESS_DAILY_SAME_PAIR_CAP) { bd.ready = { w: false, b: false }; return 'You two have wagered ' + fmt(used) + ' today. The daily limit for the same two players is ' + fmt(CFG.CHESS_DAILY_SAME_PAIR_CAP) + '.'; }
      if (pairDay.d !== day) { pairDay.d = day; pairDay.m = new Map(); } pairDay.m.set(key, used + amt);
      const unreserve = () => { if (pairDay.d === day) pairDay.m.set(key, Math.max(0, (pairDay.m.get(key) || 0) - amt)); };
      const a = await withP(W.pid, () => store.add(W.pid, -amt));
      if (a == null) { unreserve(); bd.ready = { w: false, b: false }; return W.name + ' doesn’t have enough chips.'; }
      const b = await withP(B.pid, () => store.add(B.pid, -amt));
      if (b == null) { unreserve(); const back = await withP(W.pid, () => store.add(W.pid, amt)); toPid(W.pid, 'comp.bank', { bank: back }); bd.ready = { w: false, b: false }; return B.name + ' doesn’t have enough chips.'; }
      bd.stakes = { w: { pid: W.pid, amt }, b: { pid: B.pid, amt } }; bd.pot = amt * 2;
      toPid(W.pid, 'comp.bank', { bank: a }); toPid(B.pid, 'comp.bank', { bank: b });
      await journalNow();
    } else { bd.stakes = null; bd.pot = 0; }
    const tc = TC(bd.setup.tc);
    bd.phase = 'active'; bd.settled = false; bd.result = null; bd.g = CH.newGame(); bd.drawOffer = null; bd.abandon = null;
    bd.clock = tc.baseSec ? { w: tc.baseSec * 1000, b: tc.baseSec * 1000, run: null } : null;
    bd.turnAt = Date.now(); bd.firstAt = 0; bd.abortAt = bot ? 0 : Date.now() + ABORT_MS;
    log('board ' + bd.id + ' started: ' + W.name + ' v ' + B.name + ' · ' + tc.label + ' · ' + fmt(bd.pot) + ' pot');
    botTurn(bd);
    return null;
  }
  const pairDay = { d: -1, m: new Map() }, sitting = new Map(), recvPend = new Map();
  const unpend = (pid, n) => { const v = (recvPend.get(pid) || 0) - n; if (v > 0) recvPend.set(pid, v); else recvPend.delete(pid); };

  async function settle(bd, result, reason) {
    if (bd.settled || bd.phase !== 'active') return;
    bd.settled = true; bd.phase = 'over'; clearTimeout(bd.botT);
    const t = Date.now(), W = bd.seats.w, B = bd.seats.b, st = bd.stakes, amt = st ? st.w.amt : 0, xfer = { w: 0, b: 0 };
    if (bd.clock) { const c = clockNow(bd, t); bd.clock = { w: c.w, b: c.b, run: null }; }
    const pay = st ? (result === 'w' ? { w: bd.pot, b: 0 } : result === 'b' ? { w: 0, b: bd.pot } : { w: amt, b: amt }) : null;
    const tickets = bd.spec; bd.spec = [];
    const out = CH.poolPay(tickets, result === 'refund' ? 'refund' : result);
    const won = result !== 'refund' && tickets.some(x => x.side === result);
    const owed = [];
    if (st) for (const c of ['w', 'b']) { xfer[c] = pay[c] - amt; if (pay[c]) owed.push([st[c].pid, pay[c]]); }
    tickets.forEach((s, i) => { if (out[i]) owed.push([s.pid, out[i]]); });
    bd.stakes = null; bd.owed = owed;
    await journalNow();
    const paid = async (pid, n) => { const bank = await withP(pid, () => store.add(pid, n)); const k = bd.owed.findIndex(e => e[0] === pid && e[1] === n); if (k >= 0) bd.owed.splice(k, 1); journal(); return bank; };
    if (st) for (const c of ['w', 'b']) if (pay[c]) { const bank = await paid(st[c].pid, pay[c]); toPid(st[c].pid, 'comp.bank', { bank }); }
    for (let i = 0; i < tickets.length; i++) {
      const s = tickets[i], p = out[i]; if (!p) { toPid(s.pid, 'chess.note', { text: 'Your side bet on board ' + bd.id + ' lost. Better luck next match!' }); continue; }
      const bank = await paid(s.pid, p);
      toPid(s.pid, 'comp.bank', { bank, note: won ? (p > s.amount ? 'Side bet won: +' + fmt(p - s.amount) + ' chips on board ' + bd.id + '!' : 'Side bet paid back ' + fmt(p) + ' chips.') : 'Nobody picked that result, so your ' + fmt(s.amount) + ' chips came back.' });
    }
    await journalNow();
    const human = W && B && !W.bot && !B.bot, elo = { w: 0, b: 0 };
    if (human && result !== 'refund') {
      const sc = result === 'w' ? 1 : result === 'b' ? 0 : 0.5;
      if (bd.setup.rated) { elo.w = CH.elo(W.elo, B.elo, sc, W.games); elo.b = CH.elo(B.elo, W.elo, 1 - sc, B.games); }
      for (const c of ['w', 'b']) {
        const S = bd.seats[c], O = bd.seats[c === 'w' ? 'b' : 'w'], mine = c === 'w' ? sc : 1 - sc;
        await withP(S.pid, async () => {
          const p = await store.get(S.pid); if (!p) return; const ch = Object.assign({ elo: CFG.CHESS_ELO_START, games: 0, w: 0, l: 0, d: 0, log: [] }, (p.stats || {}).chess || {});
          if (bd.setup.rated) { ch.elo = Math.max(100, ch.elo + elo[c]); ch.games++; }
          if (mine === 1) ch.w++; else if (mine === 0) ch.l++; else ch.d++;
          ch.log = [{ t, vs: O.name, r: mine === 1 ? 'W' : mine === 0 ? 'L' : 'D', why: reason, tc: bd.setup.tc, chips: xfer[c], elo: elo[c] }].concat(ch.log || []).slice(0, 50);
          await store.stat(S.pid, { chess: ch }); S.elo = ch.elo; S.games = ch.games;
        });
        if (bd.setup.rated && addXP) addXP(S.pid, CFG.CHESS_RATED_XP, true, 'chess');
      }
      if (result === 'w' || result === 'b') {
        const wp = bd.seats[result];
        if (amt > 0) bd.streak = bd.streak && bd.streak.pid === wp.pid ? { pid: wp.pid, name: wp.name, n: bd.streak.n + 1 } : { pid: wp.pid, name: wp.name, n: 1 };
      }
      saveTop();
    }
    const tags = { Event: 'FELT Chess Lounge', Site: 'FELT Casino', Date: new Date(t).toISOString().slice(0, 10).replace(/-/g, '.'), White: W ? W.name : '?', Black: B ? B.name : '?', TimeControl: TC(bd.setup.tc).baseSec ? TC(bd.setup.tc).baseSec + '+' + TC(bd.setup.tc).incSec : '-', Result: result === 'w' ? '1-0' : result === 'b' ? '0-1' : result === 'd' ? '1/2-1/2' : '*' };
    bd.result = { result, reason, pot: amt * 2, xfer, elo, pgn: CH.pgn(bd.g, tags), at: t };
    bd.drawOffer = null; bd.abandon = null; bd.ready = { w: false, b: false };
    log('board ' + bd.id + ' over: ' + result + ' (' + reason + ')');
    send(bd);
  }

  function botTurn(bd) {
    clearTimeout(bd.botT);
    if (bd.phase !== 'active' || bd.g.over) return;
    const S = bd.seats[bd.g.s.turn]; if (!S || !S.bot) return;
    bd.botT = setTimeout(() => bq(bd, async () => {
      if (bd.phase !== 'active') return; const S2 = bd.seats[bd.g.s.turn]; if (!S2 || !S2.bot) return;
      const m = CH.botMove(bd.g, S2.level); if (!m) return;
      await doMove(bd, bd.g.s.turn, m.from, m.to, m.promo);
    }).catch(e => console.error('bot', e)), BOT_DELAY + Math.random() * BOT_DELAY);
  }
  async function doMove(bd, c, from, to, promo) {
    const t = Date.now(), tc = TC(bd.setup.tc);
    if (bd.clock && bd.clock.run) {
      const used = Math.max(0, t - bd.turnAt - CFG.CHESS_LAG_MS);
      if (bd.clock[c] - used <= 0) { await flag(bd, c); return { error: 'Time’s up.' }; }
    }
    const r = CH.play(bd.g, from, to, promo); if (r.error) return r;
    const n = plies(bd);
    if (bd.clock) {
      if (bd.clock.run) bd.clock[c] = Math.max(0, bd.clock[c] - Math.max(0, t - bd.turnAt - CFG.CHESS_LAG_MS)) + tc.incSec * 1000;
      if (n >= 2) bd.clock.run = bd.g.s.turn;   // clocks start once both players have moved
    }
    if (n === 1) bd.firstAt = t;
    bd.abortAt = n === 1 && !bd.seats.b.bot ? t + ABORT_MS : 0;
    bd.turnAt = t; bd.drawOffer = null; bd.abandon = null;
    if (bd.g.over) { await settle(bd, bd.g.over.result, bd.g.over.reason); return { ok: true, san: r.san }; }
    send(bd); botTurn(bd);
    return { ok: true, san: r.san };
  }
  async function flag(bd, c) {
    const o = c === 'w' ? 'b' : 'w';
    if (CH.canMate(bd.g.s, o)) await settle(bd, o, 'timeout'); else await settle(bd, 'd', 'timeout-insufficient');
  }
  setInterval(() => {
    const t = Date.now();
    for (const bd of boards) {
      if (bd.phase === 'active') {
        if (bd.abortAt && t > bd.abortAt) { bq(bd, () => bd.phase === 'active' && bd.abortAt && Date.now() > bd.abortAt ? settle(bd, 'refund', 'aborted') : null); continue; }
        if (bd.clock && bd.clock.run) { const c = bd.clock.run; if (bd.clock[c] - (t - bd.turnAt) < -CFG.CHESS_LAG_MS) bq(bd, () => { if (bd.phase === 'active' && bd.clock && bd.clock.run === c && bd.clock[c] - (Date.now() - bd.turnAt) < -CFG.CHESS_LAG_MS) return flag(bd, c); }); }
        if (bd.abandon && t > bd.abandon.until) bq(bd, () => { if (bd.phase === 'active' && bd.abandon && Date.now() > bd.abandon.until) return settle(bd, bd.abandon.by, 'abandoned'); });
      } else if (bd.phase === 'setup' || bd.phase === 'over') {
        for (const c of ['w', 'b']) { const S = bd.seats[c]; if (S && !S.bot && bd.away[S.pid] && t - bd.away[S.pid] > 180000) bq(bd, () => leaveSeat(bd, c, 'left')); }
      }
    }
  }, 200).unref();
  async function leaveSeat(bd, c) {
    if (bd.phase === 'active') return;
    const S = bd.seats[c]; if (!S) return; bd.seats[c] = null; delete bd.away[S.pid];
    const o = c === 'w' ? 'b' : 'w'; if (bd.seats[o] && bd.seats[o].bot) bd.seats[o] = null;
    if (bd.spec.length) await refundSpec(bd, 'the match didn’t start');
    resetToOpen(bd); bd.ready = { w: false, b: false }; send(bd);
  }

  /* ================================================== Give Me Money Please ================================================== */
  const cards = new Map();   // id -> card
  let week = { w: weekNo(Date.now()), total: 0, given: {} };
  const saveCards = (() => { let t = null; return () => { clearTimeout(t); t = setTimeout(() => { store.kvSet('beg.cards', [...cards.values()].map(c => Object.assign({}, c, { laughs: [...c.laughs], hearts: [...c.hearts], reports: [...c.reports] }))).catch(e => console.error('beg save', e)); store.kvSet('beg.week', week).catch(() => {}); }, 300); }; })();
  booted.then(async () => {
    const list = (await store.kvGet('beg.cards')) || [];
    for (const c of list) cards.set(c.id, Object.assign({}, c, { laughs: new Set(c.laughs || []), hearts: new Set(c.hearts || []), reports: new Set(c.reports || []) }));
    const wk = await store.kvGet('beg.week'); if (wk && wk.w === weekNo(Date.now())) week = wk;
    const top = await store.kvGet('chess.top'); if (Array.isArray(top)) chessTop = top;
  }).catch(e => console.error('beg boot', e));
  const TTL = CFG.BEG_CARD_TTL_HOURS * 3600e3;
  function cardPub(c, t) {
    return { id: c.id, pid: c.pid, name: c.name, msg: c.msg, tag: c.tag, goal: c.goal, raised: c.raised, at: c.at, funded: !!c.fundedAt, fundedAt: c.fundedAt || 0, tips: c.tips || 0,
      laughs: c.laughs.size, hearts: c.hearts.size, exp: c.at + TTL, archived: !!(c.fundedAt && t - c.fundedAt > CFG.BEG_FUNDED_ARCHIVE_MIN * 60000), top: c.top || null };
  }
  function sweep(t) { for (const [id, c] of cards) if (t - c.at > TTL && (!c.fundedAt || t - c.fundedAt > TTL)) cards.delete(id); if (week.w !== weekNo(t)) week = { w: weekNo(t), total: 0, given: {} }; }
  function visible(t, pid) { sweep(t); return [...cards.values()].filter(c => c.reports.size < CFG.BEG_REPORTS_TO_HIDE && !(pid && c.reports.has(pid))); }
  function bigHearts() { return Object.entries(week.given).map(([pid, g]) => ({ pid, name: g.name, n: g.n })).sort((a, b) => b.n - a.n).slice(0, 3); }
  const begSend = c => io.to('lounge').emit('beg.update', { card: c ? cardPub(c, Date.now()) : null, hearts: bigHearts(), week: week.total });
  const BLOCK = /(https?:|www\.|\.(com|net|org|gg|io|me|ly|tv|xyz|co)\b|@\w|\b(discord|venmo|cash\s*app|cashapp|paypal|zelle|snap(chat)?|insta(gram)?|tiktok|telegram|whatsapp|gift\s*card|robux|v-?bucks|bitcoin|btc|crypto|real money|dollars?|usd)\b|\$|[\w.+-]+@[\w-]+\.\w+)/i;
  const PHONE = /(\d[\s().-]?){7,}/;
  function cleanMsg(raw) {
    let s = String(raw == null ? '' : raw).replace(/<[^>]*>/g, ' ').replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return { error: 'Write a short plea first.' };
    if (s.length > CFG.BEG_MAX_MSG_LEN) return { error: 'Keep it to ' + CFG.BEG_MAX_MSG_LEN + ' characters.' };
    if (BLOCK.test(s) || PHONE.test(s)) return { error: 'Please keep plea messages friendly and free of links.' };
    if (explicitName && s.split(/[\s,.!?;:]+/).some(w => w && !/^(whoever|whoa|shoes?|hoes?down|cocktails?|scunthorpe|classes)$/i.test(w) && explicitName(w))) return { error: 'Please keep plea messages friendly and free of links.' };
    return { msg: s };
  }

  /* ================================================== sockets ================================================== */
  const acts = new Map();   // pid|actionId -> result (a double click or a retry gets the first answer, never a second payout)
  function once(pid, aid, fn) {
    if (!aid) return fn();
    const k = pid + '|' + String(aid).slice(0, 64); if (acts.has(k)) return acts.get(k).p;
    const p = Promise.resolve().then(fn); acts.set(k, { p, t: Date.now() });
    if (acts.size > 5000) { const t = Date.now(); for (const [kk, v] of acts) if (t - v.t > 600000) acts.delete(kk); }
    return p;
  }
  let chessTop = [];
  const saveTop = (() => { let tm = null; return () => { clearTimeout(tm); tm = setTimeout(async () => { try {
    const seen = new Set(chessTop.map(x => x.pid)); for (const bd of boards) for (const c of ['w', 'b']) { const S = bd.seats[c]; if (S && !S.bot) seen.add(S.pid); }
    const out = []; for (const pid of seen) { const p = await store.get(pid); const ch = p && (p.stats || {}).chess; if (ch && ch.games) out.push({ pid, name: p.name, elo: ch.elo, w: ch.w || 0, games: ch.games }); }
    chessTop = out.sort((a, b) => b.elo - a.elo).slice(0, 10); await store.kvSet('chess.top', chessTop); io.to('lounge').emit('chess.top', chessTop);
  } catch (e) { console.error('chess top', e); } }, 500); }; })();

  function attach(socket) {
    const fail = (cb, msg) => { if (typeof cb === 'function') cb({ error: msg }); };
    const wrap = fn => async (m, cb) => { try { await booted; await fn(m && typeof m === 'object' ? m : {}, typeof cb === 'function' ? cb : () => {}); } catch (e) { console.error('lounge', e); fail(cb, 'Server problem, try again.'); } };
    const signed = fn => wrap(async (m, cb) => { if (!socket.pid) return cb({ error: 'Sign in first.' }); return fn(m, cb, socket.pid); });
    const boardOf = m => boards.find(b => b.id === (+m.boardId | 0));
    socket.join('lounge');
    const here = () => { for (const bd of boards) if (socket.pid && bd.away[socket.pid] && colorOfPid(bd, socket.pid)) { delete bd.away[socket.pid]; } };
    socket.on('disconnect', () => setTimeout(() => { const pid = socket.pid; if (!pid || (onlineP && (onlineP.get(pid) || 0) > 0)) return; for (const bd of boards) if (colorOfPid(bd, pid)) { bd.away[pid] = Date.now(); send(bd); } }, 0));

    socket.on('chess.list', wrap(async (m, cb) => { here(); cb({ boards: boards.map(pub), top: chessTop, cfg: { n: N } }); }));
    socket.on('chess.get', wrap(async (m, cb) => { const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' }); here(); const mine = socket.pid ? bd.spec.find(s => s.pid === socket.pid) : null; cb({ state: pub(bd), bet: mine ? { side: mine.side, amount: mine.amount } : null }); }));
    socket.on('chess.here', signed(async (m, cb, pid) => { for (const bd of boards) if (bd.abandon && colorOfPid(bd, pid) && colorOfPid(bd, pid) !== bd.abandon.by) { bd.abandon = null; bd.turnAt = Date.now(); send(bd); } here(); cb({ ok: true }); }));

    socket.on('chess.sit', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => {
        if (boards.some(b => b !== bd && colorOfPid(b, pid)) || (sitting.has(pid) && sitting.get(pid) !== bd.id)) return { error: 'You’re already sitting at another board.' };
        if (colorOfPid(bd, pid)) { delete bd.away[pid]; return { ok: true }; }
        if (bd.spec.some(s => s.pid === pid)) return { error: 'You have a side bet on this match, so you can’t play in it.' };
        if (bd.phase === 'active') return { error: 'A match is on. Watch, or wait for the next one.' };
        const free = x => !bd.seats[x] || bd.seats[x].bot;
        let c = (m.color === 'w' || m.color === 'b') && free(m.color) ? m.color : free('w') ? 'w' : free('b') ? 'b' : null;
        if (!c) return { error: 'Both seats are taken.' };
        if (bd.phase === 'over') resetToOpen(bd);
        const was = bd.seats[c]; bd.seats[c] = null;   // challenging a bot: the bot gets up
        sitting.set(pid, bd.id);   // claimed now (before the await) so a second board can't seat this account at the same time
        const S = await seatOf(pid).finally(() => sitting.delete(pid)); if (!S) { bd.seats[c] = was; return { error: 'Sign in first.' }; }
        bd.seats[c] = S; bd.phase = 'setup'; bd.ready = { w: false, b: false }; bd.setup.rev++;
        send(bd); return { ok: true, color: c };
      });
      cb(r);
    }));
    socket.on('chess.leave', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => { const c = colorOfPid(bd, pid); if (!c) return { ok: true }; if (bd.phase === 'active') return { error: 'Resign or finish the game first.' }; await leaveSeat(bd, c); return { ok: true }; });
      cb(r);
    }));
    socket.on('chess.setup', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c) return { error: 'Sit down first.' }; if (bd.phase !== 'setup') return { error: 'The match already started.' };
        const s = Object.assign({}, bd.setup), bot = (bd.seats.w && bd.seats.w.bot) || (bd.seats.b && bd.seats.b.bot);
        if (m.tc != null) { if (!TC(m.tc)) return { error: 'Pick a time limit.' }; s.tc = m.tc; }
        if (m.wager != null) { const w = m.wager; if (!isInt(w) || w < 0 || w > maxWager(bd)) return { error: 'Wagers are whole chips from 0 to ' + fmt(maxWager(bd)) + '.' }; if (w > 0 && w < 10) return { error: 'The smallest wager is 10 chips.' }; if (bot && w > 0) return { error: 'Bot games are free play.' }; s.wager = w; }
        if (m.rated != null) s.rated = !!m.rated && !bot;
        const changed = s.tc !== bd.setup.tc || s.wager !== bd.setup.wager || s.rated !== bd.setup.rated;
        if (changed) { s.rev = bd.setup.rev + 1; bd.setup = s; bd.ready = { w: false, b: false }; send(bd); }   // stakes changed: both must confirm again
        return { ok: true, setup: bd.setup };
      });
      cb(r);
    }));
    socket.on('chess.ready', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c) return { error: 'Sit down first.' }; if (bd.phase !== 'setup') return { error: 'The match already started.' };
        if (m.rev != null && +m.rev !== bd.setup.rev) return { error: 'Stakes updated — tap Lock & Start again to confirm.', setup: bd.setup };
        if (m.ready === false) { bd.ready[c] = false; send(bd); return { ok: true }; }
        if (bd.setup.wager > 0) { const p = await store.get(pid); if (!p || p.bank < bd.setup.wager) return { error: 'You need ' + fmt(bd.setup.wager) + ' chips in your bank for this wager.' }; }
        bd.ready[c] = true; const o = bd.seats[c === 'w' ? 'b' : 'w']; if (o && o.bot) bd.ready[c === 'w' ? 'b' : 'w'] = true;
        const err = await tryStart(bd); send(bd);
        return err ? { error: err } : { ok: true, started: bd.phase === 'active' };
      });
      cb(r);
    }));
    socket.on('chess.bot', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const lv = CFG.BOT_LEVELS.find(l => l.id === m.level); if (!lv) return cb({ error: 'Pick a bot.' });
      const r = await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c) return { error: 'Sit down first.' }; if (bd.phase !== 'setup') return { error: 'Not right now.' };
        const o = c === 'w' ? 'b' : 'w'; if (bd.seats[o] && !bd.seats[o].bot) return { error: 'Someone is already sitting across from you.' };
        bd.seats[o] = { pid: 'bot:' + lv.id, bot: true, level: lv.id, name: 'FELT Bot · ' + lv.label, elo: lv.elo, games: 99 };
        bd.setup = Object.assign({}, bd.setup, { wager: 0, rated: false, rev: bd.setup.rev + 1 }); bd.ready = { w: false, b: false };
        if (bd.spec.length) await refundSpec(bd, 'bot games have no side bets');
        send(bd); return { ok: true };
      });
      cb(r);
    }));
    socket.on('chess.swap', signed(async (m, cb, pid) => {   // trade colours before the start (only while the other seat is empty or a bot)
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => { const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'setup') return { error: 'Not right now.' }; const S = bd.seats.w; bd.seats.w = bd.seats.b; bd.seats.b = S; bd.ready = { w: false, b: false }; bd.setup.rev++; send(bd); return { ok: true }; }));
    }));
    socket.on('chess.move', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await once(pid, m.actionId, () => bq(bd, async () => {
        if (bd.phase !== 'active') return { error: 'No game in progress.' };
        const c = colorOfPid(bd, pid); if (!c) return { error: 'You’re not playing this game.' };
        if (bd.g.s.turn !== c) return { error: 'It’s not your turn.' };
        if (m.ply != null && +m.ply !== plies(bd)) return { error: 'The board moved on — try again.' };
        return doMove(bd, c, String(m.from || ''), String(m.to || ''), m.promo ? String(m.promo).toLowerCase() : null);
      }));
      cb(r);
    }));
    socket.on('chess.resign', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await once(pid, m.actionId, () => bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active') return { error: 'No game to resign.' };
        if (plies(bd) < 2) { await settle(bd, 'refund', 'aborted'); return { ok: true, aborted: true }; }   // before both have moved: cancelled, everyone refunded
        await settle(bd, c === 'w' ? 'b' : 'w', 'resign'); return { ok: true };
      })));
    }));
    socket.on('chess.offerDraw', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active') return { error: 'No game in progress.' };
        const o = bd.seats[c === 'w' ? 'b' : 'w'];
        if (o && o.bot) { if (Math.abs(CH.material(bd.g.s).diff) <= 1 && plies(bd) > 40) { await settle(bd, 'd', 'agreement'); return { ok: true, accepted: true }; } return { error: 'The bot wants to play on.' }; }
        const t = Date.now(); if (t - bd.drawAt[c] < CFG.CHESS_DRAW_OFFER_COOLDOWN_SEC * 1000) return { error: 'You just offered a draw. Give it a few moves.' };
        if (bd.drawOffer === (c === 'w' ? 'b' : 'w')) { await settle(bd, 'd', 'agreement'); return { ok: true, accepted: true }; }
        bd.drawAt[c] = t; bd.drawOffer = c; send(bd); return { ok: true };
      }));
    }));
    socket.on('chess.respondDraw', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active' || !bd.drawOffer || bd.drawOffer === c) return { error: 'No draw offer to answer.' };
        if (m.accept) { await settle(bd, 'd', 'agreement'); return { ok: true }; }
        bd.drawOffer = null; send(bd); return { ok: true };
      }));
    }));
    socket.on('chess.claimAbandon', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await once(pid, m.actionId, () => bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active') return { error: 'No game in progress.' };
        if (bd.clock) return { error: 'On a timed game the clock decides.' };
        if (bd.g.s.turn === c) return { error: 'It’s your move.' };
        if (Date.now() - bd.turnAt < ABANDON_MS) return { error: 'You can claim after ' + Math.round(ABANDON_MS / 60000) + ' minutes without a move.' };
        if (bd.abandon) return { ok: true, until: bd.abandon.until };
        bd.abandon = { by: c, until: Date.now() + GRACE_MS };
        toPid(bd.seats[c === 'w' ? 'b' : 'w'].pid, 'chess.ping', { boardId: bd.id, until: bd.abandon.until, text: 'Your chess opponent is claiming the game. Make a move in the next ' + Math.round(GRACE_MS / 1000) + ' seconds to keep playing.' });
        send(bd); return { ok: true, until: bd.abandon.until };
      })));
    }));
    socket.on('chess.rematch', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'over') return { error: 'Not right now.' };
        const W = bd.seats.w, B = bd.seats.b; if (!W || !B) return { error: 'Your opponent left.' };
        const wager = Math.min(maxWager(bd), (bd.setup.wager | 0) * (m.double ? 2 : 1));
        const keep = { tc: bd.setup.tc, rated: bd.setup.rated, rev: bd.setup.rev + 1, wager };
        resetToOpen(bd); bd.seats = { w: B, b: W }; bd.setup = keep; bd.phase = 'setup';
        const mine = c === 'w' ? 'b' : 'w'; bd.ready = { w: false, b: false }; bd.ready[mine] = true;
        const o = bd.seats[mine === 'w' ? 'b' : 'w']; if (o && o.bot) bd.ready[mine === 'w' ? 'b' : 'w'] = true;
        if (wager > 0) { const p = await store.get(pid); if (!p || p.bank < wager) { bd.ready[mine] = false; send(bd); return { error: 'You need ' + fmt(wager) + ' chips for that rematch.' }; } }
        const err = await tryStart(bd); send(bd); return err ? { error: err } : { ok: true };
      }));
    }));
    socket.on('chess.specBet', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await once(pid, m.actionId, () => bq(bd, async () => {
        const side = m.side, amt = m.amount;
        if (!['w', 'b', 'd'].includes(side)) return { error: 'Pick White, Black or Draw.' };
        if (!isInt(amt) || amt < 10 || amt > CFG.CHESS_MAX_SPEC_BET) return { error: 'Side bets are whole chips from 10 to ' + fmt(CFG.CHESS_MAX_SPEC_BET) + '.' };
        if (colorOfPid(bd, pid)) return { error: 'Players can’t bet on their own match.' };
        if (!bd.seats.w || !bd.seats.b) return { error: 'Wait for two players.' };
        if (!specOpen(bd, Date.now())) return { error: 'Betting locked for this match — enjoy the game!' };
        if (bd.spec.some(s => s.pid === pid)) return { error: 'You already have a bet on this match.' };
        const bank = await withP(pid, () => store.add(pid, -amt)); if (bank == null) return { error: 'Not enough chips in your bank.' };
        const p = await store.get(pid); bd.spec.push({ pid, name: p ? p.name : 'Player', side, amount: amt, at: Date.now() }); journal();
        bd.emote = { kind: 'bet', side, t: Date.now() }; send(bd);
        return { ok: true, bank, bet: { side, amount: amt } };
      })));
    }));
    socket.on('chess.emote', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const i = +m.i | 0, clap = m.clap === true; if (!clap && !(i >= 0 && i < CFG.EMOTES.length)) return cb({ error: 'Pick an emote.' });
      const k = pid + '|e', t = Date.now(); if (t - (emoteAt.get(k) || 0) < 2500) return cb({ error: 'Easy there.' }); emoteAt.set(k, t);
      const p = await store.get(pid); bd.emote = { kind: clap ? 'clap' : 'say', text: clap ? '' : CFG.EMOTES[i], name: p ? p.name : '', color: colorOfPid(bd, pid), t };
      io.to('lounge').emit('chess.emote', { boardId: bd.id, emote: bd.emote }); cb({ ok: true });
    }));
    const emoteAt = new Map();

    /* ---- Give Me Money Please ---- */
    socket.on('beg.list', wrap(async (m, cb) => {
      const t = Date.now(), list = visible(t, socket.pid).map(c => cardPub(c, t));
      cb({ cards: list, hearts: bigHearts(), week: week.total, mine: socket.pid ? (list.find(c => c.pid === socket.pid) || null) : null });
    }));
    socket.on('beg.post', signed(async (m, cb, pid) => {
      cb(await once(pid, m.actionId, () => withP(pid, async () => {
        const c = cleanMsg(m.message); if (c.error) return c;
        const tag = CFG.BEG_TAGS.find(x => x.id === m.tag) ? m.tag : null; if (!tag) return { error: 'Pick a tag.' };
        const goal = m.goal == null || m.goal === 0 ? 0 : m.goal; if (goal && (!isInt(goal) || goal < CFG.BEG_MIN_GOAL || goal > CFG.BEG_MAX_GOAL)) return { error: 'Goals are ' + fmt(CFG.BEG_MIN_GOAL) + ' to ' + fmt(CFG.BEG_MAX_GOAL) + ' chips, or no goal.' };
        const p = await store.get(pid); if (!p) return { error: 'Sign in first.' };
        const st = p.stats || {}, t = Date.now(), cd = CFG.BEG_POST_COOLDOWN_HOURS * 3600e3;
        if (st.begPostAt && t - st.begPostAt < cd) { const mins = Math.ceil((cd - (t - st.begPostAt)) / 60000); return { error: 'You can pin a new plea in ' + (mins >= 60 ? Math.ceil(mins / 60) + ' h' : mins + ' min') + '.' }; }
        for (const [id, old] of cards) if (old.pid === pid && !old.fundedAt) cards.delete(id);   // one live card each: the new one replaces the old
        const card = { id: crypto.randomBytes(6).toString('hex'), pid, name: p.name, msg: c.msg, tag, goal, raised: 0, tips: 0, at: t, fundedAt: 0, laughs: new Set(), hearts: new Set(), reports: new Set(), top: null };
        cards.set(card.id, card); await store.stat(pid, { begPostAt: t }); saveCards(); begSend(card);
        return { ok: true, card: cardPub(card, t) };
      })));
    }));
    socket.on('beg.delete', signed(async (m, cb, pid) => {
      const c = cards.get(String(m.cardId || '')); if (!c || (c.pid !== pid && !isAdmin(await store.get(pid)))) return cb({ error: 'That card is gone.' });
      cards.delete(c.id); saveCards(); io.to('lounge').emit('beg.update', { removed: c.id, hearts: bigHearts(), week: week.total }); cb({ ok: true });
    }));
    socket.on('beg.tip', signed(async (m, cb, pid) => {
      cb(await once(pid, m.actionId, async () => {
        const amt = m.amount, c = cards.get(String(m.cardId || '')), t = Date.now(), day = dayNo(t);
        if (!isInt(amt) || amt < CFG.BEG_MIN_TIP || amt > CFG.BEG_MAX_TIP) return { error: 'Tips are whole chips from ' + fmt(CFG.BEG_MIN_TIP) + ' to ' + fmt(CFG.BEG_MAX_TIP) + '.' };
        if (!c || t - c.at > TTL) return { error: 'That plea came down.' };
        if (c.pid === pid) return { error: 'You can’t tip your own plea (nice try).' };
        if (c.fundedAt) return { error: 'That plea is already funded!' };
        const res = await withP(pid, async () => {
          const p = await store.get(pid); if (!p) return 'Sign in first.'; const st = p.stats || {};
          const owner = isAdmin(p);
          if (!owner && (t - (p.createdAt || 0) < TIP_AGE || (st.hands || 0) < TIP_HANDS)) return 'You can tip once your account is a day old and you’ve played ' + TIP_HANDS + ' hands.';
          const sd = sameDevice ? await sameDevice(pid, c.pid) : null; if (sd && sd.strong) return 'You can’t tip an account on the same device.';
          const gave = st.begGiftDay === day ? (st.begGift || 0) : 0;
          if (!owner && gave + amt > CFG.BEG_DAILY_GIFT_CAP) return 'Daily tip limit reached — come back tomorrow to spread more love!';
          const q = await store.get(c.pid); if (!q) return 'That plea came down.'; const qs = q.stats || {};
          const got = (qs.begRecvDay === day ? (qs.begRecv || 0) : 0) + (recvPend.get(c.pid) || 0);   // tips still landing count too
          let give = amt; if (c.goal) give = Math.min(give, c.goal - c.raised);
          if (!owner) give = Math.min(give, CFG.BEG_DAILY_RECEIVE_CAP - got);
          if (give <= 0) return c.goal && c.raised >= c.goal ? 'That plea is already funded!' : q.name + ' has had all the tips they can take today.';
          if (c.fundedAt || !cards.has(c.id)) return 'That plea is already funded!';
          c.raised += give; c.tips = (c.tips || 0) + 1; if (c.goal && c.raised >= c.goal) c.fundedAt = t;
          recvPend.set(c.pid, (recvPend.get(c.pid) || 0) + give);
          const undo = () => { c.raised -= give; c.tips--; if (c.fundedAt === t) c.fundedAt = 0; unpend(c.pid, give); };
          const b = await store.add(pid, -give); if (b == null) { undo(); return 'Not enough chips in your bank.'; }
          const b2 = await store.add(c.pid, give);
          if (b2 == null) { undo(); await store.add(pid, give); return 'That plea came down.'; }
          await store.stat(pid, { begGiftDay: day, begGift: gave + give, begGiven: (st.begGiven || 0) + give, begBiggest: Math.max(st.begBiggest || 0, give) });
          return { b, b2, give, donor: p.name };
        });
        if (typeof res === 'string') return { error: res };
        await withP(c.pid, async () => { const q = await store.get(c.pid); const qs = (q && q.stats) || {}; const got = qs.begRecvDay === day ? (qs.begRecv || 0) : 0;
          await store.stat(c.pid, Object.assign({ begRecvDay: day, begRecv: got + res.give }, c.fundedAt === t ? { begFunded: (qs.begFunded || 0) + 1 } : {})); }).finally(() => unpend(c.pid, res.give));
        if (!c.top || res.give > c.top.n) c.top = { name: res.donor, n: res.give };
        if (week.w !== weekNo(t)) week = { w: weekNo(t), total: 0, given: {} };
        week.total += res.give; const g = week.given[pid] || { name: res.donor, n: 0 }; g.n += res.give; g.name = res.donor; week.given[pid] = g;
        saveCards(); begSend(c);
        io.to('p:' + c.pid).emit('comp.bank', { bank: res.b2 });
        io.to('p:' + c.pid).emit('beg.tipped', { from: res.donor, fromPid: pid, amount: res.give, funded: c.fundedAt === t, cardId: c.id });
        io.to('lounge').emit('beg.spark', { cardId: c.id, amount: res.give, funded: c.fundedAt === t });
        return { ok: true, bank: res.b, given: res.give, to: c.name, funded: c.fundedAt === t, card: cardPub(c, t) };
      }));
    }));
    socket.on('beg.react', signed(async (m, cb, pid) => {
      const c = cards.get(String(m.cardId || '')); if (!c) return cb({ error: 'That plea came down.' });
      const set = m.emoji === 'laugh' ? c.laughs : m.emoji === 'heart' ? c.hearts : null; if (!set) return cb({ error: 'Pick a reaction.' });
      if (set.has(pid)) return cb({ error: 'You already reacted.' });
      set.add(pid); saveCards(); begSend(c); cb({ ok: true });
    }));
    socket.on('beg.report', signed(async (m, cb, pid) => {
      const c = cards.get(String(m.cardId || '')); if (!c) return cb({ ok: true });
      if (c.pid === pid) return cb({ error: 'That’s your own card.' });
      c.reports.add(pid); saveCards(); log('plea reported: ' + c.name + ': ' + c.msg + ' (' + c.reports.size + ')');
      if (c.reports.size >= CFG.BEG_REPORTS_TO_HIDE) io.to('lounge').emit('beg.update', { removed: c.id, hearts: bigHearts(), week: week.total });
      cb({ ok: true });
    }));
    socket.on('beg.thanks', signed(async (m, cb, pid) => {
      const to = String(m.to || ''); if (!to || to === pid) return cb({ error: 'Nobody to thank.' });
      const k = pid + '|thx|' + to, t = Date.now(); if (t - (emoteAt.get(k) || 0) < 60000) return cb({ ok: true }); emoteAt.set(k, t);
      const p = await store.get(pid); io.to('p:' + to).emit('beg.thanks', { from: p ? p.name : 'Someone' }); cb({ ok: true });
    }));
    socket.on('beg.stats', signed(async (m, cb, pid) => {
      const p = await store.get(pid), st = (p && p.stats) || {}, ch = st.chess || {};
      cb({ given: st.begGiven || 0, biggest: st.begBiggest || 0, funded: st.begFunded || 0, chess: { elo: ch.elo || CFG.CHESS_ELO_START, w: ch.w || 0, l: ch.l || 0, d: ch.d || 0, games: ch.games || 0, log: (ch.log || []).slice(0, 10) } });
    }));
  }

  const debug = { boards, cards, settle, pub, escrowTotal: () => boards.reduce((a, b) => a + (b.stakes ? b.stakes.w.amt + b.stakes.b.amt : 0) + b.spec.reduce((x, s) => x + s.amount, 0), 0) };
  return { attach, booted, debug, wagerOf: id => { const bd = boards.find(b => b.id === +id); return bd ? (bd.setup.wager | 0) : 0; }, where: pid => { for (const bd of boards) { const c = colorOfPid(bd, pid); if (c) { const o = bd.seats[c === 'w' ? 'b' : 'w']; return { board: bd.id, tc: TC(bd.setup.tc).label, vs: o ? o.name : null, phase: bd.phase }; } } return null; } };
};

},
"src/chess.js": function(module, exports, require, __dirname){
/* FELT chess rules (shared by the server and the browser, no DOM).
   Full FIDE rules: legal moves with pins and checks, castling, en passant, promotion, SAN with disambiguation,
   FEN, checkmate / stalemate / threefold / fifty-move / insufficient material, the timeout-vs-insufficient-material
   draw rule, Elo, and the spectator pari-mutuel payout. Board squares are 0..63, a1 = 0, h8 = 63.
   Pieces: 'PNBRQK' white, 'pnbrqk' black, null empty. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.FELT_CHESS = f(); })(this, function () {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const FILES = 'abcdefgh';
  const sqName = s => FILES[s & 7] + ((s >> 3) + 1);
  const sqOf = n => (typeof n === 'string' && /^[a-h][1-8]$/.test(n)) ? (FILES.indexOf(n[0]) + (+n[1] - 1) * 8) : -1;
  const colorOf = p => p ? (p === p.toUpperCase() ? 'w' : 'b') : null;
  const opp = c => c === 'w' ? 'b' : 'w';
  const N_OFF = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const K_OFF = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const at = (f, r) => (f < 0 || f > 7 || r < 0 || r > 7) ? -1 : r * 8 + f;

  function parseFEN(fen) {
    const parts = String(fen || START).trim().split(/\s+/), b = new Array(64).fill(null);
    const rows = parts[0].split('/'); if (rows.length !== 8) throw new Error('bad fen');
    for (let i = 0; i < 8; i++) { let f = 0; const r = 7 - i; for (const ch of rows[i]) { if (/\d/.test(ch)) f += +ch; else { b[r * 8 + f] = ch; f++; } } }
    return { b, turn: parts[1] === 'b' ? 'b' : 'w', castle: parts[2] && parts[2] !== '-' ? parts[2] : '', ep: parts[3] && parts[3] !== '-' ? sqOf(parts[3]) : -1, half: +parts[4] || 0, full: +parts[5] || 1 };
  }
  function placement(s) {
    let out = '';
    for (let r = 7; r >= 0; r--) { let e = 0; for (let f = 0; f < 8; f++) { const p = s.b[r * 8 + f]; if (!p) e++; else { if (e) out += e; e = 0; out += p; } } if (e) out += e; if (r) out += '/'; }
    return out;
  }
  const toFEN = s => placement(s) + ' ' + s.turn + ' ' + (s.castle || '-') + ' ' + (s.ep >= 0 ? sqName(s.ep) : '-') + ' ' + s.half + ' ' + s.full;
  const kingSq = (s, c) => s.b.indexOf(c === 'w' ? 'K' : 'k');

  function attacked(s, sq, c) {
    const f = sq & 7, r = sq >> 3, b = s.b, up = c === 'w' ? -1 : 1;   // a white pawn attacks from the rank below
    const P = c === 'w' ? 'P' : 'p', N = c === 'w' ? 'N' : 'n', K = c === 'w' ? 'K' : 'k', B = c === 'w' ? 'B' : 'b', R = c === 'w' ? 'R' : 'r', Q = c === 'w' ? 'Q' : 'q';
    for (const df of [-1, 1]) { const t = at(f + df, r + up); if (t >= 0 && b[t] === P) return true; }
    for (const [df, dr] of N_OFF) { const t = at(f + df, r + dr); if (t >= 0 && b[t] === N) return true; }
    for (const [df, dr] of K_OFF) { const t = at(f + df, r + dr); if (t >= 0 && b[t] === K) return true; }
    for (const [df, dr] of DIAG) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const p = b[rr * 8 + ff]; if (p) { if (p === B || p === Q) return true; break; } ff += df; rr += dr; } }
    for (const [df, dr] of ORTH) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const p = b[rr * 8 + ff]; if (p) { if (p === R || p === Q) return true; break; } ff += df; rr += dr; } }
    return false;
  }
  const inCheck = (s, c) => { const k = kingSq(s, c || s.turn); return k >= 0 && attacked(s, k, opp(c || s.turn)); };

  function pseudo(s) {
    const out = [], c = s.turn, b = s.b, dir = c === 'w' ? 1 : -1, home = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0;
    const mine = p => p && colorOf(p) === c, theirs = p => p && colorOf(p) !== c;
    const pushP = (from, to, cap, extra) => { if ((to >> 3) === last) for (const pr of 'qrbn') out.push(Object.assign({ from, to, promo: pr, cap: cap || null }, extra)); else out.push(Object.assign({ from, to, cap: cap || null }, extra)); };
    for (let sq = 0; sq < 64; sq++) {
      const p = b[sq]; if (!mine(p)) continue;
      const f = sq & 7, r = sq >> 3, t = p.toLowerCase();
      if (t === 'p') {
        const one = at(f, r + dir);
        if (one >= 0 && !b[one]) { pushP(sq, one); const two = at(f, r + 2 * dir); if (r === home && !b[two]) out.push({ from: sq, to: two, cap: null, dbl: true }); }
        for (const df of [-1, 1]) { const x = at(f + df, r + dir); if (x < 0) continue; if (theirs(b[x])) pushP(sq, x, b[x]); else if (x === s.ep) out.push({ from: sq, to: x, cap: c === 'w' ? 'p' : 'P', ep: true }); }
      } else if (t === 'n' || t === 'k') {
        for (const [df, dr] of (t === 'n' ? N_OFF : K_OFF)) { const x = at(f + df, r + dr); if (x >= 0 && !mine(b[x])) out.push({ from: sq, to: x, cap: b[x] || null }); }
        if (t === 'k') {
          const rk = c === 'w' ? 0 : 7, ks = c === 'w' ? 'K' : 'k', qs = c === 'w' ? 'Q' : 'q', R = c === 'w' ? 'R' : 'r', o = opp(c);
          if (sq === rk * 8 + 4 && !attacked(s, sq, o)) {
            if (s.castle.includes(ks) && b[rk * 8 + 7] === R && !b[rk * 8 + 5] && !b[rk * 8 + 6] && !attacked(s, rk * 8 + 5, o) && !attacked(s, rk * 8 + 6, o)) out.push({ from: sq, to: rk * 8 + 6, cap: null, castle: 'K' });
            if (s.castle.includes(qs) && b[rk * 8] === R && !b[rk * 8 + 1] && !b[rk * 8 + 2] && !b[rk * 8 + 3] && !attacked(s, rk * 8 + 3, o) && !attacked(s, rk * 8 + 2, o)) out.push({ from: sq, to: rk * 8 + 2, cap: null, castle: 'Q' });
          }
        }
      } else {
        const dirs = t === 'b' ? DIAG : t === 'r' ? ORTH : DIAG.concat(ORTH);
        for (const [df, dr] of dirs) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const x = rr * 8 + ff; if (mine(b[x])) break; out.push({ from: sq, to: x, cap: b[x] || null }); if (b[x]) break; ff += df; rr += dr; } }
      }
    }
    return out;
  }
  function make(s, m) {
    const b = s.b.slice(), c = s.turn, p = b[m.from];
    b[m.to] = m.promo ? (c === 'w' ? m.promo.toUpperCase() : m.promo.toLowerCase()) : p; b[m.from] = null;
    if (m.ep) b[m.to + (c === 'w' ? -8 : 8)] = null;   // the captured pawn leaves before anything else is checked
    if (m.castle) { const rk = c === 'w' ? 0 : 7; if (m.castle === 'K') { b[rk * 8 + 5] = b[rk * 8 + 7]; b[rk * 8 + 7] = null; } else { b[rk * 8 + 3] = b[rk * 8]; b[rk * 8] = null; } }
    let castle = s.castle;
    const strip = chars => { for (const ch of chars) castle = castle.replace(ch, ''); };
    if (p === 'K') strip('KQ'); if (p === 'k') strip('kq');
    for (const [sq, ch] of [[0, 'Q'], [7, 'K'], [56, 'q'], [63, 'k']]) if (m.from === sq || m.to === sq) strip(ch);
    const pawn = p.toLowerCase() === 'p';
    return { b, turn: opp(c), castle, ep: m.dbl ? (m.from + m.to) / 2 : -1, half: (pawn || m.cap) ? 0 : s.half + 1, full: s.full + (c === 'b' ? 1 : 0) };
  }
  function legal(s) { const out = []; for (const m of pseudo(s)) { const n = make(s, m); if (!inCheck(n, s.turn)) out.push(m); } return out; }
  function posKey(s) {
    let ep = '-';
    if (s.ep >= 0 && legal(s).some(m => m.ep)) ep = sqName(s.ep);
    return placement(s) + ' ' + s.turn + ' ' + (s.castle || '-') + ' ' + ep;
  }
  function san(s, m, all) {
    all = all || legal(s);
    const p = s.b[m.from], t = p.toLowerCase();
    let out;
    if (m.castle) out = m.castle === 'K' ? 'O-O' : 'O-O-O';
    else if (t === 'p') out = (m.cap ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
    else {
      const rivals = all.filter(o => o.to === m.to && o.from !== m.from && s.b[o.from] === p);
      let dis = '';
      if (rivals.length) {
        const sameFile = rivals.some(o => (o.from & 7) === (m.from & 7)), sameRank = rivals.some(o => (o.from >> 3) === (m.from >> 3));
        if (!sameFile) dis = FILES[m.from & 7]; else if (!sameRank) dis = String((m.from >> 3) + 1); else dis = sqName(m.from);
      }
      out = t.toUpperCase() + dis + (m.cap ? 'x' : '') + sqName(m.to);
    }
    const n = make(s, m);
    if (inCheck(n, n.turn)) out += legal(n).length ? '+' : '#';
    return out;
  }
  function canMate(s, c) {
    const mine = s.b.filter(p => p && colorOf(p) === c && p.toLowerCase() !== 'k').map(p => p.toLowerCase());
    if (!mine.length) return false;
    if (mine.length === 1 && (mine[0] === 'n' || mine[0] === 'b')) return false;
    return true;
  }
  function insufficient(s) {
    const pcs = []; s.b.forEach((p, sq) => { if (p && p.toLowerCase() !== 'k') pcs.push({ t: p.toLowerCase(), sq }); });
    if (!pcs.length) return true;
    if (pcs.length === 1 && (pcs[0].t === 'b' || pcs[0].t === 'n')) return true;
    if (pcs.every(x => x.t === 'b')) { const col = x => ((x.sq & 7) + (x.sq >> 3)) & 1; return pcs.every(x => col(x) === col(pcs[0])); }
    return false;
  }

  function newGame(fen) { const s = parseFEN(fen || START); return { s, start: toFEN(s), hist: [], keys: [posKey(s)], over: null }; }
  function play(g, from, to, promo) {
    if (g.over) return { error: 'The game is over.' };
    const f = typeof from === 'number' ? from : sqOf(from), t = typeof to === 'number' ? to : sqOf(to);
    if (f < 0 || t < 0) return { error: 'Bad square.' };
    const all = legal(g.s), cands = all.filter(m => m.from === f && m.to === t);
    if (!cands.length) return { error: 'Illegal move.' };
    let m = cands[0];
    if (cands.length > 1) { const pr = String(promo || '').toLowerCase(); m = cands.find(x => x.promo === pr); if (!m) return { error: 'Pick a promotion piece.' }; }
    const piece = g.s.b[m.from], sn = san(g.s, m, all);
    g.s = make(g.s, m);
    g.hist.push({ from: sqName(m.from), to: sqName(m.to), san: sn, cap: m.cap || null, promo: m.promo || null, castle: m.castle || null, ep: !!m.ep, piece });
    g.keys.push(posKey(g.s));
    g.over = statusOf(g);
    return { ok: true, san: sn, mv: g.hist[g.hist.length - 1] };
  }
  function statusOf(g) {
    const s = g.s, moves = legal(s);
    if (!moves.length) return inCheck(s, s.turn) ? { result: s.turn === 'w' ? 'b' : 'w', reason: 'checkmate' } : { result: 'd', reason: 'stalemate' };
    if (insufficient(s)) return { result: 'd', reason: 'insufficient' };
    if (s.half >= 100) return { result: 'd', reason: 'fifty' };
    const k = g.keys[g.keys.length - 1]; if (g.keys.filter(x => x === k).length >= 3) return { result: 'd', reason: 'threefold' };
    return null;
  }
  function fromMoves(list, fen) { const g = newGame(fen); for (const m of list || []) { const r = play(g, m.from, m.to, m.promo); if (r.error) throw new Error(r.error + ' ' + JSON.stringify(m)); } return g; }
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function material(s) {
    const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    for (const p of s.b) if (p && p.toLowerCase() !== 'k') have[colorOf(p)][p.toLowerCase()]++;
    const lost = c => { const o = []; for (const t of ['q', 'r', 'b', 'n', 'p']) for (let i = have[c][t]; i < start[t]; i++) o.push(t); return o; };
    const pts = c => Object.keys(have[c]).reduce((a, t) => a + have[c][t] * VAL[t], 0);
    return { tookW: lost('b'), tookB: lost('w'), diff: pts('w') - pts('b') };
  }
  function pgn(g, tags) {
    tags = tags || {}; let out = '';
    for (const k of ['Event', 'Site', 'Date', 'White', 'Black', 'TimeControl', 'Result']) if (tags[k] != null) out += '[' + k + ' "' + String(tags[k]).replace(/"/g, "'") + '"]\n';
    out += '\n'; g.hist.forEach((h, i) => { if (i % 2 === 0) out += (i / 2 + 1) + '. '; out += h.san + ' '; });
    return (out + (tags.Result || '*')).trim() + '\n';
  }

  function elo(ra, rb, score, gamesA) { const k = (gamesA || 0) < 20 ? 32 : 16, exp = 1 / (1 + Math.pow(10, (rb - ra) / 400)); return Math.round(k * (score - exp)); }

  function poolOdds(bets) { const p = { w: 0, b: 0, d: 0 }; for (const t of bets || []) p[t.side] += t.amount; const tot = p.w + p.b + p.d; return { pools: p, total: tot, x: { w: p.w ? tot / p.w : 0, b: p.b ? tot / p.b : 0, d: p.d ? tot / p.d : 0 } }; }
  function poolPay(bets, outcome) {
    bets = bets || []; const tot = bets.reduce((a, t) => a + t.amount, 0);
    if (outcome === 'refund') return bets.map(t => t.amount);
    const win = bets.reduce((a, t) => a + (t.side === outcome ? t.amount : 0), 0);
    if (!win) return bets.map(t => t.amount);
    const pay = bets.map(t => t.side === outcome ? Math.floor(t.amount * tot / win) : 0);
    let left = tot - pay.reduce((a, b) => a + b, 0);
    for (let i = 0; i < bets.length && left > 0; i++) if (bets[i].side === outcome) { pay[i]++; left--; }   // odd chips go to the earliest winning tickets
    return pay;
  }

  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, -20, -20, 10, 10, 5, 5, -5, -10, 0, 0, -10, -5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, 5, 10, 25, 25, 10, 5, 5, 10, 10, 20, 30, 30, 20, 10, 10, 50, 50, 50, 50, 50, 50, 50, 50, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 5, 5, 0, -20, -40, -30, 5, 10, 15, 15, 10, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 10, 15, 15, 10, 0, -30, -40, -20, 0, 0, 0, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 5, 0, 0, 0, 0, 5, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 5, 5, 0, 0, 0, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 5, 10, 10, 10, 10, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 5, 0, 0, 0, 0, -10, -10, 5, 5, 5, 5, 5, 0, -10, 0, 0, 5, 5, 5, 5, 0, -5, -5, 0, 5, 5, 5, 5, 0, -5, -10, 0, 5, 5, 5, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [20, 30, 10, 0, 0, 10, 30, 20, 20, 20, 0, 0, 0, 0, 20, 20, -10, -20, -20, -20, -20, -20, -20, -10, -20, -30, -30, -40, -40, -30, -30, -20, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30]
  };
  const PV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  function evalW(s) { let v = 0; for (let sq = 0; sq < 64; sq++) { const p = s.b[sq]; if (!p) continue; const t = p.toLowerCase(); if (p === t) v -= PV[t] + PST[t][(7 - (sq >> 3)) * 8 + (sq & 7)]; else v += PV[t] + PST[t][sq]; } return v; }
  function botMove(g, level, rnd) {
    rnd = rnd || Math.random;
    const depth = { easy: 1, club: 2, sharp: 3, master: 3 }[level] || 2, noise = { easy: 220, club: 60, sharp: 15, master: 0 }[level] || 40;
    const s0 = g.s, sign = s0.turn === 'w' ? 1 : -1; let nodes = 0;
    const order = ms => ms.sort((a, b) => (b.cap ? PV[b.cap.toLowerCase()] : 0) - (a.cap ? PV[a.cap.toLowerCase()] : 0) + (b.promo ? 800 : 0) - (a.promo ? 800 : 0));
    function search(s, d, a, b) {
      nodes++;
      const ms = legal(s);
      if (!ms.length) return inCheck(s, s.turn) ? -100000 - d : 0;
      if (d === 0 || nodes > 60000) return (s.turn === 'w' ? 1 : -1) * evalW(s);
      for (const m of order(ms)) { const v = -search(make(s, m), d - 1, -b, -a); if (v >= b) return v; if (v > a) a = v; }
      return a;
    }
    let best = null, bestV = -Infinity;
    const ms = order(legal(s0));
    for (const m of ms) {
      const n = make(s0, m); let v;
      const reps = g.keys.filter(k => k === posKey(n)).length; if (reps >= 2) v = 0; else v = -search(n, depth - 1, -Infinity, Infinity);
      v += (rnd() - 0.5) * noise;
      if (v > bestV) { bestV = v; best = m; }
    }
    void sign;
    return best && { from: sqName(best.from), to: sqName(best.to), promo: best.promo || undefined };
  }

  function perft(s, d) { if (d === 0) return 1; const ms = legal(s); if (d === 1) return ms.length; let n = 0; for (const m of ms) n += perft(make(s, m), d - 1); return n; }

  return { START, parseFEN, toFEN, legal, make, inCheck, attacked, san, posKey, insufficient, canMate, newGame, play, statusOf, fromMoves, material, pgn, elo, poolOdds, poolPay, botMove, perft, sqName, sqOf, colorOf, opp };
});

},
"src/lounge-config.js": function(module, exports, require, __dirname){
/* FELT Chess Lounge + Give Me Money Please board: every tunable number in one place (shared by server and browser).
   Change a value here, rebuild, redeploy. The server enforces all of them. See docs/CHESS_AND_BOARD.md. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.FELT_LOUNGE = f(); })(this, function () {
  return {
    CHESS_BOARDS_COUNT: 4,            // 3 to 5 (board 5 is the VIP gold-and-ebony board)
    CHESS_DEFAULT_TIME: 'blitz_5',
    CHESS_SPEC_LOCK_MOVE: 5,          // spectator side bets close once White has played move 5 ...
    CHESS_SPEC_LOCK_UNTIMED_SEC: 60,  // ... or 60 s after the first move on an untimed game, whichever comes first
    CHESS_MOVE1_ABORT_SEC: 20,        // a timed game that nobody starts is cancelled with a full refund
    CHESS_UNTIMED_ABANDON_MIN: 15,    // untimed: silent this long and the opponent may claim the game ...
    CHESS_ABANDON_GRACE_SEC: 60,      // ... after a 60 s warning
    CHESS_MAX_WAGER_STANDARD: 50000,
    CHESS_MAX_WAGER_VIP: 250000,
    CHESS_ELO_START: 1200,
    CHESS_DAILY_SAME_PAIR_CAP: 50000, // most chips two accounts can wager against each other per day
    CHESS_MAX_SPEC_BET: 50000,
    CHESS_LAG_MS: 250,                // forgiven network delay per move
    CHESS_DRAW_OFFER_COOLDOWN_SEC: 30,
    CHESS_RATED_XP: 15,
    BEG_MAX_MSG_LEN: 80,
    BEG_MIN_GOAL: 100,
    BEG_MAX_GOAL: 5000,
    BEG_CARD_TTL_HOURS: 24,
    BEG_POST_COOLDOWN_HOURS: 2,
    BEG_MIN_TIP: 10,
    BEG_MAX_TIP: 5000,
    BEG_DAILY_RECEIVE_CAP: 10000,
    BEG_DAILY_GIFT_CAP: 50000,
    BEG_WALL_VISIBLE_SLOTS: 8,
    BEG_FUNDED_ARCHIVE_MIN: 15,
    BEG_REPORTS_TO_HIDE: 3,
    TIME_CONTROLS: [
      { id: 'bullet_1', label: '1+0 Bullet', baseSec: 60, incSec: 0 },
      { id: 'blitz_3', label: '3+0 Blitz', baseSec: 180, incSec: 0 },
      { id: 'blitz_3_2', label: '3+2 Blitz', baseSec: 180, incSec: 2 },
      { id: 'blitz_5', label: '5+0 Blitz', baseSec: 300, incSec: 0 },
      { id: 'rapid_10', label: '10+0 Rapid', baseSec: 600, incSec: 0 },
      { id: 'rapid_15_10', label: '15+10 Rapid', baseSec: 900, incSec: 10 },
      { id: 'untimed', label: 'No Time Limit', baseSec: null, incSec: 0 }
    ],
    WAGER_PRESETS: [0, 100, 500, 1000, 2500, 5000, 10000],
    BOARD_THEMES: {
      marble_classic: { name: 'Cream & Obsidian Marble', light: '#e9e1cf', dark: '#2a3040', rail: '#3b2416', trim: '#c9a45c', pw: '#efe9da', pb: '#141a28' },
      walnut_maple: { name: 'Walnut & Maple', light: '#e2c595', dark: '#7a4a2a', rail: '#3a2213', trim: '#c9a45c', pw: '#f1e6cf', pb: '#2a1a12' },
      emerald_ivory: { name: 'Emerald Malachite & Ivory', light: '#ece6d4', dark: '#1f6b52', rail: '#2e1d12', trim: '#d4b26a', pw: '#f3eddc', pb: '#10261e' },
      slate_brass: { name: 'Midnight Slate & Champagne Brass', light: '#d8cfb8', dark: '#3a4558', rail: '#24170f', trim: '#e0c584', pw: '#e8d9b0', pb: '#151b26' },
      vip_gold_ebony: { name: 'VIP Gold & Ebony', light: '#d9b45a', dark: '#1a1410', rail: '#120c08', trim: '#f0cf78', pw: '#e7c66c', pb: '#0d0b0a' }
    },
    BOARD_THEME_ORDER: ['marble_classic', 'walnut_maple', 'emerald_ivory', 'slate_brass', 'vip_gold_ebony'],
    BOT_LEVELS: [{ id: 'easy', label: 'Easy', elo: 800 }, { id: 'club', label: 'Club', elo: 1200 }, { id: 'sharp', label: 'Sharp', elo: 1600 }, { id: 'master', label: 'Master', elo: 2000 }],
    BEG_TAGS: [{ id: 'broke', label: 'Broke Lol' }, { id: 'badbeat', label: 'Bad Beat' }, { id: 'saving', label: 'Saving Up' }, { id: 'vibes', label: 'Good Vibes' }, { id: 'dare', label: 'Dare Me' }],
    EMOTES: ['Nice move!', 'Good luck', 'Oops!', 'Thinking…', 'GG!', 'Respect 🤝']
  };
});

},
"server/markets.js": function(module, exports, require, __dirname){
const crypto = require('crypto');
const M = require("src/markets.js");
const rnd = n => crypto.randomInt(n);
const fmt = n => Math.round(n).toLocaleString('en-US');

module.exports = function markets({ io, store, withP, addXP, jackpot }) {
  if (process.env.MARKETS_FAST === '1') { M.EX.TICK = 1000; M.SB.BET_MS = 15000; M.SB.LIVE_MS = 5000; M.SB.END_MS = 2000; M.BANK.DAY = 4000; }
  const xp = (pid, n) => addXP ? addXP(pid, n, true, 'market') : null;
  const heldOf = st => { st = st || {}; let h = M.vaultClean(st.vault).bal + Math.max(0, +st.ordEsc || 0) + Math.max(0, +st.sbOpen || 0); for (const k in (st.stocks || {})) h += Math.max(0, Math.round(+st.stocks[k].cost || 0)); return h; };
  M.bankPlan(process.env.BANK_PLAN || 'day10month');   // Kason, Dec 22: 10% a day, but at most 2M earned a month
  if (+process.env.BANK_MONTH_CAP > 0 && M.BANK.MONTH_CAP) M.BANK.MONTH_CAP = Math.floor(+process.env.BANK_MONTH_CAP);

  /* ---------------- Chip Bank ---------------- */
  async function vaultNow(pid) {
    const p = await store.get(pid); if (!p) return null;
    const st = p.stats || {}, r = M.vaultAccrue(st.vault, Date.now());
    if (r.paid) await store.stat(pid, { vault: r.v, held: heldOf(Object.assign({}, st, { vault: r.v })) });
    return { p, st, v: r.v, paid: r.paid, days: r.days };
  }
  function vaultView(v, bank) {
    const now = Date.now(), next = v.bal && v.t ? Math.max(0, v.t + M.BANK.DAY - now) : 0;
    return { bal: v.bal, low: v.low, earned: v.earned, next, nextPay: v.bal ? Math.min(M.interestOn(Math.min(v.low, v.bal)), M.monthLeft(v, now + (next || M.BANK.DAY))) : 0, rate: M.BANK.TIERS, plan: M.BANK.PLAN, max: M.MAX_DAILY, monthCap: M.BANK.MONTH_CAP || 0, monthLeft: M.BANK.MONTH_CAP ? M.monthLeft(v, now + (next || M.BANK.DAY)) : 0, in30: v.bal ? M.vaultProject(v.bal, 30, M.BANK.MONTH_CAP ? M.monthLeft(v, now) : null) : 0, bank };
  }

  /* ---------------- FELT Exchange ---------------- */
  const EX = { S: M.exInit(null, Date.now(), rnd), lastHist: 0, dirty: false, ord: {}, ordDirty: false };
  function exWarm() { const t1 = Date.now(), S = M.exInit(null, t1 - 4 * 3600e3, rnd); for (let t = t1 - 4 * 3600e3, h = 0; t < t1; t += M.EX.TICK) { M.exStep(S, rnd, t); M.exCandles(S, t); if (t - h >= M.EX.HIST_MS) { h = t; for (const s of M.STOCKS) { const q = S.hist[s.sym]; q.push(S.P[s.sym]); if (q.length > M.EX.HIST) q.shift(); } } } EX.S = S; }
  const exReady = (store.kvGet ? Promise.all([store.kvGet('stocks2'), store.kvGet('stocks'), store.kvGet('storders')]).then(([v2, v1, od]) => {
    if (v2 && v2.P) EX.S = M.exInit(v2, Date.now(), rnd);
    else if (v1 && v1.P) EX.S = M.exInit({ P: v1.P, open: v1.open, hist: v1.hist, news: [] }, Date.now(), rnd);   // carry the old 8 prices over
    if (!(v2 && v2.P) && !(v1 && v1.P)) exWarm();
    if (od && typeof od === 'object') EX.ord = od;
  }) : Promise.resolve().then(exWarm)).catch(e => console.error('stocks load', e.message));
  const chiDay = t => new Date(t).toLocaleDateString('en-US', { timeZone: 'America/Chicago' });
  const exPublic = full => ({ bank: M.BANK.PLAN, P: EX.S.P, open: EX.S.open, news: EX.S.news.slice(0, 8), t: Date.now(), idx: M.exIndex(EX.S), earn: EX.S.earn, hist: full ? EX.S.hist : undefined });
  const ordEsc = list => (list || []).reduce((a, o) => a + (o.type === 'buy' ? o.esc : 0), 0);
  async function fillOrders() {
    for (const pid of Object.keys(EX.ord)) {
      const list = EX.ord[pid]; if (!list || !list.length) { delete EX.ord[pid]; continue; }
      const hits = list.filter(o => orderHitsNow(o)); if (!hits.length) continue;
      await withP(pid, async () => {
        const p = await store.get(pid); if (!p) { delete EX.ord[pid]; return; }
        const st = p.stats || {}, stocks = Object.assign({}, st.stocks || {}); let bank = p.bank, msgs = [];
        for (const o of hits) {
          const cur = EX.ord[pid] || []; const i = cur.indexOf(o); if (i < 0) continue; cur.splice(i, 1);
          const price = EX.S.P[o.sym], h = Object.assign({ n: 0, cost: 0 }, stocks[o.sym] || {});
          if (o.type === 'buy') {
            const cost = M.buyCost(price, o.n), back = o.esc - cost; h.n += o.n; h.cost += cost; stocks[o.sym] = h;
            if (back) bank = await store.add(pid, back); msgs.push('Bought ' + o.n + ' ' + o.sym + ' at ' + price);
          } else {
            const n = Math.min(o.n, h.n); if (!n) { msgs.push('Order to sell ' + o.sym + ' cancelled (no shares left)'); continue; }
            const chips = M.sellBack(price, n), part = Math.round(h.cost * n / h.n); h.cost -= part; h.n -= n; if (h.n > 0) stocks[o.sym] = h; else delete stocks[o.sym];
            bank = await store.add(pid, chips); msgs.push((o.type === 'stop' ? 'Stop-loss sold ' : 'Sold ') + n + ' ' + o.sym + ' at ' + price);
          }
        }
        if (!EX.ord[pid] || !EX.ord[pid].length) delete EX.ord[pid];
        await store.stat(pid, { stocks, ordEsc: ordEsc(EX.ord[pid]), held: heldOf(Object.assign({}, st, { stocks, ordEsc: ordEsc(EX.ord[pid]) })) });
        await saveOrders();   // save right away: a restart must never bring a filled order (and its escrow) back
        io.to('p:' + pid).emit('st.filled', { msgs, bank, me: portfolio({ stocks }), orders: EX.ord[pid] || [] });
      }).catch(e => console.error('order fill', e.message));
    }
  }
  const orderHitsNow = o => EX.S.P[o.sym] > 0 && M.orderHits(o, EX.S.P[o.sym]);
  let filling = false;
  setInterval(() => {
    const t = Date.now(), S = EX.S, news = M.exStep(S, rnd, t);
    M.exCandles(S, t);
    for (const n of news) {
      io.to('st').emit('st.news', n);
      if (Math.abs(n.pct) >= 6 && io.emit) io.to('stfloor').emit('st.flash', n);   // big moves also flash in the Exchange room
    }
    if (t - EX.lastHist >= M.EX.HIST_MS) { EX.lastHist = t; for (const s of M.STOCKS) { const h = S.hist[s.sym]; h.push(S.P[s.sym]); if (h.length > M.EX.HIST) h.shift(); } EX.dirty = true; }
    const d = chiDay(t); if (d !== S.day) { S.day = d; for (const s of M.STOCKS) S.open[s.sym] = S.P[s.sym]; }   // "today" % change resets at midnight Chicago time
    io.to('st').emit('st.tick', exPublic(false));
    if (!filling && Object.keys(EX.ord).length) { filling = true; fillOrders().finally(() => { filling = false; }); }
  }, M.EX.TICK).unref();
  setInterval(() => {
    if (!store.kvSet) return;
    if (EX.dirty) { EX.dirty = false; const S = EX.S; store.kvSet('stocks2', { P: S.P, open: S.open, hist: S.hist, news: S.news, hm: S.hm, hs: S.hs, ho: S.ho, c1: S.c1, c15: S.c15, earn: S.earn, idx0: S.idx0, day: S.day }).catch(e => console.error('stocks save', e.message)); }
    if (EX.ordDirty) { EX.ordDirty = false; store.kvSet('storders', EX.ord).catch(e => console.error('orders save', e.message)); }
  }, 120e3).unref();
  async function saveOrders() { EX.ordDirty = false; if (store.kvSet) await store.kvSet('storders', EX.ord).catch(e => console.error('orders save', e.message)); }
  (global.feltStop = global.feltStop || []).push(async () => {
    for (let i = 0; i < 50 && filling; i++) await new Promise(r => setTimeout(r, 100));
    await saveOrders();
    if (store.kvSet) { const S = EX.S; await store.kvSet('stocks2', { P: S.P, open: S.open, hist: S.hist, news: S.news, hm: S.hm, hs: S.hs, ho: S.ho, c1: S.c1, c15: S.c15, earn: S.earn, idx0: S.idx0, day: S.day }).catch(e => console.error('stocks save', e.message)); }
  });
  function portfolio(st) {
    const out = {}; let value = 0, cost = 0;
    for (const k in (st.stocks || {})) { const h = st.stocks[k]; if (!h || !(h.n > 0) || !EX.S.P[k]) continue; const val = M.sellBack(EX.S.P[k], h.n); out[k] = { n: h.n, cost: h.cost, value: val }; value += val; cost += h.cost; }
    return { hold: out, value, cost };
  }

  /* ---------------- Sportsbook: real games (server/sports-real.js) ---------------- */
  const REAL = require("server/sports-real.js").service({ io, store, withP, addXP, jackpot }); REAL.setHeld(heldOf);

  /* ---------------- Sportsbook: quick FELT League games ---------------- */
  const SBK = { id: 1, phase: 'bet', t0: Date.now(), slate: M.sbSlate(rnd), res: null, bets: new Map(), hist: [] };
  let closing = false;
  (global.feltStop = global.feltStop || []).push(async () => {
    closing = true; const jobs = [];
    for (const [pid, b] of SBK.bets) { const amt = b.list.reduce((a, x) => a + (x.won == null ? x.amt : 0), 0); if (amt > 0) jobs.push(withP(pid, () => store.add(pid, amt)).catch(() => {})); }
    SBK.bets.clear(); await Promise.all(jobs); if (jobs.length) console.log('sportsbook: refunded ' + jobs.length + ' open slips before shutdown');
  });
  function sbPublic(pid) {
    const live = SBK.phase !== 'bet', now = Date.now();
    const games = SBK.slate.map((g, i) => ({ kind: g.kind, home: g.home, away: g.away, line: g.line, odds: g.odds, res: live ? SBK.res[i] : null }));
    let n = 0, pool = 0; for (const [, b] of SBK.bets) { n++; for (const x of b.list) pool += x.amt; }
    const b = pid ? SBK.bets.get(pid) : null;
    return { id: SBK.id, phase: SBK.phase, now, t0: SBK.t0, betMs: M.SB.BET_MS, liveMs: M.SB.LIVE_MS, endMs: M.SB.END_MS, games, count: n, pool, hist: SBK.hist.slice(0, 8), mine: b ? b.list : null };
  }
  const sbSend = () => io.to('sb').emit('sb.state', sbPublic());
  async function sbSettle() {
    for (const [pid, b] of Array.from(SBK.bets)) {
      if (closing) return;
      let back = 0, stake = 0; const lines = [];
      for (const x of b.list) { const g = SBK.slate[x.g], won = M.sbWins(x.pick, g, SBK.res[x.g]), pay = won ? Math.floor(x.amt * x.odds) : 0; stake += x.amt; back += pay; x.won = pay; lines.push(x); }
      let bank = null;
      if (back) bank = await withP(pid, () => store.add(pid, back));
      xp(pid, 3);
      if (back - stake >= 10000 && jackpot) jackpot(null, { name: b.name, game: 'sports', what: 'the Sportsbook', win: back - stake });
      SBK.bets.delete(pid);
      io.to('p:' + pid).emit('sb.paid', { id: SBK.id, back, stake, bank, list: lines });
    }
  }
  setInterval(() => {
    const t = Date.now();
    if (SBK.phase === 'bet' && t - SBK.t0 >= M.SB.BET_MS) {
      SBK.res = SBK.slate.map(g => M.playGame(g.kind, g.rh, g.ra, rnd)); SBK.phase = 'live'; SBK.t0 = t; sbSend(); return;
    }
    if (SBK.phase === 'live' && t - SBK.t0 >= M.SB.LIVE_MS + 1500) {
      SBK.phase = 'settling';
      SBK.hist.unshift({ id: SBK.id, games: SBK.slate.map((g, i) => ({ kind: g.kind, home: g.home, away: g.away, h: SBK.res[i].h, a: SBK.res[i].a, ot: SBK.res[i].ot })) }); SBK.hist.length = Math.min(SBK.hist.length, 10);
      sbSettle().catch(e => console.error('sb settle', e)).then(() => { SBK.phase = 'final'; SBK.t0 = Date.now(); sbSend(); });
      return;
    }
    if (SBK.phase === 'final' && t - SBK.t0 >= M.SB.END_MS) { SBK.id++; SBK.phase = 'bet'; SBK.t0 = t; SBK.slate = M.sbSlate(rnd); SBK.res = null; SBK.bets = new Map(); sbSend(); }
  }, 250).unref();

  function attach(socket) {
    REAL.attach(socket);
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrapP = fn => async (m, cb) => {
      try { if (!socket.pid) return fail(cb, 'signed_out'); const pid = socket.pid; await withP(pid, () => fn(m || {}, cb, pid)); }
      catch (e) { console.error('markets', e); fail(cb, 'Server problem, try again.'); }
    };
    const amtOf = v => { v = Math.floor(+v || 0); return v > 0 && v < 1e13 ? v : 0; };

    socket.on('bank.peek', wrapP(async (m, cb, pid) => {
      const r = await vaultNow(pid); if (!r) return fail(cb, 'signed_out');
      cb && cb(Object.assign(vaultView(r.v, r.p.bank), { paid: r.paid, days: r.days }));
    }));
    socket.on('bank.move', wrapP(async (m, cb, pid) => {
      const amt = amtOf(m.amt); if (!amt) return fail(cb, 'Enter an amount.');
      const r = await vaultNow(pid); if (!r) return fail(cb, 'signed_out');
      let v = r.v, bank;
      if (m.dir === 'in') {
        if (amt < M.BANK.MIN) return fail(cb, 'Deposit at least ' + M.BANK.MIN + ' chips.');
        bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        v = M.vaultDeposit(v, amt, Date.now());
      } else {
        if (amt > v.bal) return fail(cb, 'You only have ' + fmt(v.bal) + ' in the vault.');
        v = M.vaultWithdraw(v, amt); bank = await store.add(pid, amt);
      }
      await store.stat(pid, { vault: v, held: heldOf(Object.assign({}, r.st, { vault: v })) });
      cb && cb(Object.assign(vaultView(v, bank), { paid: r.paid, days: r.days, ok: true }));
    }));

    socket.on('st.watch', wrapP(async (m, cb, pid) => {
      await exReady;
      if (m.on === false) { socket.leave('st'); return cb && cb({ ok: true }); }
      socket.join('st'); const p = await store.get(pid);
      cb && cb(Object.assign(exPublic(true), { me: portfolio((p && p.stats) || {}), orders: EX.ord[pid] || [], bank: p ? p.bank : 0 }));
    }));
    socket.on('st.trade', wrapP(async (m, cb, pid) => {
      await exReady;
      const s = M.BY_SYM[m.sym], n = Math.floor(+m.n || 0); if (!s) return fail(cb, 'Pick a stock.');
      if (!(n > 0 && n < 1e9)) return fail(cb, 'Enter how many shares.');
      const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, stocks = Object.assign({}, st.stocks || {}), price = EX.S.P[s.sym], h = Object.assign({ n: 0, cost: 0 }, stocks[s.sym] || {});
      let bank, chips;
      if (m.act === 'buy') {
        chips = M.buyCost(price, n); bank = await store.add(pid, -chips); if (bank == null) return fail(cb, 'Not enough chips: ' + n + ' ' + s.sym + ' costs ' + fmt(chips) + '.');
        h.n += n; h.cost += chips;
      } else if (m.act === 'sell') {
        if (n > h.n) return fail(cb, 'You only own ' + h.n + ' ' + s.sym + '.');
        chips = M.sellBack(price, n); const part = Math.round(h.cost * n / h.n); h.cost -= part; h.n -= n; bank = await store.add(pid, chips);
        const gain = chips - part; if (gain >= 10000 && jackpot) jackpot(socket, { name: p.name, game: 'stocks', what: 'the FELT Exchange · ' + s.sym, win: gain });
      } else return fail(cb, 'Buy or sell?');
      if (h.n > 0) stocks[s.sym] = h; else delete stocks[s.sym];
      await store.stat(pid, { stocks, held: heldOf(Object.assign({}, st, { stocks })) });
      xp(pid, 2);
      cb && cb({ ok: true, price, chips, bank, me: portfolio({ stocks }) });
    }));

    socket.on('st.chart', (m, cb) => { exReady.then(() => { const s = M.BY_SYM[m && m.sym]; if (!s) return cb && cb({ error: 'Pick a stock.' }); cb && cb({ sym: s.sym, tf: m.tf === '15m' ? '15m' : '1m', c: (m.tf === '15m' ? EX.S.c15 : EX.S.c1)[s.sym] }); }); });
    socket.on('st.order', wrapP(async (m, cb, pid) => {
      await exReady;
      const s = M.BY_SYM[m.sym], n = Math.floor(+m.n || 0), px = Math.round(+m.px * 100) / 100, type = m.type; if (!s) return fail(cb, 'Pick a stock.');
      if (!['buy', 'sell', 'stop'].includes(type)) return fail(cb, 'Pick an order type.');
      if (!(n > 0 && n < 1e9)) return fail(cb, 'Enter how many shares.');
      if (!(px >= M.EX.MIN_PRICE && px < 1e9)) return fail(cb, 'Enter a price.');
      const list = EX.ord[pid] = EX.ord[pid] || []; if (list.length >= M.EX.ORDERS) return fail(cb, 'You can have ' + M.EX.ORDERS + ' open orders at once.');
      const now = EX.S.P[s.sym];
      if (type === 'buy' && px >= now) return fail(cb, 'A limit buy needs a price below now (' + now + '). Just buy instead.');
      if (type === 'sell' && px <= now) return fail(cb, 'A limit sell needs a price above now (' + now + '). Just sell instead.');
      if (type === 'stop' && px >= now) return fail(cb, 'A stop-loss needs a price below now (' + now + ').');
      const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}; let bank = p.bank, esc = 0;
      if (type !== 'buy') { const h = (st.stocks || {})[s.sym]; const already = list.filter(o => o.sym === s.sym && o.type !== 'buy').reduce((a, o) => a + o.n, 0); if (!h || h.n < n + already) return fail(cb, 'You own ' + (h ? h.n : 0) + ' ' + s.sym + (already ? ' (' + already + ' already in orders)' : '') + '.'); }
      else { esc = M.buyCost(px, n); bank = await store.add(pid, -esc); if (bank == null) { if (!list.length) delete EX.ord[pid]; return fail(cb, 'Not enough chips: that order holds ' + fmt(esc) + '.'); } }
      list.push({ id: crypto.randomBytes(4).toString('hex'), sym: s.sym, type, n, px, esc, at: Date.now() });
      await store.stat(pid, { ordEsc: ordEsc(list), held: heldOf(Object.assign({}, st, { ordEsc: ordEsc(list) })) }); await saveOrders();
      cb && cb({ ok: true, bank, orders: list });
    }));
    socket.on('st.cancel', wrapP(async (m, cb, pid) => {
      const list = EX.ord[pid] || [], i = list.findIndex(o => o.id === m.id); if (i < 0) return fail(cb, 'That order already filled or was cancelled.');
      const o = list.splice(i, 1)[0]; const p = await store.get(pid); let bank = p ? p.bank : 0;
      if (o.type === 'buy' && o.esc) bank = await store.add(pid, o.esc);
      if (!list.length) delete EX.ord[pid];
      const st = (p && p.stats) || {}; await store.stat(pid, { ordEsc: ordEsc(list), held: heldOf(Object.assign({}, st, { ordEsc: ordEsc(list) })) }); await saveOrders();
      cb && cb({ ok: true, bank, orders: list });
    }));
    if (process.env.FAIRPLAY_TEST === '1') socket.on('test.px', (m, cb) => { if (M.BY_SYM[m.sym]) EX.S.P[m.sym] = +m.px; cb && cb({ ok: true, P: EX.S.P[m.sym] }); });
    socket.on('st.floor', (m, cb) => { if (m && m.on === false) socket.leave('stfloor'); else socket.join('stfloor'); cb && cb({ ok: true }); });

    socket.on('sb.peek', (m, cb) => { cb && cb(sbPublic()); });
    socket.on('st.peek', (m, cb) => { exReady.then(() => cb && cb(exPublic(false))); });
    socket.on('sb.watch', (m, cb) => { if (m && m.on === false) socket.leave('sb'); else socket.join('sb'); cb && cb(sbPublic(socket.pid)); });
    socket.on('sb.bet', wrapP(async (m, cb, pid) => {
      if (closing || SBK.phase !== 'bet' || Date.now() - SBK.t0 > M.SB.BET_MS - 500) return fail(cb, 'Betting is closed. The next games open soon.');
      const gi = Math.floor(+m.g), g = SBK.slate[gi]; if (!g) return fail(cb, 'Pick a game.');
      if (!M.sbPicks(g).includes(m.pick)) return fail(cb, 'Pick a side.');
      const amt = amtOf(m.amt); if (amt < M.SB.MIN) return fail(cb, 'Bets start at ' + M.SB.MIN + '.');
      const id = SBK.id, bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (SBK.phase !== 'bet' || SBK.id !== id) { await store.add(pid, amt); return fail(cb, 'Too late, the games started.'); }
      let b = SBK.bets.get(pid); if (!b) { const p = await store.get(pid); b = { name: p ? p.name : 'Player', list: [] }; SBK.bets.set(pid, b); }
      if (b.list.length >= 30) { await store.add(pid, amt); return fail(cb, 'That’s a full bet slip for these games.'); }
      b.list.push({ g: gi, pick: m.pick, amt, odds: g.odds[m.pick] });
      cb && cb({ ok: true, bank, mine: b.list, id });
    }));
  }
  async function onSignIn(pid) {
    const r = await withP(pid, () => vaultNow(pid)); if (r && r.paid) io.to('p:' + pid).emit('bank.paid', { paid: r.paid, days: r.days, bal: r.v.bal });
  }
  return { attach, onSignIn, sbState: () => sbPublic(), exState: () => exPublic(false), real: REAL };
};

},
"src/markets.js": function(module, exports, require, __dirname){
(function (root) {
  /* ===================== CHIP BANK =====================
     Interest pays once every 24 hours on the LOWEST balance the vault had during that day, so money has to sit a full day
     to earn (no depositing a minute before payday). The rate comes from one of the PLANS below (server env BANK_PLAN):
       tiered  10% on the first 10K, 5% on the next 40K, 1% on the next 450K (max 7,500 a day; the Dec 18 Money Row rule)
       week10  10% a week, compounding every day (1.37% a day, no limit)
       day10   10% a day, compounding, no limit (the default: Kason's pick, Dec 19)
       day10cap 10% a day, compounding, at most 25,000 a day
       day10month 10% a day, compounding, but at most MONTH_CAP (2,000,000) earned per calendar month, Central time
         (the default: Kason's pick, Dec 22, "10 percent a day but they can only earn 1.5-2.5 million a month"). Server env
         BANK_MONTH_CAP changes the cap.
     Interest is added when you visit the bank (or sign in); up to KEEP_DAYS missed days are paid (compounded) when you come back. */
  var DAY = 24 * 3600e3;
  var PLANS = {
    tiered: { TIERS: [[10000, 0.10], [50000, 0.05], [500000, 0.01]], KEEP_DAYS: 3, label: 'Up to 10% a day' },
    week10: { RATE: Math.pow(1.1, 1 / 7) - 1, KEEP_DAYS: 30, label: '10% a week, paid daily' },
    day10: { RATE: 0.10, KEEP_DAYS: 30, label: '10% a day' },
    day10cap: { RATE: 0.10, CAP: 25000, KEEP_DAYS: 7, label: '10% a day' },
    day10month: { RATE: 0.10, MONTH_CAP: 2000000, KEEP_DAYS: 30, label: '10% a day, up to 2M a month' }
  };
  var BANK = { DAY: DAY, MIN: 10, PLAN: 'day10month', PLANS: PLANS };
  function bankPlan(name) {
    var P = PLANS[name] || PLANS.day10month; BANK.PLAN = PLANS[name] ? name : 'day10month';
    BANK.TIERS = P.TIERS || null; BANK.RATE = P.RATE || 0; BANK.CAP = P.CAP || 0; BANK.MONTH_CAP = P.MONTH_CAP || 0; BANK.KEEP_DAYS = P.KEEP_DAYS; BANK.LABEL = P.label;
    api.MAX_DAILY = MAX_DAILY = BANK.TIERS ? interestOn(1e15) : BANK.CAP || 0;
    return BANK;
  }
  function interestOn(bal) {
    if (!BANK.TIERS) { var x = Math.floor(bal * BANK.RATE); return BANK.CAP ? Math.min(BANK.CAP, x) : x; }
    var i = 0, lo = 0;
    for (var k = 0; k < BANK.TIERS.length; k++) { var hi = BANK.TIERS[k][0]; if (bal > lo) i += (Math.min(bal, hi) - lo) * BANK.TIERS[k][1]; lo = hi; }
    return Math.floor(i);
  }
  var MAX_DAILY = 0;
  function vaultClean(v) { v = v || {}; return { bal: Math.max(0, Math.floor(+v.bal || 0)), low: Math.max(0, Math.floor(+v.low || 0)), t: +v.t || 0, earned: Math.max(0, Math.floor(+v.earned || 0)), last: v.last || null, mo: typeof v.mo === 'string' ? v.mo : '', moPaid: Math.max(0, Math.floor(+v.moPaid || 0)) }; }
  function monthOf(ms) { var d = new Date(ms - 6 * 3600e3); return d.getUTCFullYear() + '-' + (d.getUTCMonth() < 9 ? '0' : '') + (d.getUTCMonth() + 1); }
  function monthLeft(v, ms) { if (!BANK.MONTH_CAP) return Infinity; v = vaultClean(v); return Math.max(0, BANK.MONTH_CAP - (v.mo === monthOf(ms) ? v.moPaid : 0)); }
  function vaultAccrue(v, now) {
    v = vaultClean(v); var paid = 0, days = 0;
    if (!v.bal || !v.t) return { v: v, paid: 0, days: 0 };
    while (now - v.t >= BANK.DAY) {
      if (days < BANK.KEEP_DAYS) {
        var i = interestOn(Math.min(v.low, v.bal));
        if (BANK.MONTH_CAP) { var pay = v.t + BANK.DAY, mo = monthOf(pay); if (v.mo !== mo) { v.mo = mo; v.moPaid = 0; } i = Math.min(i, Math.max(0, BANK.MONTH_CAP - v.moPaid)); v.moPaid += i; }
        v.bal += i; paid += i; days++;
      }
      v.t += BANK.DAY; v.low = v.bal;
      if (now - v.t > BANK.DAY * 60) { v.t = now; break; }   // long gone: just restart the clock
    }
    if (paid) { v.earned += paid; v.last = { amt: paid, at: now, days: days }; }
    return { v: v, paid: paid, days: days };
  }
  function vaultDeposit(v, amt, now) { v = vaultClean(v); if (!v.bal) { v.t = now; v.low = amt; } v.bal += amt; return v; }
  function vaultWithdraw(v, amt) { v = vaultClean(v); v.bal -= amt; v.low = Math.min(v.low, v.bal); if (!v.bal) { v.t = 0; v.low = 0; } return v; }
  function vaultProject(bal, n, left) { var cap = left == null ? (BANK.MONTH_CAP || Infinity) : left; for (var d = 0; d < n; d++) { var i = Math.min(interestOn(bal), cap); bal += i; cap -= i; } return bal; }

  /* ===================== FELT EXCHANGE (play-money stocks) =====================
     Made-up companies in sectors. Prices move every TICK like real markets do, but stay fair (a martingale: on average a
     share keeps its value, so nobody can farm it):
       return = beta x MARKET + SECTOR + own move, each with its own volatility that clusters (calm stretches, then wild ones,
       GARCH style), busier near each hourly session's open and close, and fat-tailed overall.
       Scheduled earnings (announced ahead, the stock gets jumpy before), sector news and market-wide news jump prices.
       Every jump is mean-neutral (lognormal with the -s^2/2 correction), so up and down are equally likely in value.
     Your trades never move the price. Buying and selling each cost a 0.5% fee. */
  var SECTORS = {
    tech: { name: 'Tech', col: '#5fb0ff' }, space: { name: 'Space', col: '#ff7a3d' }, food: { name: 'Food', col: '#ffcf4a' },
    fun: { name: 'Media & Fun', col: '#c38cff' }, money: { name: 'Finance', col: '#3ddc84' }, power: { name: 'Energy', col: '#7fe3d6' }, shop: { name: 'Retail', col: '#ff8ab3' }
  };
  var STOCKS = [
    { sym: 'FELT', name: 'FELT Casino Corp', sec: 'money', base: 250, dvol: 0.04, beta: 1.0, sh: 40, col: '#e9bd55' },
    { sym: 'BVLT', name: 'Big Vault Bank', sec: 'money', base: 500, dvol: 0.025, beta: 0.9, sh: 30, col: '#3ddc84' },
    { sym: 'ROKT', name: 'Blast Off Rocketry', sec: 'space', base: 120, dvol: 0.09, beta: 1.4, sh: 25, col: '#ff7a3d' },
    { sym: 'ORBT', name: 'Orbit Taxi', sec: 'space', base: 35, dvol: 0.09, beta: 1.6, sh: 60, col: '#ffa36b' },
    { sym: 'PIXL', name: 'Pixel Arcade Holdings', sec: 'tech', base: 90, dvol: 0.05, beta: 1.2, sh: 50, col: '#5fb0ff' },
    { sym: 'BYTE', name: 'Byte Bros Software', sec: 'tech', base: 180, dvol: 0.045, beta: 1.15, sh: 70, col: '#7cc4ff' },
    { sym: 'CHPZ', name: 'Chipz Semiconductors', sec: 'tech', base: 140, dvol: 0.06, beta: 1.35, sh: 60, col: '#9ad8ff' },
    { sym: 'MOON', name: 'Moonshot Memes', sec: 'fun', base: 15, dvol: 0.12, beta: 1.8, sh: 120, col: '#c38cff' },
    { sym: 'GGEZ', name: 'GG Games Studio', sec: 'fun', base: 64, dvol: 0.06, beta: 1.1, sh: 45, col: '#a77bff' },
    { sym: 'TUNE', name: 'TuneCloud Music', sec: 'fun', base: 28, dvol: 0.07, beta: 1.0, sh: 80, col: '#e19cff' },
    { sym: 'TACO', name: 'Taco Tuesday Inc', sec: 'food', base: 60, dvol: 0.035, beta: 0.7, sh: 40, col: '#ffcf4a' },
    { sym: 'SLCE', name: 'Slice Pizza Co', sec: 'food', base: 75, dvol: 0.035, beta: 0.7, sh: 35, col: '#ff6b6b' },
    { sym: 'BRGR', name: 'Burger Barn', sec: 'food', base: 48, dvol: 0.03, beta: 0.6, sh: 55, col: '#ffb14a' },
    { sym: 'SNOW', name: 'Snow Day Industries', sec: 'power', base: 40, dvol: 0.06, beta: 0.8, sh: 30, col: '#bfe9ff' },
    { sym: 'VOLT', name: 'Volt Battery Works', sec: 'power', base: 110, dvol: 0.07, beta: 1.3, sh: 40, col: '#7fe3d6' },
    { sym: 'KICK', name: 'Kickstep Sneakers', sec: 'shop', base: 95, dvol: 0.045, beta: 1.0, sh: 35, col: '#ff8ab3' }
  ];
  var EX = { TICK: 5000, FEE: 0.005, HIST: 240, HIST_MS: 30000, MIN_PRICE: 1, SESSION: 3600e3, C1: 240, C15: 192, INDEX0: 5000, ORDERS: 10 };
  var TPD = 24 * 3600e3 / EX.TICK;   // ticks per day
  var BY_SYM = {}; STOCKS.forEach(function (s) { BY_SYM[s.sym] = s; s.vol = 0.55 * s.dvol / Math.sqrt(TPD); });   // the rest of the daily move comes from news and earnings
  function gauss(rnd) { var u = (rnd(1e9) + 1) / (1e9 + 1), v = (rnd(1e9) + 1) / (1e9 + 1); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  var MIX = { mkt: 0.35, sec: 0.25, own: 0.40 };
  function exInit(saved, now, rnd) {
    var S = { P: {}, open: {}, hist: {}, news: [], hm: 1, hs: {}, ho: {}, c1: {}, c15: {}, vol: {}, earn: {}, nextSec: 0, nextMac: 0, day: null, idx0: null };
    saved = saved || {};
    for (var k in SECTORS) S.hs[k] = (saved.hs || {})[k] || 1;
    STOCKS.forEach(function (s) {
      var p = (saved.P || {})[s.sym]; S.P[s.sym] = p > 0 ? p : s.base; S.open[s.sym] = (saved.open || {})[s.sym] || S.P[s.sym];
      S.hist[s.sym] = ((saved.hist || {})[s.sym] || []).slice(-EX.HIST); S.ho[s.sym] = (saved.ho || {})[s.sym] || 1;
      S.c1[s.sym] = ((saved.c1 || {})[s.sym] || []).slice(-EX.C1); S.c15[s.sym] = ((saved.c15 || {})[s.sym] || []).slice(-EX.C15); S.vol[s.sym] = 0;
      var e = (saved.earn || {})[s.sym]; S.earn[s.sym] = e > now ? e : now + 600e3 + rnd(6 * 3600e3);   // first earnings: 10 min to 6 h out
    });
    S.hm = saved.hm || 1; S.news = (saved.news || []).slice(0, 12); S.idx0 = saved.idx0 || null; S.day = saved.day || null;
    S.nextSec = now + 300e3 + rnd(900e3); S.nextMac = now + 900e3 + rnd(1800e3);
    if (!S.idx0) S.idx0 = exCap(S) / EX.INDEX0;
    return S;
  }
  function exCap(S) { var c = 0; STOCKS.forEach(function (s) { c += S.P[s.sym] * s.sh; }); return c; }
  function exIndex(S) { return Math.round(exCap(S) / S.idx0 * 100) / 100; }
  function sessionMul(now) { var f = (now % EX.SESSION) / EX.SESSION, x = 2 * f - 1; return 0.75 + 1.25 * x * x * x * x; }
  function clampH(h, lo, hi) { return h < lo ? lo : h > hi ? hi : h; }
  function jump(p, sig, rnd) { return p * Math.exp(sig * gauss(rnd) - sig * sig / 2); }   // mean-neutral jump
  var EARN_UP = ['{n} crushes earnings', '{n} beats every forecast', '{n} raises its outlook', 'Record quarter for {n}', '{n} profits double'];
  var EARN_DN = ['{n} misses earnings', '{n} cuts its outlook', 'Weak quarter for {n}', '{n} sales slump', '{n} warns on profits'];
  var CO_UP = ['{n} signs a mystery deal', 'Kids everywhere want {n}', '{n} goes viral', 'Analysts upgrade {n}', '{n} unveils a hit product'];
  var CO_DN = ['{n} recalls a product', '{n} CEO caught napping', 'Analysts downgrade {n}', '{n} warehouse floods', '{n} app crashes for hours'];
  var SEC_UP = ['{s} stocks rally on big demand', 'Investors pile into {s}', '{s} sector hits a record'];
  var SEC_DN = ['{s} stocks slide on new rules', 'Investors dump {s} shares', '{s} sector cools off'];
  var MAC_UP = ['Markets cheer strong jobs report', 'Interest rates cut, stocks jump', 'Holiday spending beats hopes'];
  var MAC_DN = ['Recession worries hit markets', 'Rates rise, stocks wobble', 'Global markets in a sell-off'];
  function pickT(L, rnd) { return L[rnd(L.length)]; }
  function exStep(S, rnd, now) {
    var out = [], sm = sessionMul(now), zm = gauss(rnd), zs = {}, k;
    for (k in SECTORS) zs[k] = gauss(rnd);
    STOCKS.forEach(function (s) {
      var p = S.P[s.sym], pre = S.earn[s.sym] - now < 1800e3 ? 1.6 : 1;   // jumpy in the half hour before earnings
      var vm = s.vol * Math.sqrt(MIX.mkt * S.hm) * sm, vs = s.vol * Math.sqrt(MIX.sec * S.hs[s.sec]) * sm, vo = s.vol * Math.sqrt(MIX.own * S.ho[s.sym]) * sm * pre;
      var bm = s.beta, zo = gauss(rnd), r = bm * vm * zm + vs * zs[s.sec] + vo * zo, v2 = bm * bm * vm * vm + vs * vs + vo * vo;
      var n = p * Math.exp(r - v2 / 2);
      if (n > s.base * 40) n = p;   // runaway guard
      S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100);
      S.ho[s.sym] = clampH(0.004 + 0.012 * zo * zo * S.ho[s.sym] + 0.984 * S.ho[s.sym], 0.35, 5);
      S.vol[s.sym] = Math.round((S.vol[s.sym] || 0) + s.sh * 40 * (0.4 + Math.abs(r) / Math.sqrt(v2 || 1e-9)) * sm * (0.5 + rnd(100) / 100));
    });
    S.hm = clampH(0.004 + 0.012 * zm * zm * S.hm + 0.984 * S.hm, 0.35, 6);
    for (k in SECTORS) S.hs[k] = clampH(0.004 + 0.012 * zs[k] * zs[k] * S.hs[k] + 0.984 * S.hs[k], 0.35, 5);
    STOCKS.forEach(function (s) {
      if (now < S.earn[s.sym]) return;
      S.earn[s.sym] = now + 6 * 3600e3 + rnd(6 * 3600e3);
      var p = S.P[s.sym], n = jump(p, Math.min(0.08, s.dvol * 0.45), rnd), up = n >= p;
      S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100); S.ho[s.sym] = Math.min(5, S.ho[s.sym] * 2.2);
      out.push({ kind: 'earn', sym: s.sym, up: up, pct: Math.round((n / p - 1) * 1000) / 10, text: pickT(up ? EARN_UP : EARN_DN, rnd).replace('{n}', s.name), at: now });
    });
    if (now >= S.nextSec) {
      S.nextSec = now + 1200e3 + rnd(1800e3);
      if (rnd(2)) {
        var s1 = STOCKS[rnd(STOCKS.length)], p1 = S.P[s1.sym], n1 = jump(p1, s1.dvol * 0.4, rnd), u1 = n1 >= p1;
        S.P[s1.sym] = Math.max(EX.MIN_PRICE, Math.round(n1 * 100) / 100); S.ho[s1.sym] = Math.min(5, S.ho[s1.sym] * 1.6);
        out.push({ kind: 'co', sym: s1.sym, up: u1, pct: Math.round((n1 / p1 - 1) * 1000) / 10, text: pickT(u1 ? CO_UP : CO_DN, rnd).replace('{n}', s1.name), at: now });
      } else {
        var keys = Object.keys(SECTORS), sk = keys[rnd(keys.length)], z = gauss(rnd), sig = 0.025;
        STOCKS.forEach(function (s) { if (s.sec !== sk) return; var f = Math.exp(sig * z - sig * sig / 2); S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(S.P[s.sym] * f * 100) / 100); });
        S.hs[sk] = Math.min(5, S.hs[sk] * 1.8);
        out.push({ kind: 'sec', sec: sk, up: z >= 0, pct: Math.round((Math.exp(sig * z - sig * sig / 2) - 1) * 1000) / 10, text: pickT(z >= 0 ? SEC_UP : SEC_DN, rnd).replace('{s}', SECTORS[sk].name), at: now });
      }
    }
    if (now >= S.nextMac) {
      S.nextMac = now + 3600e3 + rnd(5400e3);
      var zz = gauss(rnd), sg = 0.015, bf = 0;
      STOCKS.forEach(function (s) { var sb = sg * s.beta, f = Math.exp(sb * zz - sb * sb / 2); S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(S.P[s.sym] * f * 100) / 100); });
      S.hm = Math.min(6, S.hm * 2);
      bf = Math.exp(sg * zz - sg * sg / 2);
      out.push({ kind: 'mkt', up: zz >= 0, pct: Math.round((bf - 1) * 1000) / 10, text: pickT(zz >= 0 ? MAC_UP : MAC_DN, rnd), at: now });
    }
    out.forEach(function (n) { S.news.unshift(n); }); if (S.news.length > 12) S.news.length = 12;
    return out;
  }
  function exCandles(S, now) {
    var m1 = Math.floor(now / 60e3) * 60e3, m15 = Math.floor(now / 900e3) * 900e3;
    STOCKS.forEach(function (s) {
      var p = S.P[s.sym], v = S.vol[s.sym] || 0;
      [[S.c1[s.sym], m1, EX.C1], [S.c15[s.sym], m15, EX.C15]].forEach(function (x) {
        var L = x[0], c = L[L.length - 1];
        if (!c || c[0] !== x[1]) { L.push([x[1], c ? c[4] : p, Math.max(p, c ? c[4] : p), Math.min(p, c ? c[4] : p), p, v]); if (L.length > x[2]) L.shift(); }
        else { if (p > c[2]) c[2] = p; if (p < c[3]) c[3] = p; c[4] = p; c[5] += v; }
      });
      S.vol[s.sym] = 0;
    });
  }
  function buyCost(price, n) { var c = price * n; return Math.ceil(c + Math.max(1, c * EX.FEE)); }
  function sellBack(price, n) { var c = price * n; return Math.max(0, Math.floor(c - Math.max(1, c * EX.FEE))); }
  function stockStep(p, s, rnd) { var z = gauss(rnd), n = p * Math.exp(s.vol * z - s.vol * s.vol / 2); return Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100); }
  function orderHits(o, p) { return o.type === 'buy' ? p <= o.px : o.type === 'sell' ? p >= o.px : o.type === 'stop' ? p <= o.px : false; }

  /* ===================== SPORTSBOOK (simulated games) =====================
     Every slate has one football, one basketball and one soccer game between made-up teams. Odds come from simulating
     the same game model thousands of times; the payout keeps a 6% house edge (like a real book's vig).
     Bets: either team to win (soccer can also end in a draw), or total points over / under the line. */
  var SPORTS = {
    football: { name: 'Football', league: 'FFL', teams: ['Iron Bison', 'Lake Loons', 'Desert Coyotes', 'Harbor Krakens', 'Thunder Moose', 'Metro Pigeons', 'Polar Penguins', 'Canyon Rattlers', 'Prairie Dogs', 'Storm Yetis'], draw: false },
    hoops: { name: 'Basketball', league: 'FBA', teams: ['Sky Hawks', 'Neon Llamas', 'Frost Giants', 'Road Runners', 'Velvet Foxes', 'Rocket Raccoons', 'Night Owls', 'Lava Lizards', 'Cosmic Comets', 'Disco Dolphins'], draw: false },
    soccer: { name: 'Soccer', league: 'FELT Cup', teams: ['FC Felt', 'Dynamo Dice', 'Real Royal Flush', 'Athletic Aces', 'Sporting Chips', 'Inter Jackpot', 'United Rollers', 'Club Bluff', 'Racing Reds', 'Olympic Blinds'], draw: true }
  };
  var SB = { KINDS: ['football', 'hoops', 'soccer'], BET_MS: 90000, LIVE_MS: 60000, END_MS: 12000, EDGE: 0.06, MIN: 10, MAX: 1e12, SIMS: 8000 };
  function poisson(lam, rnd) { var L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= (rnd(1e9) + 0.5) / 1e9; } while (p > L && k < 60); return k - 1; }
  function playGame(kind, rh, ra, rnd, lite) {
    var ev = [], h = 0, a = 0, ot = false, i;
    function put(side, pts, t) { if (side) a += pts; else h += pts; if (!lite) ev.push([t, side, pts]); }
    var T = function () { return rnd(10000) / 10000; };
    if (kind === 'football') {
      for (var side = 0; side < 2; side++) { var r = side ? ra : rh, n = poisson(Math.max(0.6, 3.4 + r * 0.9 + (side ? 0 : 0.2)), rnd); for (i = 0; i < n; i++) put(side, rnd(100) < 58 ? 7 : 3, T()); }
      if (h === a) { ot = true; var ph = 1 / (1 + Math.exp(-(rh - ra) * 0.9)); put(rnd(1000) < ph * 1000 ? 0 : 1, rnd(2) ? 3 : 6, 1.05); }
    } else if (kind === 'hoops') {
      for (var s2 = 0; s2 < 2; s2++) { var r2 = s2 ? ra : rh, tot = Math.max(70, Math.round(104 + r2 * 6 + (s2 ? 0 : 1.5) + gauss(rnd) * 10)), got = 0;
        while (got < tot) { var pts = Math.min(tot - got, [2, 2, 2, 3, 3, 1][rnd(6)]); got += pts; put(s2, pts, T()); } }
      while (h === a) { ot = true; var ph2 = 1 / (1 + Math.exp(-(rh - ra) * 0.6)), w = rnd(1000) < ph2 * 1000 ? 0 : 1, extra = 6 + rnd(8); put(w, extra + 1 + rnd(5), 1.02 + rnd(8) / 100); put(1 - w, extra, 1.01 + rnd(8) / 100); }
    } else {
      var gh = poisson(Math.max(0.3, 1.45 + rh * 0.35), rnd), ga = poisson(Math.max(0.3, 1.2 + ra * 0.35), rnd);
      for (i = 0; i < gh; i++) put(0, 1, T()); for (i = 0; i < ga; i++) put(1, 1, T());
    }
    if (!lite) ev.sort(function (x, y) { return x[0] - y[0]; });
    return { h: h, a: a, ot: ot, ev: ev };
  }
  function fast(n) { return Math.floor(Math.random() * n); }
  function oddsOf(p) { if (!(p > 0)) return 0; return Math.max(1.05, Math.floor((1 - SB.EDGE) / p * 100) / 100); }
  function sbGame(kind, rnd) {
    var S = SPORTS[kind], i = rnd(S.teams.length), j = rnd(S.teams.length - 1); if (j >= i) j++;
    var rh = (rnd(2001) - 1000) / 1000, ra = (rnd(2001) - 1000) / 1000, wh = 0, wa = 0, dr = 0, tots = [];
    for (var k = 0; k < SB.SIMS; k++) { var g = playGame(kind, rh, ra, fast, true); if (g.h > g.a) wh++; else if (g.a > g.h) wa++; else dr++; tots.push(g.h + g.a); }
    tots.sort(function (x, y) { return x - y; });
    var line = tots[Math.floor(tots.length / 2)] + 0.5, over = 0; for (k = 0; k < tots.length; k++) if (tots[k] > line) over++;
    var po = over / SB.SIMS, odds = { home: oddsOf(wh / SB.SIMS), away: oddsOf(wa / SB.SIMS), over: oddsOf(po), under: oddsOf(1 - po) };
    if (S.draw) odds.draw = oddsOf(dr / SB.SIMS);
    return { kind: kind, home: S.teams[i], away: S.teams[j], rh: rh, ra: ra, line: line, odds: odds };
  }
  function sbSlate(rnd) { return SB.KINDS.map(function (k) { return sbGame(k, rnd); }); }
  function sbPicks(g) { return g.kind === 'soccer' ? ['home', 'draw', 'away', 'over', 'under'] : ['home', 'away', 'over', 'under']; }
  function sbWins(pick, g, res) {
    var t = res.h + res.a;
    if (pick === 'home') return res.h > res.a; if (pick === 'away') return res.a > res.h; if (pick === 'draw') return res.h === res.a;
    if (pick === 'over') return t > g.line; if (pick === 'under') return t < g.line; return false;
  }
  function sbScoreAt(res, f) { var h = 0, a = 0; for (var i = 0; i < res.ev.length; i++) { var e = res.ev[i]; if (e[0] <= f) { if (e[1]) a += e[2]; else h += e[2]; } } return { h: h, a: a }; }

  var api = { BANK: BANK, PLANS: PLANS, bankPlan: bankPlan, interestOn: interestOn, MAX_DAILY: 0, vaultClean: vaultClean, monthOf: monthOf, monthLeft: monthLeft, vaultAccrue: vaultAccrue, vaultDeposit: vaultDeposit, vaultWithdraw: vaultWithdraw, vaultProject: vaultProject,
    STOCKS: STOCKS, SECTORS: SECTORS, BY_SYM: BY_SYM, EX: EX, exInit: exInit, exStep: exStep, exCandles: exCandles, exIndex: exIndex, sessionMul: sessionMul, stockStep: stockStep, orderHits: orderHits, buyCost: buyCost, sellBack: sellBack, gauss: gauss,
    SPORTS: SPORTS, SB: SB, playGame: playGame, sbGame: sbGame, sbSlate: sbSlate, sbPicks: sbPicks, sbWins: sbWins, sbScoreAt: sbScoreAt, oddsOf: oddsOf };
  bankPlan('day10month');   // Kason, Dec 22: 10% a day, at most 2M earned a month
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_MARKETS = api;
})(this);

},
"server/sports-real.js": function(module, exports, require, __dirname){
const crypto = require('crypto');

const BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
const LEAGUES = [
  { id: 'nfl', path: 'football/nfl', name: 'NFL', sport: 'football', icon: '🏈', sd: 13.5 },
  { id: 'nba', path: 'basketball/nba', name: 'NBA', sport: 'hoops', icon: '🏀', sd: 12 },
  { id: 'nhl', path: 'hockey/nhl', name: 'NHL', sport: 'hockey', icon: '🏒', sd: 0 },
  { id: 'cfb', path: 'football/college-football', name: 'College Football', sport: 'football', icon: '🏈', sd: 15 },
  { id: 'cbb', path: 'basketball/mens-college-basketball', name: 'College Hoops', sport: 'hoops', icon: '🏀', sd: 11 },
  { id: 'epl', path: 'soccer/eng.1', name: 'Premier League', sport: 'soccer', icon: '⚽', sd: 0, draw: true },
  { id: 'ucl', path: 'soccer/uefa.champions', name: 'Champions League', sport: 'soccer', icon: '⚽', sd: 0, draw: true },
  { id: 'mlb', path: 'baseball/mlb', name: 'MLB', sport: 'baseball', icon: '⚾', sd: 0 }
];
const LG = {}; LEAGUES.forEach(l => { LG[l.id] = l; });
const R = { EDGE: 0.06, MIN: 10, LOCK_MS: 60e3, PER_LEAGUE: 16, MAX_SLIPS: 40, DONE_KEEP: 20 };

/* ---------------- pure helpers ---------------- */
const num = v => { if (v == null || v === '') return null; if (typeof v === 'number') return isFinite(v) ? v : null; const s = String(v).trim().replace(/^[ou]/i, ''); if (/^even$/i.test(s)) return 100; const n = parseFloat(s); return isFinite(n) ? n : null; };
const amProb = a => a == null || a === 0 ? null : a > 0 ? 100 / (a + 100) : -a / (-a + 100);
const decOf = p => !(p > 0 && p < 1) ? 0 : Math.max(1.05, Math.floor((1 - R.EDGE) / p * 100) / 100);
const phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
const hex = c => /^[0-9a-f]{6}$/i.test(c || '') ? '#' + c : null;

function parseEvent(e, lg) {
  try {
    const c = (e.competitions || [])[0]; if (!c) return null;
    const side = w => (c.competitors || []).find(x => x.homeAway === w);
    const H = side('home'), A = side('away'); if (!H || !A || !H.team || !A.team) return null;
    const st = (e.status || c.status || {}).type || {};
    const team = x => ({ name: x.team.displayName || x.team.name || '?', short: x.team.shortDisplayName || x.team.name || x.team.abbreviation || '?', abbr: x.team.abbreviation || '', col: hex(x.team.color) || '#33415c', alt: hex(x.team.alternateColor) || '#ffffff', sc: num(x.score), rec: ((x.records || [])[0] || {}).summary || '' });
    const ev = { id: String(e.id), lg: lg.id, t: Date.parse(e.date || c.date), name: e.shortName || e.name || '', home: team(H), away: team(A),
      state: st.state || 'pre', done: !!st.completed, stName: st.name || '', detail: st.shortDetail || st.detail || '', odds: null };
    ev.cancel = /POSTPONED|CANCELED|CANCELLED|SUSPENDED|FORFEIT/.test(ev.stName) && !ev.done;
    if (!isFinite(ev.t)) return null;
    ev.odds = parseOdds((c.odds || [])[0], ev, lg);
    return ev;
  } catch (err) { return null; }
}
function parseOdds(o, ev, lg) {
  if (!o) return null;
  const ml = (k, side) => { const a = o[k] && num(o[k].moneyLine); if (a != null) return a; const m = o.moneyline && o.moneyline[side]; return m ? num((m.close || m.current || m.open || {}).odds) : null; };
  let mh = ml('homeTeamOdds', 'home'), ma = ml('awayTeamOdds', 'away'), md = o.drawOdds ? num(o.drawOdds.moneyLine) : (o.moneyline && o.moneyline.draw ? num((o.moneyline.draw.close || o.moneyline.draw.open || {}).odds) : null);
  let sp = null; const d = String(o.details || '').trim(), m = d.match(/^([A-Za-z0-9&.' -]+?)\s+([+-]?\d+(\.\d+)?)$/);
  if (/^even$|^pk$|^pick/i.test(d)) sp = 0;
  else if (m) { const ab = m[1].trim().toUpperCase(), v = parseFloat(m[2]); if (ab === ev.home.abbr.toUpperCase()) sp = v; else if (ab === ev.away.abbr.toUpperCase()) sp = -v; }
  if (sp == null && o.pointSpread && o.pointSpread.home) sp = num((o.pointSpread.home.close || o.pointSpread.home.open || {}).line);
  let tot = num(o.overUnder); if (tot == null && o.total && o.total.over) tot = num((o.total.over.close || o.total.over.open || {}).line);
  const out = {};
  let ph = amProb(mh), pa = amProb(ma), pd = lg.draw ? amProb(md) : 0;
  if (ph && pa && (!lg.draw || pd)) { const s = ph + pa + (pd || 0); ph /= s; pa /= s; pd = (pd || 0) / s; }
  else if (sp != null && lg.sd && !lg.draw) { ph = phi(-sp / lg.sd); pa = 1 - ph; pd = 0; }   // no moneyline: estimate from the spread
  else { ph = pa = null; }
  if (ph) { out.home = decOf(ph); out.away = decOf(pa); if (lg.draw) out.draw = decOf(pd); }
  if (sp != null && isFinite(sp) && Math.abs(sp) < 80) { out.spread = sp; out.sh = decOf(0.5); out.sa = decOf(0.5); }
  if (tot != null && tot > 0 && tot < 500) { out.total = tot; out.over = decOf(0.5); out.under = decOf(0.5); }
  out.src = (o.provider && o.provider.name) || 'line';
  return Object.keys(out).length > 1 ? out : null;
}
function grade(slip, ev) {
  if (ev.cancel) return 'push';
  const h = ev.home.sc, a = ev.away.sc; if (h == null || a == null) return null;
  const p = slip.pick;
  if (p === 'home') return h > a ? 'win' : h === a && !LG[ev.lg].draw ? 'push' : 'lose';
  if (p === 'away') return a > h ? 'win' : h === a && !LG[ev.lg].draw ? 'push' : 'lose';
  if (p === 'draw') return h === a ? 'win' : 'lose';
  if (p === 'sh' || p === 'sa') { const m = (h - a) + slip.line; if (m === 0) return 'push'; return (p === 'sh') === (m > 0) ? 'win' : 'lose'; }   // line = home spread
  if (p === 'over' || p === 'under') { const t = h + a; if (t === slip.line) return 'push'; return (p === 'over') === (t > slip.line) ? 'win' : 'lose'; }
  return null;
}
const ymd = t => { const d = new Date(t); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };

/* ---------------- the live service ---------------- */
function service({ io, store, withP, addXP, jackpot }) {
  const ON = process.env.SPORTS_REAL !== '0' && typeof fetch === 'function';
  const S = { ev: {}, at: 0, ok: false, err: '', slips: [], done: {}, ready: null, busy: false, paying: 0 };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  S.ready = (store.kvGet ? store.kvGet('sbreal') : Promise.resolve(null)).then(v => { if (v) { S.slips = v.slips || []; S.done = v.done || {}; } }).catch(e => console.error('sbreal load', e.message));
  const save = () => store.kvSet ? store.kvSet('sbreal', { slips: S.slips, done: S.done }).catch(e => console.error('sbreal save', e.message)) : Promise.resolve();
  async function getJSON(url) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 12e3);
    try { const r = await fetch(url, { signal: ac.signal, headers: { 'user-agent': 'felt-sportsbook/1.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    finally { clearTimeout(to); }
  }
  async function pullLeague(lg, dates) {
    const j = await getJSON(BASE + lg.path + '/scoreboard?limit=100' + (dates ? '&dates=' + dates : '') + (lg.id === 'cbb' ? '&groups=50' : ''));
    return (j.events || []).map(e => parseEvent(e, lg)).filter(Boolean);
  }
  async function refresh() {
    if (!ON || S.busy) return; S.busy = true;
    try {
      const now = Date.now(), win = ymd(now - 12 * 3600e3) + '-' + ymd(now + 4 * 24 * 3600e3), seen = {}; let good = 0, lastErr = '';
      for (const lg of LEAGUES) {
        try { const list = await pullLeague(lg, win); good++; for (const e of list) { S.ev[e.id] = e; seen[e.id] = 1; } }
        catch (e) { lastErr = lg.name + ': ' + e.message; }
      }
      const need = {}; for (const s of S.slips) if (!seen[s.ev]) need[s.lg + '|' + ymd(s.t)] = 1;
      for (const k of Object.keys(need)) { const [lgId, d] = k.split('|'); try { for (const e of await pullLeague(LG[lgId], d)) S.ev[e.id] = e; } catch (e) { lastErr = e.message; } }
      for (const id of Object.keys(S.ev)) { const e = S.ev[id]; if (e.t < now - 2 * 24 * 3600e3 && !S.slips.some(s => s.ev === id)) delete S.ev[id]; }
      S.ok = good > 0; S.err = good ? '' : lastErr; S.at = now;
      await settle();
      io.to('sbr').emit('sbr.board', board(null));
    } catch (e) { console.error('sbreal refresh', e.message); S.err = e.message; }
    finally { S.busy = false; }
  }
  async function settle() {
    const byPid = {};
    for (const s of S.slips) { const e = S.ev[s.ev]; if (!e || !(e.done || e.cancel)) continue; const g = grade(s, e); if (!g) continue; (byPid[s.pid] = byPid[s.pid] || []).push([s, g, e]); }
    for (const pid of Object.keys(byPid)) {
      S.paying++;
      try {
        await withP(pid, async () => {
          let back = 0, stake = 0; const lines = [];
          for (const [s, g, e] of byPid[pid]) {
            const i = S.slips.indexOf(s); if (i < 0) continue;
            const pay = g === 'win' ? Math.floor(s.amt * s.odds) : g === 'push' ? s.amt : 0;
            back += pay; stake += s.amt; S.slips.splice(i, 1);
            const r = Object.assign({}, s, { res: g, pay, score: e.away.abbr + ' ' + e.away.sc + ' – ' + e.home.abbr + ' ' + e.home.sc, at2: Date.now() });
            lines.push(r); (S.done[pid] = S.done[pid] || []).unshift(r); S.done[pid].length = Math.min(S.done[pid].length, R.DONE_KEEP);
          }
          if (!lines.length) return;
          let bank = null; if (back) bank = await store.add(pid, back);
          await syncOpen(pid);
          await save();
          if (addXP) addXP(pid, 3 * lines.length, true);
          const name = lines[0].name;
          if (back - stake >= 10000 && jackpot) jackpot(null, { name, game: 'sports', what: 'the Sportsbook (' + lines[0].title + ')', win: back - stake });
          io.to('p:' + pid).emit('sbr.paid', { back, stake, bank, list: lines });
        });
      } catch (e) { console.error('sbreal settle', e.message); }
      finally { S.paying--; }
    }
  }
  let heldOf = null;
  async function syncOpen(pid) {
    const open = S.slips.filter(s => s.pid === pid).reduce((a, s) => a + s.amt, 0), p = await store.get(pid); if (!p) return;
    const st = Object.assign({}, p.stats || {}, { sbOpen: open });
    await store.stat(pid, { sbOpen: open, held: heldOf ? heldOf(st) : (p.stats || {}).held });
  }
  function board(pid) {
    const now = Date.now(), out = [];
    for (const lg of LEAGUES) {
      const L = Object.values(S.ev).filter(e => e.lg === lg.id && (e.state !== 'post' || now - e.t < 18 * 3600e3)).sort((a, b) => (a.state === 'in' ? -1 : 0) - (b.state === 'in' ? -1 : 0) || a.t - b.t).slice(0, R.PER_LEAGUE);
      for (const e of L) out.push(Object.assign({}, e, { open: canBet(e, now) }));
    }
    const mine = pid ? S.slips.filter(s => s.pid === pid) : null;
    return { on: ON || process.env.FAIRPLAY_TEST === '1', ok: S.ok || Object.keys(S.ev).length > 0, err: S.err, at: S.at, now, leagues: LEAGUES.map(l => ({ id: l.id, name: l.name, icon: l.icon, draw: !!l.draw })), events: out, mine, done: pid ? (S.done[pid] || []).slice(0, 10) : null };
  }
  const canBet = (e, now) => !!(e && e.state === 'pre' && !e.cancel && e.odds && e.t - (now || Date.now()) > R.LOCK_MS);
  function lineOf(e, pick) { const o = e.odds || {}; if (pick === 'sh' || pick === 'sa') return o.spread; if (pick === 'over' || pick === 'under') return o.total; return null; }
  function titleOf(e, pick, line) {
    const L = LG[e.lg], sg = v => (v > 0 ? '+' : '') + v;
    if (pick === 'home') return e.home.name + ' to win'; if (pick === 'away') return e.away.name + ' to win'; if (pick === 'draw') return e.away.short + ' vs ' + e.home.short + ' draw';
    if (pick === 'sh') return e.home.name + ' ' + sg(line); if (pick === 'sa') return e.away.name + ' ' + sg(-line);
    return (pick === 'over' ? 'Over ' : 'Under ') + line + ' · ' + e.away.short + ' @ ' + e.home.short + (L ? '' : '');
  }
  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    if (process.env.FAIRPLAY_TEST === '1') socket.on('test.sbr', async (m, cb) => { await S.ready; for (const r of (m.raw || [])) { const e = parseEvent(r, LG[m.lg || 'nfl']); if (e) S.ev[e.id] = e; } await settle(); cb && cb(board(socket.pid)); });
    socket.on('sbr.watch', async (m, cb) => {
      await S.ready; if (m && m.on === false) socket.leave('sbr'); else socket.join('sbr');
      if (ON && Date.now() - S.at > 90e3) refresh();
      cb && cb(board(socket.pid));
    });
    socket.on('sbr.peek', async (m, cb) => { await S.ready; if (ON && Date.now() - S.at > 90e3) refresh(); cb && cb(board(null)); });
    socket.on('sbr.bet', async (m, cb) => {
      try {
        if (!socket.pid) return fail(cb, 'signed_out'); await S.ready;
        const pid = socket.pid, e = S.ev[String(m && m.ev)];
        if (!e) return fail(cb, 'That game is not on the board.');
        if (!canBet(e)) return fail(cb, 'Betting on this game is closed.');
        const pick = m.pick, o = e.odds, odds = o[pick];
        if (!['home', 'away', 'draw', 'sh', 'sa', 'over', 'under'].includes(pick) || !(odds > 1)) return fail(cb, 'Pick a side.');
        const line = lineOf(e, pick);
        if ((m.odds && Math.abs(m.odds - odds) > 0.001) || (m.line != null && line != null && m.line !== line)) return cb && cb({ error: 'The line moved. Check the new odds.', board: board(pid) });
        const amt = Math.floor(+m.amt || 0); if (!(amt >= R.MIN && amt < 1e13)) return fail(cb, 'Bets start at ' + R.MIN + '.');
        await withP(pid, async () => {
          if (S.slips.filter(s => s.pid === pid).length >= R.MAX_SLIPS) return fail(cb, 'You have ' + R.MAX_SLIPS + ' open bets. Wait for some to finish.');
          const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
          const bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
          const slip = { id: crypto.randomBytes(5).toString('hex'), pid, name: p.name, ev: e.id, lg: e.lg, t: e.t, pick, line, odds, amt, at: Date.now(), title: titleOf(e, pick, line), match: e.away.short + ' @ ' + e.home.short };
          S.slips.push(slip); await save(); await syncOpen(pid);
          cb && cb({ ok: true, bank, slip, mine: S.slips.filter(s => s.pid === pid) });
        });
      } catch (err) { console.error('sbr.bet', err); fail(cb, 'Server problem, try again.'); }
    });
  }
  if (ON) {
    setTimeout(refresh, 3000).unref();
    let last = 0;
    setInterval(() => { const live = Object.values(S.ev).some(e => e.state === 'in'); if (Date.now() - last >= (live ? 45e3 : 120e3)) { last = Date.now(); refresh(); } }, 15e3).unref();
  }
  (global.feltStop = global.feltStop || []).push(async () => { for (let i = 0; i < 50 && S.paying; i++) await new Promise(r => setTimeout(r, 100)); await save(); });
  return { attach, board, refresh, setHeld: f => { heldOf = f; }, S, _inject: list => { for (const e of list) S.ev[e.id] = e; }, settle };
}

module.exports = { service, parseEvent, parseOdds, grade, LEAGUES, R, decOf, amProb };

},
"server/karts.js": function(module, exports, require, __dirname){
//
const crypto = require('crypto');
const K = require("src/karts.js");
const RACE = K.RACE;
const DAY = 86400000;
const dayNo = t => Math.floor((t - 5 * 3600e3) / DAY);   // days roll over at midnight Central (standard time)
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const rnd = n => crypto.randomInt(n);
const rf = () => crypto.randomInt(1e9) / 1e9;

module.exports = function karts({ io, store, withP, sameDevice, addXP, onlineP, lookOf, jackpot, ready }) {
  const SC = +process.env.KART_TIME_SCALE || 1;   // tests only: shrink every race time
  const log = (...a) => { if (!process.env.QUIET_KART) console.log('[kart]', ...a); };
  const races = new Map();     // id -> race
  const inRace = new Map();    // pid -> race id
  let nextId = 1 + rnd(900);
  let top = [];                // lap records: [{ pid, name, ms, at }] best per player, fastest first
  let ghost = null;            // the record lap as driven: { name, ms, pts: [x, z, h, ...] every 100 ms }
  const toPid = (pid, ev, d) => { if (pid) io.to('p:' + pid).emit(ev, d); };

  /* ---------------- escrow journal ---------------- */
  let journalT = null;
  function journalData() { const J = {}; for (const r of races.values()) { const e = []; for (const m of r.members) if (m.staked > 0) e.push([m.pid, m.staked]); if (e.length) J[r.id] = e; } return J; }
  function journal() { clearTimeout(journalT); journalT = setTimeout(() => store.kvSet('kart.escrow', journalData()).catch(e => console.error('kart journal', e)), 50); }
  async function journalNow() { clearTimeout(journalT); await store.kvSet('kart.escrow', journalData()); }
  const booted = (async () => {
    await ready;
    const J = (store.kvGet && await store.kvGet('kart.escrow')) || {};
    let n = 0, chips = 0;
    for (const id of Object.keys(J)) for (const [pid, amt] of J[id]) if (amt > 0 && await withP(pid, () => store.add(pid, amt)) != null) { n++; chips += amt; }
    if (store.kvSet) await store.kvSet('kart.escrow', {});
    const t = store.kvGet && await store.kvGet('kart.top'); if (Array.isArray(t)) top = t.slice(0, 10);
    const gh = store.kvGet && await store.kvGet('kart.ghost'); if (gh && Array.isArray(gh.pts)) ghost = gh;
    if (n) log('restart recovery: refunded ' + n + ' kart stakes (' + fmt(chips) + ' chips)');
  })().catch(e => console.error('kart boot', e));
  let closing = false;
  (global.feltStop = global.feltStop || []).push(async () => {
    closing = true; const jobs = [];
    for (const r of races.values()) for (const m of r.members) if (m.staked > 0) { const amt = m.staked; m.staked = 0; jobs.push(withP(m.pid, () => store.add(m.pid, amt)).catch(() => {})); }
    await Promise.all(jobs); await journalNow().catch(() => {}); if (jobs.length) log('refunded ' + jobs.length + ' kart stakes before shutdown');
  });

  /* ---------------- public views ---------------- */
  const humans = r => r.members.length;
  function pub(r) {
    const now = Date.now();
    return { id: r.id, mode: r.mode, host: r.host, hostName: (r.members.find(m => m.pid === r.host) || {}).name || '', laps: r.laps, wager: r.wager, bots: r.nbots, level: r.level, priv: !!r.priv,
      state: r.state, t0: r.t0, now, pot: r.pot,
      members: r.members.map(m => ({ pid: m.pid, name: m.name, color: m.color, slot: m.slot, look: m.look, lap: m.lap, next: m.next, fin: m.fin, dnf: !!m.dnf, best: m.best || 0, staked: m.staked || 0, laps: m.lapTimes.slice(-60) })),
      botList: r.bots.map(b => ({ name: b.name, color: b.color, slot: b.slot, fac: b.fac, react: b.react, lane: b.lane, fin: r.state === 'done' || (r.t0 && now >= r.t0 + b.fin) ? b.fin : null })),
      results: r.results || null };
  }
  function liveView() { const out = []; for (const r of races.values()) if (r.mode === 'race' && !r.priv && (r.state === 'count' || r.state === 'run')) out.push({ id: r.id, hostName: (r.members.find(m => m.pid === r.host) || {}).name || '', n: humans(r), laps: r.laps, wager: r.wager, bots: r.bots.length, t0: r.t0 }); return out; }
  function listView() { const out = []; for (const r of races.values()) if (r.mode === 'race' && !r.priv && r.state === 'lobby') out.push({ id: r.id, hostName: (r.members.find(m => m.pid === r.host) || {}).name || '', n: humans(r), laps: r.laps, wager: r.wager, bots: r.nbots, level: r.level }); return out; }
  const send = r => { io.to('kr:' + r.id).emit('kart.state', pub(r)); };
  let listT = null;
  const sendList = () => { clearTimeout(listT); listT = setTimeout(() => io.to('speedway').emit('kart.list', { races: listView(), live: liveView() }), 120); };

  function clean(m) {
    const laps = RACE.LAPS.includes(+m.laps) ? +m.laps : RACE.LAPS_DEF;
    const wager = Math.max(0, Math.floor(+m.wager || 0)); const w = wager && wager < RACE.MIN_WAGER ? RACE.MIN_WAGER : Math.min(wager, 1e12);
    const level = RACE.LEVELS[m.level] ? m.level : 'normal';
    const bots = Math.max(0, Math.min(RACE.MAX_KARTS - 1, Math.floor(+m.bots || 0)));
    return { laps, wager: w, level, bots, priv: !!m.priv };
  }
  async function member(pid, color) {
    const p = await store.get(pid); if (!p) return null;
    return { pid, name: p.name, color, slot: 0, look: lookOf ? lookOf(pid) : null, staked: 0, next: 0, lap: 0, started: false, lastCp: 0, lastCpAt: 0, lapStart: 0, lapTimes: [], fin: null, dnf: false, strikes: 0, best: 0 };
  }
  function freeColor(r) { const used = new Set(r.members.map(m => m.color)); return RACE.COLORS.find(c => !used.has(c)) || RACE.COLORS[0]; }

  /* ---------------- start: take every stake together, place the bots ---------------- */
  async function start(r) {
    if (r.state !== 'lobby') return 'The race already started.';
    const hs = r.members, paid = r.wager > 0 && hs.length >= 2;
    if (paid) {
      for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
        const sd = sameDevice ? await sameDevice(hs[i].pid, hs[j].pid) : null;
        if (sd && (sd.strong || (sd.fp && sd.ip))) return hs[i].name + ' and ' + hs[j].name + ' are on the same device. Race them for free (set the wager to 0).';
      }
      const taken = [];
      for (const m of hs) {
        const b = await withP(m.pid, () => store.add(m.pid, -r.wager));
        if (b == null) {   // put back what we took
          for (const t of taken) { const back = await withP(t.pid, () => store.add(t.pid, r.wager)); t.staked = 0; toPid(t.pid, 'comp.bank', { bank: back }); }
          journal(); return m.name + ' doesn’t have ' + fmt(r.wager) + ' chips in the bank.';
        }
        m.staked = r.wager; taken.push(m); toPid(m.pid, 'comp.bank', { bank: b });
      }
      r.pot = r.wager * hs.length; await journalNow();
    }
    hs.forEach((m, k) => { m.slot = k; });
    const nb = r.mode === 'tt' ? 0 : Math.min(r.nbots, RACE.MAX_KARTS - hs.length), L = RACE.LEVELS[r.level];
    const names = RACE.BOT_NAMES.slice(); r.bots = [];
    const used = new Set(hs.map(m => m.color));
    for (let i = 0; i < nb; i++) {
      const name = names.splice(rnd(names.length), 1)[0], color = RACE.COLORS.find(c => !used.has(c)) || RACE.COLORS[i % RACE.COLORS.length]; used.add(color);
      const fac = +(L.lo + (L.hi - L.lo) * rf()).toFixed(3), react = 120 + rnd(380), slot = hs.length + i, g = K.gridSlot(slot);
      const fin = Math.round(K.simDrive(fac, r.laps, g.s, react).t * SC);
      r.bots.push({ name, color, fac, react, slot, lane: +((rf() - 0.5) * 5).toFixed(2), fin });
    }
    r.state = 'count'; r.t0 = Date.now() + Math.round(RACE.COUNT_MS * SC); r.firstFin = 0;
    r.maxMs = r.mode === 'tt' ? 0 : Math.round(r.laps * K.LAP_REF * 3 + 90000);
    send(r); sendList();
    return null;
  }

  /* ---------------- laps and records ---------------- */
  async function lapDone(r, m, ms) {
    m.lapTimes.push(ms); const pb = !m.best || ms < m.best; if (pb) m.best = ms;
    const pid = m.pid;
    await withP(pid, async () => {
      const p = await store.get(pid); if (!p) return; const st = p.stats || {}, k = Object.assign({}, st.kart || {});
      let note = null;
      if (!k.best || ms < k.best) { k.best = ms; note = 'pb'; }
      k.laps = (k.laps || 0) + 1;
      const was = top[0] ? top[0].ms : Infinity;
      if (ms < was) {   // a new all-time lap record
        const day = dayNo(Date.now());
        if (k.recDay !== day) { k.recDay = day; const bank = await store.add(pid, RACE.RECORD_BONUS); toPid(pid, 'comp.bank', { bank, note: 'New track record! +' + fmt(RACE.RECORD_BONUS) + ' chips.' }); }
        note = 'record';
      }
      await store.stat(pid, { kart: k });
      if (note === 'pb' || note === 'record') {
        const i = top.findIndex(x => x.pid === pid);
        if (i < 0 || ms < top[i].ms) { if (i >= 0) top.splice(i, 1); top.push({ pid, name: p.name, ms, at: Date.now() }); top.sort((a, b) => a.ms - b.ms); top = top.slice(0, 10); store.kvSet && store.kvSet('kart.top', top).catch(() => {}); io.to('speedway').emit('kart.top', top); }
        if (addXP) addXP(pid, RACE.PB_XP, true);
      }
      if (note === 'record') {
        io.emit('kart.record', { name: p.name, ms });
        if (jackpot) try { jackpot(null, { name: p.name, game: 'speedway', what: 'new lap record ' + K.fmtTime(ms), win: RACE.RECORD_BONUS }); } catch (e) {}
      }
      io.to('kr:' + r.id).emit('kart.lap', { pid, ms, pb, rec: note === 'record' });
    });
  }

  /* ---------------- the finish: places, pot, prizes ---------------- */
  async function finish(r) {
    if (r.state === 'done' || r.settled) return; r.settled = true; r.state = 'done';
    const rows = [];
    for (const m of r.members) rows.push({ pid: m.pid, name: m.name, color: m.color, fin: m.fin, dnf: m.fin == null, best: m.best || 0, human: true });
    for (const b of r.bots) rows.push({ name: b.name, color: b.color, fin: b.fin, dnf: false, best: 0, human: false });
    rows.sort((a, b) => (a.dnf - b.dnf) || ((a.fin || 0) - (b.fin || 0)));
    rows.forEach((x, i) => { x.place = x.dnf ? null : i + 1; });
    const staked = r.members.filter(m => m.staked > 0);
    if (staked.length) {
      const win = rows.find(x => x.human && !x.dnf && staked.some(m => m.pid === x.pid));
      const pot = staked.reduce((a, m) => a + m.staked, 0);
      if (win) { const bank = await withP(win.pid, () => store.add(win.pid, pot)); win.won = pot; toPid(win.pid, 'comp.bank', { bank, note: 'You won the race pot: +' + fmt(pot) + ' chips!' }); if (pot >= 10000 && jackpot) try { jackpot(null, { name: win.name, game: 'speedway', what: 'won a ' + r.members.length + '-kart race', win: pot }); } catch (e) {} }
      else for (const m of staked) { const bank = await withP(m.pid, () => store.add(m.pid, m.staked)); toPid(m.pid, 'comp.bank', { bank, note: 'Nobody finished, so your ' + fmt(m.staked) + ' chip stake came back.' }); }
      for (const m of staked) m.staked = 0; await journalNow();
    }
    const L = RACE.LEVELS[r.level];
    for (const x of rows) {
      if (!x.human) continue;
      await withP(x.pid, async () => {
        const p = await store.get(x.pid); if (!p) return; const st = p.stats || {}, k = Object.assign({}, st.kart || {}), day = dayNo(Date.now());
        if (!k.day || k.day.d !== day) k.day = { d: day, n: 0 };
        k.races = (k.races || 0) + 1; if (x.place === 1) k.wins = (k.wins || 0) + 1; if (x.place && x.place <= 3) k.pods = (k.pods || 0) + 1;
        const prize = !x.dnf && r.mode === 'race' && r.bots.length >= RACE.PRIZE_MIN_BOTS && x.place <= 3 ? L.prize[x.place - 1] : 0;
        if (prize && k.day.n < RACE.PRIZE_RACES_DAY) { k.day.n++; x.prize = prize; const bank = await store.add(x.pid, prize); toPid(x.pid, 'comp.bank', { bank, note: 'Speedway prize: +' + fmt(prize) + ' chips (P' + x.place + ').' }); }
        else if (prize) x.capped = true;
        await store.stat(x.pid, { kart: k });
        if (addXP) addXP(x.pid, x.dnf ? 5 : 20 + (x.place === 1 ? 20 : 0), true);
      });
    }
    r.results = rows.map(x => ({ name: x.name, pid: x.pid || null, color: x.color, fin: x.fin, place: x.place, dnf: x.dnf, best: x.best, won: x.won || 0, prize: x.prize || 0, capped: !!x.capped, human: x.human }));
    r.doneAt = Date.now();
    send(r); sendList();
    log('race ' + r.id + ' done: ' + r.results.map(x => (x.place || 'DNF') + ' ' + x.name + ' ' + K.fmtTime(x.fin)).join(', '));
  }
  function drop(r, pid) {
    const i = r.members.findIndex(m => m.pid === pid); if (i < 0) return;
    r.members.splice(i, 1); if (inRace.get(pid) === r.id) inRace.delete(pid);
    if (r.host === pid && r.members.length) r.host = r.members[0].pid;
    if (!r.members.length) races.delete(r.id);
  }

  setInterval(() => {
    const now = Date.now();
    for (const r of [...races.values()]) {
      if (r.state === 'lobby' && now - r.touched > RACE.LOBBY_MS) { for (const m of [...r.members]) { drop(r, m.pid); toPid(m.pid, 'kart.closed', { id: r.id, why: 'The race lobby timed out.' }); } races.delete(r.id); sendList(); continue; }
      if (r.state === 'count' && now >= r.t0) { r.state = 'run'; send(r); sendList(); }
      if (r.state === 'run') {
        if (r.mode === 'tt') { if (now - (r.touched || now) > 180000) { for (const m of [...r.members]) drop(r, m.pid); races.delete(r.id); } continue; }
        const botFirst = r.bots.length ? r.t0 + Math.min(...r.bots.map(b => b.fin)) : Infinity;
        const first = Math.min(r.firstFin || Infinity, botFirst);
        const humansDone = r.members.every(m => m.fin != null || m.dnf), botsDone = r.bots.every(b => now >= r.t0 + b.fin);
        if ((humansDone && (botsDone || r.members.some(m => m.fin != null) || !r.members.length)) || (first < Infinity && now >= first + RACE.AFTER_FIRST_MS * SC) || now >= r.t0 + r.maxMs) {
          finish(r).catch(e => console.error('kart finish', e));
        }
      }
      if (r.state === 'done' && now - r.doneAt > 120000 * Math.min(1, SC * 2)) { for (const m of [...r.members]) if (inRace.get(m.pid) === r.id) inRace.delete(m.pid); races.delete(r.id); }
    }
  }, 250).unref();

  /* ---------------- sockets ---------------- */
  function attach(socket) {
    const fail = (cb, msg) => { if (typeof cb === 'function') cb({ error: msg }); };
    const wrap = fn => async (m, cb) => { try { await booted; await fn(m && typeof m === 'object' ? m : {}, typeof cb === 'function' ? cb : () => {}); } catch (e) { console.error('kart', e); fail(cb, 'Server problem, try again.'); } };
    const signed = fn => wrap(async (m, cb) => { if (!socket.pid) return cb({ error: 'Sign in first.' }); return fn(m, cb, socket.pid); });
    const mine = pid => { const id = inRace.get(pid), r = id && races.get(id); return r || null; };
    const join = r => { for (const room of socket.rooms) if (room.startsWith('kr:') && room !== 'kr:' + r.id) socket.leave(room); socket.join('kr:' + r.id); };

    socket.on('kart.hello', wrap(async (m, cb) => {
      socket.join('speedway');
      let me = null; if (socket.pid) { const p = await store.get(socket.pid), k = ((p && p.stats) || {}).kart || {}, day = dayNo(Date.now()); me = { best: k.best || 0, races: k.races || 0, wins: k.wins || 0, pods: k.pods || 0, prizeLeft: RACE.PRIZE_RACES_DAY - (k.day && k.day.d === day ? k.day.n : 0) }; }
      const r = socket.pid ? mine(socket.pid) : null; if (r) join(r);
      cb({ races: listView(), live: liveView(), top, me, race: r ? pub(r) : null, ref: K.LAP_REF, ghost });
    }));
    socket.on('kart.bye', wrap(async (m, cb) => { socket.leave('speedway'); cb({ ok: true }); }));

    socket.on('kart.create', signed(async (m, cb, pid) => {
      if (closing) return cb({ error: 'The server is restarting. Try again in a minute.' });
      const old = mine(pid); if (old && old.state !== 'done') return cb({ error: 'You’re already in a race.' }); if (old) drop(old, pid);
      const c = clean(m), tt = m.mode === 'tt';
      const r = { id: nextId++, mode: tt ? 'tt' : 'race', host: pid, laps: tt ? RACE.TT_LAPS : c.laps, wager: tt ? 0 : c.wager, nbots: tt ? 0 : c.bots, level: c.level, priv: tt || c.priv,
        state: 'lobby', t0: 0, members: [], bots: [], pot: 0, touched: Date.now(), results: null };
      const me = await member(pid, RACE.COLORS[0]); if (!me) return cb({ error: 'Sign in first.' });
      if (m.color && RACE.COLORS.includes(m.color)) me.color = m.color;
      r.members.push(me); races.set(r.id, r); inRace.set(pid, r.id); join(r);
      if (tt) { const e = await start(r); if (e) { drop(r, pid); return cb({ error: e }); } }
      else sendList();
      cb({ race: pub(r) }); if (!tt) send(r);
    }));
    socket.on('kart.join', signed(async (m, cb, pid) => {
      const r = races.get(+m.id); if (!r || r.mode !== 'race') return cb({ error: 'That race is gone.' });
      const old = mine(pid); if (old && old !== r && old.state !== 'done') return cb({ error: 'You’re already in another race.' }); if (old && old !== r) drop(old, pid);
      if (r.members.some(x => x.pid === pid)) { join(r); return cb({ race: pub(r) }); }
      if (r.state !== 'lobby') return cb({ error: 'That race already started. Watch, or wait for the next one.' });
      if (humans(r) >= RACE.MAX_KARTS) return cb({ error: 'That grid is full (8 karts).' });
      if (r.wager > 0) { const p = await store.get(pid); if (!p || p.bank < r.wager) return cb({ error: 'This race costs ' + fmt(r.wager) + ' chips to enter. You don’t have enough in the bank.' }); }
      const me = await member(pid, freeColor(r)); if (!me) return cb({ error: 'Sign in first.' });
      if (m.color && RACE.COLORS.includes(m.color) && !r.members.some(x => x.color === m.color)) me.color = m.color;
      r.members.push(me); inRace.set(pid, r.id); r.touched = Date.now(); join(r);
      send(r); sendList(); cb({ race: pub(r) });
    }));
    socket.on('kart.set', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r || r.host !== pid || r.state !== 'lobby' || r.mode !== 'race') return cb({ error: 'Only the host can change the race before it starts.' });
      const c = clean(Object.assign({ laps: r.laps, wager: r.wager, bots: r.nbots, level: r.level, priv: r.priv }, m));
      if (c.wager > 0) { const poor = []; for (const x of r.members) { const p = await store.get(x.pid); if (!p || p.bank < c.wager) poor.push(x.name); } if (poor.length) return cb({ error: poor.join(', ') + (poor.length > 1 ? ' don’t' : ' doesn’t') + ' have ' + fmt(c.wager) + ' chips.' }); }
      Object.assign(r, { laps: c.laps, wager: c.wager, nbots: c.bots, level: c.level, priv: c.priv, touched: Date.now() });
      send(r); sendList(); cb({ race: pub(r) });
    }));
    socket.on('kart.start', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r || r.host !== pid) return cb({ error: 'Only the host can start the race.' });
      if (closing) return cb({ error: 'The server is restarting. Try again in a minute.' });
      const e = await start(r); if (e) return cb({ error: e });
      cb({ race: pub(r) });
    }));
    socket.on('kart.leave', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r) return cb({ ok: true });
      const me = r.members.find(x => x.pid === pid);
      if ((r.state === 'count' || r.state === 'run') && r.mode === 'race' && me && me.fin == null) { me.dnf = true; send(r); inRace.delete(pid); socket.leave('kr:' + r.id); return cb({ ok: true, dnf: true }); }
      if (r.state === 'lobby' || r.mode === 'tt' || r.state === 'done') { drop(r, pid); socket.leave('kr:' + r.id); if (races.has(r.id)) send(r); sendList(); }
      else { inRace.delete(pid); socket.leave('kr:' + r.id); }
      cb({ ok: true });
    }));
    socket.on('kart.invite', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r || r.state !== 'lobby') return cb({ error: 'Make a race first.' });
      const p = await store.get(pid), fr = ((p && p.stats) || {}).friends || [], to = String(m.pid || '');
      if (!fr.includes(to)) return cb({ error: 'You can only invite friends.' });
      if (!((onlineP && onlineP.get(to)) > 0)) return cb({ error: 'They’re offline.' });
      toPid(to, 'kart.invited', { id: r.id, from: p.name, laps: r.laps, wager: r.wager });
      cb({ ok: true });
    }));
    socket.on('kart.cp', signed(async (m, cb, pid) => {
      const r = mine(pid), now = Date.now(); if (!r || (r.state !== 'run' && r.state !== 'count')) return cb({ error: 'No race.' });
      const me = r.members.find(x => x.pid === pid); if (!me || me.fin != null || me.dnf) return cb({ ok: false });
      const cp = +m.cp | 0; if (now < r.t0 - 150) return cb({ ok: false, why: 'jump' });
      if (cp !== me.next) return cb({ ok: false, next: me.next });
      if (me.started) {
        const min = K.minSegMs(me.lastCp, cp) * SC;
        if (now - me.lastCpAt < min) { me.strikes++; if (me.strikes >= 3 && r.mode === 'race') { me.dnf = true; send(r); } return cb({ ok: false, why: 'fast', next: me.next }); }
      }
      r.touched = now; me.lastCp = cp; me.lastCpAt = now; me.next = (cp + 1) % K.CP_N;
      if (cp === 0) {
        if (!me.started) { me.started = true; me.lapStart = now; }
        else {
          const ms = now - me.lapStart; me.lapStart = now; me.lap++;
          if (ms >= K.LAP_MIN * SC) await lapDone(r, me, ms);
          else { me.lapTimes.push(-ms); if (r.mode === 'race') { me.dnf = true; send(r); return cb({ ok: false, why: 'fast' }); } }
          if (r.mode === 'race' && me.lap >= r.laps) { me.fin = now - r.t0; if (!r.firstFin) r.firstFin = now; }
          if (r.mode === 'tt' && me.lap >= r.laps) { me.lap = 0; }
          send(r);
        }
      }
      cb({ ok: true, next: me.next, lap: me.lap, fin: me.fin });
    }));
    let lastPos = 0;
    socket.on('kart.pos', m => {
      if (!socket.pid || !m) return; const now = Date.now(); if (now - lastPos < 45) return; lastPos = now;
      const r = mine(socket.pid); if (!r || r.state === 'lobby') return;
      const n = v => Number.isFinite(+v) ? Math.round(+v * 100) / 100 : 0;
      socket.to('kr:' + r.id).volatile.emit('kart.pos', { pid: socket.pid, x: n(m.x), z: n(m.z), h: n(m.h), v: n(m.v), st: n(m.st), dr: m.dr ? 1 : 0, sl: n(m.sl), t: now });
    });
    socket.on('kart.spec', wrap(async (m, cb) => { const r = races.get(+m.id); if (!r || r.priv) return cb({ error: 'That race is gone.' }); join(r); cb({ race: pub(r) }); }));
    socket.on('kart.unspec', wrap(async (m, cb) => { const r = socket.pid ? mine(socket.pid) : null; for (const room of [...socket.rooms]) if (room.startsWith('kr:') && (!r || room !== 'kr:' + r.id)) socket.leave(room); cb({ ok: true }); }));
    socket.on('kart.ghost', signed(async (m, cb, pid) => {
      const rec = top[0], ms = +m.ms, pts = Array.isArray(m.pts) ? m.pts : null;
      if (!rec || rec.pid !== pid || !(Math.abs(rec.ms - ms) <= 600) || !pts) return cb({ ok: false });
      const n = pts.length / 3; if (n !== Math.floor(n) || n < ms / 100 * 0.6 || n > ms / 100 * 1.4 + 5 || n > 2000) return cb({ ok: false });
      for (let i = 0; i < pts.length; i++) if (!Number.isFinite(+pts[i])) return cb({ ok: false });
      for (let i = 0; i < n; i += 5) if (K.nearest(+pts[i * 3], +pts[i * 3 + 1]).d > K.W / 2 + K.RUNOFF + 2) return cb({ ok: false });
      ghost = { name: rec.name, ms: rec.ms, pts: pts.map(v => Math.round(+v * 100) / 100) };
      if (store.kvSet) store.kvSet('kart.ghost', ghost).catch(() => {});
      io.to('speedway').emit('kart.ghost', ghost); cb({ ok: true });
    }));
    socket.on('disconnect', () => setTimeout(() => {
      const pid = socket.pid; if (!pid || (onlineP && (onlineP.get(pid) || 0) > 0)) return;
      const r = mine(pid); if (!r) return;
      if (r.state === 'lobby' || r.mode === 'tt') { drop(r, pid); if (races.has(r.id)) send(r); sendList(); }
    }, 0));
  }
  const debug = { races, inRace, top: () => top, finish, escrow: () => journalData() };
  return { attach, booted, debug, wagerOf: id => { const r = races.get(+id); return r ? r.wager : 0; }, wagerOfPid: pid => { const r = mine0(pid); return r && r.state === 'lobby' && r.members.length >= 2 ? r.wager : 0; }, where: pid => { const r = mine0(pid); return r ? { id: r.id, state: r.state } : null; } };
  function mine0(pid) { const id = inRace.get(pid); return id ? races.get(id) : null; }
};

},
"src/karts.js": function(module, exports, require, __dirname){
(function (root) {
  /* ===================== THE TRACK =====================
     A closed circuit built from control points (metres, x right, z toward the camera) with a centripetal Catmull-Rom
     curve, then resampled every STEP metres. Long front straight past the grandstand, a fast right-hand sweeper,
     the "Chicane", a tight hairpin at the far end, the back esses and a long left-hander onto the straight. */
  var STEP = 1;            // metres between samples
  var W = 13;              // tarmac width
  var RUNOFF = 5.5;        // grass between the kerb and the tyre wall
  var CP_N = 16;           // checkpoints per lap (cp 0 is the start / finish line)
  var PTS = [
    [-70, 44], [-20, 46], [30, 45], [70, 41],        // front straight (heading +x), grandstand on the outside
    [96, 28], [104, 4], [94, -18],                    // turn 1: the long right-hand sweeper
    [72, -22], [58, -10], [42, -16], [36, -36],       // the chicane
    [46, -60], [36, -80], [10, -84], [-4, -68],       // far end and the hairpin
    [-14, -44], [-36, -34], [-62, -46], [-88, -40],   // back esses
    [-104, -16], [-100, 16], [-88, 36]                // the long left-hander onto the straight
  ];

  function catmull(P, segs) {
    var n = P.length, out = [];
    function d(a, b) { return Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4; }
    for (var i = 0; i < n; i++) {
      var p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      var t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
      for (var k = 0; k < segs; k++) {
        var t = t1 + (t2 - t1) * k / segs, q = [];
        for (var c = 0; c < 2; c++) {
          var a1 = (t1 - t) / (t1 - t0) * p0[c] + (t - t0) / (t1 - t0) * p1[c];
          var a2 = (t2 - t) / (t2 - t1) * p1[c] + (t - t1) / (t2 - t1) * p2[c];
          var a3 = (t3 - t) / (t3 - t2) * p2[c] + (t - t2) / (t3 - t2) * p3[c];
          var b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2;
          var b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3;
          q[c] = (t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2;
        }
        out.push(q);
      }
    }
    return out;
  }
  function buildTrack() {
    var raw = catmull(PTS, 60), n = raw.length, cum = [0];
    for (var i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(raw[i % n][0] - raw[i - 1][0], raw[i % n][1] - raw[i - 1][1]));
    var L = cum[n], N = Math.round(L / STEP), X = new Float64Array(N), Z = new Float64Array(N), j = 0;
    for (var k = 0; k < N; k++) {
      var s = k * L / N; while (cum[j + 1] < s) j++;
      var u = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), a = raw[j], b = raw[(j + 1) % n];
      X[k] = a[0] + (b[0] - a[0]) * u; Z[k] = a[1] + (b[1] - a[1]) * u;
    }
    var ds = L / N, TX = new Float64Array(N), TZ = new Float64Array(N), H = new Float64Array(N), K = new Float64Array(N);
    for (k = 0; k < N; k++) { var p = (k - 1 + N) % N, q2 = (k + 1) % N, dx = X[q2] - X[p], dz = Z[q2] - Z[p], l = Math.hypot(dx, dz) || 1; TX[k] = dx / l; TZ[k] = dz / l; H[k] = Math.atan2(TX[k], TZ[k]); }
    var raw2 = new Float64Array(N);
    for (k = 0; k < N; k++) { var a0 = H[(k - 3 + N) % N], a3 = H[(k + 3) % N], dh = a3 - a0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; raw2[k] = dh / (6 * ds); }
    for (k = 0; k < N; k++) { var sum = 0; for (var m = -5; m <= 5; m++) sum += raw2[(k + m + N) % N]; K[k] = sum / 11; }
    var cps = []; for (k = 0; k < CP_N; k++) cps.push(Math.round(k * N / CP_N) % N);
    return { N: N, L: L, ds: ds, X: X, Z: Z, TX: TX, TZ: TZ, H: H, K: K, cps: cps };
  }
  var TR = buildTrack();

  /* ===================== THE KART =====================
     Arcade-real: a 125cc-style kart, about 105 km/h flat out, grippy but it slides if you yank the handbrake. */
  var KART = {
    VTOP: 29,          // m/s on tarmac (about 65 mph)
    ACC: 15,           // launch acceleration, fades toward VTOP
    BRAKE: 26, DRAG: 0.6,
    ALAT: 22,          // tyre grip (m/s^2 of cornering)
    ALAT_DRIFT: 15,    // the rear lets go while drifting
    YAW_MAX: 2.4,      // fastest turn at walking pace (rad/s)
    GRASS_TOP: 11, GRASS_DRAG: 2.2,
    SLIP_BONUS: 0.07,  // slipstream: up to +7% top speed tucked in behind another kart
    REV_TOP: 6,
    R: 1.15            // collision radius
  };
  function accelAt(v, top) { top = top || KART.VTOP; return v >= top ? 0 : KART.ACC * (1 - v / top) + 1.2; }

  /* ===================== THE IDEAL LINE (bots and the time checks) =====================
     Speed limit at every sample from the corner radius, then a backward braking pass. */
  function speedCaps(fac) {
    fac = fac || 1; var N = TR.N, cap = new Float64Array(N), lim = KART.ALAT * fac * fac, top = KART.VTOP * fac;
    for (var k = 0; k < N; k++) { var c = Math.abs(TR.K[k]); cap[k] = Math.min(top, c > 1e-5 ? Math.sqrt(lim / c) : top); }
    var br = KART.BRAKE * 0.8 * fac;
    for (var pass = 0; pass < 2; pass++) for (var i = N - 1; i >= 0; i--) { var nx = cap[(i + 1) % N], v2 = Math.sqrt(nx * nx + 2 * br * TR.ds); if (v2 < cap[i]) cap[i] = v2; }
    return cap;
  }
  var CAP1 = speedCaps(1);
  var SIM_DT = 50;
  var capCache = {};
  function capsFor(fac) { var k = fac.toFixed(3); if (!capCache[k]) { capCache[k] = speedCaps(fac); var ks = Object.keys(capCache); if (ks.length > 40) delete capCache[ks[0]]; } return capCache[k]; }
  function simDrive(fac, laps, s0, react) {
    var cap = capsFor(fac), N = TR.N, L = TR.L, top = KART.VTOP * fac, s = s0, v = 0, t = 0, dt = SIM_DT / 1000, D = [s], end = laps * L;
    var wait = (react || 0) / 1000;
    while (s < end && t < 900) {
      if (wait > 0) { wait -= dt; t += dt; D.push(s); continue; }
      var i = Math.floor((((s % L) + L) % L) / TR.ds) % N, c = cap[i];
      var j = Math.floor((((s + v * 0.25) % L) + L) % L / TR.ds) % N; c = Math.min(c, cap[j]);
      if (v < c) v = Math.min(c, v + accelAt(v, top) * dt); else v = Math.max(c, v - KART.BRAKE * dt);
      s += v * dt; t += dt; D.push(s);
    }
    var n = D.length, a = D[n - 2], b = D[n - 1], u = b > a ? (end - a) / (b - a) : 1;
    return { t: Math.round(((n - 2) + Math.max(0, Math.min(1, u))) * SIM_DT), D: D };
  }
  var LAP_REF = (function () { var r1 = simDrive(1, 1, 0, 0).t, r2 = simDrive(1, 2, 0, 0).t; return r2 - r1; })();
  var LAP_MIN = Math.round(LAP_REF * 0.8);

  /* ===================== RACE RULES ===================== */
  var RACE = {
    MAX_KARTS: 8, LAPS: [1, 2, 3, 5], LAPS_DEF: 3, TT_LAPS: 50,
    GRID_GAP: 7, GRID_LANE: 3.2, COUNT_MS: 4200,   // the lights: 4 reds then green
    AFTER_FIRST_MS: 30000,                          // after the winner crosses, the rest get 30 s to finish
    LOBBY_MS: 10 * 60000,
    MIN_WAGER: 10,
    LEVELS: {
      easy: { name: 'Rookie', lo: 0.78, hi: 0.84, prize: [120, 50, 20] },
      normal: { name: 'Club', lo: 0.86, hi: 0.91, prize: [300, 120, 50] },
      hard: { name: 'Pro', lo: 0.93, hi: 0.975, prize: [700, 250, 100] }
    },
    PRIZE_RACES_DAY: 8,        // bot-race prizes are paid on your first 8 bot races a day
    PRIZE_MIN_BOTS: 3,         // and only with at least 3 bots in the field
    RECORD_BONUS: 2500,        // breaking the all-time lap record (once a day)
    PB_XP: 30,
    BOT_NAMES: ['Turbo Tina', 'Sideways Sam', 'Lefty Lou', 'Max Apex', 'Brake-Late Blake', 'Kerb Kate', 'Drift Daddy', 'Pole Paula', 'Grid Greg', 'Chicane Charlie', 'Tyre Tyler', 'Slipstream Sue'],
    COLORS: ['#e23b3b', '#2f7bff', '#ffcf2e', '#2bd17e', '#ff7a1a', '#b05cff', '#20d4d4', '#ff5fb0', '#e8e8e8', '#222831']
  };
  function gridSlot(k) { var row = Math.floor(k / 2); return { s: -(8 + row * RACE.GRID_GAP + (k % 2) * 3.5), off: (k % 2 ? 1 : -1) * RACE.GRID_LANE }; }
  var CP_T = (function () {
    var r = simDrive(1, 2, 0, 0).D, L = TR.L, out = [], k, j = 0, dt = SIM_DT;
    for (k = 0; k <= CP_N; k++) { var target = L + TR.cps[k % CP_N] * TR.ds + (k === CP_N ? L : 0); while (j < r.length - 1 && r[j + 1] < target) j++; out.push(j * dt); }
    return out;   // time on a flying lap from the line to checkpoint k (k = CP_N is the full lap)
  })();
  function minSegMs(a, b) {
    a %= CP_N; b %= CP_N; var ta = CP_T[a] - CP_T[0], tb = (b === 0 ? CP_T[CP_N] : CP_T[b]) - CP_T[0], d = tb - ta; if (d <= 0) d += CP_T[CP_N] - CP_T[0];
    return d * 0.78;
  }

  /* ===================== WHERE AM I ON THE TRACK ===================== */
  function nearest(x, z, hint, span) {
    var N = TR.N, best = -1, bd = 1e18, X = TR.X, Z = TR.Z;
    if (hint == null || hint < 0) { for (var i = 0; i < N; i += 4) { var d = (X[i] - x) * (X[i] - x) + (Z[i] - z) * (Z[i] - z); if (d < bd) { bd = d; best = i; } } hint = best; span = 8; }
    span = span || 40;
    for (var k = -span; k <= span; k++) { var j = (hint + k + N) % N, e = (X[j] - x) * (X[j] - x) + (Z[j] - z) * (Z[j] - z); if (e < bd) { bd = e; best = j; } }
    var lat = (x - X[best]) * TR.TZ[best] - (z - Z[best]) * TR.TX[best];
    return { i: best, lat: lat, d: Math.sqrt(bd) };
  }
  function at(s, off) {
    var L = TR.L, N = TR.N, f = ((((s % L) + L) % L) / TR.ds), i = Math.floor(f) % N, j = (i + 1) % N, u = f - Math.floor(f);
    var x = TR.X[i] + (TR.X[j] - TR.X[i]) * u, z = TR.Z[i] + (TR.Z[j] - TR.Z[i]) * u, tx = TR.TX[i] + (TR.TX[j] - TR.TX[i]) * u, tz = TR.TZ[i] + (TR.TZ[j] - TR.TZ[i]) * u, l = Math.hypot(tx, tz) || 1;
    tx /= l; tz /= l; off = off || 0;
    return { x: x + tz * off, z: z - tx * off, h: Math.atan2(tx, tz), i: i };   // left of travel = (tz, -tx)
  }

  function botLine(s, lane) {
    var L = TR.L, N = TR.N, i = Math.floor(((((s + 12) % L) + L) % L) / TR.ds) % N, k = TR.K[i];
    var inside = Math.max(-1, Math.min(1, k * 40)) * (W / 2 - 1.6);   // + curvature turns left: the inside is to the left
    var w = Math.min(1, Math.abs(k) * 60);
    return inside * w + lane * (1 - w);
  }

  var api = { TR: TR, W: W, RUNOFF: RUNOFF, CP_N: CP_N, PTS: PTS, KART: KART, RACE: RACE, accelAt: accelAt, speedCaps: speedCaps, capsFor: capsFor, simDrive: simDrive, SIM_DT: SIM_DT,
    LAP_REF: LAP_REF, LAP_MIN: LAP_MIN, gridSlot: gridSlot, minSegMs: minSegMs, nearest: nearest, at: at, botLine: botLine,
    fmtTime: function (ms) { if (!(ms > 0)) return '--:--.---'; var m = Math.floor(ms / 60000), s = (ms % 60000) / 1000; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3); } };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_KARTS = api;
})(this);

},
"server/mail.js": function(module, exports, require, __dirname){
const MAX_LIST = 20000;
const PUSH_UNTIL = process.env.MAIL_PUSH_UNTIL === 'off' ? 0 : Date.parse(process.env.MAIL_PUSH_UNTIL || '2026-12-22T05:00:00Z');   // Dec 21, 11 PM Central
const BONUS_MIN = 25000, BONUS_MAX = 25000, BONUS_STEP = 500;
const bonusRoll = () => BONUS_MIN + BONUS_STEP * Math.floor(Math.random() * ((BONUS_MAX - BONUS_MIN) / BONUS_STEP + 1));

const cleanEmail = e => String(e || '').trim().slice(0, 120);
const keyOf = e => cleanEmail(e).toLowerCase();
const EMAIL = /^[^\s@<>()[\]\\,;:"']+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
const cleanName = n => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24);

const cell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function toCsv(list) {
  return 'email,name,signed_up\n' + list.map(x => [x.email, x.name || '', new Date(x.at).toISOString()].map(cell).join(',')).join('\n') + (list.length ? '\n' : '');
}

module.exports = function mail({ store, isAdmin, ready, withP, io }) {
  const lock = withP || ((id, fn) => fn());
  let kvChain = Promise.resolve();   // the email → account map is one stored value: change it one at a time
  const kvOnce = fn => (kvChain = kvChain.then(fn, fn));
  const grant = (pid, key) => lock(pid, async () => {
    const p = await store.get(pid); if (!p) return null;
    const had = (p.stats || {}).mailBonus; if (had) return { had };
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

    on('mail.status', async (m, cb) => {
      const p = socket.pid ? await store.get(socket.pid) : null, on = !!(p && p.stats && p.stats.mailOn);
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
    on('mail.remove', async (m, cb) => {
      const email = cleanEmail(m.email);
      if (!EMAIL.test(email)) return fail(cb, 'Type the email address you signed up with.');
      if (tooMany(who(socket))) return fail(cb, 'That’s a lot of tries. Wait a bit and try again.');
      await store.mailDel(keyOf(email));
      if (socket.pid) await store.stat(socket.pid, { mailOn: null });
      console.log('MAIL LIST -1');
      cb && cb({ ok: true });
    });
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

},
"server/xmas.js": function(module, exports, require, __dirname){
const crypto = require('crypto');
const EVERY = +process.env.SANTA_EVERY_MS || 9 * 60e3;   // a flight about every 9 minutes
const LAST = +process.env.SANTA_LAST_MS || 6 * 60e3;     // presents stay down this long
const DROPS = +process.env.SANTA_DROPS || 6, PAY = +process.env.SANTA_PAY || 100, DAY_CAP = +process.env.SANTA_DAY_CAP || 15;
const SPOTS = 24;                                         // must match TREASURE5 in src/casino5.js
const UNTIL = Date.parse(process.env.SANTA_UNTIL || '2026-12-26T06:00:00Z');

module.exports = function xmas({ io, store, isAdmin, ready }) {
  let run = null, seq = 0;
  const day = () => Math.floor((Date.now() - 6 * 3600e3) / 86400e3);   // Central-time day
  const got = new Map();                                    // pid -> { day, n }
  const pub = fresh => run && { id: run.id, drops: run.drops, taken: run.taken, until: run.until, fresh: !!fresh };
  function fly() {
    if (Date.now() > UNTIL) return null;
    const idx = []; while (idx.length < Math.min(DROPS, SPOTS)) { const i = crypto.randomInt(SPOTS); if (!idx.includes(i)) idx.push(i); }
    run = { id: 's' + Date.now().toString(36) + (++seq), drops: idx.map((i, n) => ({ k: 'g' + n, i })), taken: {}, by: {}, until: Date.now() + LAST };
    io.emit('xmas.santa', pub(true)); console.log('SANTA flight', run.id);
    return run;
  }
  setInterval(() => { if (run && Date.now() > run.until && Object.keys(run.taken).length < run.drops.length) { run = null; io.emit('xmas.santa', null); } }, 15e3).unref();
  setTimeout(function tick() { fly(); setTimeout(tick, EVERY + crypto.randomInt(120e3)).unref(); }, +process.env.SANTA_FIRST_MS || 90e3).unref();

  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    if (run && Date.now() < run.until) socket.emit('xmas.santa', pub(false));
    socket.on('xmas.grab', async (m, cb) => {
      try {
        await ready; if (!socket.pid) return fail(cb, 'signed_out');
        if (!run || run.id !== String((m || {}).id || '') || Date.now() > run.until) return fail(cb, 'gone');
        const k = String(m.k || ''); if (!run.drops.some(d => d.k === k)) return fail(cb, 'gone');
        if (run.taken[k]) return fail(cb, 'gone');
        if (run.by[socket.pid]) return fail(cb, 'You already opened a present from this flight. Leave one for someone else!');
        const g = got.get(socket.pid), d = day(); const n = g && g.day === d ? g.n : 0;
        if (n >= DAY_CAP) return fail(cb, 'You opened plenty of presents today. Santa will be back tomorrow!');
        const p = await store.get(socket.pid); if (!p) return fail(cb, 'signed_out');
        run.taken[k] = p.name; run.by[socket.pid] = k; got.set(socket.pid, { day: d, n: n + 1 }); if (got.size > 20000) got.clear();
        const bank = await store.add(p.id, PAY);
        io.emit('xmas.taken', { id: run.id, k, name: p.name });
        cb && cb({ ok: true, pay: PAY, bank });
      } catch (e) { console.error('xmas', e); fail(cb, 'Server problem, try again.'); }
    });
    socket.on('xmas.call', async (m, cb) => {   // moderators: send Santa now
      try { const me = socket.pid && await store.get(socket.pid); if (!isAdmin(me)) return fail(cb, 'Moderators only.'); fly(); cb && cb({ ok: true, msg: 'Santa is on his way.' }); }
      catch (e) { fail(cb, 'Server problem, try again.'); }
    });
  }
  return { attach, fly, get run() { return run; } };
};

},
"server/penthouse.js": function(module, exports, require, __dirname){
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

},
"server/tablenames.js": function(module, exports, require, __dirname){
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

},
"server/statues.js": function(module, exports, require, __dirname){
const OPEN = [100000, 1000000, 250000], WEEK = 7 * 864e5;

module.exports = function statues({ io, store, lookOf }) {
  let S = null, bootP = null, busy = Promise.resolve();
  const boot = () => bootP || (bootP = (async () => { const o = store.kvGet ? await store.kvGet('statues').catch(() => null) : null; S = [0, 1, 2].map(i => (o && o[i] && o[i].pid && o[i].paid > 0 && o[i]) || null); })());
  const price = i => { const s = S[i]; if (!s) return OPEN[i]; const top = s.paid * 1.25, left = Math.max(0, 1 - (Date.now() - s.at) / WEEK); return Math.ceil((OPEN[i] + Math.max(0, top - OPEN[i]) * left) / 1000) * 1000; };
  const pub = pid => S.map((s, i) => ({ price: price(i), mine: !!(s && s.pid === pid), who: s ? { name: s.name, look: s.look, paid: s.paid } : null }));
  return {
    state: async pid => { await boot(); return pub(pid); },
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

},
"server/auction.js": function(module, exports, require, __dirname){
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

},
"server/store.js": function(module, exports, require, __dirname){
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const START_BANK = 10000;   // season resets refill to this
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
const heldOf = p => Math.max(0, +((p && p.stats && p.stats.held) || 0));
const keyOf = name => String(name).trim().toLowerCase();
const pub = p => p && ({ id: p.id, name: p.name, bank: Number(p.bank), lastSpin: Number(p.last_spin || 0), createdAt: Number(p.created_at || 0), stats: p.stats || {} });

/* ---------------- Postgres ---------------- */
const GAME_STATS = ['in', 'out', 'tables', 'slots', 'slotBest', 'spins', 'rlBest', 'craps', 'rolls', 'crBest', 'pass', 'freeSpins', 'boxes', 'darts', 'dartsBest', 'axeBest', 'archBest', 'rollBest', 'pkBest', 'pkRuns', 'stackBest', 'tossBest', 'hoopBest', 'moleBest', 'airBest', 'lightBest', 'vault', 'stocks', 'held', 'ordEsc', 'sbOpen'];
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
    async kvGet(k) { const r = await q('select v from felt_kv where k=$1', [k]); return r.rows[0] ? r.rows[0].v : null; },
    async kvSet(k, v) { await q('insert into felt_kv(k, v) values($1, $2::jsonb) on conflict (k) do update set v = excluded.v', [k, JSON.stringify(v)]); },
    async bug(rec) { await q('insert into felt_bugs(at,data) values($1,$2)', [rec.at, rec]); },
    async bugs(n) { const r = await q('select data from felt_bugs order by id desc limit $1', [n]); return r.rows.map(x => x.data); },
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
    async setPin(id, pin) { await q('update felt_players set pin_hash=$2 where id=$1', [id, hashPin(pin)]); await q('delete from felt_tokens where player_id=$1', [id]); },
    async verifyPin(id, pin) { const r = await q('select pin_hash from felt_players where id=$1', [id]); return !!r.rows[0] && checkPin(pin, r.rows[0].pin_hash); },
    async rename(id, name) {
      try { const r = await q('update felt_players set name=$2, name_key=$3 where id=$1 returning *', [id, name, keyOf(name)]); return r.rows[0] ? { player: pub(r.rows[0]) } : { error: 'gone' }; }
      catch (e) { if (e.code === '23505') return { error: 'taken' }; throw e; }
    },
    async changePin(id, pin) { await this.setPin(id, pin); const tok = newToken(); await q('insert into felt_tokens values($1,$2,$3)', [tok, id, Date.now()]); return tok; },
    async signOutAll() { const r = await q('delete from felt_tokens'); return r.rowCount; },
    async bannedAll() { const r = await q("select id, name, stats->'banned' b from felt_players where stats ? 'banned' and jsonb_typeof(stats->'banned') = 'object'"); return r.rows.map(x => ({ id: x.id, name: x.name, ban: x.b })); },
    async tipsInDay(day) { const r = await q("select name, (stats->>'begRecv')::bigint n from felt_players where stats->>'begRecvDay' = $1 order by 2 desc limit 300", [String(day)]); return r.rows.map(x => ({ name: x.name, chips: Number(x.n || 0) })); },
    async allFull() { const r = await q('select id, name, bank, stats from felt_players'); return r.rows.map(x => ({ id: x.id, name: x.name, bank: Number(x.bank), stats: x.stats || {} })); },
    async econSet5(id, bank, patch) { const r = await q("update felt_players set bank=$2, stats = stats || $3::jsonb where id=$1 and not (stats ? 'econ5')", [id, bank, JSON.stringify(patch)]); return r.rowCount; },
    async econSet(id, bank, patch) { const r = await q("update felt_players set bank=$2, stats = stats || $3::jsonb where id=$1 and not (stats ? 'econ10')", [id, bank, JSON.stringify(patch)]); return r.rowCount; },
    async giftsInDay(day) { const r = await q("select name, (stats->>'giftIn')::bigint n from felt_players where stats->>'giftInDay' = $1 order by 2 desc limit 300", [String(day)]); return r.rows.map(x => ({ name: x.name, chips: Number(x.n || 0) })); },
    async tokenTimes(id) { const r = await q('select created_at from felt_tokens where player_id=$1 order by created_at desc limit 200', [id]); return r.rows.map(x => Number(x.created_at)); },
    async all() { const r = await q('select id, name, created_at from felt_players'); return r.rows.map(x => ({ id: x.id, name: x.name, createdAt: Number(x.created_at || 0) })); },
    async remove(id) { await q('delete from felt_tokens where player_id=$1', [id]); await q('delete from felt_escrow where player_id=$1', [id]); await q('delete from felt_players where id=$1', [id]); },
    async add(id, delta) {
      const r = await q('update felt_players set bank=bank+$2 where id=$1 and bank+$2>=0 returning bank', [id, Math.round(delta)]);
      return r.rows[0] ? Number(r.rows[0].bank) : null;
    },
    async spin(id, prize, now, cooldownMs, brokeLimit) {
      const r = await q(`update felt_players p set bank=bank+$2, last_spin=$3 where id=$1 and ($3 - last_spin >= $4 or
        bank + coalesce((select sum(amount) from felt_escrow e where e.player_id=p.id),0) + coalesce((p.stats->>'held')::bigint,0) < $5) returning bank`, [id, prize, now, cooldownMs, brokeLimit]);
      return r.rows[0] ? Number(r.rows[0].bank) : null;
    },
    async stat(id, patch) { await q(`update felt_players set stats = stats || $2::jsonb where id=$1`, [id, JSON.stringify(patch)]); },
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

},
"server/driver.js": function(module, exports, require, __dirname){
const FE = require("src/engine.js");

module.exports = function ({ docs, pushDoc, COMP, children }) {
  const SEEN = new Map();
  const since = k => { let t = SEEN.get(k); if (t === undefined) { t = Date.now(); SEEN.set(k, t); } return Date.now() - t; };
  const busy = new Set();

  function present(code) {
    const t = Date.now(), out = new Set();
    for (const c of children('rooms/' + code + '/presence')) { const e = docs.get(c.path); if (e && t - e.at < 65000 && c.data && c.data.id) out.add(c.data.id); }
    return out;
  }
  function humansAround(room, pres) { return room.seats.some(s => s && !s.bot && !s.away && !s.sittingOut && pres.has(s.id)); }

  function run(path, fn) {
    const e = docs.get(path); if (!e || !e.data) return;
    const cur = e.data, t = Date.now();
    let res; try { res = fn(JSON.parse(JSON.stringify(cur)), t); } catch (err) { console.log('driver error', path, err && err.message); return; }
    if (!res || res.error) return;
    const next = res.state || res; next.updatedAt = t; next.rev = (cur.rev || 0) + 1;
    const bad = COMP.check(path, cur, next);
    if (bad) { console.log('driver refused', path, bad); return; }
    docs.set(path, { data: next, at: t });
    COMP.after(path, cur, next);
    pushDoc(path);
  }

  function turnTotal(room) { const x = room.turnExtra; return (room.settings.turnSeconds || 30) * 1000 + (x && x.id === room.turnId ? x.ms : 0); }

  function poker(path, room, pres) {
    const code = room.code;
    if (room.phase === 'hand') {
      if (room.runout) {
        const k = code + '-ro-' + room.handNumber + '-' + room.bettingRound, br = room.bettingRound, hn = room.handNumber;
        if (since(k) > 1900) run(path, (cur, t) => (!cur.runout || cur.bettingRound !== br || cur.handNumber !== hn) ? null : FE.runoutStep(cur, t));
        return;
      }
      const s = room.seats[room.turnSeat]; if (!s) return;
      const tid = room.turnId, el = since(code + '-turn-' + tid);
      const hsh = (tid * 7919 + room.handNumber * 104729) % 1000, Lt = FE.legal(room, room.turnSeat);
      const think = 550 + hsh * 0.7 + (room.bettingRound === 'river' ? 700 : room.bettingRound === 'preflop' ? 0 : 300) + (Lt && Lt.toCall > room.pot * 0.45 ? 900 : 0) + (hsh > 930 ? 1800 : 0);
      if (s.away && !s.bot && COMP.isComp(room)) {
        if (el > 1500) run(path, (cur, t) => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.turnSeat]; if (!x || x.bot || !x.away) return null; const Lc = FE.legal(cur, cur.turnSeat); const r = FE.pokerAct(cur, cur.turnSeat, Lc && Lc.canCheck ? 'check' : 'fold', 0, t); return r.error ? null : r; });
        return;
      }
      if (s.bot || s.away) {   // casual tables: a bot covers an away player's seat
        if (el > think) run(path, (cur, t) => {
          if (cur.turnId !== tid) return null;
          const who = cur.turnSeat; let d = FE.botDecide(cur, who); if (!d) return null;
          const before = cur.seats.map(x => x ? x.stack + (x.contributed || 0) : null);
          let r = FE.pokerAct(cur, who, d.type, d.amount, t);
          if (r.error) { const L2 = FE.legal(cur, who); d = { type: L2 && L2.canCheck ? 'check' : 'fold' }; r = FE.pokerAct(cur, who, d.type, 0, t); }
          if (!r.error && cur.seats[who] && cur.seats[who].bot) { try { FE.botBanter(r.state || r, who, d.type, before, t); } catch (e) {} }
          return r;
        });
        if (el > think + 6000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.pokerTimeout(cur, t));
        return;
      }
      if (!pres.has(s.id) && el > 8000) { run(path, cur => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.turnSeat]; if (!x || x.bot) return null; x.away = true; FE.logMsg(cur, '⁣' + x.id + '⁣ disconnected. A bot is covering their seat.'); return cur; }); return; }
      if (el > turnTotal(room)) run(path, (cur, t) => cur.turnId !== tid ? null : FE.pokerTimeout(cur, t));
      return;
    }
    if (room.phase === 'between' && room.settings.autoDeal !== false && humansAround(room, pres)) {
      const hn = room.handNumber;
      if (since(code + '-res-' + hn) > 6500) run(path, (cur, t) => { if (cur.phase !== 'between' || cur.handNumber !== hn) return null; const r = FE.pokerStart(cur, t); return r.error ? null : r; });
    }
  }

  function bj(path, room, pres) {
    const code = room.code, ts = room.settings.turnSeconds || 30;
    if (room.phase === 'betting') {
      const rd = room.round, el = since(code + '-bet-' + rd), anyReady = room.seats.some(s => s && s.ready);
      if ((FE.bjAllReady(room) && el > 900) || (anyReady && el > 20000)) run(path, (cur, t) => (cur.phase !== 'betting' || cur.round !== rd) ? null : FE.bjDeal(cur, t));
      return;
    }
    if (room.phase === 'playing') {
      const s = room.seats[room.turn.seat]; if (!s) return;
      const tid = room.turnId, e2 = since(code + '-turn-' + tid);
      if (since(code + '-deal-' + room.round) < 1600) return;
      if (s.away && !s.bot && COMP.isComp(room)) { if (e2 > 1500) run(path, (cur, t) => cur.turnId !== tid ? null : FE.bjTimeout(cur, t)); return; }
      if (s.bot || s.away) {
        if (e2 > 800 + (tid * 7919 % 500)) run(path, (cur, t) => { if (cur.turnId !== tid) return null; const i = cur.turn.seat, Lg = FE.bjLegal(cur, i); if (!Lg) return null; const x = cur.seats[i], h = x.hands[cur.turn.hand]; return FE.bjAct(cur, i, (x.bot ? FE.bjBotMove(cur, i) : FE.bjBasic(h.cards, cur.dealer.cards[0], Lg.double, Lg.split)) || 'stand', t); });
        if (e2 > 7000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.bjTimeout(cur, t));   // safety net: never let a bot freeze the table
        return;
      }
      if (!pres.has(s.id) && e2 > 8000) { run(path, cur => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.turn.seat]; if (!x || x.bot) return null; x.away = true; FE.logMsg(cur, '⁣' + x.id + '⁣ disconnected. A bot is covering their seat.'); return cur; }); return; }
      if (e2 > ts * 1000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.bjTimeout(cur, t));
      return;
    }
    if (room.phase === 'dealer') {
      const n = room.dealer.cards.length, r2 = room.round;
      if (since(code + '-dl-' + r2 + '-' + n) > 950) run(path, (cur, t) => (cur.phase !== 'dealer' || cur.round !== r2 || cur.dealer.cards.length !== n) ? null : FE.bjDealerStep(cur, t));
      return;
    }
    if (room.phase === 'settled' && room.settings.autoDeal !== false && humansAround(room, pres)) {
      const r3 = room.round;
      if (since(code + '-set-' + r3) > 5500) run(path, (cur, t) => (cur.phase !== 'settled' || cur.round !== r3) ? null : FE.bjStartBetting(cur, t));
    }
  }

  function ib(path, room, pres) {
    const code = room.code, ts = room.settings.turnSeconds || 30;
    if (room.phase === 'turn' && room.ib) {
      const s = room.seats[room.ib.seat];
      if (!s) { run(path, cur => { if (cur.phase !== 'turn') return null; cur.phase = 'reveal'; cur.ib.outcome = 'pass'; return cur; }); return; }
      const tid = room.turnId, el = since(code + '-turn-' + tid);
      if (el < 1100) return;
      if (s.away && !s.bot && COMP.isComp(room)) { run(path, (cur, t) => cur.turnId !== tid ? null : FE.ibTimeout(cur, t)); return; }
      if ((s.bot || s.away) && el > 9000) { run(path, (cur, t) => cur.turnId !== tid ? null : FE.ibTimeout(cur, t)); return; }   // safety net
      if (s.bot || s.away) { if (el > 1500 + (tid * 7919 % 900)) run(path, (cur, t) => { if (cur.turnId !== tid) return null; const i = cur.ib.seat, d = FE.ibBotDecide(cur, i); return FE.ibAct(cur, i, d.type, d.amount, t); }); return; }
      if (!pres.has(s.id) && el > 8000) { run(path, cur => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.ib.seat]; if (!x || x.bot) return null; x.away = true; FE.logMsg(cur, '⁣' + x.id + '⁣ disconnected.'); return cur; }); return; }
      if (el > ts * 1000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.ibTimeout(cur, t));
      return;
    }
    if (room.phase === 'reveal' && humansAround(room, pres)) {
      const wait = room.ib && (room.ib.outcome === 'close' || room.ib.outcome === 'pass') ? 1700 : 2900, tid2 = room.turnId;
      if (since(code + '-ibr-' + tid2) > wait) run(path, (cur, t) => (cur.phase !== 'reveal' || cur.turnId !== tid2) ? null : FE.ibNext(cur, t));
    }
  }

  const WALK = new Map();
  const WS = +process.env.WALK_SCALE || 1; // tests speed the walk-ins up
  function walkIns(path, room, pres) {
    const code = room.code;
    if (!humansAround(room, pres)) { const w0 = WALK.get(code); if (w0) w0.hum = false; return; }
    const w = WALK.get(code) || WALK.set(code, { next: Date.now() + (12000 + Math.random() * 18000) * WS, leave: Date.now() + (240000 + Math.random() * 300000) * WS, hum: true }).get(code);
    if (!w.hum) { w.hum = true; w.next = Math.min(w.next, Date.now() + (12000 + Math.random() * 18000) * WS); }
    const h = [...code].reduce((a, c) => a + c.charCodeAt(0), 0), target = room.game === 'poker' ? 4 + h % 2 : room.game === 'blackjack' ? 2 + h % 2 : 3;
    const seated = room.seats.filter(Boolean).length, now = Date.now();
    if (now >= w.next) {
      w.next = now + (30000 + Math.random() * 45000) * WS;
      if (seated < target && room.seats.some(x => !x)) run(path, (cur, t) => { const i = FE.spreadEmpty(cur); if (i < 0) return null; const b = (cur.game === 'poker' && FE.rotateBot(cur, t)) || FE.makeBot(cur, t); b.skill = 'expert'; cur.seats[i] = b; if (cur.game === 'blackjack' && cur.phase === 'betting') FE.bjBotBet(cur, b); FE.logMsg(cur, b.botName + ' sits down.'); return cur; });
    }
    const calm = room.phase === 'lobby' || room.phase === 'between' || room.phase === 'settled' || room.phase === 'betting' || (room.game === 'inbetween' && room.phase === 'reveal');
    if (now >= w.leave && calm) {
      w.leave = now + (240000 + Math.random() * 360000) * WS;
      const bots = room.seats.map((x, i) => (x && x.bot && !FE.seatBusy(room, i)) ? i : -1).filter(i => i >= 0), minBots = room.game === 'blackjack' ? 0 : 1;
      if (bots.length > minBots) { const i = bots[Math.floor(Math.random() * bots.length)]; run(path, cur => { const x = cur.seats[i]; if (!x || !x.bot || FE.seatBusy(cur, i) || cur.phase !== room.phase) return null; FE.logMsg(cur, x.botName + ' cashes out and leaves.'); cur.seats[i] = null; w.next = Math.min(w.next, Date.now() + 40000); return cur; }); }
    }
    if (WALK.size > 500) WALK.clear();
  }
  function step() {
    for (const [path, e] of docs) {
      if (!/^rooms\/[A-Z0-9]{3,8}$/.test(path)) continue;
      const room = e.data; if (!room || !room.settings || !room.settings.srvDrive) continue;
      const comp = COMP.isComp(room);
      try {
        const pres = present(room.code);
        if (room.seats.some((x, i) => x && x.leaveAfter === 'remove' && !FE.seatBusy(room, i))) {
          run(path, cur => { let n = 0; cur.seats.forEach((x, i) => { if (x && x.leaveAfter === 'remove' && !FE.seatBusy(cur, i)) { FE.logMsg(cur, '\u2063' + x.id + '\u2063 left the table.'); cur.seats[i] = null; n++; } }); return n ? cur : null; });
          continue;
        }
        if (comp) walkIns(path, room, pres);
        if (room.phase === 'lobby') {
          if (!comp) continue;   // casual tables start when the host presses Start
          if (since(room.code + '-lobby') > 1500 && room.seats.filter(x => x && !x.sittingOut).length >= (room.game === 'blackjack' ? 1 : 2) && humansAround(room, pres))
            run(path, (cur, t) => { if (cur.phase !== 'lobby') return null; const r = cur.game === 'poker' ? FE.pokerStart(cur, t) : cur.game === 'inbetween' ? FE.ibStart(cur, t) : FE.bjStartBetting(cur, t); return r && r.error ? null : r; });
          continue;
        }
        if (room.game === 'poker') poker(path, room, pres); else if (room.game === 'inbetween') ib(path, room, pres); else bj(path, room, pres);
      } catch (err) { console.log('driver step', path, err && err.message); }
    }
    if (SEEN.size > 5000) SEEN.clear();
  }
  const iv = setInterval(step, 250); if (iv.unref) iv.unref();
  return { step };
};

},
};
var FELT_CACHE = {};
function feltRequire(n){ n = n.replace(/^node:/, ''); if(FELT_SHIM[n]) return FELT_SHIM[n]; if(FELT_CACHE[n]) return FELT_CACHE[n].exports; if(!FELT_MODS[n]) throw new Error('demo: no module ' + n);
  var m = FELT_CACHE[n] = { exports: {} }; FELT_MODS[n](m, m.exports, feltRequire, '/' + n.replace(/\/[^/]*$/, '')); return m.exports; }
/* First visit: a ready-made guest with chips to play, and the house regulars (bots) on the leaderboard. */
(function(){
  try { if(FELT_SHIM.fs.existsSync('/bank.json') && localStorage.getItem('felt.compToken')) return; } catch(e){ return; }
  var now = Date.now(), D = { players: {}, tokens: {}, escrow: {}, kv: {} }, id = function(){ return 'p_' + FELT_SHIM.crypto.randomBytes(9).toString('base64url'); };
  var put = function(name, bank, look){ var i = id(); D.players[i] = { id: i, name: name, name_key: name.toLowerCase(), pin_hash: 'x:y', bank: bank, created_at: now, last_spin: 0, stats: Object.assign({ stimulus: true, econ5: now, econ10: now }, look || {}) }; return i; };
  [['Bot Mason', 1840000], ['Bot Dealer Dot', 1215000], ['Bot Lucky Lou', 864000], ['Bot Arthur', 612000], ['Bot Neon Nia', 431000], ['Bot River Rae', 298000], ['Bot Chip', 187000], ['Bot Queenie', 121000], ['Bot Ace', 64000]].forEach(function(b){ put(b[0], b[1]); });
  var guest = put('Guest ' + (100 + FELT_SHIM.crypto.randomInt(900)), 100000), tok = FELT_SHIM.crypto.randomBytes(24).toString('base64url');
  D.tokens[tok] = guest; FELT_SHIM.fs.writeFileSync('/bank.json', JSON.stringify(D)); localStorage.setItem('felt.compToken', tok);
})();

feltRequire('server/index.js');
})();
