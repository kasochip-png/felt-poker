// Christmas: snow, Santa's flight dropping presents, picking one up pays chips, the Crash (Blast Off) welcome card + teleport,
// the moderator's typed message banner (needs ADMIN_BEFORE_MS large so a fresh "Kason" account is the owner).
// Server: SANTA_FIRST_MS=600000 SANTA_EVERY_MS=600000 ADMIN_BEFORE_MS=9000000000000
// Usage: node e2e/xmas.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3391/?v5=1'; const out = process.argv[3] || '/tmp/felt-xmas'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const mk = async () => { const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; }); return p; };
  const closeAll = async p => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  const join = async (p, name, url) => {
    await p.goto(url); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await closeAll(p);
    await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
    await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
    await sleep(2500); await closeAll(p); await sleep(1500); await closeAll(p);
  };
  const w = await mk(); await join(w, 'Kason', URL0);   // the owner (watches and calls Santa)
  const p = await mk();
  await join(p, 'Elf' + Math.floor(Math.random() * 9999), URL0 + (URL0.includes('?') ? '&' : '?') + 'crashnote=1');
  // the crash card
  await p.waitForSelector('#crashNote', { timeout: 20000 }).catch(() => {});
  ok(!!(await p.$('#crashNote')), 'Blast Off welcome card shows on the floor');
  await p.screenshot({ path: out + '/crash-card.png' });
  const before = await p.evaluate(() => FELT_CASINO.pos);
  await p.click('[data-crash="go"]'); await sleep(2500);
  const after = await p.evaluate(() => FELT_CASINO.pos);
  ok(Math.hypot(after.x - before.x, after.z - before.z) > 3, 'Take me there moves you to Blast Off (' + JSON.stringify(after) + ')');
  ok(!(await p.$('#crashNote')), 'card closed');
  // snow + Santa (the owner sends him now)
  const rc = await w.evaluate(() => FELT_NET.call('xmas.call').then(r => r, e => ({ error: e.message }))); ok(rc && rc.ok, 'owner can send Santa now (' + JSON.stringify(rc) + ')');
  for (let i = 0; i < 30 && !(await p.evaluate(() => FELT_CASINO.xmas && FELT_CASINO.xmas.flying)); i++) await sleep(500);
  const x0 = await p.evaluate(() => FELT_CASINO.xmas);
  ok(x0 && x0.snow > 0, 'snow is falling (' + (x0 && x0.snow) + ' flakes)');
  ok(x0 && x0.flying, 'Santa is flying over the floor');
  await sleep(4500);
  await p.evaluate(() => { const C = FELT_CASINO, s = C._dbg; });
  await p.evaluate(() => FELT_CASINO.debugCam([0, 9, 30], [0, 10, 0], 70)); await sleep(800); await p.screenshot({ path: out + '/santa.png' });
  await p.evaluate(() => FELT_CASINO.debugCam(null)).catch(() => {});
  for (let i = 0; i < 30 && (await p.evaluate(() => (FELT_CASINO.xmas.gifts.length < 6 || FELT_CASINO.xmas.flying || FELT_CASINO.xmas.gifts.some(g => g.falling)))); i++) await sleep(500);
  const x1 = await p.evaluate(() => FELT_CASINO.xmas);
  ok(x1.gifts.length === 6 && !x1.flying, 'six presents landed (' + x1.gifts.length + ')');
  const g = x1.gifts.find(q => q.y < 1) || x1.gifts[0];
  const bank0 = await p.evaluate(() => FELT_NET.call('comp.me').then(r => r.player.bank));
  await p.evaluate(([x, z, y]) => FELT_CASINO.teleport(x + 0.4, z, y), [g.x, g.z, g.y]); await sleep(600);
  await p.evaluate(([x, z]) => new Promise(res => { const C = FELT_CASINO, t0 = performance.now(); dispatchEvent(new KeyboardEvent('keydown', { key: 'w' }));
    const f = () => { const q = C.pos; C.yaw = Math.atan2(-(x - q.x), -(z - q.z)); if (Math.hypot(q.x - x, q.z - z) < 0.3 || performance.now() - t0 > 4000) { dispatchEvent(new KeyboardEvent('keyup', { key: 'w' })); return res(); } requestAnimationFrame(f); }; f(); }), [g.x, g.z]);
  await sleep(2000); console.log('gift', JSON.stringify(g), 'me', JSON.stringify(await p.evaluate(() => FELT_CASINO.pos)));
  const bank1 = await p.evaluate(() => FELT_NET.call('comp.me').then(r => r.player.bank)), x2 = await p.evaluate(() => FELT_CASINO.xmas);
  ok(bank1 === bank0 + 100, 'walking into a present paid 100 chips (' + bank0 + ' -> ' + bank1 + ')');
  ok(x2.gifts.length === 5, 'that present is gone (' + x2.gifts.length + ' left)');
  // a second present from the same flight is refused for the same player
  const g2 = x2.gifts.find(q => q.y < 1) || x2.gifts[0];
  const r2 = await p.evaluate(k => FELT_NET.call('xmas.grab', { id: __xmas.cur.id, k }).then(r => r, e => ({ error: e.message })), g2.k);
  ok(r2 && r2.error && /already/.test(r2.error), 'one present per player per flight (' + JSON.stringify(r2) + ')');
  // owner typed message + Santa button
  const o = w;
  const isAdm = await o.evaluate(() => FELT_NET.call('comp.me').then(r => !!r.admin)); ok(isAdm, 'Kason account is the owner in this test server');
  if (isAdm) {
    const ra = await o.evaluate(() => FELT_NET.call('mod', { act: 'announce', text: 'Merry Christmas from FELT!' }).then(r => r, e => ({ error: e.message })));
    ok(ra && ra.ok, 'owner can send a typed message to everyone');
    await p.waitForSelector('#feltAnn', { timeout: 5000 }).catch(() => {});
    ok(/Merry Christmas/.test(await p.evaluate(() => (document.getElementById('feltAnn') || {}).textContent || '')), 'other players see the banner');
    await p.screenshot({ path: out + '/announce.png' });
  }
  if (isAdm) {   // owner one-tap gift from the meet bar, to a player on the same network
    const pp = await p.evaluate(() => FELT_CASINO.pos); await p.evaluate(() => FELT_CASINO.teleport(0, 24, 0)); await w.evaluate(() => FELT_CASINO.teleport(1.5, 24, 0)); await sleep(2500);
    await w.evaluate(() => FELT_NET.call('mod', { act: 'give', name: 'Kason', amount: 10000 }).then(() => FELT_NET.call('comp.me')).then(r => { window.__b = r.player.bank; })); await sleep(800); await w.evaluate(() => window.__feltOwnerT && __feltOwnerT.meetPaint()); await sleep(300);
    const pb0 = await p.evaluate(() => FELT_NET.call('comp.me').then(r => r.player.bank));
    const gb = await w.$('#czMeet button.meetgift'); ok(!!gb, 'owner sees one-tap gift buttons on the meet bar');
    if (gb) { await w.click('#czMeet button.meetgift[data-v="500"]'); await sleep(1500); }
    const pb1 = await p.evaluate(() => FELT_NET.call('comp.me').then(r => r.player.bank));
    ok(pb1 === pb0 + 500, 'one tap gave 500 chips (' + pb0 + ' -> ' + pb1 + ')');
    await w.screenshot({ path: out + '/owner-gift.png' });
  }
  const rp = await p.evaluate(() => FELT_NET.call('mod', { act: 'announce', text: 'hi' }).then(r => r, e => ({ error: e.message })));
  ok(rp && rp.error, 'regular players cannot send typed messages (' + JSON.stringify(rp) + ')');
  const rs = await p.evaluate(() => FELT_NET.call('lobby.act', { kind: 'say', say: '', text: 'free text', to: null }).then(r => r, e => ({ error: e.message })));
  ok(rs && rs.error, 'regular players cannot type free text over their head');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
