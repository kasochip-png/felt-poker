// A brand-new player goes through the opening for real: three darts, one card game, then the three lit games until every light is on.
// Usage: node e2e/first-night.js URL OUTDIR [WIDTH HEIGHT]   (needs a build with FIRST_NIGHT=1, like the demo). KART=0 leaves the go-kart race out.
const { chromium } = require('playwright'), fs = require('fs'), [, , URL0, OUT = '/tmp/felt-first', W = 923, H = 716] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: +W < 700, isMobile: +W < 700 })).newPage(); p.setDefaultTimeout(60000);
  p.on('pageerror', e => ok(false, 'page error: ' + e.message + (e.stack || '').split('\n')[1]));
  await p.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const ev = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: OUT + '/' + n + '.jpg', type: 'jpeg', quality: 75 });
  const until = async (f, ms, a) => { const t = Date.now(); for (;;) { const r = await ev(f, a); if (r) return r; if (Date.now() - t > ms) return null; await sleep(250); } };
  const bar = () => ev(() => { const e = document.getElementById('fnBar'); return e ? e.innerText.replace(/\n/g, ' | ') : ''; }), done = k => until(k => (__felt.cp.me.first || { done: [] }).done.includes(k), 15000, k), night = () => ev(() => FELT_CASINO.night6.to);
  const press = async (sel, what) => { const at = await until(s => { const e = document.querySelector(s); if (!e || e.disabled) return null; const r = e.getBoundingClientRect(); return r.width && r.top >= 0 && r.bottom <= innerHeight ? [r.x + r.width / 2, r.y + r.height / 2] : null; }, 15000, sel); if (!at) return ok(false, what + ': no button on screen'); await p.mouse.click(...at); };
  const same = async w => { const m = await ev(() => __felt.call('comp.me').then(r => [__felt.cp.me.player.bank, (r.player || r.me.player).bank])); ok(m[0] === m[1], w + ': chips match the server (' + m + ')'); };
  const t0 = Date.now(); await p.goto(URL0, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 300000 }); console.log('loaded in ' + Math.round((Date.now() - t0) / 1000) + ' s');
  // 1. three darts, thrown by tapping
  ok(await until(() => /throw/i.test((document.getElementById('fnBar') || {}).innerText || ''), 8000), 'it opens on the dartboard: ' + await bar()); await sleep(1500); await shot('1-darts');
  ok(await ev(() => ['#czTop', '#demoBar', '#czSheet', '#czHint'].every(s => { const e = document.querySelector(s); return !e || !e.getClientRects().length; })), 'nothing else is on screen'); ok(await night() === 1, 'the casino is dim');
  for (let i = 0; i < 3; i++) { await p.mouse.click(W / 2, H / 3); await sleep(1900); }
  ok(await done('skill'), 'darts pay once'); await sleep(1600); console.log('    ' + await bar()); await shot('2-score'); await press('[data-fn=next]', 'after darts');
  // 2. the balcony and one card game
  await sleep(2500); console.log('    ' + await bar()); await shot('3-balcony'); await press('[data-fn=cards]', 'balcony'); await sleep(3000); ok(/chips/i.test(await bar()), 'at the card table: ' + await bar()); await shot('4-table');
  const seen = new Set();
  for (let i = 0; i < 60 && !(await ev(() => __felt.cp.me.first.done.includes('hilo'))); i++) {   // the safer call each time, then cash out
    seen.add(await bar()); await ev(() => { const q = s => { const e = document.querySelector(s); return e && !e.disabled ? e : null; }, p = e => e ? +e.textContent.match(/(\d+)%/)[1] : 0, c = q('[data-ng=hlcash]'), h = q('[data-ng=hlhi]'), l = q('[data-ng=hllo]'); if (c) c.click(); else if (h || l) (p(h) > p(l) ? h : l).click(); else { if (!FELT_CASINO.chips.info.bets.bet) FELT_CASINO.chips.place('bet', 500); const s = q('[data-ng=hlstart]'); if (s) s.click(); } }); await sleep(900);
  }
  ok(await done('hilo'), 'the card game is learned'); console.log('    lines seen: ' + [...seen].join(' / ')); await sleep(1500); await shot('5-won'); await same('cards'); await press('[data-fn=next]', 'after cards');
  // 3. three lit games
  await sleep(2500); ok(/pick/i.test(await bar()), 'three games to pick from: ' + await bar()); await shot('6-pick');
  const back = async n => { await ev(() => { const x = document.querySelector('#cmodal [data-c="close"],#cmodal [data-ng="close"],.cpclose'); if (x) x.click(); }); await sleep(3000); console.log('    ' + await bar()); await shot(n); };
  await press('[data-k=rocket]', 'pick the rocket'); ok(await until(() => __felt.cp.modal === 'ng', 12000), 'Blast Off opens');
  for (const t = Date.now(); Date.now() - t < 120000 && !(await ev(() => __felt.cp.me.first.done.includes('rocket')));) { const q = await ev(() => { const C = FELT_CASINO.chips, k = ['ng:crout', 'ng:crbet'].find(k => C.actList.includes(k)); return k ? C.screenOf(k) : null; }); if (q) { await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.up(); } await sleep(250); }
  ok(await done('rocket'), 'the rocket counts'); await sleep(3000); ok(await night() === 0.6, 'the lights come up a step'); await same('rocket'); await back('7-lights');
  await press('[data-k=table]', 'pick roulette'); ok(await until(() => document.querySelector('[data-c=rlspin]'), 12000), 'roulette opens'); await sleep(2500); await ev(() => FELT_CASINO.chips.place('red', 100)); await sleep(500); await shot('8-roulette'); await ev(() => document.querySelector('[data-c=rlspin]').click());
  ok(await done('table'), 'roulette counts'); await sleep(9000); ok(await night() === 0.3, 'the lights come up again'); await same('roulette'); await back('9-lights');
  if (process.env.KART !== '0') {
    await press('[data-k=kart]', 'pick the go-karts'); ok(await until(() => window.FELT_KART && FELT_KART.on, 20000), 'the race starts by itself'); await ev(() => { FELT_KART.auto = 0.97; }); await sleep(6000); await shot('10-race');
    ok(await until(() => __felt.cp.me.first.done.includes('kart'), 240000), 'the race counts'); await sleep(2500); ok(await night() === 0, 'every light is on'); await shot('11-all-lit');
    await ev(() => { const e = document.querySelector('#ktUI [data-a=exit],#ktUI [data-a="v:home"]'); if (e) e.click(); }); await sleep(1500); await ev(() => { const e = document.querySelector('#ktUI [data-a=exit]'); if (e) e.click(); }); await sleep(8000); console.log('    after: ' + await bar()); await shot('12-after');
    ok(await ev(() => document.querySelector('#czTop').getClientRects().length > 0 && !document.documentElement.classList.contains('fnon')), 'the buttons at the top are back');
  } else { await press('[data-fn=x]', 'skip'); await sleep(2500); ok(await night() === 0 && !(await ev(() => document.documentElement.classList.contains('fnon'))), 'skipping turns everything on'); await shot('12-skipped'); }
  // the goal bar is up now: the button to play must still be there to SEE, and Go must lead to a game (Jan 1: a style hid every one of them)
  const seen1 = () => { const e = document.querySelector('#czNear.on'), r = e && e.getBoundingClientRect(); return r && r.width > 40 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) ? e.innerText.replace(/\s+/g, ' ') : null; };
  ok(await until(() => /boss/i.test((document.getElementById('fnBar') || {}).innerText || ''), 9000), 'the first goal: ' + await bar()); await ev(() => FELT_CASINO.goTo('roulette')); ok(/Roulette/.test(await until(seen1, 6000)), 'the Roulette button can be seen under the goal bar');
  await press('#fnBar [data-rd=go]', 'Go'); await sleep(2500); ok(/Penny/.test(await until(seen1, 6000)), 'Go brings you to Penny, with a button'); await shot('13-penny'); await press('#czNear', 'take on Penny'); ok(await until(() => __felt.cz.sheet === 'darts', 9000), 'the match starts'); await sleep(1500); await shot('14-match');
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})();
