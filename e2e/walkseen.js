// Your character must stay on screen while you walk (the draw batching once hid it for a few seconds). Usage: node e2e/walkseen.js URL
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1408, height: 760 } })).newPage(); await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(4000); let bad = 0, n = 0;
  const seen = () => p.evaluate(() => { const D = FELT_CASINO._dbg, q = FELT_CASINO.pos; let v = 0, all = 0, joined = 0; D.scene.traverse(o => { if (o.userData && o.userData.rig && Math.hypot(o.position.x - q.x, o.position.z - q.z) < 0.5) o.traverse(m => { if (m.isMesh) { all++; if (m.visible && m.layers.mask & 1) { v++; if (m.userData.batch6) joined++; } } }); }); return [joined ? all : v, all, q.z];   // joined: the pieces are drawn as a few combined ones });
  for (const k of ['w', 's', 'w']) { await p.keyboard.down(k); for (let i = 0; i < 14; i++) { await p.waitForTimeout(350); const [v, all] = await seen(); n++; if (v < all * 0.4 || !all) { bad++; console.log('hidden while walking: ' + v + ' of ' + all); } } await p.keyboard.up(k); await p.waitForTimeout(600); }
  console.log((bad ? 'FAIL ' : 'ok   ') + 'character visible in ' + (n - bad) + ' of ' + n + ' looks'); await b.close(); process.exit(bad ? 1 : 0);
})();
