// Beats all nine bosses with real rounds at the real games (the scores for the skill games are sent straight in). Usage: node e2e/road-all.js "URL?open=0"
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 400, height: 260 } })).newPage(); await p.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); const P = WebGL2RenderingContext.prototype; for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced']) P[k] = function () {}; });
  await p.goto(process.argv[2], { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(1000);
  const out = await p.evaluate(async () => {
    const R = FELT_ROAD, L = [], nap = ms => new Promise(r => setTimeout(r, ms)), road = async () => (await R.call('comp.me', {})).road, T0 = Date.now();
    const play = { hilo: async () => { let r = await R.call('g.hilo', { act: 'start', bet: 10 }); for (let i = 0; i < 8 && r.run; i++) { await nap(700); if (r.run.steps) { await R.call('g.hilo', { act: 'cash' }); return; } const c = r.run.card.r; if (c === 2 || c === 14) { r = await R.call('g.hilo', { act: 'skip' }); continue; } r = await R.call('g.hilo', { act: 'guess', dir: c <= 8 ? 'hi' : 'lo' }); } },
      sicbo: () => R.call('g.sicbo', { bets: { small: 10 } }), dragontiger: () => R.call('g.dragontiger', { bets: { dragon: 10 } }), baccarat: () => R.call('g.baccarat', { bets: { player: 10 } }) };
    let st = await road(); while ((st.i | 0) < 9 && Date.now() - T0 < 150000) { const i = st.i | 0, B = FELT_GAMES.ROAD[i]; if (!st.on) await R.call('comp.road', {}); const k = L[i] || (L[i] = { name: B.name, rounds: 0, err: '' }); k.rounds++;
      try { if (B.match) { await play[B.game](); await nap(1550); } else { await R.call('comp.darts', { game: B.game, score: B.need }); await nap(4100); } } catch (e) { k.err = e.message; await nap(1000); } st = await road(); k.last = [st.w, st.l]; }
    return { st, L, bank: R.bank };
  });
  for (const k of out.L) console.log(k.name.padEnd(12), 'rounds', k.rounds, k.err); console.log(JSON.stringify(out.st), out.bank); await b.close(); console.log(out.st.i === 9 ? 'ALL GOOD' : 'FAILED'); process.exit(out.st.i === 9 ? 0 : 1);
})();
