// The lobby redesign: quick travel (G menu), the upstairs High Limit salon and Chill Rooms, sitting on a sofa,
// high-stakes tables mapping to the salon, and tags only showing on your own floor.
// Usage: node e2e/lobby.js URL OUTDIR   (URL should end in ?v5=1 before the Grand Update date)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1'; const out = process.argv[3] || '/tmp/felt-lobby'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 5).join(' | ')); fails++; });
  const pos = () => p.evaluate(() => FELT_CASINO.pos);
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Lobby' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  // quick travel
  ok(await p.isVisible('#czMap'), 'Map button shows on the floor');
  await p.keyboard.press('t'); await sleep(300);
  ok(await p.isVisible('#czGoMenu'), 'G opens the Go to menu');
  const n = await p.$$eval('#czGoMenu [data-cz="goto"]', l => l.length); ok(n >= 12, 'menu lists ' + n + ' places');
  await p.click('#czGoMenu [data-k="highlimit"]'); await sleep(900);
  let ps = await pos(); ok(ps.y > 5.5 && ps.x < -34, 'High Limit puts me upstairs in the salon (' + ps.x + ', ' + ps.y + ', ' + ps.z + ')');
  await p.screenshot({ path: out + '/01-highlimit.png' });
  // walk a bit upstairs, then come back down with quick travel
  await p.keyboard.down('s'); await sleep(600); await p.keyboard.up('s'); await sleep(200);
  ps = await pos(); ok(ps.y > 5.5, 'still upstairs after walking (y ' + ps.y + ')');
  for (const [k, up] of [['holdem', false], ['chill', true], ['slots', false], ['wheel', false], ['darts', false], ['bar', false], ['blackjack', false]]) {
    const r = await p.evaluate(k => FELT_CASINO.goTo(k), k); await sleep(500); ps = await pos();
    ok(r && (up ? ps.y > 5.5 : ps.y < 0.5), 'go to ' + k + ' (' + ps.x + ', ' + ps.y + ', ' + ps.z + ')');
  }
  // the hover tooltip for a table names its number
  // sit on a chill room sofa: stand in front of it and press E
  await p.evaluate(() => FELT_CASINO.teleport(44.6, -13.2, 6)); await sleep(500);
  await p.keyboard.press('e'); await sleep(2600);
  ps = await pos(); ok(ps.seated === true && ps.y > 5.5, 'E on a sofa sits me down upstairs (seated ' + ps.seated + ', y ' + ps.y + ')');
  await p.screenshot({ path: out + '/02-sofa.png' });
  await p.keyboard.down('a'); await sleep(700); await p.keyboard.up('a'); await sleep(300);
  ps = await pos(); ok(!ps.seated && ps.y > 5.5, 'moving gets me up again (seated ' + ps.seated + ', y ' + ps.y + ')');
  // golden chips: today's three are out; walking into one pays 250 chips
  const tr = await p.evaluate(() => FELT_CASINO.treasure); ok(tr.length === 3, 'three golden chips are hidden today (' + tr.length + ')');
  if (tr.length) { const bank0 = await p.evaluate(() => __felt.cp.me.player.bank); await p.evaluate(e => FELT_CASINO.teleport(e.x, e.z, e.y), tr[0]); await sleep(2500);
    const bank1 = await p.evaluate(() => __felt.cp.me.player.bank), left = await p.evaluate(() => FELT_CASINO.treasure.length);
    ok(bank1 === bank0 + 250 && left === 2, 'picking one up pays +250 and removes it (bank ' + bank0 + ' -> ' + bank1 + ', ' + left + ' left)'); await p.screenshot({ path: out + '/03-golden-chip.png' }); }
  // high-stakes tables land in the salon, the rest on the floor
  const nums = await p.evaluate(() => { FELT_CASINO.setLive({ tables: [{ comp: true, game: 'poker', stakes: 8, code: 'HI1', people: [{ name: 'Ann' }] }, { comp: true, game: 'poker', stakes: 1, code: 'LO1', people: [{ name: 'Bo' }] }, { comp: true, game: 'blackjack', stakes: 7, code: 'BJH', people: [{ name: 'Cy' }] }] }); return [FELT_CASINO.tableNum('HI1'), FELT_CASINO.tableNum('LO1'), FELT_CASINO.tableNum('BJH')]; });
  ok(nums[0] === 11 && nums[1] === 1 && nums[2] === 13, 'high stakes go upstairs, low stakes stay on the floor (' + nums.join(', ') + ')');
  ok(fails === 0, 'no page errors');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
  await b.close(); process.exit(fails ? 1 : 0);
})();
