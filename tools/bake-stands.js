// Works out the best place to stand at every game and shop, and writes src/arrive6.js. Run it after moving pieces around (a piece whose place is not in
// the list still works: the game then looks for a spot itself, which takes up to a quarter of a second). Usage: node tools/bake-stands.js URL, then build again.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 300, height: 180 } })).newPage();
  await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'generateMipmap']) P[k] = function () {}; });
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 80000 });
  const m = await p.evaluate(() => FELT_CASINO.bakeStands()), K = Object.keys(m).sort(); await b.close(); if (K.length < 50) throw new Error('only ' + K.length + ' places found');
  fs.writeFileSync(path.join(__dirname, '../src/arrive6.js'), '// where you land when you travel to a piece, by the place of the piece. Written by tools/bake-stands.js\nconst STANDS6 = {' + K.map(k => JSON.stringify(k) + ':' + JSON.stringify(m[k])).join(',') + '};\n'); console.log(K.length + ' places');
})();
