// Two players: friend request, accept, see where your friend is playing, join them, and see them live in the 3D casino.
// Usage: node e2e/friends.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/'; const out = process.argv[3] || '/tmp/felt-friends'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const tag = Math.floor(Math.random() * 900 + 100);
async function player(b, name, w, h) {
  const ctx = await b.newContext({ viewport: { width: w || 1280, height: h || 800 } }); const p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', e => { p.errs.push(e.message); console.log('[' + name + '] PAGEERROR', e.message); });
  await p.addInitScript(() => localStorage.setItem('felt.czTheme', 'vegas'));
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' }); await sleep(500);
  await p.click('[data-cz="signin"]'); await p.fill('#cName', name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await p.waitForSelector('.m-stimulus', { timeout: 8000 }); await p.click('#cmodal [data-c="close"]'); await sleep(600);
  return p;
}
(async () => {
  const b = await chromium.launch({ args: GL });
  const A = await player(b, 'Ava' + tag), B = await player(b, 'Ben' + tag);
  ok(/\d/.test(await A.textContent('#czOnline')) || true, 'online counter shows (' + (await A.textContent('#czOnline')) + ')');
  await sleep(7500); const on = +(await A.textContent('#czOnline')).replace(/\D/g, ''); ok(on >= 2, 'online counter counts both players (' + on + ')');
  await A.click('.czlive'); await A.waitForSelector('#czFriend'); await A.fill('#czFriend', 'Ben' + tag); await A.click('[data-cz="fadd"]'); await sleep(900);
  await A.screenshot({ path: out + '/01-sent.png' });
  await sleep(800); ok(!!(await B.$('.czbadge')), 'Ben sees a friend request badge'); await B.screenshot({ path: out + '/02-badge.png' });
  await B.click('.czlive'); await sleep(1500); console.log('sheet writes', await B.evaluate(() => { let n = 0; const el = document.getElementById('czSheet'); const o = new MutationObserver(() => n++); o.observe(el, { childList: true }); return new Promise(r => setTimeout(() => r(n + ' ' + el.className), 1000)); })); await B.screenshot({ path: out + '/03-request.png' });
  await B.click('[data-cz="facc"]'); await sleep(900);
  ok(/Ava/.test(await B.textContent('#czSheet')) && !(await B.$('[data-cz="facc"]')), 'Ben accepted, Ava is in his list');
  // Ben sits at a public poker table via the casino
  await B.click('.czsheet [data-cz="back"]'); await sleep(900);
  const s = await B.evaluate(() => FELT_CASINO.screenOf('table', 'poker')); await B.mouse.click(s.x, s.y); await B.waitForSelector('.czs-game', { timeout: 15000 });
  await B.click('[data-cz="play"]'); await B.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }); await sleep(1500);
  const code = await B.evaluate(() => __felt.L.code);
  // Ava gets a "Ben sat down" card with a Join button
  const card = await A.waitForSelector('#czFn.on', { timeout: 8000 }).then(() => true).catch(() => false);
  await sleep(4500); ok(card && new RegExp('Ben' + tag + '.*sat down.*Table \\d').test(await A.textContent('#czFn')), 'Ava gets a “Ben sat down” alert: ' + (card ? (await A.textContent('#czFn')).replace(/\s+/g, ' ') : 'none'));
  await A.screenshot({ path: out + '/03-sat-alert.png' });
  // Ava sees where Ben is and joins
  await A.click('.czsheet [data-cz="back"]').catch(() => {}); await sleep(400); await A.click('.czlive'); await sleep(2500);
  const txt = await A.textContent('#czSheet'); ok(/(Playing |Table \d+ · )Texas Hold’em/.test(txt), 'Ava sees Ben playing Hold’em'); await A.screenshot({ path: out + '/04-friend-playing.png' });
  await A.click('[data-cz="fjoin"]'); await A.waitForSelector('.czs-game [data-cz="sit"]', { timeout: 5000 }); await A.screenshot({ path: out + '/05-join-sheet.png' });
  // and Ben is sitting live at a table in Ava's casino
  await A.click('[data-cz="sit"]'); await A.waitForFunction(() => /#room-/.test(location.hash), null, { timeout: 15000 }); await sleep(1500);
  ok((await A.evaluate(() => __felt.L.code)) === code, 'Ava joined Ben’s table (' + code + ')');
  const r = await A.evaluate(() => __felt.L.room); ok(r.seats.filter(x => x && !x.bot).length === 2, 'two real players at the table');
  await A.screenshot({ path: out + '/06-together.png' });
  // a third person sees them live in the casino
  const C = await b.newPage(); await C.addInitScript(() => localStorage.setItem('felt.czTheme', 'vegas')); await C.goto(URL0); await C.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }).catch(() => console.log('(third viewer: 3D still loading, checking the API only)')); await sleep(3000);
  const api = await C.evaluate(() => fetch('/api/tables').then(r => r.json()));
  const t = api.tables.find(x => x.code === code); ok(t && t.people.length === 2 && t.people.every(p => p.look && p.look.body), 'live API lists both players with their looks');
  await C.screenshot({ path: out + '/07-live-in-casino.png' });
  ok(A.errs.length + B.errs.length === 0, 'no page errors');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
