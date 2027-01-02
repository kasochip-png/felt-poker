// Photographs the four floors from above for the map and writes public/img/map1.jpg to map4.jpg. Run it after pieces on a floor move. Usage: node tools/bake-map.js URL, then build again.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 400, height: 260 } })).newPage();
  await p.goto(process.argv[2] + '?full&open=0', { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 200000 }); await p.waitForTimeout(6000);
  for (let l = 0; l < 4; l++) {
    const u = await p.evaluate(l => FELT_CASINO.mapBake(l).toDataURL('image/jpeg', 0.74), l); if (u.length < 20000) throw new Error('picture ' + (l + 1) + ' is empty');
    fs.writeFileSync(path.join(__dirname, '../public/img/map' + (l + 1) + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); console.log(l + 1, (u.length * 0.75 / 1024 | 0) + ' KB');
  }
  await b.close();
})();
