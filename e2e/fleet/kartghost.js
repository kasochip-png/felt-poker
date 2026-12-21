// leave a race mid-way (DNF), start a time trial; when the old race is cleaned up 2 min after it ends, are you still in your time trial?
const { spawn } = require('child_process'); const { io } = require('socket.io-client');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const PORT = 3481, U = 'http://localhost:' + PORT;
try { require('fs').unlinkSync('/tmp/k3-bank.json'); } catch (e) {}
const srv = spawn(process.execPath, ['server/index.js'], { cwd: __dirname + '/../..', env: Object.assign({}, process.env, { PORT: '' + PORT, FAIRPLAY_TEST: '1', BANK_FILE: '/tmp/k3-bank.json', DATABASE_URL: '', NOTICE: 'off', QUIET_LOUNGE: '1' }) });
const call = (s, e, a) => new Promise(r => s.emit(e, a, r));
(async () => {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(U + '/healthz')).ok) break; } catch (e) {} await sleep(300); }
  const s = io(U, { transports: ['websocket'] }); await new Promise(r => s.on('connect', r));
  await call(s, 'hello', { id: 'k3' + Date.now(), name: 'Ghost' }); await call(s, 'comp.signup', { name: 'Ghostkart', pin: '2468' });
  await call(s, 'kart.create', { mode: 'race', laps: 1, bots: 3 }); const st = await call(s, 'kart.start', {});
  await sleep(st.race.t0 - st.race.now + 100); await call(s, 'kart.cp', { cp: 0 });
  console.log('leave mid-race:', JSON.stringify(await call(s, 'kart.leave', {})));
  const tt = await call(s, 'kart.create', { mode: 'race', laps: 1, bots: 2 }); console.log('new race lobby', tt.race && tt.race.id, tt.error || '');
  for (let t = 0; t < 40; t++) { await sleep(10000); const h = await call(s, 'kart.hello', {}); if (!h.race) { console.log('KICKED out of the new race lobby after', (t + 1) * 10, 's'); break; } if (t === 39) console.log('still in the new race lobby after 400 s'); }
  srv.kill(); process.exit(0);
})();
