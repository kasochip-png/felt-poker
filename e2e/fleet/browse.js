// Browser bots for the QA fleet: real headless Chrome players that sign up, walk the 3D casino with the keyboard,
// travel to every "Go to" stop, open every clickable model (tables, machines, rooms, shop, wheel...) and log page
// errors, console errors, failed requests, stuck walking, falling through the floor and slow frames. LOCAL server only.
//   node e2e/fleet/browse.js URL OUTDIR [rounds] [bots]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const URL0 = process.argv[2] || 'http://localhost:3411/', OUT = process.argv[3] || '/tmp/fleet-browse';
const ROUNDS = +(process.argv[4] || 1), BOTS = +(process.argv[5] || 2);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const findings = new Map();
function bug(area, title, repro) { const k = area + '|' + title; const f = findings.get(k) || { area, title, count: 0, repro }; f.count++; findings.set(k, f); if (f.count === 1) console.log('BUG [' + area + '] ' + title); }
const save = () => fs.writeFileSync(path.join(OUT, 'findings.json'), JSON.stringify([...findings.values()], null, 1));

async function player(n) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); let where = 'load';
  p.on('pageerror', e => bug('page', 'JS error: ' + e.message.slice(0, 160), { where, stack: String(e.stack || '').slice(0, 500) }));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_|WebGL|GPU stall|404/.test(m.text())) bug('page', 'Console error: ' + m.text().slice(0, 160), { where }); });
  p.on('requestfailed', r => { if (!/socket\.io/.test(r.url())) bug('page', 'Request failed: ' + r.url().replace(/\?.*/, '') + ' ' + (r.failure() || {}).errorText, { where }); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) bug('page', 'HTTP ' + r.status() + ' for ' + r.url().replace(/\?.*/, ''), { where }); });
  p.on('dialog', d => d.dismiss());
  // pointer lock makes swiftshader frames balloon in headless runs (known); stub it
  await ctx.addInitScript(() => { Element.prototype.requestPointerLock = function () {}; });
  const close = async () => { for (let i = 0; i < 6; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click({ timeout: 2000 }).catch(() => {}); await sleep(500); } await p.evaluate(() => { try { __felt.cp.modal = null; __felt.home(); } catch (e) {} }).catch(() => {}); await p.keyboard.press('Escape').catch(() => {}); await sleep(400); };
  const shot = async name => { await p.screenshot({ path: path.join(OUT, 'shots', 'bot' + n + '-' + name + '.png') }).catch(() => {}); };

  const t0 = Date.now(); await p.goto(URL0);
  await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }).catch(() => bug('page', 'Casino never finished loading (2 min)'));
  console.log('bot' + n + ' loaded in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s'); if (Date.now() - t0 > 45000) bug('perf', 'Casino took over 45 s to load in a headless browser', { s: (Date.now() - t0) / 1000 });
  await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const x = document.querySelector('[data-cz="signin"]'); if (x) x.click(); });
  await p.waitForSelector('#cName', { timeout: 20000 }).catch(() => bug('accounts', 'No sign-up form on first load'));
  const nm = 'Qabrowse' + String.fromCharCode(97 + n) + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 4);
  await p.fill('#cName', nm); await p.fill('#cPin', '2468'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(800); await close();
  if (!(await p.evaluate(() => !!__felt.player))) { bug('accounts', 'Sign-up in the browser did not sign the player in'); await b.close(); return; }
  await p.evaluate(() => __felt.call('test.grant', { chips: 2000000 })).catch(() => {});
  await shot('spawn');

  const stops = ['blastoff', 'sports', 'stocks', 'bank', 'race', 'chess', 'beg', 'holdem', 'blackjack', 'inbetween', 'highlimit', 'slots', 'roulette', 'craps', 'wheel', 'bar', 'chill', 'arcade', 'darts', 'axe', 'archery', 'shop', 'lounge', 'tree', 'track'];
  for (let round = 0; round < ROUNDS; round++) {
    for (const k of stops) {
      where = 'goto ' + k; await close();
      const okGo = await p.evaluate(k => { try { return !!FELT_CASINO.goTo(k); } catch (e) { return 'ERR ' + e.message; } }, k);
      if (okGo !== true) { bug('lobby', 'Go to "' + k + '" did nothing' + (typeof okGo === 'string' ? ' (' + okGo + ')' : ''), { k }); continue; }
      await sleep(1800); if (round === 0) await shot('goto-' + k);
      // walk a bit: forward, turn, forward. A player who can't move is stuck; y under the floor means falling through.
      const pos0 = await p.evaluate(() => FELT_CASINO.pos && { x: FELT_CASINO.pos.x, y: FELT_CASINO.pos.y, z: FELT_CASINO.pos.z });
      await p.keyboard.down('w'); await sleep(1200); await p.keyboard.up('w'); await p.keyboard.down('d'); await sleep(500); await p.keyboard.up('d'); await p.keyboard.down('s'); await sleep(700); await p.keyboard.up('s');
      const pos1 = await p.evaluate(() => FELT_CASINO.pos && { x: FELT_CASINO.pos.x, y: FELT_CASINO.pos.y, z: FELT_CASINO.pos.z });
      if (pos0 && pos1) {
        const moved = Math.hypot(pos1.x - pos0.x, pos1.z - pos0.z);
        if (!(moved > 0.3)) bug('lobby', 'Stuck: could not walk after Go to "' + k + '"', { k, pos0, pos1 });
        if (!(pos1.y > -0.5) || [pos1.x, pos1.y, pos1.z].some(v => !Number.isFinite(v))) bug('lobby', 'Fell through the floor / bad position near "' + k + '"', { k, pos1 });
        if (Math.abs(pos1.x) > 60 || Math.abs(pos1.z) > 60) bug('lobby', 'Walked outside the building near "' + k + '"', { k, pos1 });
      }
      const pf = await p.evaluate(() => FELT_CASINO.perf).catch(() => null);
      if (pf && pf.frames > 3 && pf.jsMs > 25) bug('perf', 'Slow frames (JS ' + Math.round(pf.jsMs / 5) * 5 + ' ms) near "' + k + '"', { k, pf });
    }
    // every clickable model: open it the way a click does, check a screen appears, close it
    const picks = await p.evaluate(() => { const S = FELT_CASINO._dbg.scene, seen = {}, out = []; S.traverse(o => { const u = o.userData; if (!u || !u.kind || u.kind === 'seat' || u.kind === 'gift' || u.kind === 'door' || u.kind === 'private' || u.kind === 'classic') return; const key = u.kind + '/' + (u.game || '') + '/' + (u.theme || ''); if (seen[key]) return; seen[key] = 1; const c = {}; for (const k in u) if (typeof u[k] !== 'object' && typeof u[k] !== 'function') c[k] = u[k]; out.push(c); }); return out; });
    if (round === 0) console.log('bot' + n + ': ' + picks.length + ' kinds of clickable models');
    for (const ud of picks) {
      const label = ud.kind + (ud.game ? '-' + ud.game : '') + (ud.theme ? '-' + ud.theme : ''); where = 'open ' + label;
      await close(); await p.evaluate(ud => __felt.pick(ud), ud).catch(e => bug('page', 'Opening ' + label + ' threw: ' + e.message.slice(0, 120)));
      await sleep(1800);
      const open = await p.evaluate(() => !!(__felt.cp.modal || (__felt.cz && __felt.cz.sheet) || document.querySelector('#cmodal:not(:empty), #czSheet:not(:empty), .m-ng, #begUI, #chUI, #chPanel, .chpanel')));
      if (!open) bug('lobby', 'Clicking ' + label + ' opened nothing', { ud });
      if (round === 0) await shot('open-' + label.replace(/[^a-z0-9-]/gi, ''));
      // a screen must fit in the window (Kason: unplayable layouts)
      const over = await p.evaluate(() => { const el = document.querySelector('#cmodal > *, #czSheet > *'); if (!el) return null; const r = el.getBoundingClientRect(); return r.bottom > innerHeight + 4 || r.right > innerWidth + 4 || r.top < -4 ? [Math.round(r.top), Math.round(r.bottom), Math.round(r.right)] : null; });
      if (over) bug('layout', 'Screen for ' + label + ' spills off a 1280x760 window', { over });
    }
    save();
  }
  // seated at real tables: Hold'em through the normal Play now flow
  where = 'holdem seat';
  await close(); const q = await p.evaluate(() => __felt.call('comp.quick', { game: 'poker', stakes: 0, buyin: 1000 }).then(r => r.create ? __felt.call('comp.create', { game: 'poker', stakes: 0, buyin: 1000, listed: true }) : r));
  if (q && q.code) { await p.goto(URL0.replace(/\/?$/, '/') + '#' + q.code).catch(() => {}); await sleep(15000); await shot('seated-poker'); }
  save(); await b.close();
}

(async () => {
  const all = []; for (let n = 0; n < BOTS; n++) { all.push(player(n).catch(e => bug('fleet', 'browser bot crashed: ' + e.message.slice(0, 160)))); await sleep(8000); }
  await Promise.all(all); save(); console.log('browser bots done: ' + findings.size + ' findings'); process.exit(0);
})();
