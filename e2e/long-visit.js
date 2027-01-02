// A long visit: every place on the map and every 3D piece opened and closed, several laps. Memory, textures, shapes and page parts must level off.
// Usage: node e2e/long-visit.js URL [laps]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const LIST = eval(fs.readFileSync(path.join(__dirname, '../src/casino-ui.js'), 'utf8').match(/var CZ_GO = (\[\[.*?\]\]);/)[1]);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 480, height: 300 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('felt.firstHide', '1'); } catch (e) {} let n = 0; const a = setInterval, c = clearInterval, live = new Set(); window.setInterval = (...x) => { const i = a(...x); live.add(i); return i; }; window.clearInterval = i => { live.delete(i); c(i); }; window.__iv = () => live.size; });
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 300000 }); await p.waitForTimeout(1500);
  const cdp = await p.context().newCDPSession(p), read = async () => { await cdp.send('HeapProfiler.collectGarbage'); const h = await cdp.send('Runtime.getHeapUsage'); return Object.assign({ heapMB: Math.round(h.usedSize / 1e6) }, await p.evaluate(() => { const D = FELT_CASINO._dbg, m = D.R ? D.R.info.memory : D.renderer ? D.renderer.info.memory : {}, pr = (D.R || D.renderer || { info: { programs: [] } }).info.programs; let o = 0; D.scene.traverse(() => o++); return { shapes: m.geometries, textures: m.textures, shaders: pr && pr.length, objects: o, page: document.querySelectorAll('*').length, timers: __iv() }; })); };
  const kinds = await p.evaluate(() => { const g = new Set(); FELT_CASINO._dbg.scene.traverse(o => { const d = o.userData; if (d.kind === 'ng' && d.game) g.add(d.game); }); return [...g]; }); const rows = [await read()]; console.log('start ', JSON.stringify(rows[0]), kinds.length + ' games');
  for (let l = 1; l <= +(process.argv[3] || 4); l++) {
    for (const [k] of LIST) { if (k === 'speedway') continue; await p.evaluate(k => { FELT_CASINO.goTo(k); }, k); await p.waitForTimeout(120); }
    for (const g of kinds) { await p.evaluate(g => { let u; FELT_CASINO._dbg.scene.traverse(o => { const d = o.userData; if (!u && d.kind === 'ng' && d.game === g) u = d; }); __felt.pick(u); }, g); await p.waitForTimeout(350); await p.evaluate(() => { const x = [...document.querySelectorAll('.modal .mx, .modal [data-cp="close"], .modal [data-a="close"]')].find(x => x.offsetParent); if (x) x.click(); }); await p.waitForTimeout(120); }
    rows.push(await read()); console.log('lap ' + l, JSON.stringify(rows[l]), errs.length + ' errors');
  }
  const a = rows[rows.length - 2], z = rows[rows.length - 1], bad = Object.keys(z).filter(k => z[k] > a[k] * 1.03 + 3); console.log(bad.length ? 'FAIL still growing: ' + bad.join(', ') : 'ok   levels off'); if (errs.length) console.log('FAIL', [...new Set(errs)].slice(0, 5)); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
