// The Trophy Case: earn, collect once, no second payout. node e2e/trophy.js URL OUT
const { chromium } = require('playwright'), [U, OUT] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; const ok = (c, m, x) => { if (!c) bad++; console.log(c ? 'ok  ' : 'FAIL', m, x === undefined ? '' : JSON.stringify(x)); };
  const cx = await b.newContext({ viewport: { width: 1000, height: 600 } }), p = await cx.newPage(); p.on('pageerror', e => { bad++; console.log('PAGEERR', e.message.slice(0, 200)); });
  const load = async () => { await p.goto(U, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(800); };
  const bank = () => p.evaluate(() => { const D = JSON.parse(localStorage.getItem('felt.demo:/bank.json')), q = (D.players || D.p)[D.tokens[localStorage.getItem('felt.compToken')]]; return { bank: q.bank, tro: (q.stats || {}).trophies || [] }; });
  await p.addInitScript(() => { try { localStorage.setItem('felt.firstHide', '1'); const k = 'felt.demo:/bank.json', D = JSON.parse(localStorage.getItem(k) || 'null'); if (D && !localStorage.getItem('tset')) { for (const q of Object.values(D.players || D.p || {})) { q.stats = q.stats || {}; q.stats.dartsBest = 75; q.stats.hands = 30; } localStorage.setItem(k, JSON.stringify(D)); localStorage.setItem('tset', '1'); } } catch (e) {} });
  await load(); await load(); const a = await bank();
  await p.evaluate(() => { let u; FELT_CASINO._dbg.scene.traverse(o => { const d = o.userData; if (!u && d.game === 'trophy' && d.kind) u = d; }); __felt.pick(u); }); await p.waitForTimeout(3000);
  const txt = () => p.evaluate(() => document.querySelector('#cmodal').innerText.replace(/\s+/g, ' ').slice(0, 260)); ok(/Collect your 500/.test(await txt()), 'opens on a trophy that is ready', await txt());
  await p.screenshot({ path: OUT + '/trophy-ready.png' });
  const click = () => p.evaluate(() => { const q = document.querySelector('[data-ng=tpget]'); if (q) q.click(); return !!q; });
  ok(await click(), 'collect the first'); await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/trophy-pop.png' }); await p.waitForTimeout(2400); ok(await click(), 'collect the second'); await p.waitForTimeout(2500);
  const z = await bank(); ok(z.tro.length === 2 && z.bank - a.bank === 1000, 'two trophies, 1,000 chips', [a, z]); ok(!(await click()), 'nothing left to collect', await txt());
  console.log(bad ? 'BAD ' + bad : 'ALL GOOD'); await b.close(); process.exit(bad ? 1 : 0);
})();
