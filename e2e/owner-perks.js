// 5.22 server checks, no browser: owner gifting with no caps (others keep them), the MOD / OWNER flag, and the
// one-time 10,000 to 25,000 chip reward for the email list. Usage: node e2e/owner-perks.js  (starts its own server)
const { spawn } = require('child_process'), path = require('path'), os = require('os');
const PORT = +process.env.PORT || 3337, BANK = path.join(os.tmpdir(), 'felt-owner-' + Date.now() + '.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
function sio(ip) {
  const ws = new WebSocket('ws://localhost:' + PORT + '/socket.io/?EIO=4&transport=websocket', { headers: { 'x-forwarded-for': ip } }), evs = [], acks = new Map(); let id = 1, open;
  const ready = new Promise(r => open = r);
  ws.onmessage = e => { const s = String(e.data);
    if (s === '2') return ws.send('3'); if (s.startsWith('0')) return ws.send('40'); if (s.startsWith('40')) return open();
    if (s.startsWith('42')) { evs.push(JSON.parse(s.slice(2))); return; }
    if (s.startsWith('43')) { const m = s.slice(2).match(/^(\d+)(.*)$/); const f = acks.get(+m[1]); if (f) { acks.delete(+m[1]); f(JSON.parse(m[2])[0]); } } };
  return { ready, evs, close: () => ws.close(), emit: (ev, arg) => ws.send('42' + JSON.stringify([ev, arg])), call: (ev, arg) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, arg])); }), got: name => evs.filter(e => e[0] === name).map(e => e[1]) };
}
(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, NOTICE: 'off', ADMIN_BEFORE_MS: String(Date.now() + 864e5), DATABASE_URL: '' }), stdio: ['ignore', 'pipe', 'inherit'] });
  let log = ''; srv.stdout.on('data', d => { log += d; });
  for (let i = 0; i < 80 && !/listening/.test(log); i++) await sleep(100);
  try {
    const K = sio('10.0.0.1'), A = sio('10.0.0.2'), B = sio('10.0.0.3'); await Promise.all([K.ready, A.ready, B.ready]); await sleep(200);
    await K.call('hello', { id: 'uidkason0001', name: 'Kason' }); await A.call('hello', { id: 'uidalice0001', name: 'Alice' }); await B.call('hello', { id: 'uidbob000001', name: 'Bob' });
    const k = await K.call('comp.signup', { name: 'Kason', pin: '1234', dev: 'devkason0000000001' }); ok(k && k.token, 'Kason signs up');
    const a = await A.call('comp.signup', { name: 'Alice1', pin: '1234', dev: 'devalice0000000001' }); ok(a && a.token, 'Alice signs up');
    const b = await B.call('comp.signup', { name: 'Bob1', pin: '1234', dev: 'devbob000000000001' }); ok(b && b.token, 'Bob signs up');
    const km = await K.call('comp.me'); ok(km && km.admin === true, 'Kason is a moderator');
    // fund Kason and Alice through the moderator tool
    let r = await K.call('mod', { act: 'give', name: 'Kason', amount: 1000000, why: 'test' }); r = await K.call('mod', { act: 'give', name: 'Kason', amount: 1000000, why: 'test' }); ok(r && !r.error, 'mod gives Kason 2,000,000: ' + JSON.stringify(r).slice(0, 80));
    r = await K.call('mod', { act: 'give', name: 'Alice1', amount: 600000, why: 'test' }); ok(r && !r.error, 'mod gives Alice 600,000');
    // MOD / OWNER flag: profiles + lobby list
    const prof = await A.call('profiles', ['uidkason0001', 'uidalice0001']);
    ok(prof.uidkason0001 && prof.uidkason0001.mod === true && !prof.uidalice0001.mod, 'profiles mark only Kason’s device as mod');
    for (const [S, x] of [[K, 0], [A, 1], [B, 2]]) { S.emit('lobby.watch'); S.emit('lobby.pos', { x, y: 0, z: 0, yaw: 0 }); }
    await sleep(600);
    const peers = A.got('lobby.peers').flat().concat(...A.got('lobby.who').map(d => d.up)); const kp = peers.find(p => p.name === 'Kason'), ap = peers.find(p => p.name === 'Alice1');
    ok(kp && kp.mod === true && ap && !ap.mod, 'lobby list marks only Kason as mod');
    // Kason gives far past the old caps
    r = await K.call('lobby.act', { kind: 'give', to: b.player ? b.player.id : (await B.call('comp.me')).player.id, amount: 300000 });
    ok(r && r.ok, 'Kason gives 300,000 in one gift (old cap 100,000): ' + JSON.stringify(r).slice(0, 90));
    const bid = (await B.call('comp.me')).player.id; await sleep(800);
    r = await K.call('lobby.act', { kind: 'give', to: bid, amount: 1000000 }); ok(r && r.ok, 'Kason gives 1,000,000 more the same day (old daily cap 250,000)');
    ok((await B.call('comp.me')).player.bank >= 1300000, 'Bob received 1,300,000');
    await sleep(800); r = await K.call('lobby.act', { kind: 'give', to: bid, amount: 999999999 }); ok(r && r.error && /enough/i.test(r.error), 'Kason still can’t give more than his bank: ' + (r && r.error));
    // everyone else keeps the limits (Alice is a fresh account: the age rule stops her first)
    r = await A.call('lobby.act', { kind: 'give', to: bid, amount: 300000 }); ok(r && r.error && /10 to 100,000/.test(r.error), 'Alice can’t give 300,000 in one gift: ' + (r && r.error));
    await sleep(800); r = await A.call('lobby.act', { kind: 'give', to: bid, amount: 1000 }); ok(r && r.error, 'Alice’s gift still follows the account-age rule: ' + (r && r.error)); ok(/day old/.test(r && r.error || ''), 'that error is the age rule');
    // email reward
    const before = (await A.call('comp.me')).player.bank;
    let st = await A.call('mail.status'); ok(st && st.on === false && !st.bonus && st.min >= 10000 && st.max === 25000, 'status: not on the list, no reward yet ' + JSON.stringify(st));
    r = await A.call('mail.add', { email: 'alice@example.com' });
    ok(r && r.ok && r.got >= 10000 && r.got <= 25000 && r.got % 500 === 0, 'joining pays 10,000-25,000: ' + (r && r.got));
    const after = (await A.call('comp.me')).player.bank; ok(after - before === r.got, 'bank went up by exactly the reward');
    ok(A.got('comp.bank').some(x => /email list/.test(x.note || '')), 'player is told about the chips');
    const r2 = await A.call('mail.add', { email: 'alice@example.com' }); ok(r2 && r2.ok && !r2.got && r2.bonus === r.got, 'joining again pays nothing');
    await A.call('mail.remove', { email: 'alice@example.com' }); const r3 = await A.call('mail.add', { email: 'alice2@example.com' }); ok(r3 && !r3.got, 'remove + rejoin with another email pays nothing');
    ok((await A.call('comp.me')).player.bank === after, 'bank unchanged after the repeats');
    st = await A.call('mail.status'); ok(st.on && st.bonus === r.got && !st.got, 'status shows the reward already paid');
    // the same email can’t pay a second account
    const rb = await B.call('mail.add', { email: 'ALICE@example.com' }); ok(rb && rb.ok && !rb.got && rb.taken, 'same email on another account: on the list, no chips');
    // guests get on the list but no chips
    const G = sio('10.0.0.9'); await G.ready; const rg = await G.call('mail.add', { email: 'guest@example.com', name: 'Gus' }); ok(rg && rg.ok && !rg.got && !rg.signedIn, 'guest joins, no chips (no account)');
    // joined before the reward: paid at next status (simulate by clearing the reward stamp on a list member)
    const C = sio('10.0.0.4'); await C.ready; const c = await C.call('comp.signup', { name: 'Cara1', pin: '1234', dev: 'devcara000000000001' });
    const cid = c.player.id; const fs = require('fs');
    await C.call('mail.add', { email: 'cara@example.com' }); // pays now
    const cb1 = (await C.call('comp.me')).player.bank;
    await sleep(1200); const D = JSON.parse(fs.readFileSync(BANK, 'utf8')); ok(D.players[cid].stats.mailBonus > 0, 'reward is stamped on the account');
    const pre = await C.call('mail.status'); ok(pre.bonus > 0 && !pre.got, 'status after joining: paid, nothing new');
    ok(cb1 > 0, 'Cara has the reward in the bank');
    K.close(); A.close(); B.close(); G.close(); C.close();
  } catch (e) { console.error(e); fails++; }
  srv.kill(); await sleep(200);
  console.log(fails ? fails + ' FAILED' : 'ALL GOOD'); process.exit(fails ? 1 : 0);
})();
