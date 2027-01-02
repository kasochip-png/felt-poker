// Exchange v2 + real-games Sportsbook screens in a browser (screenshots). Server: FAIRPLAY_TEST=1 MARKETS_FAST=1 SPORTS_REAL=0.
// Usage: node e2e/markets2-ui.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/', OUT = process.argv[3] || '/tmp/felt-markets2'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const team = (n, s, a, c, rec) => ({ displayName: n, shortDisplayName: s, abbreviation: a, color: c, alternateColor: 'ffffff' });
const ev = (id, hrs, H, A, odds, state, hs, as, detail) => ({ id, date: new Date(Date.now() + hrs * 3600e3).toISOString(), status: { type: { state: state || 'pre', completed: state === 'post', name: state === 'post' ? 'STATUS_FINAL' : 'S', shortDetail: detail || '' } },
  competitions: [{ competitors: [{ homeAway: 'home', score: String(hs || 0), team: H, records: [{ summary: '10-4' }] }, { homeAway: 'away', score: String(as || 0), team: A, records: [{ summary: '9-5' }] }], odds: [odds] }] });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 860 }, deviceScaleFactor: +(process.env.DPR || 1) })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Trader' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  await p.evaluate(() => __felt.call('test.grant', { chips: 500000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r))); await sleep(800);
  const shot = async n => { await sleep(400); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  const open = async g => { await p.evaluate(g => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: g }); }, g); await sleep(1500); };
  // exchange: buy, then a limit buy + stop-loss, candles
  await open('stocks'); await p.waitForSelector('#mkChart');
  await p.click('[data-mk="sel"][data-v="ROKT"]'); await p.click('[data-mk="n"][data-v="100"]'); await p.click('[data-mk="buy"]'); await sleep(1200);
  ok(await p.evaluate(() => MK.st.me.hold.ROKT && MK.st.me.hold.ROKT.n === 100), 'bought 100 ROKT');
  await p.click('[data-mk="ot"][data-v="stop"]'); await sleep(300);
  const px = await p.evaluate(() => Math.floor(MK.st.P.ROKT * 0.995 * 100) / 100); await p.fill('#mkPx', String(px)); await p.click('#mkOrd'); await sleep(1200);
  ok(await p.evaluate(() => (MK.st.orders || []).length === 1), 'stop-loss placed at ' + px);
  await p.click('[data-mk="ot"][data-v="buy"]'); const px2 = await p.evaluate(() => Math.floor(MK.st.P.ROKT * 0.99 * 100) / 100); await p.fill('#mkPx', String(px2)); await p.click('#mkOrd'); await sleep(1200);
  ok(await p.evaluate(() => (MK.st.orders || []).length === 2), 'limit buy placed at ' + px2);
  await sleep(6000); await shot('exchange-candles');
  ok(await p.evaluate(() => !!(MK.cnd && MK.cnd.c.length)), 'candles loaded: ' + (await p.evaluate(() => MK.cnd && MK.cnd.c.length)));
  await p.click('[data-mk="tf"][data-v="15m"]'); await sleep(1200);
  await p.click('[data-mk="sec"][data-v="tech"]'); await sleep(500); await shot('exchange-tech');
  // sportsbook: inject real-looking games
  const NFL = [ev('n1', 20, team('Philadelphia Eagles', 'Eagles', 'PHI', '004c54'), team('Dallas Cowboys', 'Cowboys', 'DAL', '002a5c'), { details: 'PHI -3.5', overUnder: 45.5, homeTeamOdds: { moneyLine: -175 }, awayTeamOdds: { moneyLine: 150 } }),
    ev('n2', 0.5, team('Kansas City Chiefs', 'Chiefs', 'KC', 'e31837'), team('Buffalo Bills', 'Bills', 'BUF', '00338d'), { details: 'KC -1', overUnder: 48.5, homeTeamOdds: { moneyLine: -115 }, awayTeamOdds: { moneyLine: -105 } }, 'in', 17, 14, 'Q3 8:21')];
  const NBA = [ev('b1', 3, team('Boston Celtics', 'Celtics', 'BOS', '008348'), team('Denver Nuggets', 'Nuggets', 'DEN', '0e2240'), { details: 'BOS -5.5', overUnder: 228.5, homeTeamOdds: { moneyLine: -220 }, awayTeamOdds: { moneyLine: 180 } }),
    ev('b2', -3, team('Los Angeles Lakers', 'Lakers', 'LAL', '552583'), team('Golden State Warriors', 'Warriors', 'GS', '1d428a'), { details: 'LAL -2', overUnder: 231.5 }, 'post', 118, 112, 'Final')];
  const EPL = [ev('e1', 26, team('Arsenal', 'Arsenal', 'ARS', 'ef0107'), team('Liverpool', 'Liverpool', 'LIV', 'c8102e'), { details: 'ARS -0.5', overUnder: 2.5, homeTeamOdds: { moneyLine: 125 }, awayTeamOdds: { moneyLine: 200 }, drawOdds: { moneyLine: 250 } })];
  await p.evaluate(a => Promise.all([__felt.call('test.sbr', { lg: 'nfl', raw: a[0] }), __felt.call('test.sbr', { lg: 'nba', raw: a[1] }), __felt.call('test.sbr', { lg: 'epl', raw: a[2] })]), [NFL, NBA, EPL]);
  await open('sports'); await sleep(800);
  ok(await p.evaluate(() => MK.sbr && MK.sbr.events.length >= 5), 'real board shows ' + (await p.evaluate(() => MK.sbr && MK.sbr.events.length)) + ' games');
  await p.click('[data-mk="rpick"][data-g="n1"][data-v="home"]'); await sleep(300); await p.fill('#mkStake', '5000'); await p.click('#mkBetBtn'); await sleep(1200);
  ok(await p.evaluate(() => (MK.sbr.mine || []).length === 1), 'bet on the Eagles placed');
  await p.click('[data-mk="rpick"][data-g="e1"][data-v="draw"]'); await sleep(300); await shot('sportsbook-real');
  await p.click('[data-mk="lg"][data-v="nba"]'); await sleep(400); await shot('sportsbook-nba');
  // bank
  await open('bank'); await p.fill('#mkAmt', '100000'); await p.click('[data-mk="dep"]'); await sleep(1500); await shot('bank');
  await p.setViewportSize({ width: 390, height: 844 }); await open('sports'); await sleep(800); await shot('sportsbook-phone');
  await open('stocks'); await sleep(1500); await shot('exchange-phone');
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
