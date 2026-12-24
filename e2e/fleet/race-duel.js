// two tabs of one account send the deciding move at the same moment: Darts Duel last dart, Big Spin stay, and both starting a match
const { spawn } = require('child_process'); const { io } = require('socket.io-client');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const PORT = 3483, U = 'http://localhost:' + PORT, BANK = '/tmp/rd-bank.json';
try { require('fs').unlinkSync(BANK); } catch (e) {}
const srv = spawn(process.execPath, ['server/index.js'], { cwd: __dirname + '/../..', env: Object.assign({}, process.env, { PORT: '' + PORT, FAIRPLAY_TEST: '1', BANK_FILE: BANK, DATABASE_URL: '', NOTICE: 'off', QUIET_LOUNGE: '1' }) });
const call = (s, e, a) => new Promise(r => s.emit(e, a, r));
const conn = () => new Promise(r => { const s = io(U, { transports: ['websocket'] }); s.on('connect', () => r(s)); });
(async () => {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(U + '/healthz')).ok) break; } catch (e) {} await sleep(300); }
  const a = await conn(); await call(a, 'hello', { id: 'rda' + Date.now(), name: 'Racer' }); const me = await call(a, 'comp.signup', { name: 'Duelracer', pin: '2468' });
  if (me.error) { console.log('signup', me.error); process.exit(1); }
  await call(a, 'test.grant', { chips: 1000000 });
  const b = await conn(); await call(b, 'hello', { id: 'rdb' + Date.now(), name: 'Racer' }); await call(b, 'comp.auth', { token: me.token });
  const bank = async () => (await call(a, 'comp.me')).player.bank;
  let dbl = { duel: 0, show: 0, start: 0 }, n = { duel: 0, show: 0, start: 0 }, lost = 0;
  for (let t = 0; t < 30; t++) {
    // duel: 4 darts from tab a, then the 5th from both tabs at once
    let r = await call(a, 'g.duel', { act: 'start', who: 0, bet: 100 }); if (r.error) { console.log('duel start', r.error); break; }
    for (let k = 0; k < 4; k++) await call(a, 'g.duel', { act: 'throw', x: 0, y: 0 });
    const b0 = await bank(); const [x, y] = await Promise.all([call(a, 'g.duel', { act: 'throw', x: 0, y: 0 }), call(b, 'g.duel', { act: 'throw', x: 0, y: 0 })]);
    n.duel++; if (x.end && y.end) { dbl.duel++; console.log('DUEL paid twice?', x.end.back, y.end.back, 'bank', b0, '->', await bank()); }
    // big spin: spin once, then stay from both tabs
    r = await call(a, 'g.show', { act: 'start', bet: 100 }); if (r.error) { console.log('show start', r.error); break; }
    r = await call(a, 'g.show', { act: 'spin' });
    if (!r.end) { const s0 = await bank(); const [p, q] = await Promise.all([call(a, 'g.show', { act: 'stay' }), call(b, 'g.show', { act: 'stay' })]); n.show++; if (p.end && q.end) { dbl.show++; console.log('SHOW settled twice', p.end.back, q.end.back, 'bank', s0, '->', await bank()); } }
    // both tabs start a duel at once: only one stake may be taken
    const s1 = await bank(); const [u, v] = await Promise.all([call(a, 'g.duel', { act: 'start', who: 0, bet: 100 }), call(b, 'g.duel', { act: 'start', who: 0, bet: 100 })]); n.start++;
    const s2 = await bank(); if (s1 - s2 > 100) { dbl.start++; lost += s1 - s2 - 100; }
    for (let k = 0; k < 5; k++) await call(a, 'g.duel', { act: 'throw', x: 0, y: 0 });
  }
  console.log('tries', JSON.stringify(n), 'doubles', JSON.stringify(dbl), 'stake lost by double start', lost);
  srv.kill(); process.exit(0);
})();
