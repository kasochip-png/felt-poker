// The Road: the boss stands at the right game, a match can be started, scored, lost, replayed and won, and the next boss takes over.
// Usage: node e2e/road.js "URL?open=0" OUTPREFIX
const { chromium } = require('playwright'); const [,, U, OUT] = process.argv; let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1000, height: 600 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  await p.goto(U, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(1500);
  const shot = n => OUT && p.screenshot({ path: OUT + '-' + n + '.jpg', type: 'jpeg', quality: 82 });
  const info = await p.evaluate(() => { const D = FELT_CASINO, R = []; for (let i = 0; i < FELT_GAMES.ROAD.length; i++) { D.setRoad({ i }); R.push(D.roadAt); } D.setRoad(FELT_ROAD.st); return R; });
  ok(info.length === 9 && info.every((r, i) => r && r.i === i && isFinite(r.x)), 'all nine bosses have a place to stand'); console.log('     ' + info.map(r => r && [r.x, r.y, r.z].map(v => v.toFixed(1)).join(',')).join('  '));
  await p.evaluate(() => FELT_CASINO.goTo('boss')); await p.waitForTimeout(3500); await shot('boss');
  ok(/Penny/.test(await p.textContent('#czNear')), 'standing by Penny offers the match');
  const bank = () => p.evaluate(() => FELT_ROAD.bank), b0 = await bank();
  await p.evaluate(() => FELT_ROAD.press()); await p.waitForTimeout(4500); ok(await p.evaluate(() => FELT_ROAD.on), 'the match is on'); ok(await p.evaluate(() => FELT_ROAD.sheet === 'darts'), 'her game opens by itself'); await shot('play');
  await p.evaluate(() => FELT_ROAD.back()); await p.waitForTimeout(4200);
  await p.evaluate(() => FELT_ROAD.call('comp.darts', { score: 12, game: 'darts' })); await p.waitForTimeout(1800);
  ok(await p.evaluate(() => !FELT_ROAD.on && FELT_ROAD.i === 0), 'a low score loses, and the boss stays'); ok(await p.evaluate(() => !!document.querySelector('[data-rd="again"]')), 'a rematch is offered');
  await p.click('[data-rd="again"]'); await p.waitForTimeout(2500); ok(await p.evaluate(() => FELT_ROAD.on), 'the rematch is on');
  await p.evaluate(() => FELT_ROAD.call('comp.darts', { score: 90, game: 'darts' })); await p.waitForTimeout(2200); await p.evaluate(() => FELT_CASINO.goTo('boss')); await p.waitForTimeout(700); await shot('won');
  ok(await p.evaluate(() => FELT_ROAD.i) === 1, 'a high score beats Penny'); ok(await bank() - b0 >= 1000, 'and pays (' + (await bank() - b0) + ')');
  ok(await p.evaluate(() => { const b = document.querySelector('#fnBar [data-rd=next]'); if (b) b.click(); return !!b; }), 'the win message has a Go button'); await p.waitForTimeout(2500); await shot('next'); ok(/Big Bo/.test(await p.textContent('#czNear')), 'Big Bo is next');
  for (const i of [2, 4, 7, 8]) { await p.evaluate(i => { FELT_ROAD.show({ i, on: 1, w: 2, l: 1 }); FELT_CASINO.goTo('boss'); }, i); await p.waitForTimeout(2200); await shot('b' + i); }
  await p.evaluate(() => { FELT_ROAD.show({ i: 9 }); FELT_CASINO.goTo('road'); }); await p.waitForTimeout(2500); await shot('statue');
  await p.evaluate(() => { FELT_ROAD.show({ i: 4 }); FELT_CASINO.goTo('road'); }); await p.waitForTimeout(2500); await shot('plinth');
  await p.evaluate(() => { FELT_ROAD.show({ i: 5 }); FELT_CASINO.goTo('level1'); }); await p.waitForTimeout(2500); await shot('zentry');
  ok(!errs.length, 'no script errors ' + errs.slice(0, 3).join(' | ')); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL GOOD'); process.exit(bad ? 1 : 0);
})();
