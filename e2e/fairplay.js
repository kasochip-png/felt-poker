// Fair play / economy exploits. Usage: node e2e/fairplay.js URL
// Run against a fresh server (fresh BANK_FILE). Checks:
//  - a second account made in the same browser starts at 0 chips with a comeback quest
//  - a fresh browser still gets the full starting stack
//  - spamming a reward from many tabs at once only pays once (free spin, pass claim, lucky box)
//  - forged table writes that create chips are refused
//  - chip gifts from brand-new accounts are refused
//  - roulette has no table limit
const { chromium } = require('playwright');
const URL0 = process.argv[2] || 'http://localhost:3999/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  async function page(ctx) {
    const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message));
    await p.goto(URL0 + '?classic&flat&as=T' + Math.random().toString(36).slice(2, 7));
    await p.waitForSelector('#nameIn', { timeout: 20000 }); await p.fill('#nameIn', 'Tester'); await p.click('#nameForm button');
    await p.waitForFunction(() => window.__felt && window.__felt.call, null, { timeout: 20000 }); await sleep(600);
    return p;
  }
  const call = (p, ev, arg) => p.evaluate(([ev, arg]) => __felt.call(ev, arg).then(r => r, e => ({ error: e.message })), [ev, arg]);

  const ctx1 = await browser.newContext(), A = await page(ctx1);
  const main = await call(A, 'comp.signup', { name: 'Main1', pin: '1234' });
  ok(main.player && main.player.bank === 10000, 'first account gets 10,000: ' + (main.player && main.player.bank));
  await call(A, 'comp.logout', {});
  const alt = await call(A, 'comp.signup', { name: 'Alt1', pin: '1234' });
  ok(alt.player && alt.player.bank === 0, 'second account in the same browser starts at 0: ' + (alt.player && alt.player.bank));
  ok(alt.comeback && alt.comeback.active, 'and gets a comeback quest');
  ok(/already has a FELT account/.test(alt.note || ''), 'with a clear note');
  // the comeback quest pays after 3 rounds
  let last = null; for (let i = 0; i < 3; i++) { if (i) await sleep(4100); last = await call(A, 'comp.darts', { score: 60, game: 'darts' }); }
  ok(last.quest && last.quest.paid === 2500 && last.player.bank >= 2500, 'comeback quest pays 2,500 after 3 rounds: ' + JSON.stringify(last.quest) + ' bank ' + (last.player && last.player.bank));

  // the same browser in a fresh profile (incognito) on the same network while the other account is low: no fresh stack
  const ctxI = await browser.newContext(), I = await page(ctxI);
  const inc = await call(I, 'comp.signup', { name: 'Incog1', pin: '1234' });
  ok(inc.player && inc.player.bank === 0, 'incognito account while a linked account is low starts at 0: ' + (inc.player && inc.player.bank));
  // a different device (another person on the same network) still gets the full stack
  const ctx2 = await browser.newContext({ viewport: { width: 1366, height: 700 }, screen: { width: 1366, height: 768 }, userAgent: 'Mozilla/5.0 (X11; CrOS x86_64) other-device' }), B = await page(ctx2);
  const fresh = await call(B, 'comp.signup', { name: 'Fresh1', pin: '1234' });
  ok(fresh.player && fresh.player.bank === 10000, 'a different browser still gets 10,000: ' + (fresh.player && fresh.player.bank));

  // gifts from a brand-new account are refused
  await call(A, 'comp.logout', {}); await call(A, 'comp.login', { name: 'Main1', pin: '1234' });
  await A.evaluate(() => window.FELT_NET.emit('lobby.pos', { x: 0, y: 0, z: 0, yaw: 0 })); await B.evaluate(() => window.FELT_NET.emit('lobby.pos', { x: 1, y: 0, z: 0, yaw: 0 }));
  await sleep(300);
  const meB = await call(B, 'comp.me', {});
  const give = await call(A, 'lobby.act', { kind: 'give', to: meB.player.id, amount: 1000 });
  ok(give.error && /day old/.test(give.error), 'new account cannot give chips: ' + give.error);


  // forged table write: try to add chips to your own stack while the pot stays the same
  const created = await call(B, 'comp.create', { game: 'poker', stakes: 0, buyin: 500, solo: true });
  ok(created.ok, 'created a competitive table ' + (created.code || created.error));
  await sleep(1500);
  const forged = await B.evaluate(async (code) => {
    const d = await window.FELT_NET.call('get', 'rooms/' + code); const r = d.data; const i = r.seats.findIndex(s => s && !s.bot);
    r.seats[i].stack += 5000; r.rev = r.rev; try { await window.FELT_NET.call('cas', { path: 'rooms/' + code, data: r, expect: r.rev }); return 'accepted'; } catch (e) { return e.message; }
  }, created.code);
  ok(/add up|only change through moves/.test(forged), 'forged chips refused: ' + forged);
  const forged2 = await B.evaluate(async (code) => {
    const d = await window.FELT_NET.call('get', 'rooms/' + code); const r = d.data; const i = r.seats.findIndex(s => s && s.bot);
    r.seats[i].stack = 99999999; try { await window.FELT_NET.call('cas', { path: 'rooms/' + code, data: r, expect: r.rev }); return 'accepted'; } catch (e) { return e.message; }
  }, created.code);
  ok(/add up|only change through moves/.test(forged2), 'giant bot stack refused: ' + forged2);

  // many tabs at once: open 6 tabs signed in as Fresh1 and fire the same reward from all of them together
  const tabs = [B]; for (let i = 0; i < 5; i++) { const t = await page(ctx2); tabs.push(t); }
  for (const t of tabs.slice(1)) await call(t, 'comp.login', { name: 'Fresh1', pin: '1234' });
  // daily login already gave 150 XP; earn a free spin + reach tier 1 via the test-only grant (server env FAIRPLAY_TEST=1)
  const g = await call(B, 'test.grant', { freeSpins: 1, boxes: 1, xp: 450 });
  if (g && g.error) console.log('skip race tests (server needs FAIRPLAY_TEST=1):', g.error);
  else {
    const before = (await call(B, 'comp.me', {})).player.bank;
    const spins = await Promise.all(tabs.map(t => call(t, 'comp.spin', { free: true })));
    ok(spins.filter(r => !r.error).length === 1, 'free spin from 6 tabs at once pays once: ' + spins.filter(r => !r.error).length);
    const claims = await Promise.all(tabs.map(t => call(t, 'comp.pass', { act: 'claim', tier: 0 })));
    ok(claims.filter(r => !r.error).length === 1, 'pass tier claimed from 6 tabs at once pays once: ' + claims.filter(r => !r.error).length);
    const boxes = await Promise.all(tabs.map(t => call(t, 'comp.pass', { act: 'box' })));
    ok(boxes.filter(r => !r.error).length === 1, 'lucky box from 6 tabs at once opens once: ' + boxes.filter(r => !r.error).length);
    const after = (await call(B, 'comp.me', {})).player.bank;
    console.log('     bank', before, '->', after);
  }
  const C = await page(await browser.newContext({ userAgent: 'Mozilla/5.0 third-device' })); await call(C, 'comp.signup', { name: 'Rich1', pin: '1234' });
  // roulette: no table limit
  const rl = await call(C, 'comp.roulette', { bets: [{ k: 'red', amt: 5005 }, { k: 'black', amt: 5005 }, { k: 'n', n: 0, amt: 10 }] });
  ok(!rl.error, 'roulette takes 10,020 in one spin (old limit was 10,000): ' + (rl.error || 'bank ' + rl.bank));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all fair-play checks passed');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
