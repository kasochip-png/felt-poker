// Competitive end-to-end: signup, full-bot table, friend joins with an invite link and replaces a bot,
// plays 10 hands, cashes out, and both players get the invite bonus. Usage: node e2e/comp.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/';
const out = process.argv[3] || '/tmp/felt-comp'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function player(browser, name, q, hash) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', e => { p.errs.push(e.message); console.log('[' + name + '] PAGEERROR', e.message); });
  await p.goto(URL0 + '?classic&flat&as=' + name + (q || '') + (hash || ''));
  await p.waitForSelector('#nameIn', { timeout: 20000 }); await p.fill('#nameIn', name); await p.click('#nameForm button');
  return p;
}
const meOf = p => p.evaluate(() => window.FELT_NET.call('comp.me'));
function autoplay(p) { return p.evaluate(() => { window.__ap = setInterval(() => { const b = document.querySelector('[data-a="check"]') || document.querySelector('[data-a="call"]'); if (b) b.click(); }, 400); }); }
(async () => {
  const browser = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  const A = await player(browser, 'Host1');
  await A.waitForSelector('[data-v="comp"]'); await A.click('[data-v="comp"]');
  await A.fill('#cName', 'Host1'); await A.fill('#cPin', '1234'); await A.click('[data-c="signup"]');
  await A.waitForSelector('.cacts'); await A.screenshot({ path: out + '/01-comp-panel.png' });
  ok(await A.$('#cBots') === null && await A.$('#cListed') === null, 'no bot or difficulty controls in competitive panel');
  await A.click('[data-c="invite"]'); await A.waitForSelector('#cInvLink');
  const link = await A.inputValue('#cInvLink'); ok(/\?ref=Host1$/.test(link), 'invite link ' + link);
  await A.screenshot({ path: out + '/02-invite.png' }); await A.click('#cmodal [data-c="close"]');
  await A.click('[data-c="quick"]'); await A.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 });
  const code = await A.evaluate(() => location.hash.replace('#room-', '')); await sleep(1200);
  let room = await A.evaluate(() => __felt.L.room);
  ok(room.seats.filter(s => s && s.bot).length === 1, 'table starts with (want 1, more walk in) ' + room.seats.filter(s => s && s.bot).length + ' bots');
  ok(room.seats.every(s => !s || !s.bot || s.skill === 'expert'), 'all bots are Expert');
  ok(await A.$('[data-a="addbot"],[data-a="fill"],[data-a="skill"]') === null, 'no add-bot / fill / skill buttons');
  ok(await A.$('[data-a="leave"]') !== null, 'leave button is there');
  // cheat attempt: lower a bot's skill through a raw write
  const cheat = await A.evaluate(async () => { const r = JSON.parse(JSON.stringify(__felt.L.srv || __felt.L.room)); const i = r.seats.findIndex(s => s && s.bot); r.seats[i].skill = 'beginner'; try { await window.FELT_NET.call('cas', { path: 'rooms/' + r.code, data: r, expect: r.rev }); return 'accepted'; } catch (e) { return e.message; } });
  ok(/Expert|only change through moves/.test(cheat), 'server refuses beginner bots: ' + cheat);
  await autoplay(A);
  const B = await player(browser, 'Pal1', '&ref=Host1', '#room-' + code);
  await B.waitForSelector('[data-a="compsit"]', { timeout: 15000 }); await B.click('[data-a="compsit"]');
  await B.waitForSelector('#cName'); await B.screenshot({ path: out + '/03-friend-signup.png' });
  await B.fill('#cName', 'Pal1'); await B.fill('#cPin', '5555'); await B.click('#cmodal [data-c="signup"]');
  await B.waitForSelector('[data-c="buy"]', { timeout: 15000 }); await B.click('[data-c="buy"]');
  await B.waitForFunction(() => __felt.L.room && __felt.L.room.seats.some(s => s && !s.bot && s.id === __felt.me), null, { timeout: 30000 });
  room = await B.evaluate(() => __felt.L.room);
  ok(room.seats.filter(s => s && !s.bot).length === 2, 'friend seated (2 humans)');
  const m0 = await meOf(B); ok(m0.refer && m0.refer.invitedBy === 'Host1', 'friend sees invited by ' + (m0.refer && m0.refer.invitedBy));
  await autoplay(B);
  const h0 = room.handNumber; let t = Date.now();
  while (Date.now() - t < 420000) { await sleep(3000); const h = await B.evaluate(() => __felt.L.room && __felt.L.room.handNumber); if (h - h0 >= 12) break; }
  console.log('hands played', (await B.evaluate(() => __felt.L.room.handNumber)) - h0);
  await B.screenshot({ path: out + '/04-playing.png' });
  const aBefore = (await meOf(A)).player.bank;
  await B.evaluate(() => clearInterval(window.__ap));
  await B.click('[data-a="leave"]'); await B.waitForSelector('[data-a="leavefree"]'); await B.click('[data-a="leavefree"]');
  let mA, mB; for (let k = 0; k < 30; k++) { await sleep(1000); mA = await meOf(A); mB = await meOf(B); if (mB.onTables === 0 && mA.refer.count) break; }
  console.log('friend onTables', mB.onTables, 'stats', JSON.stringify(mB.player.stats));
  ok(mA.player.bank - aBefore === mA.refer.bonus, 'host got +' + mA.refer.bonus + ' invite bonus (' + (mA.player.bank - aBefore) + ')');
  ok(mA.refer.count === 1, 'host refer count 1');
  ok(mB.player.stats.refPaid === true, 'friend bonus paid; friend bank ' + mB.player.bank);
  await A.screenshot({ path: out + '/05-host.png' });
  ok(A.errs.length + B.errs.length === 0, 'no page errors');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
