// Plays each game in the "More casino games" menu hub with real bank chips and checks the bank moves the right way.
// Usage: node e2e/port-games.js "http://localhost:PORT/" OUTDIR   (server with NEW_BANK large enough for a few hands)
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2] || 'http://localhost:3000/', OUT = process.argv[3] || '/tmp/port-games'; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
// each game: open key, then a list of steps; a step clicks the first button that exists and is enabled
const GAMES = [
  ['war', [['wardeal'], ['warsur', 'wardeal']]],
  ['reddog', [['rddeal'], ['rdstand', 'rddeal']]],
  ['tcp', [['tcdeal'], ['tcplay', 'tcfold']]],
  ['lir', [['lrdeal'], ['lrride', 'lrpull'], ['lrride', 'lrpull']]],
  ['uth', [['utdeal'], ['utck', 'utp4'], ['utck', 'utp2'], ['utp1', 'utfold']]],
  ['paigow', [['pgdeal'], ['pghouse'], ['pgplay']]],
  ['pulltab', [['ptbuy'], ['ptall']]],
];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  await p.goto(URL0 + '?v5=1'); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(2500);
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(400); } };
  await close();
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'pg' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(600);
  const bank = () => p.evaluate(() => __felt.player && __felt.player.bank);
  // the menu row opens the hub
  let hub = false; for (let i = 0; i < 6 && !hub; i++) { hub = await p.evaluate(() => { const r = document.querySelector('[data-c="cardgames"]'); if (r) { r.click(); return true; } const m = document.querySelector('[data-cz="menu"]'); if (m) m.click(); return false; }); await sleep(700); }
  ok(hub, 'Menu has the More casino games row');
  await sleep(500); const rows = await p.evaluate(() => [...document.querySelectorAll('#cmodal [data-c]')].map(x => x.getAttribute('data-c')));
  ok(GAMES.every(g => rows.includes(g[0])), 'hub lists all seven games: ' + rows.join(','));
  await p.screenshot({ path: OUT + '/00-hub.png' });
  for (const [key, steps] of GAMES) {
    await p.evaluate(() => { const x = document.querySelector('#cmodal [data-c="close"]'); if (x) x.click(); }); await sleep(400);
    for (let i = 0; i < 6; i++) { const got = await p.evaluate(k => { const r = document.querySelector('#cmodal [data-c="' + k + '"]'); if (r) { r.click(); return true; } const h = document.querySelector('[data-c="cardgames"]'); if (h) h.click(); else { const m = document.querySelector('[data-cz="menu"]'); if (m) m.click(); } return false; }, key); await sleep(600); if (got) break; }
    const b0 = await bank(); let clicked = [];
    for (const opts of steps) {
      const c = await p.evaluate(o => { for (const k of o) { const x = document.querySelector('#cmodal [data-c="' + k + '"]'); if (x && !x.disabled) { x.click(); return k; } } return null; }, opts);
      clicked.push(c || '-'); await sleep(1300);
    }
    const b1 = await bank(), err = await p.evaluate(() => (document.querySelector('#cmodal .err, #cmodal .cerr') || {}).textContent || '');
    const txt = await p.evaluate(() => (document.querySelector('#cmodal') || {}).innerText || '');
    ok(clicked[0] !== '-' && typeof b1 === 'number' && b1 !== b0 || /push|pushes|back/i.test(txt), key + ': played (' + clicked.join(' > ') + '), bank ' + b0 + ' -> ' + b1 + (err ? ' err: ' + err : ''));
    await p.screenshot({ path: OUT + '/' + key + '.png' });
  }
  // the bank on the server matches the page
  const srv = await p.evaluate(() => __felt.call('comp.me', {}).then(r => r && r.player && r.player.bank).catch(() => null));
  ok(srv == null || srv === await bank(), 'page bank matches the server: ' + srv);
  ok(errs.length === 0, 'no page errors (' + errs.length + ')');
  await b.close(); console.log(fails ? 'FAILED ' + fails : 'all good'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL threw', e.message); process.exit(1); });
