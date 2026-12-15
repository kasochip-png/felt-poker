// Reconnect and rejoin: (1) close the tab while at a table, reopen -> "Rejoin" bar takes you back;
// (2) the server restarts mid-game -> the table comes back and play continues; (3) slow-connection note stays hidden on a good link.
// Usage: PORT=3321 node e2e/reconnect.js   (starts and restarts its own server)
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = +process.env.PORT || 3321, URL0 = 'http://localhost:' + PORT + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
let srv; const start = () => new Promise(r => { srv = spawn('node', [path.join(__dirname, '../server/index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: '/tmp/reconn-bank-' + PORT + '.json' }) }); srv.stdout.on('data', d => { if (/listening/.test(d)) r(); }); });
(async () => {
  await start();
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 820 } });
  let p = await ctx.newPage(); p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  await p.goto(URL0 + '?classic&flat'); await p.waitForSelector('#nameIn'); await p.fill('#nameIn', 'Rae'); await p.click('#nameForm button');
  await p.waitForSelector('[data-v="host"]'); await p.click('[data-v="host"]'); await p.selectOption('#botsIn', '3'); await p.click('#createBtn');
  await p.waitForFunction(() => /#room-/.test(location.hash)); const code = await p.evaluate(() => location.hash.slice(6));
  await p.waitForSelector('[data-a="start"]'); await p.click('[data-a="start"]'); await sleep(2500);
  // 2: server restart mid-game
  srv.kill(); await sleep(800); await start();
  await p.waitForFunction(() => !document.getElementById('netbar'), null, { timeout: 15000 }).catch(() => {});
  await sleep(3000);
  const back = await p.evaluate(c => fetch('/').then(() => 1) && new Promise(r => window.claude.use('db').then(db => db.doc('rooms/' + c).get()).then(s => r(s.exists))), code);
  ok(back, 'table ' + code + ' is back on the server after a restart');
  const seats = await p.evaluate(() => document.querySelectorAll('.seat').length); ok(seats > 0, 'table still on screen (' + seats + ' seats)');
  // 1: close the tab, reopen the site without the link
  await p.close(); p = await ctx.newPage(); p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  await p.goto(URL0 + '?classic&flat');
  const bar = await p.waitForSelector('#rejoinBar', { timeout: 10000 }).catch(() => null); ok(!!bar, 'Rejoin bar offered after closing the tab');
  if (bar) { await p.click('[data-rj="go"]'); await p.waitForFunction(c => location.hash === '#room-' + c, code, { timeout: 8000 }).catch(() => {}); ok(await p.evaluate(c => location.hash === '#room-' + c, code), 'Rejoin takes you back to ' + code); }
  // leaving on purpose forgets it
  await p.evaluate(() => { history.replaceState(null, '', location.pathname + location.search); window.dispatchEvent(new HashChangeEvent('hashchange')); }); await sleep(800);
  ok(await p.evaluate(() => !localStorage.getItem('felt.lastRoom')), 'leaving the room clears the rejoin offer');
  await sleep(9000); ok(await p.evaluate(() => !document.getElementById('netSlow')), 'no slow-connection note on a fast link (ping ' + await p.evaluate(() => FELT_NET.ping()) + ' ms)');
  await b.close(); srv.kill(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); srv && srv.kill(); process.exit(1); });
