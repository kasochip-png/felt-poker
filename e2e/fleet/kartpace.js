// does a lap faster than LAP_MIN (but above every per-checkpoint floor) still finish a race and win?
const { spawn } = require('child_process'); const { io } = require('socket.io-client'); const KT = require('/tmp/lobby/src/karts.js');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const PORT = 3479, U = 'http://localhost:' + PORT;
const srv = spawn(process.execPath, ['server/index.js'], { cwd: '/tmp/lobby', env: Object.assign({}, process.env, { PORT: '' + PORT, FAIRPLAY_TEST: '1', BANK_FILE: '/tmp/kc-bank.json', DATABASE_URL: '', NOTICE: 'off', QUIET_LOUNGE: '1' }) });
srv.stdout.on('data', d => { if (/race \d+ done/.test(d)) process.stdout.write('SERVER: ' + d); });
const call = (s, e, a) => new Promise(r => s.emit(e, a, r));
(async () => {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(U + '/healthz')).ok) break; } catch (e) {} await sleep(300); }
  const s = io(U, { transports: ['websocket'] }); await new Promise(r => s.on('connect', r));
  await call(s, 'hello', { id: 'kc' + Date.now(), name: 'Kartcheat' }); const me = await call(s, 'comp.signup', { name: 'Kartcheat', pin: '2468' }); await call(s, 'test.grant', { chips: 100000 });
  await call(s, 'kart.hello', {});
  const c = await call(s, 'kart.create', { mode: 'race', laps: 3, bots: 5, level: 'hard' }); const st = await call(s, 'kart.start', {});
  const done = new Promise(r => s.on('kart.state', x => { if (x.state === 'done') r(x); }));
  await sleep(st.race.t0 - st.race.now + 60); let r = await call(s, 'kart.cp', { cp: 0 }); let cp = 0; const t0 = Date.now();
  for (let lap = 0; lap < 3; lap++) for (let i = 1; i <= 16; i++) { const nx = i % 16; await sleep(Math.ceil(KT.minSegMs(cp, nx)) + 20); r = await call(s, 'kart.cp', { cp: nx }); if (!r.ok) { console.log('refused', nx, r); break; } cp = nx; }
  console.log('my 3 laps took', Date.now() - t0, 'ms; LAP_MIN', KT.LAP_MIN, 'x3 =', KT.LAP_MIN * 3, '; last answer', r);
  const d = await done; console.log('results', JSON.stringify(d.results.map(x => [x.place, x.name, x.fin, x.prize, x.dnf])));
  srv.kill(); process.exit(0);
})();
