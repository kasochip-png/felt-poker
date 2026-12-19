// Screenshots of the Exchange and Sportsbook rooms (?mkrooms=1 preview spot, far east). Server: FAIRPLAY_TEST=1 MARKETS_FAST=1 SPORTS_REAL=0.
// Usage: node e2e/rooms-shots.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = (process.argv[2] || 'http://localhost:3311/') + '?mkrooms=1', OUT = process.argv[3] || '/tmp/felt-rooms'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const team = (n, s, a, c, alt) => ({ displayName: n, shortDisplayName: s, abbreviation: a, color: c, alternateColor: alt || 'ffffff' });
const ev = (id, hrs, H, A, odds, state, hs, as, detail) => ({ id, date: new Date(Date.now() + hrs * 3600e3).toISOString(), status: { type: { state: state || 'pre', completed: state === 'post', name: state === 'post' ? 'STATUS_FINAL' : 'S', shortDetail: detail || '' } },
  competitions: [{ competitors: [{ homeAway: 'home', score: String(hs || 0), team: H }, { homeAway: 'away', score: String(as || 0), team: A }], odds: [odds] }] });
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 800 }, deviceScaleFactor: +(process.env.DPR || 1) })).newPage();
  let errs = 0; p.on('pageerror', e => { console.log('PAGEERROR', e.message); errs++; });
  const close = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Room' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  const NFL = [ev('n1', 20, team('Philadelphia Eagles', 'Eagles', 'PHI', '004c54', 'a5acaf'), team('Dallas Cowboys', 'Cowboys', 'DAL', '002a5c', 'b0b7bc'), { details: 'PHI -3.5', overUnder: 45.5, homeTeamOdds: { moneyLine: -175 }, awayTeamOdds: { moneyLine: 150 } }),
    ev('n2', -1, team('Kansas City Chiefs', 'Chiefs', 'KC', 'e31837', 'ffb612'), team('Buffalo Bills', 'Bills', 'BUF', '00338d', 'c60c30'), { details: 'KC -1', overUnder: 48.5 }, 'in', 17, 14, 'Q3 8:21'),
    ev('n3', 26, team('Green Bay Packers', 'Packers', 'GB', '204e32', 'ffb612'), team('Chicago Bears', 'Bears', 'CHI', '0b162a', 'c83803'), { details: 'GB -6.5', overUnder: 41.5, homeTeamOdds: { moneyLine: -280 }, awayTeamOdds: { moneyLine: 230 } })];
  const NBA = [ev('b1', 3, team('Boston Celtics', 'Celtics', 'BOS', '008348'), team('Denver Nuggets', 'Nuggets', 'DEN', '0e2240', 'fec524'), { details: 'BOS -5.5', overUnder: 228.5, homeTeamOdds: { moneyLine: -220 }, awayTeamOdds: { moneyLine: 180 } }),
    ev('b2', -1.5, team('Los Angeles Lakers', 'Lakers', 'LAL', '552583', 'fdb927'), team('Golden State Warriors', 'Warriors', 'GS', '1d428a', 'ffc72c'), { details: 'LAL -2', overUnder: 231.5 }, 'in', 88, 84, 'Q4 6:02'),
    ev('b3', 5, team('Minnesota Timberwolves', 'Timberwolves', 'MIN', '0c2340', '78be20'), team('Phoenix Suns', 'Suns', 'PHX', '1d1160', 'e56020'), { details: 'MIN -4', overUnder: 219.5, homeTeamOdds: { moneyLine: -170 }, awayTeamOdds: { moneyLine: 145 } })];
  await p.evaluate(a => Promise.all([__felt.call('test.sbr', { lg: 'nfl', raw: a[0] }), __felt.call('test.sbr', { lg: 'nba', raw: a[1] })]), [NFL, NBA]);
  await sleep(1000);
  const shot = async (n, pos, look, fov) => { await p.evaluate(a => FELT_CASINO.debugCam(a[0], a[1], a[2]), [pos, look, fov || 60]); await sleep(3500); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  // Exchange at (160, 0), 28 x 24, entrance +z
  await shot('exchange-from-door', [160, 2.2, 11.5], [160, 3.5, -12], 66);
  await shot('exchange-wall', [160, 3.0, 2], [160, 4.6, -12], 60);
  await shot('exchange-floor', [150, 4.2, 9], [163, 1.5, -3], 62);
  await shot('exchange-bull', [153, 1.8, 5.5], [146, 1.2, 9], 55);
  // Sportsbook at (200, 0), 30 x 26
  await shot('sports-from-seats', [200, 3.4, 9.5], [200, 4.4, -13], 66);
  await shot('sports-wall', [200, 4.2, -2], [200, 5.0, -13], 62);
  await shot('sports-windows', [196, 2.4, 7], [186, 1.6, 0], 62);
  await shot('sports-cube', [204, 2.0, 4], [200, 7.6, -2.5], 62);
  await shot('sports-racebook', [27.0, 2.4, 70.5], [28.6, 2.4, 78.7], 62);
  await shot('bank-hall', [240, 2.4, 8.5], [240, 4.0, -10], 66);
  await shot('bank-vault', [242, 2.0, -2], [239, 3.5, -10], 60);
  console.log('errors', errs); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
