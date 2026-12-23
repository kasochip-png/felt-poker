// Sky Run (parkour) + jumping: jump on the floor, can't jump through tables, then an autopilot runs the whole course
// with real key presses (W + Space) and the finish has to reach the server's leaderboard.
// Usage: node e2e/parkour.js URL OUTDIR [W H] (a small window keeps a machine without a graphics card quick enough to jump)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3411/'; const out = process.argv[3] || '/tmp/felt-pk'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: +process.argv[4] || 1280, height: +process.argv[5] || 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 5).join(' | ')); fails++; });
  const shot = async name => { await sleep(150); await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-' + name + '.png' }); };
  const pos = () => p.evaluate(() => FELT_CASINO.pos);
  const pk = () => p.evaluate(() => FELT_CASINO.pk);
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0);
  await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' });
  await p.waitForSelector('.m-whatsnew', { timeout: 5000 }).catch(() => {});
  await closeAll();
  let name = 'Jumper' + Math.floor(Math.random() * 999); const demo = !await p.$('[data-cz="signin"]');   // the single-player demo is signed in already
  if (!demo) {
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }).catch(() => {}); await closeAll(); await sleep(2300); await closeAll();
  } else { name = await p.evaluate(() => __felt.cp.me.player.name); await sleep(2500); await closeAll(); }
  ok(await p.evaluate(() => FELT_CASINO.v5 && FELT_CASINO.pk && FELT_CASINO.pk.list.length > 10), 'the Sky Run is built');
  // 1. jump on the open floor
  await p.keyboard.down('w'); await sleep(300); await p.keyboard.up('w'); await sleep(300);
  const y0 = (await pos()).y; let peak = 0;
  await p.keyboard.press(' ');
  for (let i = 0; i < 40; i++) { const q = await pos(); peak = Math.max(peak, q.y); await sleep(25); }
  await sleep(600); const y1 = (await pos()).y;
  ok(peak > y0 + 0.7, 'Space jumps (peak ' + peak.toFixed(2) + ')'); ok(Math.abs(y1 - y0) < 0.05, 'and lands back on the floor (' + y1 + ')');
  await shot('floor');
  // 2. you can't jump through a table
  { const at = await p.evaluate(() => FELT_CASINO.standAt('table', 'blackjack')); await sleep(300);
    const box = await p.evaluate(() => { const o = FELT_CASINO.obstacles; return o; });
    await p.keyboard.down('w'); for (let i = 0; i < 6; i++) { await p.keyboard.press(' '); await sleep(450); } await p.keyboard.up('w'); for (let i = 0; i < 40 && (await pk()).air; i++) await sleep(100); await sleep(300);
    const q = await pos(); const inside = box.filter(o => (o.lvl || 0) === 0 && (o.r ? Math.hypot(q.x - o.x, q.z - o.z) < o.r - 0.3 : Math.abs(q.x - o.x) < o.rx - 0.05 && Math.abs(q.z - o.z) < o.rz - 0.05));
    ok(inside.length === 0 && q.y < 0.05, 'jumping into a blackjack table does not get you inside it (at ' + q.x + ',' + q.z + ' y ' + q.y + ', from ' + JSON.stringify(at) + ')'); }
  // 3. autopilot the course
  const course = (await pk()).list;
  const S = course[0];
  await p.evaluate(([x, z]) => FELT_CASINO.teleport(x, z + 2.6, 0), [S.x, S.z]);
  const face = (x, z, tx, tz) => p.evaluate(v => { FELT_CASINO.yaw = v; }, Math.atan2(-(tx - x), -(tz - z)));
  { const q = await pos(); await face(q.x, q.z, S.x, S.z); await p.keyboard.down('w'); for (let i = 0; i < 200; i++) { const c = await pos(); if (Math.hypot(c.x - S.x, c.z - S.z) < 0.5) break; await sleep(10); } await p.keyboard.up('w'); await sleep(300); }
  let st = await pk(); ok(st.stand === 0 && st.y > 0.05, 'stepped onto the START pad (stand ' + st.stand + ', y ' + st.y + ')');
  await shot('start');
  let reached = 0, falls = 0;
  // each hop runs inside the page on animation frames: face the next piece, hold W, tap Space, let go of W over its middle
  const hop = (T, i) => p.evaluate(([T, i]) => new Promise(res => {
    const C = FELT_CASINO, kd = k => dispatchEvent(new KeyboardEvent('keydown', { key: k })), ku = k => dispatchEvent(new KeyboardEvent('keyup', { key: k }));
    let held = true, n = 0; kd('w'); kd(' '); ku(' ');
    const f = () => { T = C.pk.list[i]; const q = C.pos, d = Math.hypot(q.x - T.x, q.z - T.z); n++;
      if (held) { C.yaw = Math.atan2(-(T.x - q.x), -(T.z - q.z)); if (d < 0.25) { ku('w'); held = false; } }
      if ((n > 4 && !C.pk.air) || n > 600) { if (held) ku('w'); return res(C.pk); } requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }), [T, i]);
  for (let i = 1; i < course.length && falls < 6; i++) {
    const T = course[i]; await sleep(60); st = await hop(T, i);
    if (st.stand === i) { reached = i; if (i === 8 || i === 15 || i === course.length - 1) await shot('pad-' + i); }
    else { falls++; console.log('  missed platform ' + i + ' (' + T.kind + ' top ' + T.top + ') stand ' + st.stand + ' y ' + st.y + ' run ' + JSON.stringify(st.run)); await p.keyboard.press('c'); await sleep(300); st = await pk(); i = Math.max(0, st.stand); }
  }
  ok(reached === course.length - 1, 'autopilot reached the summit (' + reached + '/' + (course.length - 1) + ', ' + falls + ' misses)');
  st = await pk(); ok(st.run && st.run.done > 8000, 'the run is timed (' + (st.run && st.run.done) + ' ms), checkpoints ' + (st.run && st.run.cp));
  await sleep(1500);
  const top = await p.evaluate(() => FELT_NET.call('comp.parkour', { act: 'top' }));
  ok(top.top.some(x => x.name === name), 'the finish is on the server leaderboard: ' + JSON.stringify(top.top.slice(0, 3)));
  ok(/SKY RUN/.test(await p.textContent('.pkhud')), 'HUD shows the time: ' + (await p.textContent('.pkhud')).slice(0, 80));
  await shot('summit');
  // 4. a cheat: claim a 1 second run
  const cheat = await p.evaluate(async () => { await FELT_NET.call('comp.parkour', { act: 'start' }); await new Promise(r => setTimeout(r, 5200)); try { return await FELT_NET.call('comp.parkour', { act: 'finish', ms: 1000 }); } catch (e) { return { err: e.message }; } });
  ok(!!cheat.err, 'a too-fast time is refused (' + JSON.stringify(cheat).slice(0, 80) + ')');
  // 5. clicking a table from up on the course walks you down there fine
  await p.evaluate(() => FELT_CASINO.standAt('table', 'roulette')); await sleep(300);
  await p.keyboard.down('s'); await sleep(500); await p.keyboard.up('s'); await sleep(300);
  const q5 = await pos(); ok(q5.y < 0.05, 'back on the floor after using standAt (y ' + q5.y + ')');
  // 6. an overview of the course for the screenshot set
  await p.evaluate(() => FELT_CASINO.debugCam([22, 9, 30], [0, 5, 9], 55)); await shot('overview');
  await p.evaluate(() => FELT_CASINO.debugCam([-16, 3, 20], [0, 6, 9], 60)); await shot('overview-low');
  console.log(fails ? fails + ' FAILED' : 'all ok');
  await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
