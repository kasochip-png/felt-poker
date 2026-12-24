// Which functions the loading time goes to, for the two parts that are our own script. Usage: node e2e/load-profile.js URL   (build with NOSHRINK=1 to see real names)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1000, height: 600 } });
  p.on('pageerror', e => console.log('PAGE ERROR', (e.stack || e.message).slice(0, 400))); p.on('console', m => m.type() === 'error' && console.log('ERROR', m.text().slice(0, 400)));
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 }); await c.send('Profiler.start');
  if (process.env.NAVCHK) { await p.addInitScript(() => { window.__navchk = 1; }); p.on('console', m => /NAVCHK/.test(m.text()) && console.log(m.text())); }
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForFunction(() => performance.getEntriesByName('felt: shaders asked for').length, null, { timeout: 60000 });
  const { profile: P } = await c.send('Profiler.stop'), M = await p.evaluate(() => performance.getEntriesByType('mark').map(m => [m.name, m.startTime])); console.log(JSON.stringify(M));
  const by = new Map(P.nodes.map(n => [n.id, n])), par = new Map(); P.nodes.forEach(n => (n.children || []).forEach(k => par.set(k, n.id)));
  const nm = n => n.callFrame.functionName + ':' + (n.callFrame.lineNumber + 1) + (/casino/.test(n.callFrame.url) ? '' : '@' + n.callFrame.url.split('/').pop().slice(0, 9));
  let t = 0; const S = P.samples.map((id, i) => [t += P.timeDeltas[i] / 1000, id, P.timeDeltas[i] / 1000]), at = k => M.find(m => m[0].includes(k))[1];
  for (const [w, a, z] of [['build', 0, at('floor built')], ['merge', at('floor built'), at('floor merged')]]) {
    const self = {}, tot = {}; for (const [q, id, d] of S) { if (q < a || q > z) continue; let n = by.get(id); self[nm(n)] = (self[nm(n)] || 0) + d; const s = new Set(); while (n) { const k = nm(n); if (!s.has(k)) { s.add(k); tot[k] = (tot[k] || 0) + d; } n = by.get(par.get(n.id)); } }
    const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => Math.round(v) + ' ' + k).join(' | '); console.log('\n== ' + w + '\nSELF ' + top(self, 22) + '\nTOTAL ' + top(tot, 50));
  }
  if (process.argv[3]) { const ln = {}; for (const n of P.nodes) if (/casino/.test(n.callFrame.url)) for (const q of n.positionTicks || []) ln[q.line] = (ln[q.line] || 0) + q.ticks; console.log('\n== hottest lines (ms, about)\n' + Object.entries(ln).sort((a, b) => b[1] - a[1]).slice(0, +process.argv[3]).map(x => x[1] + ' line ' + x[0]).join(' | ')); }
  { const a = at('floor built'); let last = '', z0 = 0; const out = []; for (const [q, id] of S) { if (q < a || q > a + 2500) continue; const st = []; let n = by.get(id); while (n) { st.unshift(n.callFrame.functionName || ':' + (n.callFrame.lineNumber + 1)); n = by.get(par.get(n.id)); } const k = st.slice(1, 4).join('>'); if (k !== last) { if (q - z0 > 15 && last) out.push(Math.round(z0) + ' +' + Math.round(q - z0) + ' ' + last); last = k; z0 = q; } } console.log('\n== the 2.5 s after the floor was built\n' + out.join('\n')); }
  console.log('\n== nothing running for over 60 ms\n' + (() => { const g = []; let a = null, z = 0; for (const [q, id] of S) { if (by.get(id).callFrame.functionName === '(idle)') { if (a === null) a = z; } else { if (a !== null && z - a > 60) g.push(Math.round(a) + '-' + Math.round(z)); a = null; } z = q; } return g.join(' '); })());
  await b.close();
})();
