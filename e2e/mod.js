// Moderator tools + name filter, no browser: node e2e/mod.js
const { spawn } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const PORT = 3000 + Math.floor(Math.random() * 900) + 4000, BANK = path.join(os.tmpdir(), 'felt-mod-' + Date.now() + '.json');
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
  fs.writeFileSync(BANK, JSON.stringify({ players: { x1: { id: 'x1', name: 'sexyboy', name_key: 'sexyboy', pin_hash: 'x', bank: 100, created_at: 1, last_spin: 0, stats: {} } }, tokens: {}, escrow: {} }));
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, ADMIN_BEFORE_MS: '9999999999999', NOTICE: 'off' }), stdio: ['ignore', 'pipe', 'inherit'] });
  let log = ''; srv.stdout.on('data', d => { log += d; });
  for (let i = 0; i < 60 && !/listening/.test(log); i++) await sleep(100); await sleep(500);
  ok(/removed 1 accounts with explicit names: sexyboy/.test(log), 'boot removes the account with an explicit name');
  const a = sio(), b = sio(), c = sio(); await Promise.all([a.ready, b.ready, c.ready]);
  const bad = await c.call('comp.signup', { name: 'Sh1t Lord', pin: '4321' }); ok(bad && /clean/.test(bad.error || ''), 'explicit name refused at sign-up: ' + JSON.stringify(bad && bad.error));
  const ra = await a.call('comp.signup', { name: 'Kason', pin: '4321' }), rb = await b.call('comp.signup', { name: 'Bobby22', pin: '4321' });
  ok(ra.admin === true, 'Kason is a moderator'); ok(!rb.admin, 'Bobby22 is not');
  const no = await b.call('mod', { act: 'give', name: 'Bobby22', amount: 5000 }); ok(no && no.error, 'non-moderator refused: ' + JSON.stringify(no));
  const b0 = (await a.call('mod', { act: 'look', name: 'Bobby22' })).p.bank, g = await a.call('mod', { act: 'give', name: 'Bobby22', amount: 5000 }); ok(g.ok, 'give: ' + g.msg);
  const lk = await a.call('mod', { act: 'look', name: 'Bobby22' }); ok(lk.p && lk.p.bank === b0 + 5000, 'bank ' + b0 + ' -> ' + (lk.p && lk.p.bank));
  const t = await a.call('mod', { act: 'take', name: 'Bobby22', amount: 2000 }); ok(t.ok, 'take: ' + t.msg);
  const on = await a.call('mod', { act: 'online' }); ok(on.list && on.list.length >= 2, 'online list: ' + (on.list || []).map(x => x.name).join(','));
  const bn = await a.call('mod', { act: 'ban', name: 'Bobby22', why: 'test' }); ok(bn.ok, 'ban: ' + bn.msg); await sleep(200);
  ok(b.got('comp.banned').length === 1, 'banned player is told');
  const d = sio(); await d.ready; const li = await d.call('comp.login', { name: 'Bobby22', pin: '4321' }); ok(li && /banned/.test(li.error || ''), 'banned player cannot sign in: ' + JSON.stringify(li.error));
  const au = await d.call('comp.auth', { token: rb.token }); ok(au && au.error, 'banned token refused');
  const kb = await a.call('mod', { act: 'ban', name: 'Kason' }); ok(kb.error, 'cannot ban a moderator');
  const ub = await a.call('mod', { act: 'unban', name: 'Bobby22' }); ok(ub.ok, 'unban'); const li2 = await d.call('comp.login', { name: 'Bobby22', pin: '4321' }); ok(li2 && li2.token, 'unbanned player signs in');
  const rm = await a.call('mod', { act: 'remove', name: 'Bobby22' }); ok(rm.ok, 'remove: ' + rm.msg); const lk2 = await a.call('mod', { act: 'look', name: 'Bobby22' }); ok(lk2.error, 'removed account is gone');
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const fb = await c.call('comp.bug', { kind: 'idea', text: 'Bigger chip buttons at roulette please', imgs: [png, 'data:text/html;base64,AAAA'] }); ok(fb && fb.ok, 'guest suggestion with a screenshot is accepted');
  const rl = await a.call('mod', { act: 'reports' }); const R = rl.reports && rl.reports[0]; ok(R && R.kind === 'idea' && R.nimg === 1 && R.status === 'new', 'moderator sees it (1 picture, bad one dropped): ' + JSON.stringify(R && { kind: R.kind, nimg: R.nimg }));
  const rv = await a.call('mod', { act: 'review', id: R.id, status: 'approved' }); const one = await a.call('mod', { act: 'report', id: R.id }); ok(rv.ok && one.report.status === 'approved' && one.report.imgs[0] === png, 'approve it and open the screenshot');
  const nb = await c.call('mod', { act: 'reports' }); ok(nb.error, 'guests cannot read reports');
  for (const s of [a, b, c, d]) s.close(); srv.kill(); try { fs.unlinkSync(BANK); } catch (e) {}
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(1); });
