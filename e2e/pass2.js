// FELT Pass Season 2: the switch on Jan 1, 100 growing tiers, fast-XP daily cap, last season's leftovers, Season 2 looks.
// Usage: node e2e/pass2.js URL OUTDIR SWITCH_MS   (server env FAIRPLAY_TEST=1 DOUBLE_XP=0 PASS_S2_AT_MS=SWITCH_MS)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/', out = process.argv[3] || '/tmp/felt-pass2', AT = +process.argv[4]; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  const ctx = await browser.newContext({ viewport: { width: 1408, height: 759 }, deviceScaleFactor: 1 }); await ctx.addInitScript(() => localStorage.setItem('felt.grand', '5.0')); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  await p.goto(URL0 + '?v5=1'); await p.waitForFunction(() => window.__felt && window.__felt.call, null, { timeout: 30000 }); await sleep(1500);
  const call = (ev, a) => p.evaluate(([ev, a]) => __felt.call(ev, a).then(r => { if (r && r.player) __felt.got(r); return r; }, e => ({ error: e.message })), [ev, a]);
  const closeGrand = async () => { await sleep(600); await p.evaluate(() => { const b = document.querySelector('[data-grand="go"]'); if (b) b.click(); const g = document.getElementById('czGrand'); if (g) g.remove(); }); await sleep(400); };
  const openPass = async (name) => { await closeGrand(); await p.evaluate(() => { const s = document.querySelector('.czsheet [data-cz="back"], [data-cz="close"]'); document.querySelector('[data-cz="pass"]').click(); }); await sleep(800); await p.screenshot({ path: out + '/' + name + '.png' }); };
  let me = await call('comp.signup', { name: 'S' + Date.now().toString(36).slice(-6), pin: '1234' });
  ok(me.pass && me.pass.tiers === 50 && me.pass.nextIn > 0, 'before the switch: Season 1, 50 tiers, Season 2 countdown ' + Math.round((me.pass.nextIn || 0) / 1000) + 's');
  await call('test.grant', { xp: 3000 }); me = await call('comp.me', {});
  ok(me.pass.level === 6, 'Season 1 level 6 with 3,000 XP');
  await openPass('s1-teaser');
  ok(await p.evaluate(() => !!document.querySelector('.psnext')), 'Season 2 teaser shows on the pass screen');
  const wait = AT - Date.now() + 1500; if (wait > 0) { console.log('waiting ' + Math.round(wait / 1000) + 's for the switch'); await sleep(wait); }
  me = await call('comp.me', {});
  ok(me.pass.season === 's2' && me.pass.tiers === 100 && me.pass.xp === 0 && me.pass.level === 0, 'after the switch: Season 2, 100 tiers, fresh XP');
  ok(me.pass.missions.ids.length === 4 && me.pass.missions.weeks.ids.length === 3, 'four daily and three weekly missions');
  ok(me.pass.old === 6, 'six Season 1 rewards still to collect: ' + me.pass.old);
  await call('test.grant', { fast: 3000 }); me = await call('comp.me', {});
  ok(me.pass.xp === 2625, 'fast XP past the 2,500 daily cap earns a quarter: ' + me.pass.xp);
  ok(me.pass.capUsed === 3000 && me.pass.cap === 2500, 'cap shown to the player');
  ok(me.pass.level === 4 && me.pass.need === 680, 'growing tiers: level 4, tier 5 costs 680: lv ' + me.pass.level + ' need ' + me.pass.need);
  const bank0 = me.player.bank; let r = await call('comp.pass', { act: 'old' });
  ok(!r.error && r.prize && r.prize.multi === 6 && r.player.bank > bank0, 'collected last season leftovers: ' + (r.error || r.prize.multi + ' rewards'));
  ok(r.pass.old === 0 && r.pass.xp === 2625, 'leftovers gone and Season 2 XP kept');
  r = await call('comp.pass', { act: 'old' }); ok(/Nothing left/.test(r.error || ''), 'cannot collect twice');
  await call('test.grant', { xp: 7000 - 2625 }); me = await call('comp.me', {});
  ok(me.pass.level === 10, 'level 10 at 7,000 XP (tier 10 starts at 6,900): ' + me.pass.level);
  r = await call('comp.pass', { act: 'claim', tier: 9 });
  ok(!r.error && r.owned.includes('b_frost2'), 'tier 10 gives the Season 2 Frostbite look');
  await openPass('s2-pass');
  ok(await p.evaluate(() => document.querySelectorAll('.pst').length === 101 && !!document.querySelector('.pst.epic') && !!document.querySelector('.pssweep')), 'pass screen shows 100 tiers, milestone tiers and the clear-all bonus');
  await p.evaluate(() => { const t = document.getElementById('psTrack'); if (t) t.scrollIntoView(); }); await sleep(300); await p.screenshot({ path: out + '/s2-track.png' });
  await call('test.grant', { xp: 159000 }); me = await call('comp.me', {});
  ok(me.pass.level === 100 && me.pass.bonus >= 1, 'all 100 tiers at 159,000 XP, then bonus boxes');
  r = await call('comp.pass', { act: 'all' }); ok(!r.error && r.pass.claimed.length === 100 && r.owned.includes('b_prism'), 'claim all gives every tier and the Prism look');
  ok(!errs.length, 'no page errors');
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all season 2 checks passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
