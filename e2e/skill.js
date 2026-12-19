// Skill games: Chip Stacker and Chip Shuffle open from their arcade cabinets, play, and save a best score with XP.
// Usage: node e2e/skill.js URL?v5=1 OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3391/?v5=1'; const out = process.argv[3] || '/tmp/felt-skill'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 800 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Skill' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  ok(await p.evaluate(() => !!FELT_CASINO.pathDebug('ng', 'stacker') && !!FELT_CASINO.pathDebug('ng', 'toss')), 'both cabinets are on the floor and reachable');
  // Chip Stacker: drop each chip when it's right over the stack
  await p.evaluate(() => __felt.pick({ kind: 'ng', game: 'stacker' })); await sleep(800);
  ok(await p.$('#skCv') != null, 'Chip Stacker opens');
  await p.click('[data-sk="start"]'); await sleep(300);
  let n = 0;
  for (let i = 0; i < 6; i++) { await p.evaluate(k => { const S = __sk.st; S.cur.x = S.stack[S.stack.length - 1].x + (k % 2 ? 1 : 9); S.cur.v = 0; }, i); await p.keyboard.press('Space'); n++; await sleep(250); }
  const h = await p.evaluate(() => __sk.st.n); ok(h >= 3, 'stacked ' + h + ' chips');
  await p.screenshot({ path: out + '/1-stacker.png' });
  await p.evaluate(() => { const S = __sk.st; S.cur.x = S.stack[S.stack.length - 1].x + 400; __sk.drop(); }); await sleep(1500);
  const best = await p.evaluate(() => __sk.best.stacker || 0); ok(best === h, 'best saved on the server (' + best + ')');
  await p.screenshot({ path: out + '/2-stacker-over.png' });
  await p.click('#cmodal [data-c="close"]'); await sleep(600);
  // Chip Shuffle: drag back and release
  await p.evaluate(() => __felt.pick({ kind: 'ng', game: 'toss' })); await sleep(800);
  await p.click('[data-sk="start"]'); await sleep(300);
  for (let k = 0; k < 5; k++) {
    await p.evaluate(() => { __sk.tos.drift = 0; });
    const bx = await p.$eval('#skCv', c => { const r = c.getBoundingClientRect(); return { x: r.left, y: r.top, s: r.width / 400 }; });
    const c = await p.evaluate(() => ({ x: __sk.tos.cur.x, y: __sk.tos.cur.y }));
    await p.mouse.move(bx.x + c.x * bx.s, bx.y + c.y * bx.s); await p.mouse.down();
    await p.mouse.move(bx.x + (c.x + (k - 2) * 2) * bx.s, bx.y + (c.y + 58) * bx.s, { steps: 6 }); await p.mouse.up();
    if (k === 0) { await sleep(500); await p.screenshot({ path: out + '/3-shuffle-slide.png' }); }
    await p.waitForFunction(() => __sk.tos.cur && !__sk.tos.cur.moving || __sk.tos.over, null, { timeout: 8000 }).catch(() => {}); await sleep(700);
  }
  await sleep(1500);
  const sc = await p.evaluate(() => ({ s: __sk.tos.score, over: __sk.tos.over, best: __sk.best.toss })); ok(sc.over && sc.s > 0, 'five chips slid, scored ' + sc.s);
  ok(sc.best === sc.s, 'shuffle best saved (' + sc.best + ')');
  await p.screenshot({ path: out + '/4-shuffle-over.png' });
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
