// The doorways to our other games, in the build for our own links.  node e2e/doors.js URL [W H] [OUT] [rarefy|sunlap]   (LINKS=1 PLAYER=1 build). Nothing outside is opened: the address is caught and read.
const { chromium } = require('playwright'), [, , U, W = 800, H = 600, OUT = '/tmp', GAMES = 'rarefy,sunlap'] = process.argv;
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +W, height: +H } }); let p, hi, bad = 0, went = ''; const ok = (v, s) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + s); };
  await c.route(/onrender\.com/, r => { went = r.request().url(); return r.fulfill({ status: 200, contentType: 'text/html', body: 'there' }); });
  await c.addInitScript(() => localStorage.setItem('felt.firstHide', '1'));
  const load = async q => { went = ''; if (p) await p.close(); p = await c.newPage(); p.on('pageerror', e => ok(false, 'page error ' + e.message.slice(0, 120))); await p.goto(U + q, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' }); if (q.includes('rarefy')) hi = p.waitForFunction(() => /Welcome from Rarefy/.test(document.body.innerText), null, { timeout: 8000, polling: 50 }).then(() => 1, () => 0); await p.waitForTimeout(1200); }, seen = () => hi, left = async () => { for (let i = 0; i < 30 && !went; i++) await p.waitForTimeout(200); return went; };
  for (const g of GAMES.split(',')) {
    await load('?open=0&from=' + g); if (g === 'rarefy') { ok(await seen(), 'coming from Rarefy says welcome'); }
    ok(await p.evaluate(g => FELT_CASINO.goTo(g), g), g + ': Map brings you to the door'); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + '/door-' + g + '.jpg', type: 'jpeg' });
    const near = await p.evaluate(() => { const e = document.querySelector('#czNear.on'); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ') : ''; }); ok(near, g + ': the button shows "' + near + '"'); await p.evaluate(() => document.querySelector('#czNear.on').click()); ok((await left()).includes('play' + g + '.onrender.com/play/?from=felt'), g + ': the door leads to ' + went);
  }
  for (const g of GAMES.split(',')) { await load('?open=0'); await p.evaluate(() => document.querySelector('[data-cz="menu"]').click()); await p.waitForTimeout(700); const r = await p.$('[data-cz="portal"][data-k="' + g + '"]'); ok(r, 'menu has ' + g); if (!r) continue; await r.scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/door-menu.jpg', type: 'jpeg' }); await r.click(); ok((await left()).includes('play' + g), 'menu leads to ' + g); }
  console.log(bad ? bad + ' FAILED' : 'ALL GOOD'); await b.close(); process.exit(bad ? 1 : 0);
})();
