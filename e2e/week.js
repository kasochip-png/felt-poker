// The Game of the Week: the sign stands over the real table, rounds count, XP doubles, the 25th pays once.  node e2e/week.js URL [W H] [OUT]   (two weeks ahead, when it is Plinko)
const { chromium } = require('playwright'), [, , U, W = 800, H = 600, OUT, OFF = 336] = process.argv;
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +W, height: +H } }), p = await c.newPage(); let bad = 0; const ok = (v, s) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + s); };
  await c.addInitScript(o => { localStorage.setItem('felt.firstHide', '1'); if (o) { const D = Date, n = D.now.bind(D); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(n() + o * 36e5); } static now() { return n() + o * 36e5; } }; } }, +OFF);
  p.on('pageerror', e => ok(false, 'page error ' + e.message.slice(0, 120))); await p.goto(U, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' }); await p.waitForTimeout(1500);
  const shot = n => OUT && p.screenshot({ path: OUT + '/week-' + n + '.jpg', type: 'jpeg' }), G = await p.evaluate(() => FELT_GAMES.WEEKGAME.at(Date.now()).game);
  ok(await p.evaluate(() => FELT_CASINO.goTo('week')) !== false, 'the Map goes to it: ' + G); await p.waitForTimeout(2500); await shot('sign');
  await p.evaluate(() => { CZ.sheet = 'chal'; czRender(); }).catch(() => p.evaluate(() => document.querySelector('[data-cz="chal"]') && document.querySelector('[data-cz="chal"]').click())); await p.waitForTimeout(900); await shot('list');
  if (G === 'plinko') {
    const r = await p.evaluate(async () => { const me = () => __felt.call('comp.me', {}), a = await me(), xp = m => m.pass.xp; let e = ''; const gains = {}; FELT_NET.on('comp.xp', d => { gains[d.gain] = (gains[d.gain] || 0) + 1; }); for (let i = 0; i < 26; i++) { try { await __felt.call('g.plinko', { bet: 10, risk: 'low', rows: 12 }); } catch (x) { e = x.message; } await new Promise(s => setTimeout(s, 420)); } await new Promise(s => setTimeout(s, 500)); const z = await me(); return { e, gains, n: z.week, xp: xp(z) - xp(a), d: z.player.bank - a.player.bank }; });
    ok(r.n === 25, 'rounds counted: ' + r.n + ' ' + r.e); ok(r.d > 9500 && r.d < 11000, 'paid once: ' + r.d); ok((r.gains[3] || 0) >= 50, 'double XP: two lots of 3 a round (a finished mission adds its own): ' + JSON.stringify(r.gains));
  }
  console.log(bad ? bad + ' FAILED' : 'ALL GOOD'); await b.close(); process.exit(bad ? 1 : 0);
})();
