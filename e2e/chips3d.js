// Roulette with 3D chips: your chips sit in front of you, you drag them onto the layout, losers get swept, winners paid.
// Usage: node e2e/chips3d.js URL?v5=1 OUTDIR   (server with NEW_BANK=10000 so the new player has chips)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3391/?v5=1'; const out = process.argv[3] || '/tmp/felt-chips3d'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1408), height: +(process.env.VH || 759) } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} }); await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Chips' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  await p.evaluate(() => { __felt.pick(FELT_CASINO.rlUd); }); await sleep(2600);
  ok(await p.$('#cmodal .rl3d') != null, 'slim panel, the table is the board');
  ok(await p.evaluate(() => FELT_CASINO.chips.on), '3D chips are on');
  await p.screenshot({ path: out + '/1-seated.png' });
  // drag a 100 chip onto RED
  const s100 = await p.evaluate(() => FELT_CASINO.chips.stackScreen(100)), red = await p.evaluate(() => FELT_CASINO.chips.screenOf('red'));
  ok(s100 && red, 'stack and cell on screen ' + JSON.stringify([s100, red]));
  await p.mouse.move(s100.x, s100.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(s100.x + (red.x - s100.x) * i / 12, s100.y + (red.y - s100.y) * i / 12); await sleep(30); }
  await sleep(150); await p.screenshot({ path: out + '/2-dragging.png' }); await p.mouse.up(); await sleep(700);
  ok(/On the table\s*100/.test(await p.textContent('#cmodal .rl3bet')), 'dragged 100 onto red: ' + (await p.textContent('#cmodal .rl3bet')));
  // tap the 25 stack, then tap 17 twice
  const s25 = await p.evaluate(() => FELT_CASINO.chips.stackScreen(25)), n17 = await p.evaluate(() => FELT_CASINO.chips.screenOf('n:17'));
  await p.mouse.click(s25.x, s25.y); await sleep(300); await p.mouse.click(n17.x, n17.y); await sleep(600); await p.mouse.click(n17.x, n17.y); await sleep(700);
  ok(/On the table\s*150/.test(await p.textContent('#cmodal .rl3bet')), 'tapped two 25s onto 17: ' + (await p.textContent('#cmodal .rl3bet')));
  await p.screenshot({ path: out + '/3-bets.png' });
  await p.click('[data-c="rlspin"]'); await sleep(3500); await p.screenshot({ path: out + '/4-rolling.png' });
  await p.waitForFunction(() => document.querySelector('#cmodal .rlnum') && /\d/.test(document.querySelector('#cmodal .rlnum').textContent), null, { timeout: 30000 });
  const n = await p.evaluate(() => +document.querySelector('#cmodal .rlnum').textContent); console.log('landed', n);
  await sleep(500); await p.screenshot({ path: out + '/5-result.png' });
  ok(await p.evaluate(() => FELT_CASINO.rlBall()) === n, 'ball in the winning pocket');
  await p.click('#cmodal [data-c="close"]'); await sleep(1500);
  ok(!(await p.evaluate(() => FELT_CASINO.chips.on)), 'leaving takes the chips away');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
