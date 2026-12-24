// A brand-new player follows the first-minute guide. Usage: node e2e/first-night.js URL OUTDIR   (needs a build with FIRST_NIGHT=1, like the Gamealia one)
const { chromium } = require('playwright'), fs = require('fs'), [, , URL0, OUT = '/tmp/felt-first'] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1000, height: 600 } })).newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', e => ok(false, 'page error: ' + e.message + (e.stack || '').split('\n')[1]));
  await p.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const ev = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: OUT + '/' + n + '.jpg', type: 'jpeg', quality: 70 });
  const until = async (f, ms, a) => { const t = Date.now(); for (;;) { const r = await ev(f, a); if (r) return r; if (Date.now() - t > ms) return null; await sleep(250); } };
  const bar = () => ev(() => { const e = document.getElementById('fnBar'); return e ? e.textContent : ''; }), done = () => ev(() => (__felt.cp.me.first || { done: [] }).done.join());
  const same = async w => { const m = await ev(() => __felt.call('comp.me').then(r => [__felt.cp.me.player.bank, (r.player || r.me.player).bank])); ok(m[0] === m[1], w + ': chips match the server (' + m + ')'); };
  const t0 = Date.now(); await p.goto(URL0, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 300000 }); console.log('loaded in ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(await until(() => window.__felt && __felt.cp.me && __felt.cp.me.first, 30000), 'the server turned the guide on'); ok(await until(() => document.getElementById('fnBar'), 15000), 'the line shows'); console.log('    ' + await bar()); await sleep(1500); await shot('1-arrive');
  await ev(() => document.querySelector('[data-fn=go]').click()); ok(await until(() => document.querySelector('[data-ng=crbet],[data-ng=crout]'), 20000), 'Take me there opens Blast Off'); await sleep(800); console.log('    ' + await bar()); await shot('2-rocket');
  const seen = new Set(); let flights = 0;
  for (const t = Date.now(); Date.now() - t < 150000 && !(await done()).includes('rocket');) {   // bet, then cash out about a second into the climb
    seen.add(await bar()); if (await ev(() => { const e = document.querySelector('[data-ng=crbet]'); if (e && !e.disabled && e.getClientRects().length) { e.click(); return 1; } })) flights++;
    if (await ev(() => { const e = document.querySelector('[data-ng=crout]'); return e && !e.disabled; })) { await shot('3-flying'); await ev(() => { const e = document.querySelector('[data-ng=crout]'); if (e) e.click(); }); }
    await sleep(200);
  }
  ok((await done()) === 'rocket', 'rocket goal done'); console.log('    lines seen: ' + [...seen].join(' | ')); await sleep(1600); await shot('4-win'); await sleep(2500); await same('rocket');
  // the other games, played for real, each pay once
  await ev(() => __felt.call('comp.spin', {})); ok(await until(() => __felt.cp.me.first.done.includes('wheel'), 9000), 'wheel goal done');
  await ev(() => { const x = document.querySelector('.cpclose,[data-c=close],[data-ng=close]'); if (x) x.click(); });
  const skip = await ev(() => { try { return !!document.querySelector('[data-fn=x]'); } catch (e) { return false; } }); console.log('    after wheel: ' + await bar() + ' | skip button ' + skip);
  await until(() => document.querySelector('[data-fn=x]'), 9000); await shot('5-next'); await same('wheel');
  await ev(() => { const x = document.querySelector('[data-fn=x]'); if (x) x.click(); }); await sleep(600); ok(!(await bar()), 'the guide can be skipped');
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})();
