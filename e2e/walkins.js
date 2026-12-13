// Bots walk in over time: sit at a table with one bot and watch more bots sit down (start the server with WALK_SCALE=0.1).
// Usage: node e2e/walkins.js URL
const { chromium } = require('playwright');
const URL0 = process.argv[2] || 'http://localhost:3999/'; const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  await p.goto(URL0 + '?classic&flat&as=Solo1'); await p.waitForSelector('#nameIn'); await p.fill('#nameIn', 'Solo1'); await p.click('#nameForm button');
  await p.waitForSelector('[data-v="comp"]'); await p.click('[data-v="comp"]');
  await p.fill('#cName', 'Solo1'); await p.fill('#cPin', '1234'); await p.click('[data-c="signup"]'); await p.waitForSelector('.cacts');
  await p.click('[data-c="quick"]'); await p.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }); await sleep(1500);
  const bots = () => p.evaluate(() => __felt.L.room.seats.filter(s => s && s.bot).length);
  const b0 = await bots(); ok(b0 === 1, 'starts with one bot (' + b0 + ')');
  const t0 = Date.now(); let seen = [b0];
  while (Date.now() - t0 < 60000) { await sleep(2000); const n = await bots(); if (n !== seen[seen.length - 1]) { seen.push(n); console.log('  bots now', n, 'after', ((Date.now() - t0) / 1000).toFixed(0) + 's'); } }
  const log = await p.evaluate(() => (__felt.L.room.log || []).map(x => x.text || x.t || x).filter(x => /sits down|leaves/.test(String(x))).slice(-6));
  console.log('  log', JSON.stringify(log));
  ok(Math.max(...seen) >= 3, 'bots walked in over time (max ' + Math.max(...seen) + ')');
  ok(seen[1] === b0 + 1 || seen.length === 1 || seen[1] < b0, 'they arrive one at a time');
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
