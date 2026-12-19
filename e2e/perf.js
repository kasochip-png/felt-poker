// Frame-rate benchmark for the casino floor: signs up, stands at spawn, then walks, and reports
// fps / frame-time percentiles / draw calls. Software GL (SwiftShader) stands in for a weak Chromebook GPU.
// Usage: node e2e/perf.js URL [lite|full] [cpuThrottle] [viewport WxH]
const { chromium } = require('playwright');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2] || 'http://localhost:3311/', mode = process.argv[3] || 'lite', thr = +(process.argv[4] || 1);
const [VW, VH] = (process.argv[5] || '1366x768').split('x').map(Number);
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: VW, height: VH } })).newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  const t0 = Date.now();
  await p.goto(URL0 + (URL0.includes('?') ? '&' : '?') + (mode === 'lite' ? 'lite' : 'full'));
  await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' });
  const loadMs = Date.now() - t0;
  await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Perf' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }).catch(() => {}); await closeAll(); await sleep(1500); await closeAll();
  if (thr > 1) { const s = await p.context().newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: thr }); }
  const measure = async (ms, key) => {
    await p.evaluate(() => { window.__ft = []; let l = 0; const f = t => { if (l) window.__ft.push(t - l); l = t; if (window.__ftOn) requestAnimationFrame(f); }; window.__ftOn = true; requestAnimationFrame(f); });
    await p.evaluate(() => FELT_CASINO.perf);
    if (key) await p.keyboard.down(key);
    await sleep(ms);
    const cpu = await p.evaluate(() => FELT_CASINO.perf);
    if (key) await p.keyboard.up(key);
    const r = await p.evaluate(() => { window.__ftOn = false; const a = window.__ft.slice(5).sort((x, y) => x - y); const avg = a.reduce((s, x) => s + x, 0) / a.length; const q = k => a[Math.min(a.length - 1, Math.floor(a.length * k))]; return { cpu: 0, frames: a.length, fps: +(1000 / avg).toFixed(1), avg: +avg.toFixed(1), p50: +q(0.5).toFixed(1), p95: +q(0.95).toFixed(1), max: +a[a.length - 1].toFixed(1) }; });
    r.cpu = cpu; return r;
  };
  await sleep(4000); // let adaptive quality settle
  const idle = await measure(5000);
  const walk = await measure(5000, 'w');
  const turn = await measure(4000, 'd');
  const stats = await p.evaluate(() => FELT_CASINO.stats), q = await p.evaluate(() => FELT_CASINO.quality);
  const heap = await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null);
  console.log(JSON.stringify({ mode, thr, vp: VW + 'x' + VH, loadMs, idle, walk, turn, stats, q, heapMB: heap }));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
