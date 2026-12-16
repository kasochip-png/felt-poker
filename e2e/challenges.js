// Daily challenges + leaderboard ranks + alt accounts keep their stack, no browser: node e2e/challenges.js
const { spawn } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const PORT = 3000 + Math.floor(Math.random() * 900) + 5000, BANK = path.join(os.tmpdir(), 'felt-ch-' + Date.now() + '.json');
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
(async () => {
  const SHOP = require('../src/shop.js');
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, NOTICE: 'off', RANK_EVERY_MS: '1000' }) });
  let log = ''; srv.stdout.on('data', d => { log += d; }); srv.stderr.on('data', d => { log += d; });
  for (let i = 0; i < 60 && !/listening/.test(log); i++) await sleep(100); await sleep(500);
  const a = sio(); await a.ready;
  const r = await a.call('comp.signup', { name: 'Chaser1', pin: '4321', fp: 'abc123' });
  ok(r.player && r.player.bank === 10000, 'new account starts with 10,000');
  const CH = r.challenges; ok(CH && CH.ids.length === 3, 'three challenges today: ' + (CH && CH.ids.join(',')));
  const L = CH.ids.map(id => SHOP.CHALLENGES.find(c => c.id === id));
  ok(L[0].g === 0 && L[1].g === 1 && L[2].g === 2, 'one skill, one table, one big');
  // finish the skill one
  const S = L[0], game = S.kind === 'skill' ? 'darts' : S.kind, sc = S.kind === 'darts' ? 120 : S.kind === 'skill' ? 10 : 25;
  let bank0 = r.player.bank;
  for (let i = 0; i < S.n; i++) { if (i) await sleep(4100); const low = await a.call('comp.darts', { score: S.min ? 1 : sc, game }); if (S.min) { ok(!low.challenges.done.includes(S.id), 'a low score does not count'); await sleep(4100); await a.call('comp.darts', { score: sc, game }); } }
  await sleep(300);
  const ev = a.got('comp.challenge'); ok(ev.length === 1 && ev[0].chips === S.chips, 'skill challenge paid ' + JSON.stringify(ev[0]));
  const me = await a.call('comp.me', {}); ok(me.challenges.done.includes(S.id), 'marked done');
  ok(me.player.bank >= bank0 + S.chips, 'bank went up by ' + (me.player.bank - bank0));
  // doing it again pays nothing more
  await sleep(4100); await a.call('comp.darts', { score: sc, game }); await sleep(300); ok(a.got('comp.challenge').length === 1, 'pays once a day');
  // the big one, when it's a Sky Run
  if (L[2].kind === 'sky') {
    for (let k = 0; k < L[2].n; k++) { if (k) await sleep(5200); await a.call('comp.parkour', { act: 'start' }); await sleep(8300); const f = await a.call('comp.parkour', { act: 'finish', ms: 8200 }); ok(f && f.ms, 'sky run timed ' + (f && (f.ms || f.error))); }
    await sleep(300); const e2 = a.got('comp.challenge'); ok(e2.length === 2 && e2[1].chips === 10000, 'Sky Run challenge paid 10,000');
  } else console.log('skip   big challenge today is', L[2].id);
  // ranks: the leaderboard refresh gives this player a rank
  await sleep(1500); const m2 = await a.call('comp.me', {}); ok(m2.rank === 1, 'rank #1 on an empty board: ' + m2.rank);
  // a second account on the same device still gets the full stack, but can't send item gifts to the first
  await a.call('comp.logout', {}); const alt = await a.call('comp.signup', { name: 'Chaser2', pin: '4321', fp: 'abc123' });
  ok(alt.player && alt.player.bank === 10000, 'second account on the same device also starts with 10,000');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); srv.kill(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
