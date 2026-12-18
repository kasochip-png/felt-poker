// Deploy safety: the owner's Blast Off 11x button, and a restart (SIGTERM) never costs anyone chips.
// node e2e/deploy.js   (spawns its own server twice on a random port)
const { spawn } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const PORT = 3000 + Math.floor(Math.random() * 900) + 5000, BANK = path.join(os.tmpdir(), 'felt-deploy-' + Date.now() + '.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
function sio() {
  const ws = new WebSocket('ws://localhost:' + PORT + '/socket.io/?EIO=4&transport=websocket'), evs = [], acks = new Map(); let id = 1, open;
  const ready = new Promise(r => open = r);
  ws.onmessage = e => { const s = String(e.data);
    if (s === '2') return ws.send('3'); if (s.startsWith('0')) return ws.send('40'); if (s.startsWith('40')) return open();
    if (s.startsWith('42')) { evs.push(JSON.parse(s.slice(2))); return; }
    if (s.startsWith('43')) { const m = s.slice(2).match(/^(\d+)(.*)$/); const f = acks.get(+m[1]); if (f) { acks.delete(+m[1]); f(JSON.parse(m[2])[0]); } } };
  return { ready, evs, close: () => ws.close(), call: (ev, arg) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, arg])); }), got: n => evs.filter(e => e[0] === n).map(e => e[1]) };
}

const boot = async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, ADMIN_BEFORE_MS: '9999999999999', NOTICE: 'off', NEW_BANK: '10000', SANTA_FIRST_MS: '9999999' }), stdio: ['ignore', 'pipe', 'inherit'] });
  srv.log = ''; srv.stdout.on('data', d => { srv.log += d; });
  for (let i = 0; i < 80 && !/listening/.test(srv.log); i++) await sleep(100); await sleep(400); return srv;
};
(async () => {
  let srv = await boot();
  const a = sio(), b = sio(); await Promise.all([a.ready, b.ready]);
  const ra = await a.call('comp.signup', { name: 'Kason', pin: '4321' }), rb = await b.call('comp.signup', { name: 'Rocketeer', pin: '4321' });
  ok(ra.admin && !rb.admin, 'Kason is the owner, Rocketeer is not');
  const bb0 = (await b.call('comp.me')).player.bank, ga = await a.call('mod', { act: 'giveall', amount: 750 }), bb1 = (await b.call('comp.me')).player.bank;
  ok(ga && ga.ok && bb1 === bb0 + 750, 'owner gives everyone online 750 (' + (ga && (ga.msg || ga.error)) + '; ' + bb0 + ' -> ' + bb1 + ')');
  const gn = await b.call('mod', { act: 'giveall', amount: 750 }); ok(gn && gn.error, 'players cannot give everyone chips');
  const no = await b.call('mod', { act: 'crash11' }); ok(no && no.error, 'players cannot press the 11x button');
  const yes = await a.call('mod', { act: 'crash11' }); ok(yes && yes.ok, 'owner presses Blast Off 11x: ' + (yes && yes.msg));
  await b.call('g.crash.watch', { on: true });
  const bet = await b.call('g.crash.bet', { amt: 1000 }); ok(bet && bet.ok, 'crash bet of 1,000 placed (bank ' + (bet && bet.bank) + ')');
  const rbet = await b.call('g.race.bet', { h: 0, amt: 500 }); ok(rbet && !rbet.error, 'race bet of 500 placed: ' + JSON.stringify(rbet && (rbet.error || rbet.bank)));
  // let this round run to its end and check it went to 11x
  let end = null; for (let i = 0; i < 400 && !end; i++) { await sleep(100); const e = b.got('g.crash').filter(x => x.phase === 'end'); if (e.length) end = e[e.length - 1]; }
  ok(end && end.point === 11, 'the round crashed at exactly 11x (' + (end && end.point) + ')');
  // next round: bet again, then the server restarts mid-round
  for (let i = 0; i < 200; i++) { await sleep(100); const l = b.got('g.crash'); if (l.length && l[l.length - 1].phase === 'bet' && l[l.length - 1].id !== end.id) break; }
  const me0 = await b.call('comp.me'); const bank0 = me0.player.bank;
  const bet2 = await b.call('g.crash.bet', { amt: 2000 }); ok(bet2 && bet2.ok, 'second crash bet of 2,000 placed');
  srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r));
  ok(/refunded/.test(srv.log) && /shutdown done/.test(srv.log), 'server refunded open bets before exiting');
  srv = await boot();
  const c = sio(); await c.ready; const back = await c.call('comp.login', { name: 'Rocketeer', pin: '4321' });
  const bank1 = back && back.player ? back.player.bank : (await c.call('comp.me')).player.bank;
  ok(bank1 === bank0 || bank1 === bank0 + 500, 'after the restart Rocketeer has every chip back, crash bet and any open race ticket (' + bank0 + ' before the bet, ' + bank1 + ' after)');
  srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); try { fs.unlinkSync(BANK); } catch (_) {}
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
