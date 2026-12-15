// Live ops in the browser: community goal pill, Casino live panel (goal, Hot Seat, Hall of Records), a slot win
// becomes a record, fireworks run without errors. Usage: node e2e/live.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3411/'; const out = process.argv[3] || '/tmp/felt-live'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const shot = async name => { await sleep(200); await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-' + name + '.png' }); };
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0);
  await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' });
  await p.waitForSelector('.m-whatsnew', { timeout: 5000 }).catch(() => {});
  await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  const name = 'Lucky' + Math.floor(Math.random() * 999);
  await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }).catch(() => {}); await closeAll(); await sleep(2300); await closeAll();
  await p.evaluate(() => FELT_LIVE.load()); await sleep(1500);
  ok(await p.isVisible('.lvgoal.on'), 'community goal pill shows on the floor: ' + (await p.textContent('.lvgoal').catch(() => '')));
  await shot('pill');
  // a few slot spins: any win becomes the biggest-slot-win record (first one ever on this server)
  let won = 0; for (let i = 0; i < 40 && !won; i++) { const r = await p.evaluate(() => FELT_NET.call('comp.slot', { bet: 500 }).catch(e => ({ err: e.message }))); if (r.win) won = r.win; await sleep(700); }
  const st = await p.evaluate(() => FELT_NET.call('live.state'));
  const slot = st.records.best.find(x => x.key === 'slot');
  ok(!won || (slot.name === name && slot.v >= won), 'slot win shows in the Hall of Records (won ' + won + ', record ' + JSON.stringify(slot) + ')');
  await p.click('.lvgoal'); await sleep(900);
  const txt = await p.textContent('.lvcard');
  ok(/COMMUNITY GOAL/.test(txt) && /HOT SEAT/.test(txt) && /HALL OF RECORDS/.test(txt) && /SERVER FIRSTS/.test(txt), 'Casino live panel has goal, Hot Seat, records, firsts');
  await shot('panel');
  await p.keyboard.press('Escape'); await sleep(300); ok(!(await p.$('#lvOv')), 'Esc closes the panel');
  await p.click('.lvgoal'); await sleep(700); await p.fill('#lvFind', name); await p.keyboard.press('Enter'); await sleep(1200);
  const pt = await p.textContent('.lvcard'); ok(pt.includes(name) && /This is you/.test(pt) && /hands played/.test(pt), 'player lookup opens your profile card'); await shot('profile');
  ok(await p.evaluate(() => FELT_LIVE.card()) > 5000, 'player card renders a PNG');
  await p.click('[data-lv="stream"]'); await sleep(300); ok(await p.evaluate(() => document.body.classList.contains('lvstream')), 'streamer mode turns on'); await shot('profile-stream');
  await p.click('[data-lv="stream"]'); await sleep(200);
  await p.click('[data-lv="back"]'); await sleep(500); ok(/PLAYERS/.test(await p.textContent('.lvcard')), 'Back returns to the panel');
  await p.keyboard.press('Escape'); await sleep(300);
  ok(await p.evaluate(() => FELT_CASINO.fireworks(6)), 'fireworks start');
  await p.evaluate(() => FELT_CASINO.debugCam([0, 4, 28], [0, 10, 11], 60)); await sleep(1600); await shot('fireworks');
  await p.evaluate(() => FELT_LIVE.big('MILESTONE', '100 hands!', 'You’re a regular now.')); await sleep(700); await shot('milestone');
  console.log(fails ? fails + ' FAILED' : 'all ok');
  await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
