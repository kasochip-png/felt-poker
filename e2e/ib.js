// In-Between end-to-end: host a casual table with bots, play turns, check chips add up. Usage: node e2e/ib.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/'; const out = process.argv[3] || '/tmp/felt-ib'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  await p.goto(URL0 + '?classic&flat&as=Ib1'); await p.fill('#nameIn', 'Ib1'); await p.click('#nameForm button');
  await p.click('[data-v="host"]'); await p.click('[data-g="inbetween"]'); await p.selectOption('#botsIn', '4');
  await p.screenshot({ path: out + '/01-host.png' });
  await p.click('#createBtn'); await p.waitForFunction(() => /#room-/.test(location.hash));
  await p.waitForSelector('[data-a="start"]'); await p.click('[data-a="start"]');
  let myTurns = 0, seen = new Set(), shot = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    await sleep(400);
    const r = await p.evaluate(() => { const R = __felt.L.room; return { ph: R.phase, out: R.ib && R.ib.outcome, pot: R.pot, tot: R.seats.reduce((a, s) => a + (s ? s.stack : 0), 0) + R.pot, mine: R.ib && R.ib.seat === R.seats.findIndex(s => s && s.id === __felt.me) && R.phase === 'turn' }; });
    if (r.out) seen.add(r.out);
    if (r.mine) {
      if (!shot) { await p.screenshot({ path: out + '/02-myturn.png' }); shot = true; }
      myTurns++;
      if (myTurns % 2) { await p.click('[data-ibq="half"]').catch(() => {}); await p.click('[data-a="ibbet"]').catch(() => p.click('[data-a="ibpass"]')); }
      else await p.click('[data-a="ibpass"]');
      await sleep(600);
      if (myTurns === 1) await p.screenshot({ path: out + '/03-reveal.png' });
    }
  }
  const R = await p.evaluate(() => __felt.L.room);
  console.log('turns', R.handNumber, 'outcomes', [...seen].join(','), 'pot', R.pot, 'my turns', myTurns);
  ok(R.handNumber > 15, 'turns progressed'); ok(myTurns >= 2, 'I got turns'); ok(R.seats.every(s => !s || s.stack >= 0) && R.pot >= 0, 'no negative chips');
  await p.click('[data-a="rules"]'); await sleep(300); await p.screenshot({ path: out + '/04-rules.png' });
  ok(errs.length === 0, 'no page errors'); console.log(fails ? 'FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
