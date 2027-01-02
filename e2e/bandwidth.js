// How many bytes one player costs the server while the floor is busy. The free host counts every byte sent.
// Then the same for someone playing at a poker and a blackjack table with bots. The bytes are counted on the wire.
// Usage: node e2e/bandwidth.js [players=20] [seconds=15]   (starts its own server)
const { spawn } = require('child_process'), path = require('path'), os = require('os');
const N = +process.argv[2] || 20, SEC = +process.argv[3] || 15, PORT = +process.env.PORT || 3338, BANK = path.join(os.tmpdir(), 'felt-bw-' + Date.now() + '.json');
const net = require('net'); let WIRE = 0;   // a small pass-through that counts what the server really sends
net.createServer(c => { const u = net.connect(PORT, '127.0.0.1'); u.on('data', d => { WIRE += d.length; c.write(d); }); c.on('data', d => u.write(d)); c.on('close', () => u.destroy()); u.on('close', () => c.destroy()); c.on('error', () => {}); u.on('error', () => {}); }).listen(PORT + 1);
const sleep = ms => new Promise(r => setTimeout(r, ms));
function sio(ip) {
  const ws = new WebSocket('ws://127.0.0.1:' + (PORT + 1) + '/socket.io/?EIO=4&transport=websocket', { headers: { 'x-forwarded-for': ip } }), acks = new Map(), by = {}; let id = 1, open;
  const ready = new Promise(r => { open = r; }), S = { ready, by, close: () => ws.close(), emit: (ev, a) => ws.send('42' + JSON.stringify([ev, a])), call: (ev, a) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, a])); }) };
  ws.onmessage = e => { const s = String(e.data);
    if (s === '2') return ws.send('3'); if (s.startsWith('0')) return ws.send('40'); if (s.startsWith('40')) return open();
    if (s.startsWith('42')) { const [ev, d] = JSON.parse(s.slice(2)); if (S.on) S.on(ev, d); by[ev] = (by[ev] || 0) + s.length + 4; return; }
    if (s.startsWith('43')) { const m = s.slice(2).match(/^(\d+)(.*)$/), f = acks.get(+m[1]); if (f) { acks.delete(+m[1]); f(JSON.parse(m[2])[0]); } } };
  return S;
}
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, NOTICE: 'off', DATABASE_URL: '', FAIRPLAY_TEST: '1' }), stdio: ['ignore', 'pipe', 'inherit'] });
  let log = ''; srv.stdout.on('data', d => { log += d; }); for (let i = 0; i < 80 && !/listening/.test(log); i++) await sleep(100);
  try {
    const P = [];
    for (let i = 0; i < N; i++) { const s = sio('10.0.1.' + i); await s.ready; await s.call('hello', { id: 'uidbw' + String(i).padStart(8, '0'), name: 'Bw' + i }); const r = await s.call('comp.signup', { name: 'Walker' + i, pin: '1234', dev: 'devbw' + String(i).padStart(12, '0') }); if (!r || !r.token) console.log('signup', JSON.stringify(r)); s.emit('lobby.watch'); P.push(s); }
    // half walk around the hall, half sit still at tables (they check in every 4 seconds, like the real game)
    WIRE = 0; const t0 = Date.now(); let k = 0; for (const s of P) for (const e in s.by) delete s.by[e];
    while (Date.now() - t0 < SEC * 1000) {
      const t = (Date.now() - t0) / 1000;
      P.forEach((s, i) => { const walk = i % 2, a = i * 2.4 + (walk ? t * 0.12 : 0), r = 12 + (i * 7) % 55; if (walk || k % 40 === i % 40 || !k) s.emit('lobby.pos', { x: Math.cos(a) * r, y: 0, z: 20 + Math.sin(a) * r, yaw: a, sit: walk ? null : 'table' }); });
      k++; await sleep(100);
    }
    const tot = {}; for (const s of P) for (const e in s.by) tot[e] = (tot[e] || 0) + s.by[e];
    const say = (what, one) => console.log(what + ': ' + (one / 1024).toFixed(1) + ' KB/s, ' + (one * 3600 / 1048576).toFixed(1) + ' MB an hour; 5 GB lasts ' + (5 * 1073741824 / (one * 3600)).toFixed(0) + ' player hours');
    for (const e of Object.keys(tot).sort((a, b) => tot[b] - tot[a]).slice(0, 4)) console.log('  ' + e.padEnd(16), (tot[e] / N / SEC).toFixed(0) + ' bytes a second per player');
    say('walking the floor', WIRE / N / SEC);
    P.slice(2).forEach(s => s.close()); await sleep(500);
    WIRE = 0;
    await Promise.all(['poker', 'blackjack'].map(async (game, n) => {   // both at once; each has its own server connection
      const s = P[n]; await s.call('test.grant', { chips: 100000 }); const c = await s.call('comp.create', { game, stakes: 0, buyin: 500, solo: true }); if (!c.ok) return console.log(game, JSON.stringify(c));
      let room = null; s.on = (ev, d) => { if (ev === 'doc' && d.path === 'rooms/' + c.code) room = d.data; };
      s.emit('sub', 'rooms/' + c.code); s.emit('sub', 'rooms/' + c.code + '/presence'); for (const e in s.by) delete s.by[e];
      const t0 = Date.now(); while (Date.now() - t0 < SEC * 1000) {
        const r = room, i = r ? r.seats.findIndex(q => q && !q.bot) : -1, mv = (mv, a) => s.call('comp.move', { code: c.code, mv, a });
        if (r) { if (r.phase === 'lobby' || r.phase === 'settled') mv('start'); else if (r.phase === 'betting' && i >= 0 && !r.seats[i].ready) mv('bjbet', { amount: 10, ready: true }); else if (r.phase === 'playing' && r.turn.seat === i) mv('bj', { tid: r.turnId, type: 'stand' }); else if (r.phase === 'hand' && r.turn && r.turn.seat === i) mv('poker', { tid: r.turnId, type: 'call' }); }
        await sleep(500);
      }
      console.log(game + ' table: ' + Object.keys(s.by).map(e => e + ' ' + (s.by[e] / SEC).toFixed(0)).join(', ') + ' bytes a second before packing');
    }));
    say('playing at a table', WIRE / 2 / SEC); P.forEach(s => s.close());
  } finally { srv.kill('SIGKILL'); process.exit(0); }
})();
