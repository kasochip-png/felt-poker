// Boutique extras: Featured shelf (weekly sale + limited drop), outfits, Surprise me, titles, gifting to a friend, wish list.
// Usage: node e2e/boutique.js "URL?v5=1" OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-boutique'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
async function player(b, name, errs) {
  const p = await (await b.newContext({ viewport: { width: 1180, height: 720 } })).newPage();
  p.on('pageerror', e => { errs.push(name + ': ' + e.message); console.log('PAGEERROR', name, e.message); });
  await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(800);
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
  await close(); await sleep(1200);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); { const g = await p.waitForSelector('[data-grand="go"]', { timeout: 5000 }).catch(() => null); if (g) { await g.click().catch(() => {}); await sleep(700); } await close(); } await sleep(1000);
  await p.evaluate(() => __felt.call('test.grant', { chips: 2000000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r))).catch(() => {}); await sleep(800);   // new players start small now: server needs FAIRPLAY_TEST=1
  return p;
}
const me = p => p.evaluate(() => __felt.cp.me);
(async () => {
  const b = await chromium.launch({ args: GL }); const errs = [], tag = Math.floor(Math.random() * 900 + 100);
  const A = await player(b, 'Cleo' + tag, errs), B = await player(b, 'Dex' + tag, errs);
  // Featured shelf opens first
  await A.click('[data-cz="shop"]'); await sleep(1500); await A.screenshot({ path: OUT + '/01-featured.png' });
  const wk = await A.evaluate(() => FELT_SHOP.weekly());
  ok((await A.$$('.czitems [data-czi]')).length === 6, 'Featured shows 5 sale looks + 1 limited drop');
  ok((await A.$$('.czsale')).length >= 1 && !!(await A.$('.czdrop')), 'sale and limited badges');
  // buy the cheapest sale item at its discount
  const cheap = await A.evaluate(w => w.sale.map(id => FELT_SHOP.BY[id]).filter(it => FELT_SHOP.priceOf(it) <= 10000).sort((x, y) => x.price - y.price)[0], wk);
  if (cheap) {
    const b0 = (await me(A)).player.bank, pr = await A.evaluate(id => FELT_SHOP.priceOf(FELT_SHOP.BY[id]), cheap.id);
    await A.click('[data-czi="' + cheap.id + '"]'); await sleep(300); await A.click('[data-cz="buy"]'); await sleep(1500);
    ok((await me(A)).player.bank === b0 - pr && pr < cheap.price, 'bought ' + cheap.name + ' at the sale price ' + pr + ' (was ' + cheap.price + ')');
  } else console.log('no sale item under 10k this week; skipped sale buy');
  // drop not on the shelf can't be bought
  const other = await A.evaluate(w => FELT_SHOP.ITEMS.find(it => it.drop && it.id !== w.drop), wk);
  if (other) { const r = await A.evaluate(id => __feltFun.call('comp.buy', { id }).then(() => 'bought').catch(e => e.message), other.id); ok(/isn’t on the shelf/.test(r), 'off-week drop refused: ' + r); }
  // outfits + surprise me
  await A.click('[data-czs="mine"]'); await sleep(400); await A.screenshot({ path: OUT + '/02-mine.png' });
  const look0 = (await me(A)).look;
  await A.click('[data-fun="osave"][data-i="0"]'); await sleep(1200);
  ok(((await me(A)).outfits || [])[0] && JSON.stringify((await me(A)).outfits[0].look) === JSON.stringify(look0), 'outfit 1 saved');
  await A.evaluate(() => __feltFun.call('comp.equip', { look: { body: 'b_coral' } })); await sleep(300);
  ok(!!(await A.$('[data-fun="owear"][data-i="0"]')), 'outfit 1 button shows');
  await A.click('[data-fun="owear"][data-i="0"]'); await sleep(1200);
  ok(JSON.stringify((await me(A)).look) === JSON.stringify(look0), 'wearing outfit 1 brings the look back');
  // titles
  ok(((await me(A)).titles || []).includes('rookie'), 'Rookie title unlocked from the start');
  await A.click('[data-fun="title"][data-t="rookie"]'); await sleep(1200); ok((await me(A)).title === 'rookie', 'title equipped');
  const bad = await A.evaluate(() => __feltFun.call('comp.style', { act: 'title', title: 'grinder' }).then(() => 'ok').catch(e => e.message)); ok(/haven’t earned/.test(bad), 'unearned title refused');
  await A.screenshot({ path: OUT + '/03-titles.png' });
  // gifting to a friend
  await A.evaluate(n => __feltFun.call('comp.friend', { act: 'add', name: n }), 'Dex' + tag); await sleep(800);
  const reqId = await B.evaluate(() => __feltFun.call('comp.friends').then(r => r.requests[0] && r.requests[0].id)); await B.evaluate(id => __feltFun.call('comp.friend', { act: 'accept', id }), reqId); await sleep(800);
  await A.click('#czSheet [data-cz="back"]').catch(() => {}); await sleep(800); await A.click('[data-cz="shop"]'); await sleep(1600);
  await A.click('[data-czs="hat"]'); await sleep(300); await A.click('[data-czi="h_cap"]'); await sleep(300);
  ok(!!(await A.$('[data-fun="giftpick"]')), 'Gift button next to Buy'); await A.click('[data-fun="giftpick"]'); await sleep(300);
  await A.screenshot({ path: OUT + '/04-gift-pick.png' });
  await A.click('[data-fun="giftto"]'); await sleep(1800);
  ok(((await me(B)).owned || []).includes('h_cap'), 'friend received the gifted ball cap');
  // wish list star
  await A.click('[data-czi="h_crown"]'); await sleep(300); await A.click('[data-fun="wish"]'); await sleep(400);
  ok(!!(await A.$('.czit.wish[data-czi="h_crown"]')), 'crown starred on the wish list');
  // celebrations: buy the dance, press V, the other player sees it
  await A.click('#czSheet [data-cz="back"]').catch(() => {}); await sleep(600);
  const rb = await A.evaluate(() => __feltFun.call('comp.buy', { id: 'c_dance' }).then(r => r.look.cele).catch(e => e.message)); ok(rb === 'c_dance', 'bought and wearing the victory dance: ' + rb);
  await A.evaluate(() => __felt.cp.me && __feltFun.call('comp.me').then(r => { __felt.cp.me = r; })).catch(() => {}); await A.evaluate(() => FELT_CASINO.setMe(__felt.cp.me.look, 'Cleo'));
  const pa = await A.evaluate(() => FELT_CASINO.pos); await B.evaluate(([x, z]) => FELT_CASINO.teleport(x, z), [pa.x + 2.2, pa.z]); await A.evaluate(() => FELT_CASINO.teleport(FELT_CASINO.pos.x + 0.01, FELT_CASINO.pos.z)); await sleep(2500);
  await A.keyboard.press('v');
  ok(await B.waitForFunction(() => FELT_CASINO.funInfo.pfx > 0, null, { timeout: 4000 }).then(() => true).catch(() => false), 'B sees A celebrate');
  // expressions and suits render (close-up shots for review)
  await A.addStyleTag({ content: '#cmodal,#czSheet,.czsheet,#czNotice,.czt{display:none!important}' });
  const sets = [['ex_cool', 's_tux'], ['ex_hyped', 's_hoodie'], ['ex_sleepy', 's_robe'], ['ex_wink', 's_letter'], ['ex_stars', 's_puffer'], ['ex_grumpy', 's_gold']];
  for (let i = 0; i < sets.length; i++) { await A.evaluate(([e, su]) => { FELT_CASINO.setMe({ body: 'b_sky', expr: e, suit: su }, 'Cleo'); const q = FELT_CASINO.pos; FELT_CASINO.debugCam([q.x, 1.5, q.z + 3.2], [q.x, 1.0, q.z], 45); }, sets[i]); await sleep(500); await A.screenshot({ path: OUT + '/10-look-' + i + '.png', clip: { x: 390, y: 140, width: 400, height: 460 } }); }
  for (const c of ['c_flip', 'c_mic', 'c_rain']) { await A.evaluate(c => FELT_CASINO.setMe({ body: 'b_sky', cele: c }, 'Cleo'), c); await sleep(200); ok(!!(await A.evaluate(c => FELT_CASINO.playCele('me', c), c)), 'celebration ' + c + ' plays'); await sleep(2800); }
  ok(errs.length === 0, 'no page errors (' + errs.length + ')');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
