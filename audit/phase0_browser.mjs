// Phase 0 browser probe: opens the LOCAL app at several viewports, records DOM/HUD facts.
// Usage: FELT_AUDIT_TARGET=http://127.0.0.1:3100 node audit/phase0_browser.mjs OUTDIR
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'fs';
const T = process.env.FELT_AUDIT_TARGET || '';
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(T)) { console.error('ABORT: FELT_AUDIT_TARGET must be http://127.0.0.1:* or http://localhost:*'); process.exit(2); }
const OUT = process.argv[2] || 'audit/reports/phase0'; fs.mkdirSync(OUT + '/screens', { recursive: true });
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const VPS = [[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024],[390,844],[360,740]];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ args: GL });
const res = [];
for (const [W, H] of VPS) {
  const phone = W < 800;
  const ctx = await b.newContext(phone ? { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 } : { viewport: { width: W, height: H } });
  const p = await ctx.newPage(); const errs = []; let polls = 0;
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(T); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }).catch(() => errs.push('czLoad never gone'));
  await sleep(2500);
  const gate = await p.evaluate(() => [...document.querySelectorAll('#czSheet,#cmodal > *')].filter(e => e.offsetWidth > 0).map(e => e.id || e.className.toString().slice(0,50)));
  await p.screenshot({ path: `${OUT}/screens/${W}x${H}-gate.png` });
  try { await p.fill('#cName', 'audit' + W + 'x' + H); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); } catch (e) { errs.push('signup form: ' + e.message.split('\n')[0]); }
  await sleep(4000);
  const afterSignup = await p.evaluate(() => [...document.querySelectorAll('#czSheet,#cmodal > *, #modal > *')].filter(e => e.offsetWidth > 0).map(e => (e.id || '') + ' ' + (e.className.toString().slice(0,50))));
  await p.screenshot({ path: `${OUT}/screens/${W}x${H}-after-signup.png` });
  // close up to 4 popups in a row, counting them
  let popups = 0;
  for (let i = 0; i < 4; i++) { const c = await p.$('#cmodal [data-c="close"], #czSheet [data-cz="back"], #czSheet [data-cz="close"]'); if (!c || !(await c.isVisible())) break; popups++; await c.click().catch(() => {}); await sleep(900); }
  await sleep(1500);
  const facts = await p.evaluate(() => {
    const ids = {}; document.querySelectorAll('[id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; });
    const dupIds = Object.entries(ids).filter(([, n]) => n > 1);
    const vis = e => { if (!e) return false; const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 0 && r.height > 0; };
    const modals = [...document.querySelectorAll('#cmodal .modal, #cmodal > *, .czsheet, #modal > *, #grand, #gfx')].filter(vis).map(e => e.id || e.className.toString().slice(0, 60));
    const text = document.body.innerText; const dollars = (text.match(/\$/g) || []).length;
    const top = document.getElementById('czTop'); const topCtrls = top ? [...top.querySelectorAll('button,a,[data-cz]')].filter(vis).length : null;
    const stick = document.querySelector('.czstick'); let hits = null;
    if (stick && vis(stick)) { const r = stick.getBoundingClientRect(); hits = { ok: 0, blockers: [] };
      for (const fx of [0.2, 0.5, 0.8]) for (const fy of [0.2, 0.5, 0.8]) { const el = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (el && (el === stick || stick.contains(el))) hits.ok++; else hits.blockers.push(el ? (el.id || el.className.toString().slice(0, 40)) : 'null'); } }
    const hud = ['.cznotice', '.czhov', '.czfn', '.czmeet', '.cznear', '.czprop', '.czstick', '.czhint'].map(s => { const e = document.querySelector(s); return { s, vis: vis(e), r: e && vis(e) ? e.getBoundingClientRect().toJSON() : null }; });
    const C = window.FELT_CASINO; const npc = C && (C.crowdCount ? C.crowdCount() : (C.crowd != null ? C.crowd : null));
    return { dupIds, modals, dollars, topCtrls, stick: hits, hud, npc, title: document.title };
  });
  await p.screenshot({ path: `${OUT}/screens/${W}x${H}.png` });
  res.push({ vp: `${W}x${H}`, errs, gate, afterSignup, popupsClosed: popups, ...facts });
  await ctx.close();
}
await b.close();
fs.writeFileSync(OUT + '/browser_facts.json', JSON.stringify(res, null, 1));
console.log(JSON.stringify(res.map(r => ({ vp: r.vp, gate: r.gate, afterSignup: r.afterSignup, popups: r.popupsClosed, hud: r.hud.filter(h => h.vis).map(h => h.s + ' ' + JSON.stringify(h.r && [Math.round(h.r.x),Math.round(h.r.y),Math.round(h.r.width),Math.round(h.r.height)])), errs: r.errs.length, dup: r.dupIds, modals: r.modals, dollars: r.dollars, topCtrls: r.topCtrls, stick: r.stick, npc: r.npc })), null, 1));
