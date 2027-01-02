// Walk through the 3D casino like a player: first load, theme pick, sign up, every table, wheel, boutique, roulette, slots, classic door.
// Usage: node e2e/casino.js URL OUTDIR [WxH] [name]
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/'; const out = process.argv[3] || '/tmp/felt-casino'; fs.mkdirSync(out, { recursive: true });
const [W, H] = (process.argv[4] || '1280x800').split('x').map(Number), phone = W < 700;
const NAME = process.argv[5] || ('Tess' + Math.floor(Math.random() * 999));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const ctx = await b.newContext(phone ? { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: W, height: H } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  p.on('console', m => { if (m.type() === 'error' && !/GPU stall|favicon|fonts\.g/.test(m.text())) console.log('CONSOLE', m.text().slice(0, 200)); });
  const shot = async name => { await sleep(150); await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-' + name + '.png' }); };
  const idle = () => p.waitForFunction(() => window.FELT_CASINO && !window.FELT_CASINO.busy, null, { timeout: 20000 });
  const tap = async (kind, game) => {
    await idle();
    let s = await p.evaluate(([k, g]) => FELT_CASINO.screenOf(k, g), [kind, game]);
    // third person: turn the camera (Q) until it's in view, like a player would
    for (let i = 0; i < 18 && s && !s.on && (await p.evaluate(() => FELT_CASINO.roaming)); i++) { await p.keyboard.press('q'); await sleep(250); s = await p.evaluate(([k, g]) => FELT_CASINO.screenOf(k, g), [kind, game]); }
    if (s && !s.on) { await p.evaluate(() => FELT_CASINO.pan(0)); await sleep(1400); s = await p.evaluate(([k, g]) => FELT_CASINO.screenOf(k, g), [kind, game]); }
    if (s && !s.on) { await p.evaluate(x => FELT_CASINO.pan(x), s.x < W / 2 ? -12 : 12); await sleep(1400); s = await p.evaluate(([k, g]) => FELT_CASINO.screenOf(k, g), [kind, game]); }
    // wait for the camera glide to settle so the tap lands where the thing is now
    for (let i = 0; i < 20 && s; i++) { await sleep(150); const s2 = await p.evaluate(([k, g]) => FELT_CASINO.screenOf(k, g), [kind, game]); const still = Math.abs(s2.x - s.x) + Math.abs(s2.y - s.y) < 1; s = s2; if (still) break; }
    if (!s) { ok(false, 'find ' + kind + ' ' + (game || '')); return; }
    if (phone) await p.touchscreen.tap(s.x, s.y); else await p.mouse.click(s.x, s.y);
    await sleep(300); await idle(); await sleep(250);
  };
  const t0 = Date.now();
  await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} }); await p.goto(URL0);
  await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' });
  ok(true, 'casino is the first screen (' + ((Date.now() - t0) / 1000).toFixed(1) + 's to open in software rendering)');
  ok(!(await p.$('#nameForm')), 'no name prompt in front of the casino');
  await p.waitForSelector('.m-whatsnew', { timeout: 5000 }).catch(() => {});
  ok(!!(await p.$('.m-whatsnew')), 'what’s new + theme picker shows on first visit');
  await shot('whatsnew');
  await p.click('#cmodal [data-c="close"]'); await sleep(800);
  ok(!(await p.$('.m-whatsnew')), 'what’s new closes');
  await shot('lobby');
  // signed out: tapping a table asks you to sign in
  await tap('table', 'poker');
  ok(!!(await p.$('.czs-auth')), 'tapping a table while signed out opens sign-in'); await shot('signin');
  await p.fill('#cName', NAME); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }).catch(() => {});
  ok(!!(await p.$('.m-stimulus')), 'welcome check shows after signup'); await shot('welcome-check');
  ok(+((await p.textContent('.czpill')).replace(/[^0-9]/g,'')) >= 10000, 'bank shows 10,000+ (' + (await p.textContent('.czpill')).trim() + ')');
  await p.click('#cmodal [data-c="close"]'); await sleep(900);
  // poker: walk over, sheet, play now, then leave back to the casino
  await tap('table', 'poker');
  ok(!!(await p.$('.czs-game')), 'poker sheet opens after the walk'); await shot('poker-sheet');
  await p.click('[data-cz="play"]');
  await p.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }); await sleep(2500);
  ok(!!(await p.$('#stage')), 'Play now sat me at a competitive table'); await shot('poker-table');
  const code = await p.evaluate(() => __felt.L.code);
  await p.click('[data-a="leave"]'); await sleep(400);
  const lb = await p.$('#modal [data-a="leavefree"], #modal .btn.gold'); if (lb) await lb.click(); await sleep(2500);
  ok(!!(await p.$('#cz')), 'leaving the table goes back to the casino');
  // the table we left should now show as live once someone is there; check the API has people/looks
  const api = await p.evaluate(() => fetch('/api/tables').then(r => r.json()));
  ok(Array.isArray(api.tables), 'live tables API answers (' + api.tables.length + ' listed)');
  // blackjack and in-between sheets
  for (const g of ['blackjack', 'inbetween']) { await tap('table', g); ok(!!(await p.$('.czs-game')), g + ' sheet opens'); await shot(g + '-sheet'); await p.click('.czsheet [data-cz="back"]'); await sleep(1000); }
  // grand wheel
  await tap('wheel');
  if (!(await p.$('.czs-wheel'))) { console.log('wheel at', JSON.stringify(await p.evaluate(() => FELT_CASINO.screenOf('wheel'))), 'sheet', (await p.evaluate(() => __czState())).sheet, 'busy', await p.evaluate(() => FELT_CASINO.busy)); await shot('wheel-miss'); }
  ok(!!(await p.$('.czs-wheel')), 'wheel sheet opens');
  await p.click('[data-cz="spin"]'); await shot('wheel-spinning'); await sleep(6500);
  const wtxt = await p.textContent('#czSheet');
  ok(/\+[\d,]+ chips/.test(wtxt), 'Grand Wheel paid out: ' + (wtxt.match(/\+[\d,]+ chips/) || [''])[0]); await shot('wheel-won');
  await p.click('.czsheet [data-cz="back"]'); await sleep(1000);
  // boutique: preview a hat, buy it, wear it
  // third person: step back from the wheel so it doesn't block the boutique
  await p.keyboard.down('s'); await sleep(1500); await p.keyboard.up('s'); await sleep(500);
  await tap('shop');
  ok(!!(await p.$('.czs-shop')), 'boutique opens and the camera focuses on my character'); await shot('boutique');
  await p.click('[data-czs="hat"]'); await p.click('[data-czi="h_top"]'); await sleep(500); await shot('boutique-preview');
  const bank0 = await p.evaluate(() => CP_bank());
  await p.click('[data-cz="buy"]'); await sleep(1200);
  const st = await p.evaluate(() => window.__czState());
  ok(st.owned.includes('h_top') && st.look.hat === 'h_top', 'bought and wearing the top hat');
  ok(bank0 - st.bank >= 7000, 'top hat paid for (bank ' + bank0 + ' → ' + st.bank + '; a cash-out from the last table can land at the same time)');
  const newBody = st.look.body === 'b_grape' ? 'b_sun' : 'b_grape';
  await p.click('[data-czs="body"]'); await p.click('[data-czi="' + newBody + '"]'); await sleep(300); await p.click('[data-cz="wear"]'); await sleep(900);
  ok((await p.evaluate(() => window.__czState())).look.body === newBody, 'free color change saved');
  await shot('boutique-bought');
  await p.click('.czsheet [data-cz="back"]'); await sleep(1100);
  // roulette
  await tap('table', 'roulette');
  if (!(await p.$('.m-roulette'))) { console.log('roulette at', JSON.stringify(await p.evaluate(() => FELT_CASINO.screenOf('table', 'roulette'))), 'sheet', (await p.evaluate(() => __czState())).sheet); await shot('roulette-miss'); }
  ok(!!(await p.$('.m-roulette')), 'roulette opens');
  await p.click('[data-rlchip="100"]'); await p.click('[data-rl="red"]'); await p.click('[data-rl="n:17"]'); await shot('roulette-bets');
  const rb0 = await p.evaluate(() => CP_bank());
  await p.click('[data-c="rlspin"]'); await sleep(1500); await shot('roulette-spinning'); await sleep(3500);
  const rtxt = await p.textContent('#cmodal');
  ok(/You win|No win/.test(rtxt), 'roulette spun: ' + (rtxt.match(/You win [\d,]+|No win/) || [''])[0]);
  const rb1 = await p.evaluate(() => CP_bank()); ok(rb1 !== rb0 || /No win/.test(rtxt) === false || rb1 === rb0 - 200, 'bank moved with the result (' + rb0 + ' → ' + rb1 + ')');
  await shot('roulette-result');
  await p.click('#cmodal [data-c="close"]'); await sleep(1000);
  // craps: pass line, roll until the line bet is settled
  await tap('table', 'craps');
  ok(!!(await p.$('.m-craps')), 'craps opens');
  const cb0 = await p.evaluate(() => CP_bank());
  await p.click('[data-crchip="100"]'); await p.click('[data-cr="pass"]'); await p.click('[data-crchip="25"]'); await p.click('[data-cr="field"]'); await shot('craps-bets');
  await p.click('[data-c="crroll"]'); await sleep(500); await shot('craps-rolling'); await sleep(1100);
  let ctxt = await p.textContent('#cmodal');
  ok(/Natural|Craps \d|The point is|Rolled/.test(ctxt), 'craps rolled: ' + ((ctxt.match(/Natural \d+!|Craps \d+\.|The point is \d+|Rolled \d+/) || [''])[0]));
  await shot('craps-result');
  for (let i = 0; i < 30 && /ON · /.test(await p.textContent('.crpuck')); i++) { await p.click('[data-c="crclear"]').catch(() => {}); await p.click('[data-c="crroll"]'); await sleep(1500); }
  ctxt = await p.textContent('#cmodal'); ok(/OFF/.test(await p.textContent('.crpuck')), 'line bet settled: ' + ((ctxt.match(/Winner![^.]*\.|Seven out\.|Natural \d+!|Craps \d+\./) || [''])[0]));
  const cb1 = await p.evaluate(() => CP_bank()); ok(cb1 !== cb0, 'bank moved with craps (' + cb0 + ' → ' + cb1 + ')');
  await shot('craps-settled');
  await p.click('#cmodal [data-c="close"]'); await sleep(1000);
  // slots
  await tap('table', 'slots');
  ok(!!(await p.$('.m-slots')), 'slots open'); await p.click('[data-c="pull"]'); await sleep(2600); ok(!!(await p.$('#sres')), 'slots spun'); await shot('slots');
  await p.click('#cmodal [data-c="close"]'); await sleep(1000);
  // menu: theme switch, leaderboard, classic door
  await p.click('[data-cz="menu"]'); await shot('menu');
  await p.click('[data-cz="updates"]'); await sleep(500); ok(/v3\.\d/.test(await p.textContent('.czsheet')), 'update log opens from the menu'); await shot('updates');
  await p.click('.czsheet [data-cz="menu"]'); await sleep(300);
  await p.click('[data-cz="theme"]'); await sleep(300); ok((await p.$$('.czth.soon')).length >= 4 && !!(await p.$('[data-czt="lux"]')), 'only Modern Luxury open, others coming soon'); await shot('themes');
  await p.click('.czsheet [data-cz="back"]'); await sleep(600);
  await tap('classic');
  ok(!!(await p.$('.lp')) && !(await p.$('#cz')), 'classic door goes to classic FELT'); await shot('classic');
  await p.click('[data-c="funroulette"]'); await sleep(300); ok(!!(await p.$('.m-roulette')) && /fun chips/.test(await p.textContent('#cmodal')), 'classic roulette uses fun chips');
  await p.click('[data-rl="black"]'); await p.click('[data-c="rlspin"]'); await sleep(4800); ok(/You win|No win/.test(await p.textContent('#cmodal')), 'fun roulette spun'); await p.click('#cmodal [data-c="close"]');
  await p.click('[data-c="funcraps"]'); await sleep(300); ok(!!(await p.$('.m-craps')) && /fun chips/.test(await p.textContent('#cmodal')), 'classic craps uses fun chips');
  await p.click('[data-cr="field"]'); await p.click('[data-c="crroll"]'); await sleep(1600); ok(/Natural|Craps \d|Rolled|The point/.test(await p.textContent('#cmodal')), 'fun craps rolled'); await p.click('#cmodal [data-c="close"]');
  await p.click('[data-v="casino"]'); await p.waitForSelector('#cz', { timeout: 5000 }); await sleep(1500);
  ok(!!(await p.$('#cz canvas')), 'back to the casino from classic'); await shot('back-in-casino');
  // sign out, then sign back in: the sheet should remember the name and open on "I have a player"
  const bankBefore = await p.evaluate(() => CP_bank());
  await p.click('[data-cz="menu"]'); await p.click('[data-cz="logout"]'); await sleep(800);
  ok(!(await p.evaluate(() => __czState().bank)), 'signed out');
  await p.click('[data-cz="signin"]'); await sleep(300);
  ok(await p.inputValue('#cName') === NAME && !!(await p.$('[data-cz="login"]')), 'sign-in remembers my name');
  await p.fill('#cPin', '1234'); await p.press('#cPin', 'Enter'); await sleep(1500);
  ok((await p.evaluate(() => __czState().bank)) === bankBefore, 'signed back in with the same bank (' + bankBefore + ')'); await shot('signed-back-in');
  ok(errs.length === 0, 'no page errors (' + errs.length + ')');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED', '(' + code + ')');
  await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
