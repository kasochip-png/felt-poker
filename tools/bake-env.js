// Photographs the room for the reflections in gold and glass and writes src/env6.js. Run it after the hall changes a lot. Usage: node tools/bake-env.js URL [picture.jpg], then build again.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 400, height: 260 } })).newPage();
  await p.goto(process.argv[2] + '?full', { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 200000 });
  const u = await p.evaluate(() => {
    const D = FELT_CASINO._dbg, n = 256, rt = D.envShoot(n), c = document.createElement('canvas'); c.width = n * 6; c.height = n; const g = c.getContext('2d'), h = D.THREE.DataUtils.fromHalfFloat, to = v => { v = Math.max(0, h(v)); return Math.round(255 * Math.pow(v / (1 + v), 1 / 2.2)); };
    for (let f = 0; f < 6; f++) { const d = new Uint16Array(n * n * 4), im = g.createImageData(n, n); D.R.readRenderTargetPixels(rt, 0, 0, n, n, d, f); for (let i = 0; i < n * n; i++) { for (let k = 0; k < 3; k++) im.data[i * 4 + k] = to(d[i * 4 + k]); im.data[i * 4 + 3] = 255; } g.putImageData(im, f * n, 0); }
    return c.toDataURL('image/jpeg', 0.9);
  });
  await b.close(); if (u.length < 20000) throw new Error('the picture is empty'); if (process.argv[3]) fs.writeFileSync(process.argv[3], Buffer.from(u.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(__dirname, '../src/env6.js'), '// The room as gold and glass see it: six views from the middle of the hall, side by side. Written by tools/bake-env.js\nconst ENV6_IMG = \'' + u + '\';\n'); console.log((u.length / 1024 | 0) + ' KB');
})();
