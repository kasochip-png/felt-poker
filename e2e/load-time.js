// Where the loading time goes. Usage: node e2e/load-time.js URL   (LITE machines without a graphics chip are much slower than a real one: compare runs, not seconds)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 600 } });
  await p.addInitScript(() => {
    const T = window.__lt = [], add = m => { if (!T.some(x => x[1] === m)) T.push([Math.round(performance.now()), m]); };
    const go = () => { const C = window.FELT_CASINO, L = document.getElementById('czLoad'); if (L) add('loading screen up'); if (C) { add('casino.js ready'); if (C.settled) add('calm'); } if (window.__felt && __felt.player) add('player known'); if (L && L.classList.contains('gone')) return add('gone'); setTimeout(go, 15); }; go();
  });
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 120000 }); await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ t: __lt.concat(performance.getEntriesByType('mark').map(m => [Math.round(m.startTime), m.name])).sort((a, b) => a[0] - b[0]), f: performance.getEntriesByType('resource').map(e => [Math.round(e.startTime), Math.round(e.responseEnd), Math.round(e.decodedBodySize / 1024) + 'KB', e.name.split('/').slice(-2).join('/')]), long: performance.getEntriesByType('longtask').length }));
  console.log(r.t.map(x => x.join(' ')).join('\n')); if (process.argv[3]) console.log(r.f.map(x => x.join(' ')).join('\n')); await b.close();
})();
