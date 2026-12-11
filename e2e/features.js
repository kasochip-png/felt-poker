// v2.4 features: public lobby, fast blackjack betting, reactions/throws, no-rebuy tables.
// Usage: node e2e/features.js URL OUTDIR
const { chromium } = require('playwright'); const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/'; const out = process.argv[3] || '/tmp/felt-feat'; fs.mkdirSync(out, { recursive: true });
async function player(b, name, w, h, hash) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DSF || 1 })).newPage();
  p.errs = []; p.on('pageerror', e => { p.errs.push(e.message); console.log('[' + name + ']', e.message); });
  await p.goto(URL0 + '?classic&flat' + (hash || '')); await p.fill('#nameIn', name); await p.click('#nameForm button'); return p;
}
(async () => {
  const b = await chromium.launch();
  const A = await player(b, 'Kason', 1280, 860); await A.waitForSelector('[data-v="host"]'); await A.click('[data-v="host"]'); await A.waitForSelector('#createBtn');
  await A.click('[data-g="blackjack"]'); await A.selectOption('#botsIn', '2');
  if (!(await A.isChecked('#listedIn'))) await A.check('#listedIn');
  await A.click('details.more summary'); await A.uncheck('#rebuysIn');
  await A.click('#createBtn'); await A.waitForFunction(() => /#room-/.test(location.hash));
  const code = await A.evaluate(() => location.hash.slice(6));
  await A.waitForSelector('[data-a="start"]'); await A.click('[data-a="start"]');
  const B = await player(b, 'Stranger', 420, 860);
  await B.waitForSelector('[data-join="' + code + '"]', { timeout: 15000 });
  await B.screenshot({ path: out + '/01-public-lobby.png' });
  await B.click('[data-join="' + code + '"]'); await B.waitForTimeout(2500);
  console.log('stranger joined via lobby:', await B.evaluate(() => location.hash), 'seated:', await B.evaluate(() => !!document.querySelector('[data-a="sitout"]')));
  await A.waitForSelector('[data-chip="25"]:not([disabled])', { timeout: 15000 });
  const t0 = Date.now();
  for (let k = 0; k < 5; k++) await A.click('[data-chip="25"]');
  const shown = await A.evaluate(() => { const e = document.querySelector('.acts .wait b'); return e && e.textContent; });
  console.log('5 chip clicks took', Date.now() - t0, 'ms; dock shows', shown);
  await A.waitForTimeout(900);
  await A.click('[data-a="bjready"]'); await A.waitForTimeout(600);
  console.log('bet locked:', await A.evaluate(() => document.body.innerText.includes('Bet locked in')));
  await A.screenshot({ path: out + '/02-bj-bet.png' });
  await A.click('.rx'); await A.waitForTimeout(400);
  await A.screenshot({ path: out + '/03-reaction.png' });
  await A.waitForTimeout(1300);
  const av = await A.$$('.overlay .seat[data-si] .av');
  for (const a of av) { const mine = await a.evaluate(e => /You/.test(e.closest('.seat').textContent)); if (!mine) { await a.click(); break; } }
  await A.waitForSelector('.throwmenu'); await A.screenshot({ path: out + '/04-throw-menu.png' });
  await A.click('.throwmenu button:nth-child(2)'); await A.waitForTimeout(700); await A.screenshot({ path: out + '/05-throw-flying.png' });
  await B.waitForTimeout(300); await B.screenshot({ path: out + '/06-friend-sees-throw.png' });
  console.log('friend sees fx elements:', await B.evaluate(() => document.querySelectorAll('.fxl .throw, .fxl .rxfly').length));
  console.log('rebuy button present (should be false):', !!(await A.$('[data-a="rebuy"]')));
  console.log('errors', A.errs.length, B.errs.length);
  await b.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
