// 5.21 ports: craps Buy/Lay + Press/Same bets, roulette favorites + hot/cold, Super Spin hint, daily loss limit, look codes.
// Usage: node e2e/port-batch3.js "http://localhost:PORT/" OUTDIR   (server with NEW_BANK=100000)
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2] || 'http://localhost:3000/', OUT = process.argv[3] || '/tmp/port-batch3'; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1408, height: 800 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(400); } };
  const click = sel => p.evaluate(s => { const x = document.querySelector(s); if (x && !x.disabled) { x.click(); return true; } return false; }, sel);
  const modal = () => p.evaluate(() => (document.querySelector('#cmodal') || {}).innerText || '');
  await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} }); await p.goto(URL0 + '?v5=1'); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(2000); await close();
  await p.evaluate(() => { const s = document.querySelector('[data-cz="signin"]'); if (s) s.click(); }); await p.waitForSelector('#cName');
  await p.fill('#cName', 'b3' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  const bank = () => p.evaluate(() => __felt.player && __felt.player.bank);

  // ---- craps at the 3D table: Buy and Lay under More bets, then Same bets after a roll
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'craps' })); await sleep(2600);
  ok(await p.$('#cmodal .rl3d') != null, 'craps opens at the 3D table');
  ok(/Buy, Lay/.test(await modal()), 'More bets button names Buy and Lay');
  await click('#cmodal [data-c="crboard"]'); await sleep(400);
  ok(await p.$('#cmodal [data-cr="buy4"]') && await p.$('#cmodal [data-cr="lay10"]'), 'Buy 4 and Lay 10 spots show');
  await click('#cmodal [data-crchip="25"]'); await sleep(200);
  await click('#cmodal [data-cr="buy4"]'); await sleep(200); await click('#cmodal [data-cr="lay10"]'); await sleep(300);
  ok(/New bets\s*50/.test(await p.textContent('#cmodal .rl3bet')), 'two 25 chips go down: ' + (await p.textContent('#cmodal .rl3bet')).replace(/\s+/g, ' '));
  await p.screenshot({ path: OUT + '/01-craps-buylay.png' });
  const cb0 = await bank();
  await click('#cmodal [data-c="crroll"]'); await sleep(9000);
  const st = await p.evaluate(() => __felt.call('comp.me', {}).then(r => r && r.player && r.player.stats && r.player.stats.craps).catch(() => null));
  console.log('  after roll:', (await modal()).replace(/\s+/g, ' ').slice(0, 220), JSON.stringify(st));
  const cb1 = await bank(); ok(typeof cb1 === 'number' && cb1 <= cb0, 'roll takes the bets from the bank: ' + cb0 + ' -> ' + cb1);
  const same = await p.$('#cmodal [data-c="crsame"]'); const press = await p.$('#cmodal [data-c="crpress"]');
  ok(same || press, 'Same bets or Press shows after the roll (' + (same ? 'same' : '') + (press ? ' press' : '') + ')');
  if (same) { await same.click(); await sleep(400); ok(/New bets\s*[1-9]/.test(await p.textContent('#cmodal .rl3bet')), 'Same bets puts chips back down: ' + (await p.textContent('#cmodal .rl3bet')).replace(/\s+/g, ' ')); await click('#cmodal [data-c="crclear"]'); }
  await p.screenshot({ path: OUT + '/02-craps-after.png' });
  await close(); await sleep(1500);

  // ---- roulette at the 3D table: save a layout, put it back, hot and cold after a spin
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'roulette' })); await sleep(2600);
  if (!(await p.$('#cmodal [data-rl="n:17"]'))) await click('#cmodal [data-c="rlboard"]'); await sleep(300);
  await click('#cmodal [data-rlchip="25"]'); await sleep(200); await click('#cmodal [data-rl="n:17"]'); await sleep(200); await click('#cmodal [data-rl="red"]'); await sleep(300);
  ok(await click('#cmodal [data-c="rlfavsave"]'), 'Save this layout shows with bets down'); await sleep(300);
  ok(/Favorite 1 · 50/.test(await modal()), 'saved as Favorite 1 · 50');
  await p.screenshot({ path: OUT + '/03-roulette-fav.png' });
  const rb0 = await bank();
  await click('#cmodal [data-c="rlspin"]'); await sleep(11000);
  console.log('  spin:', (await modal()).replace(/\s+/g, ' ').slice(0, 160));
  const rb1 = await bank(); ok(typeof rb1 === 'number' && rb1 !== rb0 || /won/i.test(await modal()), 'spin settles: ' + rb0 + ' -> ' + rb1);
  const hist = await p.evaluate(() => { try { return (JSON.parse(localStorage.getItem('felt-prefs')) || {}).rlHist || []; } catch (e) { return []; } });
  ok(hist.length >= 1, 'spin goes into the hot and cold history: ' + hist.join(','));
  // clear whatever stayed and use the favorite
  await click('#cmodal [data-c="rlclear"]'); await sleep(300);
  const favUsed = await click('#cmodal [data-c="rlfav"]'); await sleep(400);
  ok(favUsed && /On the table\s*50/.test(await p.textContent('#cmodal .rl3bet')), 'favorite puts the layout back: ' + (await p.textContent('#cmodal .rl3bet')).replace(/\s+/g, ' '));
  await click('#cmodal [data-c="rlclear"]'); await sleep(300);
  if (!(await p.$('#cmodal [data-c="rlheat"]'))) { await click('#cmodal [data-c="rlboard"]'); await sleep(300); }
  ok(await click('#cmodal [data-c="rlheat"]'), 'Show hot and cold button'); await sleep(300);
  const shaded = await p.evaluate(() => [...document.querySelectorAll('#cmodal [data-rl^="n:"]')].filter(x => /box-shadow/.test(x.getAttribute('style') || '')).length);
  ok(shaded >= 30, 'numbers are shaded hot or cold: ' + shaded);
  await p.screenshot({ path: OUT + '/04-roulette-heat.png' });
  await close(); await sleep(1500);

  // ---- Grand Wheel: Super Spin hint
  await p.evaluate(() => __felt.pick({ kind: 'wheel' })); await sleep(800);
  const wt = await p.evaluate(() => document.body.innerText);
  ok(/Super Spin/.test(wt), 'wheel sheet explains the Super Spin');
  await p.screenshot({ path: OUT + '/05-wheel.png' });
  await close(); await sleep(600);

  // ---- Menu: daily loss limit
  for (let i = 0; i < 5 && !(await p.$('[data-cz="limit"]')); i++) { await p.evaluate(() => { const m = document.querySelector('[data-cz="menu"]'); if (m) m.click(); }); await sleep(500); }
  ok(await click('[data-cz="limit"]'), 'Menu has Daily loss limit'); await sleep(1200);
  await p.fill('#czLim', '5000'); await click('[data-cz="limitsave"]'); await sleep(1200);
  const lt = await p.evaluate(() => document.body.innerText);
  ok(/Your limit:\s*5,000/.test(lt), 'limit saved and shown: ' + (lt.match(/Your limit[^\n]*/) || [''])[0]);
  await p.screenshot({ path: OUT + '/06-limit.png' });
  await click('[data-cz="limitoff"]'); await sleep(1200);
  ok(/takes 24 hours|Turns off/.test(await p.evaluate(() => document.body.innerText)), 'turning it off waits a day');
  const srv = await p.evaluate(() => __felt.call('comp.me', {}).then(r => r && r.player && r.player.bank).catch(() => null));
  ok(srv == null || srv === await bank(), 'page bank matches the server: ' + srv);

  // ---- classic FELT: look codes
  const q = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); q.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR classic', e.message); });
  await q.goto(URL0 + '?classic&flat'); await q.waitForSelector('#nameIn', { timeout: 20000 }); await q.fill('#nameIn', 'Looky'); await q.click('#nameForm button');
  await q.waitForSelector('[data-a="look"]'); await q.click('[data-a="look"]'); await sleep(500);
  const code0 = await q.evaluate(() => (document.querySelector('.lookcode input[readonly]') || {}).value);
  ok(/^FELT-[0-9a-z]{6}/.test(code0 || ''), 'look modal shows a code: ' + code0);
  await q.fill('#lookPaste', 'FELT-111111-Kason'); await q.evaluate(() => document.querySelector('[data-a="lookapply"]').click()); await sleep(600);
  const code1 = await q.evaluate(() => (document.querySelector('.lookcode input[readonly]') || {}).value);
  ok(code1 === 'FELT-111111-Kason', 'pasting a code applies it: ' + code1);
  await q.screenshot({ path: OUT + '/07-lookcode.png' });

  ok(errs.length === 0, 'no page errors (' + errs.length + ')');
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'all good'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL threw', e.message); process.exit(1); });
