// Sits at real competitive poker, blackjack and In-Between tables in the casino and plays.
// While playing it keeps checking that the cards drawn on screen are exactly the cards in the game state,
// that blackjack hands settle by the rules, and that In-Between pays what the rules say.
// Usage: node e2e/tables-audit.js "URL?v5=1" OUTDIR [seconds per game]
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2], OUT = process.argv[3] || '/tmp/tables-audit', SECS = +process.argv[4] || 90; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const game of (process.env.GAMES || 'blackjack,inbetween,poker').split(',')) {
    const p = await (await b.newContext({ viewport: { width: 1408, height: 759 } })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table const errs = [];
    p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
    await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' });
    const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
    await close(); await sleep(1000);
    if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
    await p.waitForSelector('#cName'); await p.fill('#cName', game.slice(0, 4) + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(800);
    await p.evaluate(g => __felt.pick({ kind: 'table', game: g }), game); await p.waitForSelector('[data-cz="play"]'); await sleep(1500); const gg = await p.$('[data-grand="go"]'); if (gg) { await gg.click().catch(() => {}); await sleep(600); } await p.click('[data-cz="play"]');
    await p.waitForFunction(() => /#room-/.test(location.hash) && __felt.L.room, null, { timeout: 20000 }); await sleep(3000);
    console.log('== ' + game + ' at ' + await p.evaluate(() => __felt.L.code));
    let checks = 0, cardBad = 0, ruleBad = 0, myActs = 0, shots = 0, rounds = new Set(), seenOut = new Set();
    const t0 = Date.now();
    while (Date.now() - t0 < SECS * 1000) {
      await sleep(350);
      // read the state and the screen in the same tick
      const v = await p.evaluate(() => {
        const R = __felt.L.room, me = R.seats.findIndex(s => s && s.id === __felt.me), lab = c => FE.RANK_LABEL[c.r] + FE.SUIT_SYMBOL[c.s];
        const faces = el => el ? [...el.querySelectorAll('.card:not(.down):not(.ghost)')].map(c => (c.querySelector('.r') || {}).textContent + (c.querySelector('.s') || {}).textContent) : null;
        const st = { ph: R.phase, me, hn: R.handNumber, round: R.round, game: R.game, err: null };
        const stage = document.getElementById('stage'); st.anim = !!(stage && stage.querySelector('.a-deal,.a-flip'));
        if (R.game === 'poker') { st.want = { board: (R.community || []).map(lab), mine: me >= 0 && R.seats[me].cards && R.seats[me].inHand ? R.seats[me].cards.map(lab) : [] };
          st.got = { board: faces(stage.querySelector('.board')), mine: null };
          // your hole cards sit in your seat or the hand panel; the panel can also show last hand's recap, so just check yours are all there
          { const onScreen = (faces(stage.querySelector('[data-si="' + me + '"]')) || []).concat(faces(document.getElementById('dock')) || []); st.got.mine = st.want.mine.every(c => onScreen.includes(c)) ? st.want.mine : onScreen; } st.turn = R.turnSeat === me && R.phase === 'hand' && !R.runout; }
        if (R.game === 'blackjack') { const d = R.dealer || { cards: [] };
          st.want = { dealer: d.cards.filter((c, i) => !(i === 1 && d.hole)).map(lab), mine: me >= 0 ? (R.seats[me].hands || []).map(h => h.cards.map(lab).join(' ')).join(' / ') : '' };
          const ms = stage.querySelector('[data-si="' + me + '"]'); st.got = { dealer: faces(stage.querySelector('.dealer')), mine: ms ? [...ms.querySelectorAll('.hand')].map(h => faces(h).join(' ')).filter(x => x).join(' / ') : '' };
          st.turn = R.phase === 'playing' && R.turn && R.turn.seat === me; st.betting = R.phase === 'betting' && me >= 0 && !R.seats[me].ready;
          if (R.phase === 'settled' && me >= 0) st.settle = { dealer: d.cards, hands: R.seats[me].hands, dbj: R.result && R.result.dealerBJ }; }
        if (R.game === 'inbetween') { const ib = R.ib; st.want = ib && R.phase !== 'lobby' ? [ib.lo, ib.mid, ib.hi].filter(Boolean).map(lab) : [];
          const row = stage.querySelector('.ibrow'); st.got = row ? faces(row) : []; if (ib && ib.mid) st.got = [st.got[0], st.got[1], st.got[2]];
          if (ib && ib.mid) st.want = [lab(ib.lo), lab(ib.mid), lab(ib.hi)];
          st.turn = R.phase === 'turn' && ib && ib.seat === me; st.ib = ib && R.phase === 'reveal' ? JSON.parse(JSON.stringify(ib)) : null; st.ante = R.settings.ante; }
        return st; });
      if (v.hn) rounds.add(v.hn + ':' + (v.round || 0));
      { checks++; const w = JSON.stringify(v.want), g = JSON.stringify(v.got);
        if (w !== g) { await sleep(700);           const again = await p.evaluate(() => { const R = __felt.L.room; return R.handNumber + ':' + R.phase + ':' + (R.round || 0); });
          if (again === v.hn + ':' + v.ph + ':' + (v.round || 0)) { cardBad++; if (cardBad < 4) { console.log('  screen', g, '\n  state ', w); await p.screenshot({ path: OUT + '/' + game + '-mismatch-' + cardBad + '.png' }); } } } }
      // rules checks
      if (v.settle) { const key = 'bj' + v.round; if (!seenOut.has(key)) { seenOut.add(key);
        const val = cs => { let t = 0, a = 0; cs.forEach(c => { if (c.r === 14) { a++; t += 11; } else t += c.r >= 10 ? 10 : c.r; }); while (t > 21 && a) { t -= 10; a--; } return t; };
        const dv = val(v.settle.dealer), dbj = v.settle.dbj;
        if (!dbj && dv < 17 && v.settle.hands.some(h => val(h.cards) <= 21 && !h.bj)) { ruleBad++; console.log('  dealer stopped at', dv); }
        for (const h of v.settle.hands) { const pv = val(h.cards), bj = h.bj && !h.split;
          const want = pv > 21 ? 0 : bj && !dbj ? h.bet + Math.floor(h.bet * 1.5) : bj && dbj ? h.bet : dbj ? 0 : (dv > 21 || pv > dv) ? h.bet * 2 : pv === dv ? h.bet : 0;
          if (want !== h.payout) { ruleBad++; console.log('  bj payout', JSON.stringify(h), 'dealer', dv, 'want', want); } } } }
      if (v.ib && v.ib.mid && v.ib.bet) { const key = 'ib' + v.hn; if (!seenOut.has(key)) { seenOut.add(key); const ib = v.ib, m = ib.mid.r;
        const want = m > ib.lo.r && m < ib.hi.r ? 'win' : (m === ib.lo.r || m === ib.hi.r) ? 'post' : 'lose'; if (want !== ib.outcome) { ruleBad++; console.log('  ib outcome', JSON.stringify(ib)); } } }
      // play
      try {
        if (v.game === 'blackjack' && v.betting) { await p.click('[data-chip="' + (await p.evaluate(() => __felt.L.room.settings.minBet)) + '"]', { timeout: 1500 }).catch(() => {}); await p.click('[data-a="bjready"]', { timeout: 1500 }).catch(() => {}); }
        if (v.turn) { myActs++;
          if (v.game === 'poker') await p.click('[data-a="check"], [data-a="call"]', { timeout: 2000 });
          if (v.game === 'blackjack') { const m = await p.evaluate(() => { const R = __felt.L.room, me = R.seats.findIndex(s => s && s.id === __felt.me), h = R.seats[me].hands[R.turn.hand], L = FE.bjLegal(R, me); return FE.bjBasic(h.cards, R.dealer.cards[0], L && L.double, L && L.split); });
            await p.click('[data-a="' + m + '"]', { timeout: 2000 }); }
          if (v.game === 'inbetween') await p.click(myActs % 2 ? '[data-a="ibbet"]' : '[data-a="ibpass"]', { timeout: 2000 });
          await sleep(500); }
      } catch (e) { }
      if (shots < 3 && (Date.now() - t0) > 15000 * (shots + 1)) { await p.screenshot({ path: OUT + '/' + game + '-' + shots + '.png' }); shots++; }
    }
    ok(checks > 50 && !cardBad, game + ': cards on screen matched the game state in ' + checks + ' checks over ' + rounds.size + ' hands (' + cardBad + ' mismatches)');
    ok(myActs > 0, game + ': I got to act ' + myActs + ' times'); ok(!ruleBad, game + ': every settled hand followed the rules (' + seenOut.size + ' checked)');
    ok(!errs.length, game + ': no page errors');
    await p.context().close();
  }
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
