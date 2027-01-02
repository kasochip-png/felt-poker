// Chess Lounge + Give Me Money board in the real page: two players sit at board 1, play a few moves by clicking
// (2D board and the 3D board), a third watches and side-bets, then the tip board. Screenshots in OUTDIR.
// Usage: node e2e/chess-ui.js URL?v5=1 OUTDIR    (server: NEW_BANK=50000 TIP_MIN_HANDS=0 TIP_MIN_AGE_MS=0)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3391/?v5=1', out = process.argv[3] || '/tmp/felt-chess'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
async function player(b, name, vp) {
  const p = await (await b.newContext({ viewport: vp || { width: 1440, height: 900 }, deviceScaleFactor: 1 })).newPage();
  // nothing is painted unless SHOTS=1: three 3D windows at once are far too slow without a graphics chip, and the rules don't need pictures
  if (!process.env.SHOTS) await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'generateMipmap']) P[k] = function () {}; Object.defineProperty(P, 'getExtension', { value: (g => function (n) { return n === 'WEBGL_multi_draw' ? null : g.call(this, n); })(P.getExtension) }); });
  p.on('pageerror', e => { console.log('PAGEERROR', name, e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx, [data-cz="noticex"]'); if (!x || !(await x.isVisible())) break; await x.click({ timeout: 1500 }).catch(() => {}); await sleep(600); } };
  await p.goto(URL0, { timeout: 180000 }); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500); await closeAll();
  if (!(await p.evaluate(n => __felt.call('comp.signup', { name: n, pin: '1234', dev: 'chess' + n + 'xxxxxxxx' }).then(r => { __felt.got(r); return !!r.token; }), name))) { console.log('FAIL sign up', name); fails++; }
  await sleep(1500); await closeAll();
  p.closeAll = closeAll; return p;
}
const click = (p, sq) => p.click('#chUI .ch2d [data-sq="' + sq + '"]');
(async () => {
  const b = await chromium.launch({ args: GL });
  const tag = Math.floor(Math.random() * 900 + 100);
  const A = await player(b, 'Maya' + tag), B = await player(b, 'Alex' + tag);
  const S = await player(b, 'Rail' + tag, { width: 1366, height: 768 });
  ok(await A.evaluate(() => window.FELT_CL3 && FELT_CL3.ready && FELT_CL3.pieceCount >= 128), 'lounge built: ' + await A.evaluate(() => FELT_CL3.pieceCount) + ' pieces on the boards');
  ok(await A.evaluate(() => !!FELT_CASINO.pathDebug('chess') && !!FELT_CASINO.pathDebug('beg')), 'the boards and the tip board are reachable on foot');
  // overview shot of the lounge
  await A.evaluate(() => FELT_CASINO.debugCam([-6.5, 4.2, 22], [-14, 0.6, 12.5], 55)); await sleep(1500); await A.screenshot({ path: out + '/1-lounge.png' });
  await A.evaluate(() => FELT_CASINO.debugCam([-14.2, 2.0, 24.5], [-14.2, 1.7, 19.4], 55)); await sleep(1200); await A.screenshot({ path: out + '/2-tipboard-empty.png' });
  // A sits at board 1
  await A.evaluate(() => __felt.pick({ kind: 'chess', board: 1 })); await A.waitForSelector('#chUI.on [data-ch="sit"]', { timeout: 15000 }).catch(() => {});
  ok(await A.$('#chUI.on') != null, 'board 1 opens');
  await A.click('#chUI [data-ch="sit"]'); await sleep(800);
  await B.evaluate(() => __felt.pick({ kind: 'chess', board: 1 })); await B.waitForSelector('#chUI.on [data-ch="sit"]', { timeout: 15000 }).catch(() => {});
  await B.click('#chUI [data-ch="sit"]'); await sleep(900);
  const cA = await A.evaluate(() => { const s = __chess.CHS.st, me = __chess.me().id; return s.seats.w && s.seats.w.pid === me ? 'w' : 'b'; });
  const W = cA === 'w' ? A : B, Bk = cA === 'w' ? B : A;
  await A.click('#chUI [data-ch="tc"][data-v="rapid_10"]'); await sleep(400);
  await A.click('#chUI [data-ch="wager"][data-v="500"]'); await sleep(700);
  await A.screenshot({ path: out + '/3-setup-card.png' });
  await S.evaluate(() => __felt.pick({ kind: 'chess', board: 1 })); await sleep(1500);
  await B.click('#chUI [data-ch="ready"]'); await sleep(500);
  await A.click('#chUI [data-ch="wager"][data-v="1000"]'); await sleep(800);
  ok(await B.evaluate(() => !__chess.CHS.st.ready[__chess.CHS.st.seats.w.pid === __chess.me().id ? 'w' : 'b']), 'raising the wager clears the other player’s Lock');
  await A.click('#chUI [data-ch="ready"]'); await sleep(400); await B.click('#chUI [data-ch="ready"]'); await sleep(1200);
  ok(await A.evaluate(() => __chess.CHS.st.phase === 'active' && __chess.CHS.st.pot === 2000), 'match on, pot 2,000');
  // spectator joins and bets
  await S.waitForSelector('#chBetAmt', { timeout: 30000 }).catch(() => {}); await S.screenshot({ path: out + '/7a-spec-open.png' });
  await S.fill('#chBetAmt', '250'); await S.click('#chUI [data-ch="bet"][data-v="w"]'); await sleep(800);
  ok(await S.evaluate(() => __chess.CHS.bet && __chess.CHS.bet.amount === 250), 'spectator side bet placed');
  // White plays e4 on the 2D board
  for (const pg of [W, Bk]) { await pg.evaluate(() => { __chess.CHS.view = 'tactical'; }); await pg.keyboard.press('v'); await sleep(400); }
  ok(await W.$('#chUI .ch2d') != null, 'V switches to the flat 2D board');
  await click(W, 'e2'); await sleep(200); ok(await W.$$eval('#chUI .ch2d .dot', d => d.length) === 2, 'two legal dots for the e-pawn'); await click(W, 'e4'); await sleep(900);
  await click(Bk, 'e7'); await click(Bk, 'e5'); await sleep(900);
  await click(W, 'g1'); await click(W, 'f3'); await sleep(900);
  ok(await S.evaluate(() => __chess.CHS.st.moves.map(m => m[2]).join(' ')) === 'e4 e5 Nf3', 'moves reach the spectator: ' + await S.evaluate(() => __chess.CHS.st.moves.map(m => m[2]).join(' ')));
  await W.screenshot({ path: out + '/4-flat-2d.png' });
  // back to the 3D table view, Black plays by clicking the 3D board
  await Bk.keyboard.press('v'); await sleep(1400);
  const pt = async (pg, sq) => pg.evaluate(sq => { const C = FELT_CASINO._dbg, T = C.THREE; const id = __chess.CHS.id; const P = new T.Vector3(); const f = 'abcdefgh'.indexOf(sq[0]), r = +sq[1] - 1;
    // board-local square centre -> world -> screen
    const b = FELT_CL3.boardPos(id); void b; const fo = FELT_CL3.focused; void fo; return null; }, sq);
  void pt;
  ok(await Bk.evaluate(() => __chess.CHS.view === 'table' && !!FELT_CL3.focused), 'Black is back in the over-the-table 3D view');
  await Bk.screenshot({ path: out + '/5-table-3d-black.png' });
  // play Nc6 via the 3D click path: find screen points for b8 and c6 by scanning squareAt
  const spots = await Bk.evaluate(() => { const want = { b8: null, c6: null }; for (let y = 80; y < innerHeight; y += 6) for (let x = 10; x < innerWidth - 360; x += 6) { const s = FELT_CL3.squareAt(x, y); if (s && s in want && !want[s]) want[s] = [x + 3, y + 3]; } return want; });
  ok(spots.b8 && spots.c6, '3D squares found on screen');
  if (spots.b8 && spots.c6) { await Bk.mouse.click(spots.b8[0] + 3, spots.b8[1] + 3); await sleep(300); await Bk.mouse.click(spots.c6[0] + 3, spots.c6[1] + 3); await sleep(1200); }
  ok(await W.evaluate(() => __chess.CHS.st.moves.length) === 4, 'Black moved by clicking the 3D board: ' + await W.evaluate(() => __chess.CHS.st.moves.map(m => m[2]).join(' ')));
  await W.keyboard.press('v'); await sleep(300); await W.keyboard.press('v'); await sleep(1500);
  await W.screenshot({ path: out + '/6-table-3d-white.png' });
  await S.screenshot({ path: out + '/7-spectator.png' });
  // a couple more moves, then resign; spectator wins the pool
  await W.keyboard.press('v'); await W.keyboard.press('v'); await sleep(300);
  // reload mid-game: you land back at your board
  await Bk.reload({ timeout: 180000 }); await Bk.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(4000); await Bk.closeAll(); await Bk.waitForFunction(() => __chess.CHS.open && __chess.CHS.st && __chess.CHS.st.moves.length === 4, null, { timeout: 30000 }).catch(() => {});
  ok(await Bk.evaluate(() => __chess.CHS.open && __chess.CHS.st && __chess.CHS.st.moves.length === 4), 'reloading puts Black straight back at the game');
  await Bk.click('#chUI [data-ch="resign"]'); await sleep(200); await Bk.click('#chUI [data-ch="resign"]'); await sleep(1500);
  ok(await W.evaluate(() => __chess.CHS.st.phase === 'over' && __chess.CHS.st.result.reason === 'resign'), 'resignation ends it');
  await W.screenshot({ path: out + '/8-post-game.png' });
  // Give Me Money board
  await A.evaluate(() => { __chess.close(); __felt.pick({ kind: 'beg' }); }); await sleep(800);
  ok(await A.$('#begUI') != null, 'tip board opens');
  await A.click('[data-beg="post"]'); await sleep(300); await A.click('[data-beg="tag"][data-v="saving"]'); await sleep(200);
  await A.fill('#begMsg', 'Need 400 more for the Golden Duck'); await A.fill('#begGoal', '400'); await A.click('[data-beg="pin"]'); await sleep(1000);
  await S.evaluate(() => { __chess.close(); __felt.pick({ kind: 'beg' }); }); await sleep(1000);
  const tipBtn = await S.$('#begUI [data-beg="tip"][data-a="250"]'); ok(!!tipBtn, 'spectator sees the plea with tip buttons');
  if (tipBtn) { await tipBtn.click(); await sleep(1000); }
  await S.screenshot({ path: out + '/9-tip-modal.png' });
  ok(await A.evaluate(() => __chess.BEG.cards.some(c => c.raised === 250)), 'the tip shows up live for the author');
  await S.click('[data-beg="close"]'); await sleep(500);
  await S.evaluate(() => FELT_CASINO.debugCam([-14.2, 2.0, 24.2], [-14.2, 1.75, 19.4], 52)); await sleep(1500); await S.screenshot({ path: out + '/10-tipboard-3d.png' });
  // phone portrait (close the desktop pages first: four software-GL pages at once starve the machine)
  for (const pg of [A, B, S]) await pg.close().catch(() => {});
  const ph = await player(b, 'Phone' + tag, { width: 390, height: 844 });
  await ph.evaluate(() => __felt.pick({ kind: 'chess', board: 2 })); await sleep(1200); await ph.click('#chUI [data-ch="sit"]'); await sleep(600); await ph.click('#chUI [data-ch="bot"][data-v="easy"]'); await sleep(600); await ph.click('#chUI [data-ch="ready"]'); await sleep(1500);
  ok(await ph.$('#chUI .ch2d') != null, 'phone portrait defaults to the 2D board');
  await ph.screenshot({ path: out + '/11-phone.png' });
  const ov = await ph.evaluate(() => { const r = document.querySelector('#chUI .ch2d').getBoundingClientRect(), d = document.querySelector('#chUI .chdock').getBoundingClientRect(); return r.bottom <= d.top + 1 && r.width >= 300; }); ok(ov, 'phone board fits above the panel');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
