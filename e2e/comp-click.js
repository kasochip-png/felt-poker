// Click through every competitive button with two real browsers. Usage: node e2e/comp-click.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/'; const out = process.argv[3] || '/tmp/felt-click'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
async function player(b, name) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 860 } })).newPage(); p.errs = [];
  p.on('pageerror', e => { p.errs.push(e.message); console.log('[' + name + '] PAGEERROR', e.message); });
  await p.goto(URL0 + '?classic&flat&as=' + name); await p.fill('#nameIn', name); await p.click('#nameForm button');
  await p.click('[data-v="comp"]'); await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-c="signup"]');
  await p.waitForSelector('.cacts'); return p;
}
const room = p => p.evaluate(() => __felt.L.room);
const click = async (p, sel, label) => { try { await p.click(sel, { timeout: 4000 }); await sleep(250); return true; } catch (e) { ok(false, 'click ' + (label || sel)); return false; } };
const closeModal = async p => { const c = await p.$('#cmodal [data-c="close"], #modal [data-a="close"]'); if (c) await c.click().catch(() => {}); await sleep(200); };
(async () => {
  const b = await chromium.launch();
  const A = await player(b, 'Ann1');
  // panel buttons
  await click(A, '[data-c="wheel"]', 'wheel'); await click(A, '[data-c="spin"]', 'spin'); await sleep(5200);
  ok(/\+/.test(await A.textContent('#cmodal')), 'wheel paid out'); await closeModal(A);
  await click(A, '[data-c="slots"]', 'slots'); await click(A, '[data-c="pull"]', 'pull'); await sleep(2400);
  ok(await A.$('#sres') !== null, 'slots spun'); await click(A, '[data-sbet="25"]', 'slot bet 25'); await closeModal(A);
  await click(A, '[data-c="leaders"]', 'leaders'); await A.waitForSelector('ol.lead, #cmodal .hint'); await closeModal(A);
  await click(A, '[data-c="invite"]', 'invite'); ok(await A.$('#cInvLink') !== null, 'invite modal'); await closeModal(A);
  for (const g of ['blackjack', 'inbetween', 'poker']) { await click(A, '[data-cg="' + g + '"]', 'game ' + g); ok((await A.$$('#cStakes option')).length >= 6, g + ' stakes list'); }
  await A.screenshot({ path: out + '/01-panel.png' });
  await click(A, '[data-c="quick"]', 'play now'); await A.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 });
  await sleep(1500);
  let r = await room(A); const code = r.code;
  ok(r.seats.filter(s => s && s.bot).length === 1, 'Play now opened a table with 1 bot, others walk in (' + r.seats.filter(s => s && s.bot).length + ')');
  ok(r.settings.listed && !r.settings.solo, 'table is public');
  const meIdA = await A.evaluate(() => __felt.me); const myA = r.seats.find(s => s && s.id === meIdA);
  ok(myA && myA.stack === r.settings.maxBuy, 'default buy-in is the full 100 big blinds (' + (myA && myA.stack) + ')');
  // header buttons
  for (const [sel, name] of [['[data-a="ranks"]', 'hand rankings'], ['[data-a="settings"]', 'settings'], ['[data-a="look"]', 'customize']]) { await click(A, sel, name); await A.screenshot({ path: out + '/02-' + name.replace(/ /g, '') + '.png' }); await A.keyboard.press('Escape'); await closeModal(A); }
  await click(A, '[data-a="sound"]', 'sound'); await click(A, '[data-a="sound"]', 'sound back');
  await click(A, '[data-a="side"]', 'hide side'); await click(A, '[data-a="side"]', 'show side');
  for (const t of ['lead', 'log', 'chat', 'players']) await click(A, '[data-tab="' + t + '"]', 'tab ' + t);
  await click(A, '[data-tab="chat"]'); await click(A, '[data-say="GG"]', 'say GG'); await click(A, '[data-tab="players"]');
  const st = await A.$('[data-a="start"]'); if (st) await st.click();
  // B uses Play now with the same stakes and should land at A's table
  const B = await player(b, 'Ben1');
  await click(B, '[data-c="quick"]', 'B play now'); await B.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }); await sleep(1500);
  ok((await room(B)).code === code, 'Play now put the second player at the same table');
  r = await room(B); ok(r.seats.filter(s => s && !s.bot).length === 2, 'two humans seated');
  // B shoves every hand until busted, A checks/calls
  await A.evaluate(() => { window.__ap = setInterval(() => { const x = document.querySelector('[data-a="check"]') || document.querySelector('[data-a="call"]'); if (x) x.click(); }, 500); });
  await B.evaluate(() => { window.__ap = setInterval(() => { const q = document.querySelector('[data-q="max"]'); if (q) { q.click(); const rb = document.getElementById('raiseBtn'); if (rb) rb.click(); return; } const x = document.querySelector('[data-a="call"]') || document.querySelector('[data-a="check"]'); if (x) x.click(); }, 500); });
  let busted = false, maxRaises = 0; const t0 = Date.now();
  while (Date.now() - t0 < 360000) { await sleep(1000); const rr = await room(B); maxRaises = Math.max(maxRaises, rr.raises || 0); if (await B.$('[data-a="comprebuy"]')) { busted = true; break; } }
  ok(maxRaises <= 4, 'raises per street stayed capped (max seen ' + maxRaises + ')');
  await B.evaluate(() => clearInterval(window.__ap));
  ok(busted, 'B busted and sees the Re-buy button');
  if (busted) {
    await B.screenshot({ path: out + '/03-busted.png' });
    await click(B, '[data-a="comprebuy"]', 're-buy'); await sleep(1500);
    const rr = await room(B), me = await B.evaluate(() => __felt.me), s = rr.seats.find(x => x && x.id === me);
    ok(s && s.stack === rr.settings.maxBuy, 'Re-buy restored the full original buy-in (' + (s && s.stack) + ')');
  }
  // time bank button appears near the end of a turn
  await A.evaluate(() => clearInterval(window.__ap));
  // A calls everything, so a bot may have busted A too: re-buy so A gets dealt in
  for (let i = 0; i < 12; i++) { const rb = await A.$('[data-a="comprebuy"]'); if (rb) { await rb.click(); await sleep(1500); break; } await sleep(500); }
  let sawTb = false; const t1 = Date.now();
  while (Date.now() - t1 < 60000) { await sleep(1000); const v = await A.$('#tbkBtn:not([hidden])'); if (v) { sawTb = true; await v.click(); await sleep(800); break; } }
  ok(sawTb, 'time bank button showed in the last seconds and was clickable');
  const rr2 = await room(A); if (sawTb) ok(rr2.turnExtra && rr2.turnExtra.ms > 0, 'time bank added time');
  // sit out, then leave and cash out
  await click(A, '[data-a="sitout"]', 'sit out'); await click(A, '[data-a="sitout"]', 'sit back in');
  for (const P of [A, B]) { await click(P, '[data-a="leave"]', 'leave'); await click(P, '[data-a="leavefree"]', 'cash out'); await sleep(1500); }
  ok(!(await A.evaluate(() => /#room-/.test(location.hash))), 'leaving returns to the home screen');
  const meA = await A.evaluate(() => window.FELT_NET.call('comp.me')); ok(meA.onTables === 0, 'no chips left on tables after leaving');
  ok(A.errs.length + B.errs.length === 0, 'no page errors');
  console.log(fails ? 'FAILED ' + fails : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
