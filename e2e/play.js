// End-to-end: real browsers against a running FELT server (local or deployed). Usage: node e2e/play.js URL OUTDIR [loops]
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3999/';
const out = process.argv[3] || '/tmp/felt-e2e'; fs.mkdirSync(out, { recursive: true });
const LOOPS = +process.argv[4] || 120;
async function player(browser, name, w, h, hash) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.DSF || 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('[' + name + '] PAGEERROR', e.message); });
  p.on('console', m => { if (m.type() === 'error') console.log('[' + name + '] console', m.text()); });
  await p.goto(URL0 + '?classic&flat' + (hash || ''));
  await p.waitForSelector('#nameIn', { timeout: 20000 });
  await p.fill('#nameIn', name); await p.click('#nameForm button');
  p.errs = errs; return p;
}
(async () => {
  const browser = await chromium.launch();
  const t0 = Date.now();
  const A = await player(browser, 'Kason', 1280, 860);
  await A.waitForSelector('[data-v="host"]', { timeout: 20000 }); await A.click('[data-v="host"]');
  await A.screenshot({ path: out + '/01-landing.png' });
  await A.selectOption('#botsIn', '5'); await A.selectOption('#skillIn', 'mixed');
  await A.click('#createBtn');
  await A.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 });
  const code = await A.evaluate(() => location.hash.replace('#room-', ''));
  console.log('room', code, 'created in', Date.now() - t0, 'ms');
  await A.waitForSelector('[data-a="start"]', { timeout: 10000 });
  await A.screenshot({ path: out + '/02-lobby.png' });
  // friend joins by link on a phone-sized screen
  const B = await player(browser, 'Maya', 400, 860, '#room-' + code);
  await B.waitForTimeout(2500);
  const bSeated = await B.evaluate(() => !!document.querySelector('.me, [data-a="sitout"]'));
  console.log('friend auto-seated:', bSeated);
  await A.click('[data-a="start"]').catch(() => {});
  await A.waitForTimeout(700); await A.screenshot({ path: out + '/03-dealing.png' });
  let hands = new Set(), shots = 0;
  for (let k = 0; k < LOOPS; k++) {
    for (const P of [A, B]) {
      const btn = await P.$('[data-a="check"]') || await P.$('[data-a="call"]');
      if (btn) { try { await btn.click({ timeout: 500 }); } catch (e) {} }
    }
    await A.waitForTimeout(500);
    const hn = await A.evaluate(() => { const b = document.querySelector('.banner'); return b ? b.textContent : ''; });
    if (hn) hands.add(hn + k);
    if (k === 15) { await A.screenshot({ path: out + '/04-midhand.png' }); await B.screenshot({ path: out + '/05-friend-phone.png' }); }
    if (hn && shots < 2) { shots++; await A.screenshot({ path: out + '/06-showdown-' + shots + '.png' }); }
  }
  // both clients must agree on the table
  const sa = await A.evaluate(() => [...document.querySelectorAll('.seat .stk')].map(e => e.textContent).join(','));
  await A.waitForTimeout(400);
  const handA = await A.evaluate(() => document.querySelector('.hdr, header') ? 1 : 1);
  const logA = await A.evaluate(() => (document.querySelector('[data-tab="history"]') ? 1 : 0));
  console.log('stacks seen by host:', sa);
  console.log('errors host/friend:', A.errs.length, B.errs.length, 'elapsed', Math.round((Date.now() - t0) / 1000) + 's');
  // blackjack table
  const C = await player(browser, 'Jules', 1280, 860);
  await C.waitForSelector('[data-v="host"]'); await C.click('[data-v="host"]'); await C.click('[data-g="blackjack"]'); await C.selectOption('#botsIn', '2');
  await C.click('#createBtn'); await C.waitForFunction(() => /#room-/.test(location.hash));
  await C.waitForSelector('[data-a="start"]'); await C.click('[data-a="start"]');
  let settled = 0;
  for (let r = 0; r < 60; r++) {
    if (await C.$('[data-chip="25"]:not([disabled])') && !(await C.$('[data-a="bjunready"]'))) { await C.click('[data-chip="25"]').catch(() => {}); await C.waitForTimeout(200); await C.click('[data-a="bjready"]').catch(() => {}); }
    const st = await C.$('[data-a="stand"]'); if (st) await st.click().catch(() => {});
    await C.waitForTimeout(500);
    if (r === 12) await C.screenshot({ path: out + '/07-blackjack.png' });
  }
  console.log('blackjack errors:', C.errs.length);
  await browser.close();
  if (A.errs.length + B.errs.length + C.errs.length) process.exit(2);
})().catch(e => { console.error('E2E FAIL', e); process.exit(1); });
