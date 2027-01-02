// Playing right on the table: every choice is a plate (or the machine's own screen), pressed with the mouse in 3D, with the
// side panel's buttons hidden. Usage: node e2e/plates.js URL OUTDIR war,tcp,...   (server FAIRPLAY_TEST=1; split the list to run parts side by side)
const { chromium } = require('playwright'), fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1&lite', OUT = process.argv[3] || '/tmp/felt-plates', ALL = 'war,reddog,tcp,lir,uth,paigow,baccarat,sicbo,six,slots,hilo,keno,vpoker,plinko';
const GAMES = (process.argv[4] || ALL).split(','); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const NG = { baccarat: ['player', 'ppair'], sicbo: ['odd', 'c12', 'r3', 'big'], six: ['1', '5'], hilo: ['bet'], keno: ['bet'], vpoker: ['bet'], plinko: ['bet'] };
const START = /deal|roll|:pull|start|kplay|spin|drop/, CHIP = { warwar: 'raise', rdraise: 'raise', tcplay: 'play', utp4: 'play', utp2: 'play', utp1: 'play' };   // these moves are made by dropping a chip instead
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1100), height: +(process.env.VH || 680) } , hasTouch: !!process.env.VW, isMobile: !!process.env.VW })).newPage(); p.on('pageerror', e => { if (/isReady/.test(e.message)) return; console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 6; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click({ timeout: 2000 }).catch(() => {}); await sleep(400); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 100000, state: 'attached' }); await sleep(800);
  const demo = await p.evaluate(() => !!window.FELT_DEMO);   // the demo signs you in as a guest with chips
  if (!demo) {
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Pl' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.evaluate(() => document.querySelector('[data-cz="signup"]').click());
  await p.waitForFunction(() => __felt.cp.me, null, { timeout: 30000 }).catch(async e => { console.log('sign-up:', (await p.textContent('#czSheet, .czs, body')).slice(0, 300)); throw e; }); await sleep(1500);
  await p.evaluate(() => __felt.call('test.grant', { chips: 50000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r)));
  }
  await close(); await sleep(500); await close();
  const acts = () => p.evaluate(() => FELT_CASINO.chips.actList.filter(k => !/^pgi|clear/.test(k)));
  const press = async k => { const s = await p.evaluate(k => FELT_CASINO.chips.screenOf(k), k); if (!s || s.x < 0 || s.x > 1100 || s.y < 0 || s.y > 680) return false; await p.mouse.move(s.x, s.y); await p.mouse.down(); await p.mouse.up(); return true; };
  const tap = async (x, y, z) => { const s = await p.evaluate(q => FELT_CASINO.chips.screenAt(...q), [x, y, z]); await p.mouse.move(s.x, s.y); await p.mouse.down(); await p.mouse.up(); await sleep(300); };
  const waitActs = async () => { for (let i = 0; i < 60; i++) { const a = await acts(); if (a.length) return a; await sleep(200); } return []; };
  for (const g of GAMES) {
    await p.evaluate(([g, ng]) => { __felt.cp.modal = null; if (g === 'slots') { let u; FELT_CASINO._dbg.scene.traverse(o => { if (!u && o.userData.slot3d) u = o.userData; }); __felt.pick(u); } else __felt.pick({ kind: ng ? 'ng' : 'cardgame', game: g }); }, [g, !!NG[g]]);
    await sleep(2200); ok(await p.evaluate(g => FELT_CASINO.chips.on && FELT_CASINO.chips.game === g, g), g + ': you sit down with chips');
    ok(await p.evaluate(() => { const q = document.querySelector('#cmodal .cbtns'); return !q || getComputedStyle(q).display === 'none'; }), g + ': the panel keeps its buttons out of the way');
    for (const k of NG[g] || []) await p.evaluate(k => FELT_CASINO.chips.place(k, 100), k);
    if (g === 'keno') { await sleep(500); for (const n of [7, 24, 61]) { const r = (Math.floor((n - 1) / 10) - 3.5) * 0.174; await tap(((n - 1) % 10 - 4.5) * 0.196, 1.83 - r * 0.783, -0.03 + r * 0.622); } ok(await p.evaluate(() => document.querySelectorAll('#cmodal .kn.p').length) === 3, 'keno: tapping the tiles picks numbers'); }
    let started = false, over = false, moves = [];
    for (let i = 0; i < 9 && !over; i++) {
      let a = await waitActs(); if (!a.length) break; const start = a.some(k => START.test(k)); if (started && start) { over = true; break; }
      let k = g === 'keno' ? 'ng:kplay' : i === 0 || !moves.length ? a[0] : a.find(x => /cash/.test(x)) || a[0];
      if (g === 'vpoker' && /draw/.test(k)) { const held = () => p.evaluate(() => document.querySelectorAll('#cmodal .vpc.held').length), h0 = await held(); await tap(-0.58, 1.06, 0.6); ok(await held() !== h0, 'vpoker: tapping a card holds it'); }
      const c = CHIP[k.slice(2)]; ok(await press(c || k), g + ': ' + (c ? 'chip on ' + c.toUpperCase() : 'press ' + k)); moves.push(k); await p.waitForFunction(k => !FELT_CASINO.chips.actList.includes(k), k, { timeout: 6000 }).catch(() => {}); started = started || start; if (i === 0) await sleep(900); await p.screenshot({ path: OUT + '/' + g + '-' + i + '.png' }); await sleep(600);
    }
    ok(over, g + ': played a whole round on the table (' + moves.join(', ') + ')');
    await sleep(600); const m = await p.evaluate(() => { const c = __felt.cp.me.player.bank; return __felt.call('comp.me').then(r => [c, (r.player || r.me.player).bank]); }); ok(m[0] === m[1], g + ': your bank matches the server (' + m.join(' / ') + ')');
    await p.evaluate(() => { const x = document.querySelector('#cmodal [data-c="close"], #cmodal .mx, #cmodal .czx'); if (x) x.click(); }); await sleep(600); ok(await p.evaluate(() => !FELT_CASINO.chips.on), g + ': getting up puts the chips away');
  }
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
