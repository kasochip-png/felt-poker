// Video slots + megapot bank: 3D bank by the doors, every theme's screen, spins, megapot board. Usage: node e2e/vslot-ui.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-vslot'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 860 }, deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Slots' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  const shot = async n => { await sleep(250); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  // obstacles: the four machines must not overlap anything else
  const ob = await p.evaluate(() => FELT_CASINO.obstacles);
  const near = ob.filter(o => !o.lvl && o.x > -19 && o.x < -9 && o.z > 25 && o.z < 33);
  console.log('obstacles near bank:', JSON.stringify(near));
  const reach = await p.evaluate(() => FELT_CASINO.navReach());
  console.log('navReach:', JSON.stringify(reach).slice(0, 300));
  ok(await p.evaluate(() => typeof window.FELT_MEGAPOT === 'number'), 'megapot value from server: ' + await p.evaluate(() => window.FELT_MEGAPOT));
  await p.evaluate(() => FELT_CASINO.debugCam([-14.1, 3.2, 36], [-14.1, 2.6, 27], 55)); await sleep(2500); await shot('bank');
  await p.evaluate(() => FELT_CASINO.debugCam([-8, 6, 40], [-14, 1.5, 24], 60)); await sleep(1500); await shot('bank-wide');
  ok(await p.evaluate(() => !!FELT_CASINO.standAt('ng', 'vslot')), 'can walk up to a machine');
  for (const th of ['pharaoh', 'neon', 'pirate', 'classic']) {
    await p.evaluate(th => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: 'vslot', theme: th }); }, th); await sleep(900);
    ok(await p.evaluate(th => NG.game === 'vslot' && NG.vs.theme === th && !!document.querySelector('#cmodal .vsreels'), th), th + ': screen opens');
    const b0 = await p.evaluate(() => __felt.player.bank);
    await p.click('[data-ngvsb="100"]'); await p.click('[data-ng="vsspin"]'); await sleep(500); if (th === 'pharaoh') await shot('vslot-spinning');
    for (let i = 0; i < 150 && await p.evaluate(() => NG.busy); i++) await sleep(200);
    const r = await p.evaluate(() => ({ bank: __felt.player.bank, back: NG.vs.res && NG.vs.res.back, mega: NG.vs.res && NG.vs.res.mega, spins: NG.vs.res && NG.vs.res.spins.length }));
    ok(r.back != null && r.bank === b0 - 100 + r.back + r.mega, th + ': bank ' + b0 + ' -> ' + r.bank + ' (back ' + r.back + ', ' + r.spins + ' spin(s))');
    await shot('vslot-' + th);
  }
  // keep spinning until a line win shows, for a screenshot
  for (let k = 0; k < 25; k++) { const s = await p.evaluate(() => NG.vs.res && NG.vs.res.spins[NG.vs.res.spins.length - 1].lines.length); if (s) break; await p.click('[data-ng="vsspin"]'); await sleep(300); for (let i = 0; i < 150 && await p.evaluate(() => NG.busy); i++) await sleep(200); }
  await sleep(600); await shot('vslot-win');
  await p.click('[data-ng="vspay"]'); await sleep(300); await shot('vslot-pays');
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e); process.exit(1); });
