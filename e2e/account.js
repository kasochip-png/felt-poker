// Server checks for changing your own name and PIN (Dec 20), and the owner password. No browser.
// Usage: node e2e/account.js   (starts its own server on PORT, default 3341, three times on one save file)
const { spawn } = require('child_process'), path = require('path'), os = require('os');
const PORT = +process.env.PORT || 3341, BANK = path.join(os.tmpdir(), 'felt-acct-' + Date.now() + '.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
function sio() {
  const ws = new WebSocket('ws://localhost:' + PORT + '/socket.io/?EIO=4&transport=websocket'), evs = [], acks = new Map(); let id = 1, open;
  const ready = new Promise(r => open = r);
  ws.onmessage = e => { const s = String(e.data);
    if (s === '2') return ws.send('3');
    if (s.startsWith('0')) return ws.send('40');
    if (s.startsWith('40')) return open();
    if (s.startsWith('42')) { evs.push(JSON.parse(s.slice(2))); return; }
    if (s.startsWith('43')) { const m = s.slice(2).match(/^(\d+)(.*)$/); const f = acks.get(+m[1]); if (f) { acks.delete(+m[1]); f(JSON.parse(m[2])[0]); } } };
  return { ready, evs, close: () => ws.close(), call: (ev, arg) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, arg || {}])); }), got: name => evs.filter(e => e[0] === name).map(e => e[1]) };
}
async function server() {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, NOTICE: 'off', NEW_BANK: '100000', SIGNOUT_ALL: 'off', ADMIN_PIN: 'ownerpass1', ADMIN_BEFORE_MS: String(Date.now() + 864e5) }), stdio: ['ignore', 'pipe', 'inherit'] });
  let log = ''; srv.stdout.on('data', d => { log += d; });
  for (let i = 0; i < 80 && !/listening/.test(log); i++) await sleep(100);
  await sleep(400); srv.log = () => log; return srv;
}
const stop = async s => { await sleep(700); const gone = new Promise(r => s.once('exit', r)); s.kill(); await gone; await sleep(300); };
(async () => {
  let s = await server();
  try {
    const a = sio(), b = sio(), c = sio(); await Promise.all([a.ready, b.ready, c.ready]);
    let r = await a.call('comp.signup', { name: 'Ana', pin: '1234' }); ok(r && r.player && r.player.name === 'Ana', 'Ana signs up');
    const id = r.player.id;
    r = await c.call('comp.signup', { name: 'Bob', pin: '5555' }); ok(r && r.player, 'Bob signs up');
    r = await b.call('comp.login', { name: 'Ana', pin: '1234' }); ok(r && r.player && r.player.id === id, 'Ana also signed in on a second device');
    r = await a.call('comp.account', { act: 'name', name: 'Anna B', cur: '0000' }); ok(r.error && /wrong/.test(r.error), 'rename with a wrong PIN is refused: ' + r.error);
    for (const n of ['Kason', 'Kas0n', 'mod', 'Admin 2', 'TheOwner']) { r = await a.call('comp.account', { act: 'name', name: n, cur: '1234' }); ok(r.error && /owner and staff/.test(r.error), 'refuses ' + n + ': ' + r.error); }
    r = await a.call('comp.account', { act: 'name', name: 'bob', cur: '1234' }); ok(r.error && /already has/.test(r.error), 'refuses a name someone has (bob): ' + r.error);
    r = await a.call('comp.account', { act: 'name', name: 'x', cur: '1234' }); ok(r.error, 'refuses a 1-letter name');
    r = await a.call('comp.account', { act: 'name', name: 'Anna B', cur: '1234' }); ok(r.ok && r.player.name === 'Anna B' && r.player.id === id, 'rename works and the account id stays the same');
    r = await a.call('comp.account', { act: 'name', name: 'Anna C', cur: '1234' }); ok(r.error && /once a day/.test(r.error), 'second rename the same day waits: ' + r.error);
    r = await c.call('comp.signup', { name: 'Ana', pin: '1111' }); ok(r && r.player && r.player.id !== id, 'the old name is free for someone else');
    r = await c.call('comp.login', { name: 'Anna B', pin: '1234' }); ok(r && r.player && r.player.id === id, 'signs in with the new name and same PIN');
    r = await a.call('comp.leaders'); ok(r && (r.leaders || []).some(x => x.id === id && x.name === 'Anna B'), 'leaderboard shows the new name on the same account');
    r = await a.call('comp.account', { act: 'pin', cur: '1234', pin: '12ab' }); ok(r.error && /4 to 6 digits/.test(r.error), 'refuses a PIN with letters');
    r = await a.call('comp.account', { act: 'pin', cur: '9999', pin: '987654' }); ok(r.error && /wrong/.test(r.error), 'refuses a wrong current PIN');
    r = await a.call('comp.account', { act: 'pin', cur: '1234', pin: '987654' }); ok(r.ok && r.token, 'PIN change works and gives this device a fresh sign-in');
    await sleep(300);
    ok(b.got('comp.banned').length > 0, 'the other device was told it is signed out');
    r = await b.call('comp.me'); ok(r && r.error === 'signed_out', 'the other device is really signed out');
    r = await a.call('comp.me'); ok(r && r.player && r.player.id === id, 'this device stays signed in');
    const d = sio(); await d.ready;
    r = await d.call('comp.login', { name: 'Anna B', pin: '1234' }); ok(r.error, 'old PIN no longer works');
    r = await d.call('comp.login', { name: 'Anna B', pin: '987654' }); ok(r.player && r.player.id === id, 'new PIN works');
    for (let i = 0; i < 5; i++) await d.call('comp.account', { act: 'pin', cur: '0000', pin: '111111' });
    r = await d.call('comp.account', { act: 'pin', cur: '987654', pin: '111111' }); ok(r.error && /Too many/.test(r.error), 'five wrong codes lock changes for 15 minutes');
    const k = sio(); await k.ready; r = await k.call('comp.signup', { name: 'Kason', pin: '1111' }); ok(r && r.player, 'owner account made (test only)');
    [a, b, c, d, k].forEach(x => x.close());
  } finally { await stop(s); }
  // restart: ADMIN_PIN is applied to the owner account
  s = await server();
  try {
    ok(/moderator sign-in code changed/.test(s.log()), 'ADMIN_PIN applied on start');
    const k = sio(); await k.ready;
    let r = await k.call('comp.login', { name: 'Kason', pin: 'ownerpass1' }); ok(r && r.player && r.admin, 'owner signs in with the Render password');
    r = await k.call('comp.account', { act: 'name', name: 'Boss', cur: 'ownerpass1' }); ok(r.error && /keeps the name/.test(r.error), 'owner name cannot change: ' + r.error);
    r = await k.call('comp.account', { act: 'pin', cur: 'ownerpass1', pin: 'short' }); ok(r.error && /8 to 32/.test(r.error), 'owner password needs 8+ characters');
    r = await k.call('comp.account', { act: 'pin', cur: 'ownerpass1', pin: 'My New Pass 9!' }); ok(r.ok && r.token && r.admin, 'owner password change works, still moderator');
    r = await k.call('mod', { act: 'modlog' }); ok(r && (r.log || []).some(x => x.act === 'owner-password-changed') && (r.log || []).some(x => x.act === 'rename' && x.from === 'Ana' && x.to === 'Anna B'), 'modlog has the rename and the password change');
    k.close();
  } finally { await stop(s); }
  // restart again with the same ADMIN_PIN: the in-game password stays
  s = await server();
  try {
    const k = sio(); await k.ready;
    let r = await k.call('comp.login', { name: 'Kason', pin: 'ownerpass1' }); ok(r.error, 'the old Render password does not come back after a restart');
    r = await k.call('comp.login', { name: 'Kason', pin: 'My New Pass 9!' }); ok(r.player && r.admin, 'the in-game password still works after a restart');
    k.close();
  } finally { await stop(s); }
  console.log(fails ? fails + ' FAILED' : 'ALL GOOD'); process.exit(fails ? 1 : 0);
})();
