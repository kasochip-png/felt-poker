// node e2e/panels.js URL OUTPREFIX "plinko keno …": walks to each game, presses its button and takes a picture of the panel. VW, VH set the size
const { chromium } = require('playwright'); const [, , U, O, L] = process.argv, W = +(process.env.VW || 1100), H = +(process.env.VH || 620);
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  const load = async () => { await p.goto(U, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 400000 }); await p.waitForTimeout(1500); }; await load(); let n = 0;
  for (const k of L.trim().split(/\s+/)) { await p.evaluate(k => FELT_CASINO.goTo(k), k); await p.waitForTimeout(1300);
    const near = await p.evaluate(() => { const e = document.querySelector('#czNear.on'); if (!e) return null; const t = e.innerText.replace(/\s+/g, ' '); e.click(); return t; }); if (!near) console.log(k, 'NO BUTTON');
    await p.waitForTimeout(3600); await p.screenshot({ path: O + String(n++).padStart(2, '0') + k + '.jpg', type: 'jpeg', quality: 82, timeout: 90000 });
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); }
    const stuck = await p.evaluate(() => { const c = [...document.querySelectorAll('[data-cz="back"],[data-c="close"]')].find(e => e.getClientRects().length); if (c) c.click(); return !!document.querySelector('#cmodal .modal'); }); await p.waitForTimeout(500); if (stuck && await p.$('#cmodal .modal')) { console.log(k, 'stays open after Escape'); await load(); } }
  await b.close(); })();
