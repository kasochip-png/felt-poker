// The graphics card starts over in the middle of a game: the casino must come back looking the same. node e2e/lost.js "URL?open=0&full" OUT [place]
const { chromium } = require('playwright'), fs = require('fs'); const [, , URL, OUT = '/tmp/lost', PLACE = ''] = process.argv; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 480, height: 300 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/error|lights|WebGL/i.test(m.text()) && !/GPU stall|Failed to load|Driver Message|Context (Lost|Restored)|does not belong/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  p.setDefaultTimeout(240000); await p.goto(URL); await p.waitForFunction(() => window.FELT_CASINO && FELT_CASINO.warm6 === false, null, { polling: 500 });
  await p.waitForTimeout(9000); if (PLACE) { await p.evaluate(x => FELT_CASINO.goTo(x), PLACE); await p.waitForTimeout(12000); }
  const shot = async n => { const buf = await p.screenshot({ path: `${OUT}/${n}.png`, timeout: 200000 }); return p.evaluate(async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = 48; c.height = 30; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 48, 30); const x = g.getImageData(0, 0, 48, 30).data; let s = 0; for (let k = 0; k < x.length; k += 4) s += x[k] + x[k + 1] + x[k + 2]; return +(s / 1440 / 3).toFixed(1); }, buf.toString('base64')); };
  const a = await shot('before'); await p.evaluate(() => FELT_CASINO.lose6()); await p.waitForTimeout(700); const m = await p.evaluate(() => !!document.getElementById('lost6'));
  await p.waitForFunction(() => FELT_CASINO.lost6.on === 0 && !document.getElementById('lost6'), null, { polling: 500 }); await p.waitForTimeout(6000); const c = await shot('after'), ms = await p.evaluate(() => FELT_CASINO.lost6.ms);
  const ok = m && Math.abs(a - c) < Math.max(4, a * 0.08) && !errs.length; console.log(ok ? 'GOOD' : 'BAD', { before: a, after: c, note: m, ms, errs: errs.slice(0, 5) }); await b.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('BAD', e.message); process.exit(1); });
