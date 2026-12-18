// "If FELT moves" email list: pop-up, button, sign-up, remove, menu row, moderator export. node e2e/mail.js URL OUTDIR [W H]
// Run the server with ADMIN_BEFORE_MS in the future so a fresh account named Kason is a moderator.
const { chromium } = require('playwright'); const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3000/?v5=1&mail=1', out = process.argv[3] || '/tmp/mail'; fs.mkdirSync(out, { recursive: true });
const W = +process.argv[4] || 1400, H = +process.argv[5] || 800;
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, acceptDownloads: true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const shot = n => p.screenshot({ path: out + '/' + n + '.png' });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 180000, state: 'attached' }); await sleep(1500); await closeAll();
  ok(!(await p.isVisible('#mailBtn')), 'no button on the sign-in screen');
  await p.evaluate(() => document.querySelector('[data-cz="signin"]') && document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Kason'); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1200); await closeAll(); await sleep(3500);
  await shot('0-floor-button');
  // pop-up arrives on its own (25 s after load)
  await p.waitForSelector('#mailCard', { timeout: 40000 }).catch(() => {});
  ok(await p.isVisible('#mailCard'), 'pop-up appears by itself');
  const txt = await p.textContent('#mailCard').catch(() => '');
  ok(/we’ll email you the new link/.test(txt) && /That’s all we’ll use it for/.test(txt) && /personal email/.test(txt) && /remove it any time/.test(txt), 'pop-up explains why, suggests personal email, says how to remove');
  await shot('1-popup');
  await p.click('#mailCard [data-mail="send"]'); await sleep(300);
  ok(/Type your email/.test(await p.textContent('#mailCard')), 'empty email is refused');
  await p.click('#mailCard .mail-row [data-mail="x"]'); await sleep(400);
  ok(!(await p.$('#mailCard')), 'Not now closes it');
  ok(await p.evaluate(() => sessionStorage.getItem('felt.mail.x2') === '1'), 'closing hides the pop-up for this visit');
  ok(await p.isVisible('#mailBtn'), 'Get the new link button stays after closing'); await shot('1b-button');
  // sign up as a guest through the button
  await p.click('#mailBtn'); await sleep(400);
  await p.fill('#mailEmail', 'bad-address'); await p.click('#mailCard [data-mail="send"]'); await sleep(1200);
  ok(/look like an email/.test(await p.textContent('#mailCard')) || /Type your email/.test(await p.textContent('#mailCard')), 'bad email refused');
  await p.fill('#mailEmail', 'Test.Player@Example.com'); ok(!(await p.$('#mailName')), 'no name box when signed in (account name is used)'); await p.click('#mailCard [data-mail="send"]'); await sleep(1500);
  ok(/You’re on the list/.test(await p.textContent('#mailCard')), 'signed up: confirmation'); ok(await p.isVisible('#mailCard'));
  await shot('2-done');
  await p.click('#mailCard .mail-go'); await sleep(3500);
  ok(!(await p.$('#mailBtn')), 'button gone once on the list');
  // sign up again with different case: no duplicate
  await p.evaluate(() => { localStorage.removeItem('felt.mail.on'); }); await p.evaluate(() => __feltMail.open('join')); await sleep(300);
  await p.fill('#mailEmail', 'test.player@example.COM'); await p.click('#mailCard [data-mail="send"]'); await sleep(1500);
  await p.evaluate(() => __feltMail.close());
  // a second address, then remove it
  await p.evaluate(() => { localStorage.removeItem('felt.mail.on'); __feltMail.open('join'); }); await sleep(300);
  await p.fill('#mailEmail', 'gone@example.org'); await p.click('#mailCard [data-mail="send"]'); await sleep(1500);
  await p.click('#mailCard [data-mail="rm"]'); await sleep(300);
  await p.fill('#mailEmail', 'GONE@example.org'); await p.click('#mailCard [data-mail="rmsend"]'); await sleep(1500);
  ok(/You’re off the list/.test(await p.textContent('#mailCard')), 'remove my email works');
  await shot('3-removed');
  await p.evaluate(() => __feltMail.close()); await p.evaluate(() => localStorage.setItem('felt.mail.on', 'test.player@example.com'));
  await p.evaluate(() => { __felt.cz.sheet = 'menu'; __felt.render(); }); await sleep(600);
  const rows = await p.$$eval('#czSheet .lx-row b', l => l.map(x => x.textContent));
  ok(rows.includes('If FELT moves, email me'), 'menu row: If FELT moves, email me');
  await shot('4-menu');
  await p.click('#czSheet [data-mail="open"]'); await sleep(500);
  ok(/You’re on the list/.test(await p.textContent('#mailCard')), 'menu row opens the card (already on the list here)');
  await p.evaluate(() => __feltMail.close());
  await p.evaluate(() => document.querySelector('#czSheet [data-mod="open"]') ? 0 : (__felt.cz.sheet = 'menu', __felt.render())); await sleep(400); await p.click('#czSheet [data-mod="open"]'); await sleep(300);
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }).catch(() => null), p.click('[data-mod="mails"]')]);
  await sleep(800);
  ok(!!dl, 'moderator download started: ' + (dl && dl.suggestedFilename()));
  if (dl) { const f = out + '/' + dl.suggestedFilename(); await dl.saveAs(f); const csv = fs.readFileSync(f, 'utf8'); console.log(csv); ok(/^email,name,signed_up\n/.test(csv) && (csv.match(/example\.com/gi) || []).length === 1 && !/gone@/i.test(csv), 'CSV has one row per address, removed one gone'); }
  ok(/1 email on the list/.test(await p.textContent('#modOut')), 'moderator panel says the count: ' + await p.textContent('#modOut'));
  await shot('5-mod');
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | '));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
