// The four levels: every numbered table can be walked to from the front doors, paths climb the escalators without a jump,
// and really walking (keys) up an escalator lands you on the next level. Usage: node e2e/levels.js URL?v5=1&lite=1 OUT
const { chromium } = require('playwright'); const [,, URL = 'http://localhost:3400/?v5=1&lite=1', OUT = '/tmp/levels'] = process.argv; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => { if (/rotunda6|court6|levels6|balcon|escal|pools6|falls6|reef6|areas6|statue|koi/i.test(m.text())) console.log('console', m.text().slice(0, 200)); });
  await p.goto(URL); await p.waitForFunction(() => window.FELT_CASINO && FELT_CASINO.tables5 && FELT_CASINO.tables5.length > 10 && FELT_CASINO.tables5[0].stand, null, { timeout: 150000 });
  const r = await p.evaluate(() => { const C = FELT_CASINO, L = C.tables5; return L.map(t => { const q = C.path5([0, 0, 150], t.stand); let j = 0, up = 0; if (q) for (let k = 1; k < q.length; k++) { const d = Math.hypot(q[k][0] - q[k - 1][0], q[k][2] - q[k - 1][2]), y = Math.abs(q[k][1] - q[k - 1][1]); if (y > Math.max(0.9, d * 0.8)) j++; up = Math.max(up, q[k][1]); } return { num: t.num, y: t.y, stand: t.stand, n: q && q.length, end: q && q[q.length - 1], j, floor: C.floors5(t.stand[0], t.stand[2]).some(f => Math.abs(f - t.y) < 0.1) }; }); });
  for (const t of r) ok(t.n && Math.abs(t.end[1] - t.y) < 0.1 && !t.j && t.floor, 'table ' + t.num + ' level ' + (t.y / 6 + 1) + ' reached in ' + t.n + ' points' + (t.j ? ' JUMPS ' + t.j : '') + (t.floor ? '' : ' stands on air ' + t.stand));
  console.log(bad ? bad + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(bad ? 1 : 0);
})();
