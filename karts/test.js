// Plays the page: menu, a bot race with the test autopilot, last to first, time trial. Usage: node karts/test.js [OUTDIR]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.join(__dirname, 'dist'), out = process.argv[2] || '/tmp/karts'; fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript' }; const srv = http.createServer((q, r) => { let f = path.join(D, q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(), errs = [], gone = [];
  p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.status() >= 400 && /127|localhost/.test(r.url())) gone.push(r.url()); });
  const t0 = Date.now(); await p.goto('http://localhost:' + srv.address().port + '/?lite=1'); await p.waitForSelector('#ktUI h2'); console.log('menu after ' + (Date.now() - t0) + ' ms'); await p.waitForTimeout(1500);
  const txt = await p.evaluate(() => document.body.innerText); ok(!/casino|chip|wager|friend|sign in/i.test(txt), 'menu has no casino words'); await p.screenshot({ path: out + '/menu.jpg', type: 'jpeg' });
  const st = () => p.evaluate(() => ({ h: FELT_KART.hud, v: KTS.view }));
  await p.click('[data-a="last"]'); await p.waitForTimeout(2500); let s = await st(); ok(s.v === 'drive' && s.h.pos === 20 && s.h.of === 20, 'last to first: starts P' + s.h.pos + ' of ' + s.h.of);
  await p.evaluate(() => { FELT_KART.auto = 1; }); await p.waitForTimeout(9000); await p.screenshot({ path: out + '/last.jpg', type: 'jpeg' }); s = await st(); ok(s.h.v > 3, 'driving at ' + s.h.v.toFixed(1) + ' m/s');
  await p.click('[data-h="quit"]'); await p.waitForSelector('[data-a="v:bots"]');
  await p.click('[data-a="v:bots"]'); await p.click('[data-f="laps"][data-v="1"]'); ok(!/chip|prize/i.test(await p.evaluate(() => document.body.innerText)), 'bot menu has no prizes'); await p.click('[data-a="bots"]'); await p.waitForTimeout(800); await p.evaluate(() => { FELT_KART.auto = 1; });
  await p.waitForFunction(() => KTS.view === 'results', null, { timeout: 90000, polling: 500 }).catch(() => {}); s = await st(); const res = await p.evaluate(() => document.getElementById('ktUI').innerText); ok(s.v === 'results' && /You/.test(res), 'race finishes with results'); console.log(res.replace(/\s+/g, ' ').slice(0, 300)); await p.screenshot({ path: out + '/results.jpg', type: 'jpeg' });
  ok(!/chip|casino|prize/i.test(res), 'results have no chips');
  await p.click('[data-a="v:home"]'); await p.click('[data-a="tt"]'); await p.waitForTimeout(1500); s = await st(); ok(s.h && s.h.tt, 'time trial starts'); ok(await p.evaluate(() => JSON.parse(localStorage['speedway.me']).best > 0), 'best lap is kept');
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); ok(!gone.length, 'no missing files ' + gone.slice(0, 5).join(' ')); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
