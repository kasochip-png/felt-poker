// node e2e/roof.js URL OUTPREFIX: ride up to the Rooftop, look round, sit in a float, launch a show, ride down. VW, VH set the size
const { chromium } = require('playwright'); const [, , U, O] = process.argv, W = +(process.env.VW || 800), H = +(process.env.VH || 450); let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) bad++; };
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(U, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 400000 }); await p.waitForTimeout(2500);
  const ev = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: O + n + '.jpg', type: 'jpeg', quality: 85, timeout: 150000 }), until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(f)) return true; await p.waitForTimeout(300); } return false; };
  await ev(() => __rf.go('roof')); ok(await until(() => FELT_CASINO.room === 'roof', 60000), 'up on the roof'); await p.waitForTimeout(2500); await shot('0');
  const D = await ev(() => { const d = FELT_CASINO._dbg; let n = 0, t = 0; const i = d.R.info.render; return [i.calls, i.triangles]; }); console.log('draw calls', D);
  for (const [n, x, z, yaw] of (process.env.SPOTS ? JSON.parse(process.env.SPOTS) : [['1', 0, -9, Math.PI], ['2', 8, 6, Math.PI + 1.1], ['3', -6, 10, 0.2], ['4', 15, 11.5, 0.9]])) { await ev(([x, z, yaw]) => FELT_CASINO.roofAt6(x, z, yaw), [x, z, yaw]); await p.waitForTimeout(2200); await shot(n); }
  if (process.env.SIT) { await ev(() => { let u; FELT_CASINO._dbg.scene.traverse(o => { if (o.userData.tub === 2) u = o.userData; }); FELT_CASINO.travelTo(u); }); await p.waitForTimeout(5000); await shot('sit'); }
  if (!process.env.LOOK) {
    await ev(() => __felt.pick({ kind: 'ng', game: 'sky' })); ok(await until(() => document.body.textContent.includes('LAUNCH') || document.querySelector('[data-ng="sk6fire"]'), 9000), 'the launch desk opens'); await p.waitForTimeout(1500); await shot('5');
    await ev(() => { __rf.NG.sk.amt = 30000; __rf.r(); }); await p.waitForTimeout(600); await ev(() => __rf.fire()); ok(await until(() => __rf.NG.sk.until > Date.now(), 6000), 'a show starts'); await p.waitForTimeout(6500); await shot('6'); await p.waitForTimeout(3500); await shot('7');
    ok(await ev(() => __rf.NG.sk.top.length === 1 && __rf.NG.sk.top[0].amt === 30000), 'the board has your show'); await ev(() => { FELT_CASINO.cpFocus('sky', false); __rf.close(); __rf.down(); }); ok(await until(() => !FELT_CASINO.room, 20000), 'back down'); await p.waitForTimeout(2500); await shot('8');
  }
  ok(!errs.length, 'no errors ' + errs.slice(0, 3).join(' | ')); console.log(bad ? bad + ' FAILED' : 'all good'); await b.close(); process.exit(bad ? 1 : 0); })();
