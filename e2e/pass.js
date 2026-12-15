// FELT Pass v2: missions, claim all, swap a mission, bonus boxes, and a screenshot of the pass screen.
// Usage: node e2e/pass.js URL OUTDIR   (server env FAIRPLAY_TEST=1 for test.grant)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/', out = process.argv[3] || '/tmp/felt-pass'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  const ctx = await browser.newContext({ viewport: { width: 1408, height: 759 }, deviceScaleFactor: 1 }); await ctx.addInitScript(() => localStorage.setItem('felt.grand', '5.0')); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  await p.goto(URL0 + '?v5=1'); await p.waitForFunction(() => window.__felt && window.__felt.call, null, { timeout: 30000 }); await sleep(1500);
  const call = (ev, a) => p.evaluate(([ev, a]) => __felt.call(ev, a).then(r => { if (r && r.player) __felt.got(r); return r; }, e => ({ error: e.message })), [ev, a]);
  const me0 = await call('comp.signup', { name: 'Pa' + Date.now().toString(36).slice(-6), pin: '1234' });
  const closeGrand = async (pg) => { await sleep(800); await pg.evaluate(() => { const b = document.querySelector('[data-grand="go"]'); if (b) b.click(); const g = document.getElementById('czGrand'); if (g) g.remove(); }); await sleep(500); };
  await closeGrand(p);
  ok(me0.pass && me0.pass.tiers === 50 && me0.pass.per === 500, 'pass has 50 tiers of 500 XP');
  ok(me0.pass.missions && me0.pass.missions.ids.length === 3, 'three daily missions: ' + me0.pass.missions.ids.join(','));
  // swap a mission for slots so we can finish it here
  let me = me0; const ids = me.pass.missions.ids;
  if (!ids.includes('slot')) { me = await call('comp.pass', { act: 'reroll', id: ids[0] }); ok(!me.error && me.pass.missions.rr, 'swapped a mission: ' + (me.error || me.pass.missions.ids.join(','))); const again = await call('comp.pass', { act: 'reroll', id: me.pass.missions.ids[1] }); ok(/already swapped/.test(again.error || ''), 'only one swap a day'); }
  const plays = { slot: [15, () => call('comp.slot', { bet: 10 }), 680], cr: [8, () => call('comp.craps', { bets: { field: 10 } }), 1150], rl: [5, () => call('comp.roulette', { bets: [{ k: 'red', amt: 10 }] }), 1550], wheel: [1, () => call('comp.spin', {}), 100] };
  const mid = (me.pass.missions.ids || []).find(id => plays[id]);
  if (mid) { const [n, f, gap] = plays[mid]; for (let i = 0; i < n; i++) { await f(); await sleep(gap); } await sleep(300); me = await call('comp.me', {}); ok(me.pass.missions.done.includes(mid), mid + ' mission completes and pays XP (xp now ' + me.pass.xp + ')'); }
  // lots of XP: claim everything in one go
  await call('test.grant', { xp: 26200 }); me = await call('comp.me', {});
  ok(me.pass.level === 50 && me.pass.bonus >= 1, 'level 50 with bonus boxes: lv ' + me.pass.level + ' bonus ' + me.pass.bonus);
  await closeGrand(p); await p.evaluate(() => document.querySelector('[data-cz="pass"]') && document.querySelector('[data-cz="pass"]').click()); await sleep(700);
  await p.screenshot({ path: out + '/pass-full.png' });
  const bank0 = me.player.bank;
  await p.evaluate(() => document.querySelector('[data-cz="pall"]').click()); await sleep(2600); await p.screenshot({ path: out + '/pass-claim-all.png' });
  me = await call('comp.me', {});
  ok(me.pass.claimed.length === 50 && me.pass.bonus === 0, 'claim all took all 50 tiers and the bonus');
  ok(me.player.bank - bank0 >= 151500, 'chips added: ' + (me.player.bank - bank0));
  ok(me.owned.includes('b_royal') && me.owned.includes('h_crown'), 'tier 50 gives Crown + Royal flush');
  const dup = await call('comp.pass', { act: 'all' }); ok(/Nothing to claim/.test(dup.error || ''), 'second claim all has nothing left');
  await p.click('[data-gfx="ok"]').catch(() => {}); await sleep(400);
  await ctx.close();
  const c2 = await browser.newContext({ viewport: { width: 1408, height: 759 } }); await c2.addInitScript(() => localStorage.setItem('felt.grand', '5.0')); const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
  await q.goto(URL0 + '?v5=1'); await q.waitForFunction(() => window.__felt && window.__felt.call, null, { timeout: 30000 }); await sleep(1500);
  const r = await q.evaluate(() => __felt.call('comp.signup', { name: 'Pb' + Date.now().toString(36).slice(-6), pin: '1234' }).then(r => { __felt.got(r); return r; }));
  await q.evaluate(() => __felt.call('test.grant', { xp: 3300 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r)));
  await closeGrand(q); await q.evaluate(() => document.querySelector('[data-cz="pass"]').click()); await sleep(700);
  await q.screenshot({ path: out + '/pass-midway.png' });
  ok(!errs.length, 'no page errors');
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all pass checks passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
