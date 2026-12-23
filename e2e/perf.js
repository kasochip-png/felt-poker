// What the 3D casino costs to draw, from fixed spots: node e2e/perf.js URL [WxH]. Counts, not frame rates (this runs on a software renderer).
const { chromium } = require('playwright'); const sl = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [, , url, size = '1440x800'] = process.argv, [w, h] = size.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.addInitScript(() => { const R = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => setTimeout(() => R(f), window.__gap || 60); });
  await p.goto(url, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 300000 }); for (let i = 0; i < 40 && !(await p.evaluate(() => { const B = FELT_CASINO._dbg.BT6; return !B || (B.ready && !B.queue.length); })); i++) await sl(500);
  await sl(1500); console.log('batch', JSON.stringify(await p.evaluate(() => { const B = FELT_CASINO._dbg.BT6; return B && Object.assign({ stillQueued: B.queue.length }, B.stats); })));
  if (process.argv[4]) await p.screenshot({ path: process.argv[4], type: 'jpeg', quality: 90 });
  console.log(JSON.stringify(await p.evaluate(() => {
    const D = FELT_CASINO._dbg, R = D.R, out = {}, specks = c => { if (!D.BT6) return; D.cam.position.copy(c.position); D.cam.quaternion.copy(c.quaternion); D.cam.updateMatrixWorld(true); if (D.BT6.fineLook) for (let i = 0; i < 3; i++) D.BT6.fineLook(false); for (let i = 0; i < 45; i++) D.BT6.specks(); }; window.__gap = 1e8;
    let lights = {}, meshes = 0, tr = 0, mats = new Set(), tex = new Set(); D.scene.traverse(o => { if (o.isLight) { const k = o.type + (o.castShadow ? '+shadow' : ''); lights[k] = (lights[k] || 0) + (o.visible ? 1 : 0); } if (o.isMesh) { meshes++; if (o.material && o.material.transparent) tr++; [].concat(o.material).forEach(m => { mats.add(m); for (const k in m) if (m[k] && m[k].isTexture) tex.add(m[k]); }); } });
    const px = [...tex].reduce((a, t) => a + ((t.image && t.image.width * t.image.height) || 0), 0);
    out.scene = { lights, meshes, transparent: tr, materials: mats.size, textures: tex.size, texMpx: +(px / 1e6).toFixed(1), programs: R.info.programs.length, pixelRatio: R.getPixelRatio(), shadows: R.shadowMap.enabled, shadowAuto: R.shadowMap.autoUpdate };
    const base = D.cam.clone(), spots = { spawn: null, hall: [[0, 3.4, 60], [0, 3, 0]], center: [[14, 3, 20], [0, 5, -10]], level3: [[0, 15, 34], [0, 8, -10]] };
    for (const k in spots) { const c = base.clone(); if (spots[k]) { c.position.set(...spots[k][0]); c.lookAt(...spots[k][1]); } c.updateMatrixWorld(true); specks(c); R.shadowMap.needsUpdate = false; R.info.autoReset = false; R.info.reset(); const t0 = performance.now(); R.render(D.scene, c); out[k] = { calls: R.info.render.calls, tris: R.info.render.triangles, jsMs: Math.round(performance.now() - t0) }; }
    return out; }), null, 1));
  await b.close();
})();
