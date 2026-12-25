// Where a frame's script time goes once the floor is up: node e2e/frame-profile.js URL [stop ...]. Build with NOSHRINK=1 for readable names. Walks a little at each stop. Milliseconds are this machine's, so compare shares, not totals.
const { chromium } = require('playwright'); const sl = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [, , url, ...stops] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 660, height: 690 } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { const R = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => setTimeout(() => R(f), window.__gap || 0); });
  await p.goto(url, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 300000 }); await p.evaluate(() => { window.__gap = 120; }); await sl(9000);
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 250 });
  for (const s of stops.length ? stops : ['']) {
    if (s) await p.evaluate(k => FELT_CASINO.goTo(k), s); await sl(4000);
    const f0 = await p.evaluate(() => FELT_CASINO._dbg.R.info.render.frame); await c.send('Profiler.start'); await p.keyboard.down('KeyD'); await sl(10000); await p.keyboard.up('KeyD'); const { profile } = await c.send('Profiler.stop');
    const [frames, calls, tris, q] = await p.evaluate(() => { const D = FELT_CASINO._dbg, r = D.R.info.render; return [r.frame, r.calls, r.triangles, [D.Q.step, D.Q.near, D.Q.fx, D.Q.bloom, D.Q.dpr]]; }), n = frames - f0;
    const N = new Map(profile.nodes.map(x => [x.id, x])), self = {}, tot = {}, dt = new Map(); profile.samples.forEach((id, i) => dt.set(id, (dt.get(id) || 0) + profile.timeDeltas[i] / 1000));
    const nm = x => x.callFrame.functionName + ':' + x.callFrame.lineNumber + (x.callFrame.url.includes('three') ? '@3' : '');
    const go = (x, up) => { const k = nm(x), t = dt.get(x.id) || 0; self[k] = (self[k] || 0) + t; const u = up.includes(k) ? up : up.concat(k); for (const y of u) tot[y] = (tot[y] || 0) + t; for (const i of x.children || []) go(N.get(i), u); }; go(profile.nodes[0], []);
    const top = o => Object.entries(o).filter(([k]) => !/idle|root|program/.test(k)).sort((a, z) => z[1] - a[1]).slice(0, 45).map(([k, v]) => (v / n).toFixed(2) + ' ' + k).join(' | ');
    console.log('\n== ' + (s || 'start'), 'renders', n, 'calls', calls, 'tris', tris, 'quality', q.join()); console.log('SELF ' + top(self)); console.log('TOTAL ' + top(tot));
  }
  await b.close();
})();
