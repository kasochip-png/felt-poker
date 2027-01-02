// closing a second tab of the same account must not throw you out of your kart race / time trial
const { spawn } = require('child_process'); const { io } = require('socket.io-client'); const KT = require('../../src/karts.js');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const PORT = 3480, U = 'http://localhost:' + PORT;
const srv = spawn(process.execPath, ['server/index.js'], { cwd: __dirname + '/../..', env: Object.assign({}, process.env, { PORT: '' + PORT, FAIRPLAY_TEST: '1', BANK_FILE: '/tmp/k2-bank.json', DATABASE_URL: '', NOTICE: 'off', QUIET_LOUNGE: '1' }) });
const call = (s, e, a) => new Promise(r => s.emit(e, a, r));
const conn = () => new Promise(r => { const s = io(U, { transports: ['websocket'] }); s.on('connect', () => r(s)); });
(async () => {
  try { require('fs').unlinkSync('/tmp/k2-bank.json'); } catch (e) {}
  for (let i = 0; i < 50; i++) { try { if ((await fetch(U + '/healthz')).ok) break; } catch (e) {} await sleep(300); }
  const s = await conn(); await call(s, 'hello', { id: 'k2a' + Date.now(), name: 'Twotab' }); const me = await call(s, 'comp.signup', { name: 'Twotabber', pin: '2468' });
  for (const mode of ['tt', 'lobby']) {
    const c = mode === 'tt' ? await call(s, 'kart.create', { mode: 'tt' }) : await call(s, 'kart.create', { mode: 'race', laps: 1, bots: 2 });
    const t = await conn(); await call(t, 'hello', { id: 'k2b' + Date.now(), name: 'Twotab' }); await call(t, 'comp.auth', { token: me.token }); t.close(); await sleep(400);
    const h = await call(s, 'kart.hello', {});
    console.log(mode, 'after closing the 2nd tab, still in race:', !!h.race);
    await call(s, 'kart.leave', {});
  }
  srv.kill(); process.exit(0);
})();
