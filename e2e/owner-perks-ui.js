// 5.22 browser checks: rainbow MOD / OWNER tag (own tag, other players, 2D seats), owner any-amount gift box, email
// card with the chip reward. node e2e/owner-perks-ui.js BASEURL OUTDIR   (server needs ADMIN_BEFORE_MS in the future)
// Browser: set FELT_LAUNCH to a module that exports an async launch() (falls back to playwright's chromium).
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:3000', out = process.argv[3] || '/tmp/owner'; fs.mkdirSync(out, { recursive: true });
const launch = process.env.FELT_LAUNCH ? require(process.env.FELT_LAUNCH) : () => require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await launch(); const errs = [];
  const open = async (name, W, H) => {
    const ctx = await b.newContext({ viewport: { width: W || 1400, height: H || 800 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message));
    const closeAll = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
    await p.goto(BASE + '/?v5=1&mail=1'); await p.waitForSelector('#czLoad.gone', { timeout: 180000, state: 'attached' }); await sleep(1500); await closeAll();
    await p.evaluate(() => document.querySelector('[data-cz="signin"]') && document.querySelector('[data-cz="signin"]').click()); await sleep(500);
    await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
    await sleep(2500); await closeAll(); await sleep(1200); await closeAll(); await sleep(2000);
    p.closeAll = closeAll; return p;
  };
  const K = await open('Kason');
  ok(await K.evaluate(() => !!(__feltOwnerT.CP.me && __feltOwnerT.CP.me.admin)), 'Kason is signed in as moderator');
  await K.waitForFunction(() => window.FELT_CASINO && FELT_CASINO.meMod, null, { timeout: 15000 }).catch(() => {});
  ok(await K.evaluate(() => FELT_CASINO.meMod), 'Kason’s own name tag has the MOD / OWNER badge');
  await K.screenshot({ path: out + '/1-kason-own-tag.png' });
  // a second player: sees Kason with the badge, gets the email card with the chip offer
  const A = await open('Alice1', 1280, 760);
  ok(await A.evaluate(() => !FELT_CASINO.meMod), 'a normal player has no badge');
  await A.waitForFunction(() => (FELT_CASINO.peers || []).some(p => p.name === 'Kason'), null, { timeout: 20000 }).catch(() => {});
  const kp = await A.evaluate(() => (FELT_CASINO.peers || []).find(p => p.name === 'Kason'));
  ok(kp && kp.mod === true, 'other players see Kason with the badge: ' + JSON.stringify(kp));
  const ap = await K.evaluate(() => (FELT_CASINO.peers || []).find(p => p.name === 'Alice1'));
  ok(ap && ap.mod === false, 'Kason sees Alice without a badge');
  // walk Alice's camera over to Kason for a picture (best effort)
  await A.screenshot({ path: out + '/2-alice-view.png' });
  // owner gift row: any-amount box for Kason only
  const aid = await A.evaluate(() => __feltOwnerT.CP.me.player.id);
  await K.evaluate(id => { __feltOwnerT.MEET.id = id; __feltOwnerT.MEET.name = 'Alice1'; __feltOwnerT.MEET.open = 'give'; __feltOwnerT.meetPaint(); }, aid); await sleep(300);
  ok(await K.isVisible('#meetAmt'), 'Kason’s Give chips row has an any-amount box');
  ok(/1,000,000/.test(await K.textContent('#czMeet')), 'and a 1,000,000 button');
  await K.screenshot({ path: out + '/3-kason-give-row.png' });
  await A.evaluate(() => { __feltOwnerT.MEET.id = 'x'; __feltOwnerT.MEET.name = 'Kason'; __feltOwnerT.MEET.open = 'give'; __feltOwnerT.meetPaint(); }); await sleep(300);
  ok(!(await A.$('#meetAmt')) && /50,000/.test(await A.textContent('#czMeet')), 'normal players keep the 100 to 50,000 buttons');
  await A.evaluate(() => { __feltOwnerT.MEET.id = null; __feltOwnerT.meetPaint(); });
  // email card with the reward
  await A.waitForFunction(() => window.__feltMail && __feltMail.s.chk, null, { timeout: 15000 }).catch(() => {});
  await A.waitForSelector('#mailBtn', { timeout: 15000 }).catch(() => {});
  ok(/Free chips/.test(await A.textContent('#mailBtn').catch(() => '')), 'button says Free chips: add your email');
  await A.waitForSelector('#mailCard', { timeout: 45000 }).catch(() => {});
  ok(await A.isVisible('#mailCard'), 'pop-up appears again by itself');
  const txt = await A.textContent('#mailCard').catch(() => '');
  ok(/10,000 to 25,000 free chips/.test(txt) && /One time per account/.test(txt) && /That’s all we’ll use it for/.test(txt), 'card makes the reward clear and still says what the email is for');
  await A.screenshot({ path: out + '/4-mail-card.png' });
  const bank0 = await A.evaluate(() => __feltOwnerT.CP.me.player.bank);
  await A.fill('#mailEmail', 'alice@example.com'); await A.click('#mailCard [data-mail="send"]'); await sleep(2500);
  const done = await A.textContent('#mailCard').catch(() => '');
  const m = done.match(/\+([\d,]+) chips/); const got = m ? +m[1].replace(/,/g, '') : 0;
  ok(got >= 10000 && got <= 25000, 'done card shows the chips: ' + (m && m[0]));
  await A.screenshot({ path: out + '/5-mail-done.png' });
  await sleep(1500); const bank1 = await A.evaluate(() => __feltOwnerT.CP.me.player.bank);
  ok(bank1 - bank0 === got, 'bank in the top bar went up by the reward (' + bank0 + ' → ' + bank1 + ')');
  await A.click('#mailCard .mail-go').catch(() => {}); await sleep(3500);
  ok(!(await A.$('#mailBtn')), 'button gone once the chips are paid');
  ok(await A.evaluate(() => !__feltMail.s.open), 'card closed');
  // 2D seat tag
  const html = await A.evaluate(() => { __feltOwnerT.PROF.zz = { name: 'Kason', mod: true }; __feltOwnerT.PROF.yy = { name: 'Bob' }; return [__feltOwnerT.modTagHTML({ id: 'zz' }), __feltOwnerT.modTagHTML({ id: 'yy' }), __feltOwnerT.modTagHTML({ id: 'zz', bot: true })]; });
  ok(/MOD \/ OWNER/.test(html[0]) && !html[1] && !html[2], '2D seats: tag only for a moderator, never for bots');
  await A.evaluate(() => { const d = document.createElement('div'); d.id = 'tagdemo'; d.style.cssText = 'position:fixed;left:20px;top:120px;z-index:9999;width:140px'; d.innerHTML = '<div class="pod">' + '<div class="who">' + __feltOwnerT.modTagHTML({ id: 'zz' }) + '<div class="nm">Kason</div><div class="stk">1,000</div></div></div>'; document.body.appendChild(d); });
  await A.screenshot({ path: out + '/6-2d-seat-tag.png', clip: { x: 0, y: 100, width: 320, height: 90 } });
  await A.evaluate(() => document.getElementById('tagdemo').remove());
  const bad = errs.filter(e => !/WebGL|GPU|ResizeObserver/i.test(e)); ok(!bad.length, 'no page errors' + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL GOOD'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
