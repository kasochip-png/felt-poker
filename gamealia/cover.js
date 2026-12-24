// The store pictures: node gamealia/cover.js URL OUTDIR   (serve gamealia/dist first; about 2 minutes without a graphics card)
const { chromium } = require('playwright');
(async () => {
  const [, , URL0, OUT] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage(); p.setDefaultTimeout(150000);
  await p.goto(URL0, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached' });
  await p.addStyleTag({ content: 'body>*:not(#app),#cz>*:not(#czc):not(#cover){display:none!important} #cover{position:absolute;inset:0;z-index:99;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:5%;background:linear-gradient(transparent 45%,#06090fd9);color:#f5d68a;font-family:Cinzel,serif;font-weight:700;text-shadow:0 4px 24px #000}#cover b{font-size:22vh;line-height:1;letter-spacing:.12em;margin-right:-.12em}#cover i{font:700 5.2vh Inter,sans-serif;color:#fff;margin-top:1.5vh}' });
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 'cover'; d.innerHTML = '<b>FELT</b><i>Free 3D casino</i>'; document.getElementById('cz').appendChild(d); });
  for (const [n, w, h, v] of [['cover', 1200, 630, [[0, 4.2, 115], [0, 10, 60], 70]], ['square', 800, 800, [[0, 4.2, 108], [0, 12, 60], 74]]]) {
    await p.setViewportSize({ width: w, height: h }); await p.evaluate(v => FELT_CASINO.debugCam(v[0], v[1], v[2]), v); await p.waitForTimeout(9000);
    await p.screenshot({ path: OUT + '/' + n + '.jpg', type: 'jpeg', quality: 90 });
  }
  await b.close();
})();
