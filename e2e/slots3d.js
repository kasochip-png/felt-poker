// Slots at the real machine: the camera sits you at the cabinet, Spin lands the 3D reels on the server's result.
// Usage: node e2e/slots3d.js URL?v5=1 OUTDIR   (server NEW_BANK=10000)
const { chromium } = require('playwright');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-sl3d'; require('fs').mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1408), height: +(process.env.VH || 759) } })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table
  let lastReels = null; p.on('websocket', ws => ws.on('framereceived', f => { const m = /"reels":\[([^\]]*)\]/.exec(String(f.payload)); if (m) lastReels = m[1]; }));
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Reel' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'slots' })); await sleep(2200);
  ok(await p.$('#cmodal .rl3d') != null, 'slim bet card, the machine is the game');
  ok(await p.evaluate(() => FELT_CASINO.slotOn), 'sitting at a machine');
  await p.screenshot({ path: out + '/1-machine.png' });
  for (let i = 0; i < 3; i++) {
    await p.click('[data-c="pull"]'); await sleep(900); if (!i) await p.screenshot({ path: out + '/2-spinning.png' });
    await p.waitForFunction(() => !/Good luck/.test(document.querySelector('#sres').textContent), null, { timeout: 15000 });
    await sleep(400); console.log('result', lastReels, await p.evaluate(() => document.querySelector('#sres').textContent));
    await p.screenshot({ path: out + '/3-result' + i + '.png' });
  }
  // grab the lever on the cabinet
  const lv = await p.evaluate(() => FELT_CASINO.leverScreen()); ok(!!lv, 'lever on screen ' + JSON.stringify(lv));
  await p.mouse.click(lv.x, lv.y); await sleep(300);
  ok(/Good luck/.test(await p.textContent('#sres')), 'pulling the lever spins');
  await p.screenshot({ path: out + '/4-lever.png' });
  await p.waitForFunction(() => !/Good luck/.test(document.querySelector('#sres').textContent), null, { timeout: 15000 }); await sleep(400);
  console.log('lever result', lastReels, await p.textContent('#sres'));
  await p.click('#cmodal [data-c="close"]'); await sleep(1300);
  ok(!(await p.evaluate(() => FELT_CASINO.slotOn)), 'leaving the machine');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
