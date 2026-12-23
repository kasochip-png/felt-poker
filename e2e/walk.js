// Walk the casino like a player: enter and leave every game, and after each one make sure you can still walk,
// step sideways and look around. Also maps the floor and reports any spot you can't get to.
// Usage: node e2e/walk.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/'; const out = process.argv[3] || '/tmp/felt-walk'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const shot = async name => { await sleep(150); await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-' + name + '.png' }); };
  const pos = () => p.evaluate(() => FELT_CASINO.pos);
  const casino = () => p.waitForFunction(() => window.FELT_CASINO && FELT_CASINO.mountedOn && FELT_CASINO.mountedOn.isConnected && document.querySelector('#cz'), null, { timeout: 30000 });
  // hold a key, measure how far you moved
  const walkFor = async (key, ms) => { const a = await pos(); await p.keyboard.down(key); await sleep(ms); await p.keyboard.up(key); await sleep(150); const c = await pos(); return { d: Math.hypot(c.x - a.x, c.z - a.z), a, c }; };
  const canMove = async label => {
    await sleep(400);
    let best = 0, info;
    for (const k of ['s', 'w', 'a', 'd']) { const r = await walkFor(k, 700); info = r; best = Math.max(best, r.d); if (r.d > 0.4) break; }
    const ps = await pos();
    ok(best > 0.4, label + ': can walk afterwards (moved ' + best.toFixed(2) + ', roam ' + ps.roam + ', held ' + ps.held + ', bd ' + ps.bd + ', anim ' + ps.anim + ')');
  };
  const closeAll = async () => {
    for (let i = 0; i < 4; i++) {
      const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx');
      if (!x) break; await x.click().catch(() => {}); await sleep(700);
    }
  };
  await p.goto(URL0);
  await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' });
  await p.waitForSelector('.m-whatsnew', { timeout: 5000 }).catch(() => {});
  await closeAll();
  // sign up
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Walker' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }).catch(() => {}); await closeAll(); await sleep(800); await sleep(1500); await closeAll();
  await canMove('fresh spawn');
  // strafe really goes sideways, turning keeps your spot
  { const a = await pos(); await walkFor('d', 600); const c = await pos(); const fwd = [-Math.sin(a.yaw), -Math.cos(a.yaw)], mv = [c.x - a.x, c.z - a.z], dot = (fwd[0] * mv[0] + fwd[1] * mv[1]) / (Math.hypot(...mv) || 1);
    ok(Math.hypot(...mv) > 0.25 && Math.abs(dot) < 0.3, 'D steps sideways (moved ' + Math.hypot(...mv).toFixed(2) + ', forward share ' + dot.toFixed(2) + ')'); }
  { const a = await pos(); await p.keyboard.down('ArrowLeft'); await sleep(500); await p.keyboard.up('ArrowLeft'); const c = await pos(); ok(Math.abs(c.yaw - a.yaw) > 0.1, 'arrow keys still turn'); }
  // mouse look: clicking the floor asks for pointer lock (headless can't grant it, so check the request)
  await p.evaluate(() => { const c = document.querySelector('canvas.c3d'); window.__plReq = 0; c.requestPointerLock = () => { window.__plReq++; return Promise.resolve(); }; });
  await p.mouse.click(640, 700); await sleep(300);
  ok(await p.evaluate(() => window.__plReq > 0), 'clicking the floor turns on mouse look');
  ok(/look around with the mouse/i.test(await p.textContent('#czHint')), 'hint tells you to click to look around');
  // get-props button when you hold nothing
  ok(!(await p.isVisible('#czProp')), 'no "Get props" button cluttering the floor');
  await p.click('#czTop [data-cz="menu"]'); await sleep(600); await p.click('#czSheet [data-cz="prop"]'); await sleep(900);
  ok(!!(await p.$('.czs-shop')) && /Props/i.test(await p.textContent('#czSheet, .czs').catch(() => '')), 'Get props opens the shop on Props'); await shot('get-props');
  await closeAll(); await sleep(1200); await canMove('after the shop');
  const games = [['table', 'slots'], ['table', 'roulette'], ['table', 'craps'], ['wheel'], ['shop'], ['table', 'blackjack'], ['table', 'inbetween'], ['table', 'poker']];
  for (const [kind, game] of games) {
    const label = game || kind;
    await casino();
    const at = await p.evaluate(([k, g]) => FELT_CASINO.standAt(k, g), [kind, game]);
    if (!at) { ok(false, 'find ' + label); continue; }
    await walkFor('w', 120); await sleep(300);
    await p.keyboard.press('e'); await sleep(2600);
    await shot(label + '-open');
    const opened = await p.evaluate(() => !!(document.querySelector('#cmodal .cm, #cmodal > *') || document.querySelector('.czs.on, .czs-game, .czs-shop, .czs-wheel')));
    ok(opened, label + ': opens with E');
    // tables: play now and leave like a player would
    if (await p.$('[data-cz="play"]:not([disabled])')) {
      await p.click('[data-cz="play"]');
      const sat = await p.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }).then(() => true).catch(() => false);
      ok(sat, label + ': Play now seats me'); await sleep(2500); await shot(label + '-seated');
      await p.click('[data-a="leave"]').catch(() => {}); await sleep(500);
      const lb = await p.$('#modal [data-a="leavefree"], #modal .btn.gold'); if (lb) await lb.click().catch(() => p.evaluate(() => { const q = document.querySelector('#modal [data-a="leavefree"], #modal .btn.gold'); if (q) q.click(); }));   // the pop-up redraws while bots play await sleep(3000);
      await casino(); await sleep(1500);
    } else await closeAll();
    await sleep(1200);
    await canMove(label);
    await shot(label + '-after');
  }
  // floor map: from the spawn, flood fill on a 0.5 grid using the game's own collision and see what's reachable
  const fl = await p.evaluate(() => {
    const O = FELT_CASINO.obstacles.filter(o => o.lvl !== 1), B = FELT_CASINO.bounds, R = 0.38;
    const blocked = (x, z) => O.some(o => o.r != null ? Math.hypot(x - o.x, z - o.z) < o.r + R - 0.2 : Math.hypot(x - Math.max(o.x - o.rx, Math.min(o.x + o.rx, x)), z - Math.max(o.z - o.rz, Math.min(o.z + o.rz, z))) < R);
    const step = 0.5, xs = [], zs = []; for (let x = -B.WALL_X + 1; x <= B.WALL_X - 1; x += step) xs.push(+x.toFixed(2)); for (let z = B.WALL_Z + 1.2; z <= B.FRONT_Z - 1; z += step) zs.push(+z.toFixed(2));
    const free = xs.map(x => zs.map(z => !blocked(x, z))), seen = xs.map(() => zs.map(() => false));
    let si = xs.findIndex(x => Math.abs(x) < 0.3), sj = zs.length - 3; const q = [[si, sj]]; seen[si][sj] = true; let n = 0;
    while (q.length) { const [i, j] = q.pop(); n++; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + c; if (free[ii] && free[ii][jj] && !seen[ii][jj]) { seen[ii][jj] = true; q.push([ii, jj]); } } }
    let tot = 0; free.forEach(c => c.forEach(v => { if (v) tot++; }));
    const islands = []; free.forEach((c, i) => c.forEach((v, j) => { if (v && !seen[i][j]) islands.push([xs[i], zs[j]]); }));
    return { reach: n, free: tot, islands: islands.slice(0, 20), nIsl: islands.length };
  });
  const nr = await p.evaluate(() => FELT_CASINO.navReach && FELT_CASINO.navReach());
  if (nr) { console.log('nav grids', JSON.stringify(nr)); ok(nr.floor.cut < 30 && nr.up.cut < 30, 'both floors reachable on the walk grid (floor cut ' + nr.floor.cut + ', upstairs cut ' + nr.up.cut + ')'); }
  ok(fl.nIsl < 6, 'whole floor reachable (' + fl.reach + ' of ' + fl.free + ' open spots; cut-off spots: ' + fl.nIsl + ' ' + JSON.stringify(fl.islands.slice(0, 8)) + ')');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
  await b.close(); process.exit(fails ? 1 : 0);
})();
