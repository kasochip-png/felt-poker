// A slow computer: the first two sign-in answers never come. The visitor must still get in, and in the demo must never see a sign-in form.
// node e2e/slow-start.js URL
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 900, height: 560 } })).newPage(); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
  await p.addInitScript(() => { let N, n = 0; Object.defineProperty(window, 'FELT_NET', { configurable: true, get: () => N, set: v => { N = v; const c = v.call; v.call = function (ev, a) { if (ev === 'comp.auth' && n++ < 2) return new Promise((_, r) => setTimeout(() => { const e = new Error('timeout'); e.code = 'unavailable'; r(e); }, 2500)); return c.call(v, ev, a); }; window.__n = () => n; } }); });
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 });
  let form = 0, inn = 0; for (let i = 0; i < 40 && !inn; i++) { await p.waitForTimeout(400); const r = await p.evaluate(i => { if (i === 2) { let u; FELT_CASINO._dbg.scene.traverse(o => { const d = o.userData; if (!u && d.game === 'poker' && d.kind) u = d; }); __felt.pick(u); } return [/Who.s playing/.test(document.body.innerText), !!(window.__felt.cp && __felt.cp.me)]; }, i); if (r[0]) form++; if (r[1]) inn = i + 1; }
  ok(!form, 'no sign-in form'); ok(inn, 'the guest gets in after ' + await p.evaluate(() => __n()) + ' tries'); await b.close(); process.exit(bad ? 1 : 0);
})();
