// Is anything missing that should be seen? At each stop the same moment is drawn twice, with and without src/unseen6.js, and the two pictures are compared.
// node e2e/unseen.js URL OUT [stop ...]. Prints how many pieces were drawn each way and the share of dots that differ.
const { chromium } = require('playwright'); const sl = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [, , url, out, ...stops] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 657, height: 694 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 }); Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 }); });
  await p.goto(url, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 300000 }); require('fs').mkdirSync(out, { recursive: true });
  for (const s of ['', ...stops]) {
    if (s) await p.evaluate(k => FELT_CASINO.goTo(k), s); await sl(2500);
    const r = await p.evaluate(async () => {
      const D = FELT_CASINO._dbg, R = D.R, U = D.UN6, F = D.film, f = F.render; for (let i = 0; i < 20; i++) await new Promise(r => requestAnimationFrame(r)); const res = {};
      await new Promise(done => { F.render = function () { const g = R.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, shot = off => { U.off = off; f.call(F); const a = new Uint8Array(w * h * 4); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
        const n0 = R.info.render.calls, A = shot(false), c1 = R.info.render.calls, B = shot(true), c2 = R.info.render.calls; U.off = false; F.render = f; let d = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) d++; void n0;
        res.drawn = [c1, c2]; res.differ = +(d / (w * h) * 100).toFixed(3); done(); }; });
      return res; });
    console.log((s || 'start').padEnd(10), JSON.stringify(r)); await p.screenshot({ path: out + '/' + (s || 'start') + '.png' });
  }
  await b.close();
})();
