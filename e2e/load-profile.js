// Which functions the loading time goes to, for the two parts that are our own script. Usage: node e2e/load-profile.js URL   (use a build without --minify)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 600 } });
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 }); await c.send('Profiler.start');
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForFunction(() => performance.getEntriesByName('felt: shaders asked for').length, null, { timeout: 60000 });
  const { profile: P } = await c.send('Profiler.stop'), M = await p.evaluate(() => performance.getEntriesByType('mark').map(m => [m.name, m.startTime])); console.log(JSON.stringify(M));
  const by = new Map(P.nodes.map(n => [n.id, n])), par = new Map(); P.nodes.forEach(n => (n.children || []).forEach(k => par.set(k, n.id)));
  const nm = n => n.callFrame.functionName + ':' + (n.callFrame.lineNumber + 1) + (/casino/.test(n.callFrame.url) ? '' : '@' + n.callFrame.url.split('/').pop().slice(0, 9));
  let t = 0; const S = P.samples.map((id, i) => [t += P.timeDeltas[i] / 1000, id, P.timeDeltas[i] / 1000]), at = k => M.find(m => m[0].includes(k))[1];
  for (const [w, a, z] of [['build', 0, at('floor built')], ['merge', at('floor built'), at('floor merged')]]) {
    const self = {}, tot = {}; for (const [q, id, d] of S) { if (q < a || q > z) continue; let n = by.get(id); self[nm(n)] = (self[nm(n)] || 0) + d; const s = new Set(); while (n) { const k = nm(n); if (!s.has(k)) { s.add(k); tot[k] = (tot[k] || 0) + d; } n = by.get(par.get(n.id)); } }
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => Math.round(v) + ' ' + k).join(' | '); console.log('\n== ' + w + '\nSELF ' + top(self, 22) + '\nTOTAL ' + top(tot, 50));
  }
  await b.close();
})();
