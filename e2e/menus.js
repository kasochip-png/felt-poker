// node e2e/menus.js URL OUTPREFIX: a picture of every menu and window a new player can open. ONLY="a,b" for some; VW, VH set the size
const { chromium } = require('playwright'); const [, , U, O] = process.argv, W = +(process.env.VW || 1280), H = +(process.env.VH || 720);
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(U, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 400000 }); await p.waitForTimeout(2500);
  const shot = n => p.screenshot({ path: O + n + '.jpg', type: 'jpeg', quality: 82, timeout: 90000 }); await shot('00hud');
  const only = process.env.ONLY && process.env.ONLY.split(','), menu = () => p.evaluate(() => { const c = document.querySelector('.czsheet [data-cz="back"], [data-cz="back"]'); if (c) c.click(); setTimeout(() => document.querySelector('[data-cz="menu"]').click(), 250); });
  await menu(); await p.waitForTimeout(1000); if (!only) await shot('01menu'); let n = 2;
  for (const q of ['cz=wheel', 'cz=earn', 'cz=pass', 'cz=friends', 'cz=go', 'cz=chal', 'c=leaders', 'cz=race', 'c=cardgames', 'cz=cc', 'cz=shop', 'pho=open', 'lv=open', 'cz=theme', 'cz=board', 'cz=limit', 'c=train']) { const [k, v] = q.split('='); if (only && !only.includes(v) && !only.includes(k)) continue;
    await p.reload({ waitUntil: 'commit' }).catch(() => {}); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 400000 }); await p.waitForTimeout(1200); await menu(); await p.waitForTimeout(700);
    await p.evaluate(([k, v]) => { const L = [...document.querySelectorAll('[data-' + k + '="' + v + '"]')]; (L[L.length - 1] || { click() { console.log('none'); } }).click(); }, [k, v]); await p.waitForTimeout(2200); await shot(String(n++).padStart(2, '0') + k + '-' + v); }
  await b.close(); })();
