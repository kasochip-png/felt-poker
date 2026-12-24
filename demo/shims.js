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
