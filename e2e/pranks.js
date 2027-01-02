// Props everyone sees, pranks and trails, with two real players on the FELT 5 floor.
// Usage: node e2e/pranks.js "URL?v5=1" OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-pranks'; fs.mkdirSync(OUT, { recursive: true });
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
  await p.waitForSelector('#cName'); await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); { const g = await p.waitForSelector('[data-grand="go"]', { timeout: 5000 }).catch(() => null); if (g) { await g.click().catch(() => {}); await sleep(700); } await close(); } await sleep(1200);
  await p.evaluate(() => __felt.call('test.grant', { chips: 2000000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r))).catch(() => {}); await sleep(800);   // new players start small now: server needs FAIRPLAY_TEST=1
  p.close2 = close; return p;
}
const toastOf = p => p.evaluate(() => (window.__toasts || []).slice(-3).join(' | '));
const watchToasts = p => p.evaluate(() => { window.__toasts = []; new MutationObserver(() => { const t = document.getElementById('toast').textContent; if (t) window.__toasts.push(t); }).observe(document.getElementById('toast'), { childList: true, subtree: true }); });
(async () => {
  const b = await chromium.launch({ args: GL }); const errs = [];
  const tag = Math.floor(Math.random() * 900 + 100);
  const A = await player(b, 'Ava' + tag, errs), B = await player(b, 'Ben' + tag, errs);
  await watchToasts(A); await watchToasts(B);
  ok((await A.evaluate(() => __felt.cp.me.ammo.k_snow)) === 5, 'new players start with 5 free snowballs');
  // shop: the new tabs and items are there
  await A.click('[data-cz="shop"]'); await sleep(1400);
  await A.click('[data-czs="trail"]'); await sleep(300); ok((await A.$$('.czitems [data-czi^="t_"]')).length === 7, 'six trails for sale plus the earnable card-suit trail');
  await A.click('[data-czs="hand"]'); await sleep(300); ok((await A.$$('.czitems [data-czi^="p_"]')).length === 21, 'twenty-one props for sale');
  await A.click('[data-czs="prank"]'); await sleep(300); await A.screenshot({ path: OUT + '/01-prank-shop.png' });
  ok((await A.$$('.czitems [data-czi^="k_"]')).length === 13, 'thirteen pranks for sale');
  await A.click('[data-czi="k_pie"]'); await sleep(200); await A.click('[data-fun="buy"]'); await sleep(1500);
  ok((await A.evaluate(() => __felt.cp.me.ammo.k_pie)) === 5, 'bought 5 cream pies');
  await A.click('[data-czs="hand"]'); await sleep(300); await A.click('[data-czi="p_horn"]'); await sleep(300); await A.click('[data-cz="buy"]'); await sleep(1500);
  ok((await A.evaluate(() => __felt.cp.me.look.hand)) === 'p_horn', 'holding the air horn');
  await A.click('#czSheet [data-cz="back"]'); await sleep(1500);
  // stand next to each other
  const pa = await A.evaluate(() => FELT_CASINO.pos); await B.evaluate(([x, z]) => FELT_CASINO.teleport(x, z), [pa.x + 2.2, pa.z]); await sleep(2500);
  await A.evaluate(() => FELT_CASINO.teleport(FELT_CASINO.pos.x + 0.01, FELT_CASINO.pos.z)); await sleep(2000);
  ok((await A.evaluate(() => FELT_CASINO.peers.length)) === 1 && (await B.evaluate(() => FELT_CASINO.peers.length)) === 1, 'both see each other');
  // prop: A honks, B sees it
  await A.keyboard.press('f');
  const seen = await B.waitForFunction(() => FELT_CASINO.funInfo.pfx > 0, null, { timeout: 4000 }).then(() => true).catch(() => false);
  await sleep(250); await B.screenshot({ path: OUT + '/02-peer-honk.png' });
  ok(seen, 'B sees A use the air horn');
  ok(/HONK/.test(await toastOf(A)), 'A gets the honk toast');
  // pranks: A pies B with G
  await A.evaluate(() => { __feltFun.sel = 'k_pie'; }); await sleep(300);
  ok(/Cream pies · 5/.test(await A.textContent('#czPrank')), 'throw button shows cream pies · 5');
  await A.keyboard.press('g');
  const hit = await B.waitForFunction(() => FELT_CASINO.funInfo.pranks.some(x => x.me && x.kind === 'k_pie'), null, { timeout: 5000 }).then(() => true).catch(() => false);
  ok(hit, 'B has a pie on the face');
  ok(/hit you with a cream pie/.test(await toastOf(B)), 'B told who pied them: ' + await toastOf(B));
  await sleep(300); await B.screenshot({ path: OUT + '/03-pied.png' }); await A.screenshot({ path: OUT + '/03b-pied-from-A.png' });
  ok((await A.evaluate(() => __felt.cp.me.ammo.k_pie)) === 4, 'one pie used');
  // too soon on the same person
  // screen pranks: B slimes A, A's screen goes green
  await B.evaluate(() => __feltFun.call('comp.buy', { id: 'k_slime' })); await sleep(800);
  const aid = await A.evaluate(() => __felt.cp.me.player.id), aname = await A.evaluate(() => __felt.cp.me.player.name); await sleep(2500);
  await B.evaluate(([id, n]) => __feltFun.throwAt('k_slime', { to: id, name: n }), [aid, aname]);
  const slimed = await A.waitForFunction(() => { const f = document.getElementById('fxScreen'); return f && f.className.indexOf('slime') >= 0 && getComputedStyle(f).display !== 'none'; }, null, { timeout: 5000 }).then(() => true).catch(() => false);
  await sleep(400); await A.screenshot({ path: OUT + '/03c-slimed-screen.png' });
  ok(slimed, 'A sees green slime on their screen');
  // B turns pranks off
  await B.evaluate(() => __feltFun.call('lobby.act', { kind: 'pranks', off: true })); await sleep(3500);
  await A.keyboard.press('g'); await sleep(900); ok(/turned pranks off/.test(await toastOf(A)), 'opt-out respected: ' + await toastOf(A));
  // guests: snowball a floor guest
  const gname = await A.evaluate(() => { const p = FELT_CASINO.pos, c = FELT_CASINO.crowd5.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); return c[0] && c[0].name; });   // the nearest guest (the floor is big now)
  await A.evaluate(n => __feltFun.throwAt('k_snow', { guest: n, name: n }), gname); await sleep(2200);
  ok(await A.evaluate(n => FELT_CASINO.funInfo.pranks.some(x => x.guest === n), gname), 'snowball hit floor guest ' + gname + ' (' + await toastOf(A) + ')');
  // every prank and prop plays without errors (on yourself, locally)
  for (const k of ['k_snow', 'k_water', 'k_whoopee', 'k_stink', 'k_glitter', 'k_clown', 'k_shrink', 'k_chicken', 'k_slime', 'k_ink', 'k_dizzy', 'k_party']) { await A.evaluate(k => FELT_CASINO.prankHit(null, 'me', k), k); await sleep(500); }
  await sleep(600); await A.screenshot({ path: OUT + '/04-all-pranks-on-me.png' });
  ok(await A.evaluate(() => FELT_CASINO.funInfo.shrunk && FELT_CASINO.funInfo.meScale < 1), 'shrink ray makes you small');
  const looks = [{ hat: 'h_prop', face: 'f_pixel', extra: 'x_jetpack', trail: 't_fire', hand: 'p_boombox', body: 'b_rainbow' }, { hat: 'h_wizard', face: 'f_heart', extra: 'x_wings', trail: 't_hearts', hand: 'p_wand', ears: 'e_fox', body: 'b_galaxy' }, { hat: 'h_dcrown', face: 'f_mask', extra: 'x_dragon', trail: 't_chips', hand: 'p_moneygun', ears: 'e_unicorn', body: 'b_chrome' }, { hat: 'h_halo', face: 'f_clown', extra: 'x_cat', trail: 't_rainbow', hand: 'p_rocket', body: 'b_lava' }, { hat: 'h_pirate', extra: 'x_lei', trail: 't_bubbles', hand: 'p_bubbles' }, { hat: 'h_chef', trail: 't_sparkle', hand: 'p_chicken' }];
  let i = 0;
  for (const lk of looks) {
    await A.evaluate(lk => FELT_CASINO.setMe(Object.assign({ body: 'b_sky' }, lk), 'Ava'), lk); await sleep(300);
    const r = await A.evaluate(id => FELT_CASINO.playProp('me', id, null), lk.hand); ok(r && r.text, 'prop ' + lk.hand + ' plays: ' + (r && r.text));
    for (let s = 0; s < 14; s++) { await A.keyboard.down('w'); await sleep(90); }
    await A.keyboard.up('w'); await sleep(200);
    ok(await A.evaluate(t => FELT_CASINO.funInfo.myTrail === t, lk.trail), 'trail ' + lk.trail + ' on');
    await A.screenshot({ path: OUT + '/05-look-' + (++i) + '.png' });
    await sleep(1400);
  }
  for (const id of ['p_rose', 'p_foam', 'p_horn', 'p_confetti', 'p_umbrella', 'p_globe', 'p_camera', 'p_cake']) { await A.evaluate(id => FELT_CASINO.setMe({ body: 'b_sky', hand: id }, 'Ava'), id); await sleep(200); const r = await A.evaluate(id => FELT_CASINO.playProp('me', id, null), id); ok(r && r.text, 'prop ' + id + ' plays'); if (id === 'p_cake' || id === 'p_globe') await A.screenshot({ path: OUT + '/prop-' + id + '.png' }); await sleep(1700); }
  const pools = await A.evaluate(() => FELT_CASINO.funInfo.pools); console.log('trail pools', JSON.stringify(pools));
  ok(errs.length === 0, 'no page errors (' + errs.length + ')');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
