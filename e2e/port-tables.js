// Checks the ported table features in Classic FELT and the Practice menu row.
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2] || 'http://localhost:3391/', OUT = process.argv[3] || '/tmp/port1'; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
async function player(browser, name, w, h, hash) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); p.errs = [];
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  p.on('pageerror', e => { p.errs.push(e.message); console.log('[' + name + '] PAGEERROR', e.message); });
  await p.goto(URL0 + '?classic&flat' + (hash || '')); await p.waitForSelector('#nameIn', { timeout: 20000 });
  await p.fill('#nameIn', name); await p.click('#nameForm button'); return p;
}
async function settingsText(P) { await P.evaluate(() => { const m = document.querySelector('[data-a="more"]'); if (m) m.click(); }); await sleep(300); await P.evaluate(() => { const b = document.querySelector('[data-a="settings"]'); if (b) b.click(); }); await sleep(500); const t = await P.evaluate(() => (document.querySelector('.modal') || document.body).innerText); return t; }
(async () => {
  const browser = await chromium.launch();
  const A = await player(browser, 'Kason', 1280, 860);
  await A.waitForSelector('[data-v="host"]'); await A.click('[data-v="host"]');
  const form = await A.evaluate(() => document.body.innerText);
  await A.evaluate(() => { const d = [...document.querySelectorAll('summary,button')].find(e => /Chips, blinds/.test(e.textContent)); if (d) d.click(); }); await sleep(300); const form2 = await A.evaluate(() => document.body.innerText); ok(/7-2 game/i.test(form2), 'create form offers the 7-2 game');
  await A.selectOption('#botsIn', '3'); await A.click('#createBtn');
  await A.waitForFunction(() => /#room-/.test(location.hash)); const code = await A.evaluate(() => location.hash.replace('#room-', ''));
  await A.waitForSelector('[data-a="start"]');
  let st = await settingsText(A);
  for (const w of ['7-2 game', 'Bomb pots', 'Blinds', 'Welcome note', 'Most in one hand', 'All-in or fold']) ok(st.toLowerCase().includes(w.toLowerCase()), 'poker table settings show ' + w);
  await A.screenshot({ path: OUT + '/01-poker-settings.png' });
  await A.keyboard.press('Escape'); await A.evaluate(() => { const c = document.querySelector('[data-a="close"]'); if (c) c.click(); }); await sleep(300);
  const B = await player(browser, 'Maya', 420, 860, '#room-' + code); await sleep(2500);
  await A.click('[data-a="start"]').catch(() => {});
  let why = '', copy = false, spr = false;
  for (let k = 0; k < 70 && !(why && copy); k++) {
    for (const P of [A, B]) { const b = await P.$('[data-a="check"]') || await P.$('[data-a="call"]'); if (b) { try { await b.click({ timeout: 400 }); } catch (e) {} } }
    await sleep(450);
    const r = await A.evaluate(() => ({ why: (document.querySelector('.banner .why') || {}).textContent || '', copy: !!document.querySelector('[data-a="copyhand"]'), spr: /SPR/.test(document.body.innerText) }));
    if (r.why) why = r.why; if (r.copy) copy = true; if (r.spr) spr = true;
  }
  ok(!!why, 'showdown explains why the hand won: "' + why + '"'); ok(spr, 'SPR shows on the poker table');
  await A.screenshot({ path: OUT + '/02-poker-play.png' });
  // players tab: mute button for the friend
  await A.evaluate(() => { const t = document.querySelector('[data-tab="players"]'); if (t) t.click(); }); await sleep(300);
  const mute = await A.$('[data-a="mute"]'); ok(!!mute, 'Players tab has a Mute button for the friend');
  if (mute) { await mute.evaluate(e => e.click()); await sleep(300); const mt = await A.evaluate(() => [...document.querySelectorAll('[data-a="mute"]')].map(b => b.textContent + '|' + b.title).join(';') + ' toast:' + ((document.querySelector('.toast')||{}).textContent||'') + ' pref:' + JSON.stringify((JSON.parse(localStorage.getItem('felt.pref')||'{}')).muted||null)); console.log('mute state', mt); ok(/Unmute/i.test(mt), 'muting flips the button to Unmute'); }
  // X hides my cards
  await A.keyboard.press('x'); await sleep(200); ok(await A.evaluate(() => document.documentElement.classList.contains('hidecards')), 'X hides my cards');
  await A.keyboard.press('x');
  // in-between
  const C = await player(browser, 'Jules', 1280, 860);
  await C.waitForSelector('[data-v="host"]'); await C.click('[data-v="host"]'); await C.click('[data-g="inbetween"]');
  const ft = await C.evaluate(() => document.body.innerText); await C.evaluate(() => { const d = [...document.querySelectorAll('summary,button')].find(e => /Chips, blinds/.test(e.textContent)); if (d) d.click(); }); await sleep(300); const ft2 = await C.evaluate(() => document.body.innerText); ok(/Survival/i.test(ft2) && /Mercy rule/i.test(ft2), 'In-Between create form has Survival and Mercy');
  await C.selectOption('#botsIn', '2'); await C.click('#createBtn'); await C.waitForFunction(() => /#room-/.test(location.hash)); await sleep(800);
  st = await settingsText(C); for (const w of ['Hitting a post', 'Double or nothing', 'Ante doubles']) ok(st.toLowerCase().includes(w.toLowerCase()), 'In-Between settings show ' + w);
  await C.screenshot({ path: OUT + '/03-ib-settings.png' });
  // blackjack
  const D = await player(browser, 'Ari', 1280, 860);
  await D.waitForSelector('[data-v="host"]'); await D.click('[data-v="host"]'); await D.click('[data-g="blackjack"]');
  await D.selectOption('#botsIn', '1'); await D.click('#createBtn'); await D.waitForFunction(() => /#room-/.test(location.hash)); await sleep(800);
  st = await settingsText(D); for (const w of ['Resplit aces', 'Bust', 'Soft 17']) ok(st.toLowerCase().includes(w.toLowerCase()), 'blackjack settings show ' + w);
  console.log('BJ settings:', st.replace(/\s+/g, ' ').slice(0, 900));
  await D.screenshot({ path: OUT + '/04-bj-settings.png' });
  // table look settings: sound packs, card speed, size, easy-read font
  await D.evaluate(() => { const c = document.querySelector('[data-a="close"]'); if (c) c.click(); }); await sleep(300);
  const all = [A, B, C, D].reduce((n, P) => n + P.errs.length, 0); ok(all === 0, 'no page errors (' + all + ')');
  // casino Practice
  const E = await browser.newPage({ viewport: { width: 1280, height: 800 } }); E.errs = []; E.on('pageerror', e => { E.errs.push(e.message); console.log('[casino] PAGEERROR', e.message); });
  await E.goto(URL0 + '?v5=1'); await E.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }).catch(() => {}); await sleep(3000);
  await sleep(2000); for (let i = 0; i < 8; i++) { const has = await E.evaluate(() => { const b = document.querySelector('[data-c="train"]'); if (b) { window.__hadTrain = 1; b.click(); return true; } return false; }); if (has) break; await E.evaluate(() => { const m = document.querySelector('[data-cz="menu"]'); if (m) m.click(); }); await sleep(800); }
  const hasP = await E.evaluate(() => !!window.__hadTrain); ok(hasP, 'Menu has a Practice row');
  if (hasP) {  await sleep(500); await E.evaluate(() => { const b = document.querySelector('[data-c="trnext"]'); if (b) b.click(); }); await sleep(300);
    ok(await E.evaluate(() => /Practice/.test(document.body.innerText) && /running count/i.test(document.body.innerText)), 'Practice opens on the card counting trainer');
    await E.screenshot({ path: OUT + '/05-practice.png' });
    await E.evaluate(() => { const b = document.querySelector('[data-c="trquiz"]'); if (b) b.click(); }); await sleep(300);
    await E.evaluate(() => { const b = document.querySelector('[data-c="tra"]'); if (b) b.click(); }); await sleep(300);
    ok(await E.evaluate(() => /(Right!|Not this time)/.test(document.body.innerText)), 'who-wins quiz answers');
    await E.screenshot({ path: OUT + '/06-quiz.png' }); }
  ok(E.errs.length === 0, 'no casino page errors');
  console.log(fails ? 'FAILED ' + fails : 'all good'); await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
