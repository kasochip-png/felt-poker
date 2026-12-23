// How many bytes one player costs the server while the floor is busy. The free host counts every byte sent.
// Usage: node e2e/bandwidth.js [players=20] [seconds=15]   (starts its own server)
const { spawn } = require('child_process'), path = require('path'), os = require('os');
const N = +process.argv[2] || 20, SEC = +process.argv[3] || 15, PORT = +process.env.PORT || 3338, BANK = path.join(os.tmpdir(), 'felt-bw-' + Date.now() + '.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));
function sio(ip) {
  const ws = new WebSocket('ws://localhost:' + PORT + '/socket.io/?EIO=4&transport=websocket', { headers: { 'x-forwarded-for': ip } }), acks = new Map(), by = {}; let id = 1, open;
  const ready = new Promise(r => { open = r; }), S = { ready, by, close: () => ws.close(), emit: (ev, a) => ws.send('42' + JSON.stringify([ev, a])), call: (ev, a) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, a])); }) };
  ws.onmessage = e => { const s = String(e.data);
    if (s === '2') return ws.send('3'); if (s.startsWith('0')) return ws.send('40'); if (s.startsWith('40')) return open();
    if (s.startsWith('42')) { const ev = JSON.parse(s.slice(2))[0]; by[ev] = (by[ev] || 0) + s.length + 4; return; }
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
    const t0 = Date.now(); let k = 0; for (const s of P) for (const e in s.by) delete s.by[e];
    while (Date.now() - t0 < SEC * 1000) {
      const t = (Date.now() - t0) / 1000;
      P.forEach((s, i) => { const walk = i % 2, a = i * 2.4 + (walk ? t * 0.12 : 0), r = 12 + (i * 7) % 55; if (walk || k % 40 === i % 40 || !k) s.emit('lobby.pos', { x: Math.cos(a) * r, y: 0, z: 20 + Math.sin(a) * r, yaw: a, sit: walk ? null : 'table' }); });
      k++; await sleep(100);
    }
    const tot = {}; for (const s of P) for (const e in s.by) tot[e] = (tot[e] || 0) + s.by[e];
    const all = Object.values(tot).reduce((a, b) => a + b, 0), one = all / N / SEC;
    for (const e of Object.keys(tot).sort((a, b) => tot[b] - tot[a]).slice(0, 8)) console.log(e.padEnd(16), (tot[e] / N / SEC).toFixed(0) + ' bytes a second per player');
    console.log('one player: ' + (one / 1024).toFixed(1) + ' KB/s, ' + (one * 3600 / 1048576).toFixed(1) + ' MB an hour; 5 GB lasts ' + (5 * 1073741824 / (one * 3600)).toFixed(0) + ' player hours');
    P.forEach(s => s.close());
  } finally { srv.kill('SIGKILL'); }
})();
