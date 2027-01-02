// Do other players glide? A made-up walker circles the hall at walking speed, near you and then far away, and we compare
// how it moves on your screen with an even walk. Usage: node e2e/peers-smooth.js  (starts its own server)
const { spawn } = require('child_process'), path = require('path'), os = require('os'), { chromium } = require('playwright');
const PORT = 3339, BANK = path.join(os.tmpdir(), 'felt-ps-' + Date.now() + '.json'), sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
function sio() {
  const ws = new WebSocket('ws://localhost:' + PORT + '/socket.io/?EIO=4&transport=websocket', { headers: { 'x-forwarded-for': '10.0.2.9' } }), acks = new Map(); let id = 1, open; const ready = new Promise(r => { open = r; });
  ws.onmessage = e => { const s = String(e.data); if (s === '2') return ws.send('3'); if (s.startsWith('0')) return ws.send('40'); if (s.startsWith('40')) return open();
    if (s.startsWith('43')) { const m = s.slice(2).match(/^(\d+)(.*)$/), f = acks.get(+m[1]); if (f) { acks.delete(+m[1]); f(JSON.parse(m[2])[0]); } } };
  return { ready, close: () => ws.close(), emit: (ev, a) => ws.send('42' + JSON.stringify([ev, a])), call: (ev, a) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, a])); }) };
}
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, NOTICE: 'off', DATABASE_URL: '', FAIRPLAY_TEST: '1' }), stdio: ['ignore', 'pipe', 'inherit'] });
  let log = ''; srv.stdout.on('data', d => { log += d; }); for (let i = 0; i < 80 && !/listening/.test(log); i++) await sleep(100);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const p = await (await b.newContext({ viewport: { width: 480, height: 300 } })).newPage(); p.on('pageerror', e => ok(false, 'page error ' + e.message));
    await p.goto('http://localhost:' + PORT + '/', { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 110000 });
    const r = await p.evaluate(() => __felt.call('comp.signup', { name: 'Watcher', pin: '1234', dev: 'devwatch00000001' }).then(r => { __felt.got(r); return !!r.token; })); ok(r, 'signed in');
    const w = sio(); await w.ready; await w.call('hello', { id: 'uidwalker0001', name: 'Walker' }); await w.call('comp.signup', { name: 'Walker', pin: '1234', dev: 'devwalk000000001' });
    const me = await p.evaluate(() => FELT_CASINO.pos); let D = 10, go = true;
    (async () => { const t0 = Date.now(); while (go) { const s = (Date.now() - t0) / 1000 * 5; const x = me.x - 15 + Math.abs(((s + 15) % 60) - 30); w.emit('lobby.pos', { x, y: 0, z: me.z - D, yaw: 1.57, sit: null }); await sleep(100); } })();
    for (const [name, d] of [['near', 10], ['far', 62]]) {
      D = d; await sleep(d > 40 ? 9000 : 4000);
      const S = await p.evaluate(() => new Promise(done => { const o = [], t0 = performance.now(), f = () => { const q = FELT_CASINO.peers.find(z => z.name === 'Walker'); if (q) o.push([performance.now() - t0, q.x]); if (performance.now() - t0 < 9000) requestAnimationFrame(f); else done(o); }; f(); }));
      // speed between frames, away from the turns: an even walk is 5 a second all the time
      const v = []; for (let i = 1; i < S.length; i++) if (S[i][0] - S[i - 1][0] > 5) v.push(Math.abs(S[i][1] - S[i - 1][1]) / (S[i][0] - S[i - 1][0]) * 1000);
      v.sort((a, c) => a - c); const q = k => +(v[Math.floor(v.length * k)] || 0).toFixed(1);
      console.log(name + ': ' + v.length + ' frames, speed 10% ' + q(0.1) + ', middle ' + q(0.5) + ', 90% ' + q(0.9) + ' (walk is 5)');
      ok(v.length > 8 && q(0.5) > 3.8 && q(0.5) < 6.2 && q(0.9) < 9, name + ': glides at walking speed');
    }
    go = false; w.close(); await sleep(1200); ok(await p.evaluate(() => !FELT_CASINO.peers.length), 'gone right after leaving');
  } finally { await b.close(); srv.kill('SIGKILL'); }
  console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
})();
