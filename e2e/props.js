// Props: buy a coin and a party popper in the Boutique, hold them, use them in the casino (F), see them in "Mine",
// then use a prop at a poker table and check the bubble shows for the table.
// Usage: node e2e/props.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/'; const out = process.argv[3] || '/tmp/felt-props'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  const shot = async name => { await sleep(120); await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-' + name + '.png' }); };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' });
  await p.click('#cmodal [data-c="close"]').catch(() => {}); await sleep(600);
  await p.click('[data-cz="signin"]'); await p.fill('#cName', 'Prop' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }); await p.click('#cmodal [data-c="close"]'); await sleep(800);
  ok(!(await p.$('#czProp.on')), 'no prop button before owning a prop');
  // boutique → Props → coin → buy → wear
  await p.click('[data-cz="shop"]'); await sleep(1500);
  await p.click('[data-czs="hand"]'); await sleep(300); await shot('props-tab');
  ok((await p.$$('.czitems [data-czi^="p_"]')).length === 7, 'seven props for sale');
  await p.click('[data-czi="p_coin"]'); await sleep(300); await p.click('[data-cz="buy"]'); await sleep(1200);
  await p.click('[data-czi="p_popper"]'); await sleep(300); await p.click('[data-cz="buy"]'); await sleep(1200);
  await p.click('[data-czs="mine"]'); await sleep(300); await shot('mine');
  ok(/Lucky coin/.test(await p.textContent('.czitems')) && /Party popper/.test(await p.textContent('.czitems')), 'Mine lists both props');
  await p.click('[data-czi="p_coin"]'); await sleep(300); if (await p.$('[data-cz="wear"]')) { await p.click('[data-cz="wear"]'); await sleep(900); }
  ok((await p.evaluate(() => __czState().look.hand)) === 'p_coin', 'holding the coin');
  await p.click('.czsheet [data-cz="back"]'); await sleep(1500);
  ok(!!(await p.$('#czProp.on')) && /Flip the coin/.test(await p.textContent('#czProp')), 'prop button shows “Flip the coin”');
  await p.keyboard.press('f'); await sleep(450); await shot('coin-flip');
  const tt = await p.waitForFunction(() => /Heads|Tails/.test(document.getElementById('toast').textContent) && document.getElementById('toast').textContent, null, { timeout: 5000 }).then(h => h.jsonValue()).catch(() => ''); ok(/Heads|Tails/.test(tt), 'coin flip result after the flip: ' + tt);
  // switch to the popper and pop it
  await p.click('[data-cz="shop"]'); await sleep(1400); await p.click('[data-czs="mine"]'); await sleep(200); await p.click('[data-czi="p_popper"]'); await sleep(200); await p.click('[data-cz="wear"]'); await sleep(900);
  await p.click('.czsheet [data-cz="back"]'); await sleep(1500);
  await p.click('#czProp');
  ok(await p.waitForFunction(() => /Pop/.test(document.getElementById('toast').textContent), null, { timeout: 5000 }).then(() => true).catch(() => false), 'popper used'); await shot('popper');
  // at a poker table
  const s = await p.evaluate(() => FELT_CASINO.screenOf('table', 'poker')); await p.mouse.click(s.x, s.y); await p.waitForSelector('.czs-game', { timeout: 15000 });
  await p.click('[data-cz="play"]'); await p.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }); await sleep(2500);
  ok(!!(await p.$('[data-prop="p_popper"]')), 'prop button at the table');
  await p.click('[data-prop="p_popper"]');
  const bubble = await p.waitForSelector('.propfly', { timeout: 4000 }).then(() => true).catch(() => false);
  await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-table-prop.png' });
  ok(bubble, 'prop bubble shows over my seat');
  ok(errs.length === 0, 'no page errors (' + errs.length + ')');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
