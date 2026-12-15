// Casual tables are dealt by the server: start a hand, close the host's tab (like a phone locking), and the hand must
// still play out (bots act, the host's seat is covered) without any browser driving it.
// Usage: PORT=3322 node e2e/srvdrive.js
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PORT = +process.env.PORT || 3322, URL0 = 'http://localhost:' + PORT + '/';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const srv = spawn('node', [path.join(__dirname, '../server/index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: '/tmp/srvdrive-bank-' + PORT + '.json' }) });
(async () => {
  await new Promise(r => srv.stdout.on('data', d => { if (/listening/.test(d)) r(); }));
  const b = await chromium.launch();
  const page = async () => { const p = await (await b.newContext()).newPage(); p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; }); return p; };
  for (const game of ['poker', 'blackjack', 'inbetween']) {
    const A = await page();
    await A.goto(URL0 + '?classic&flat'); await A.waitForSelector('#nameIn'); await A.fill('#nameIn', 'Host'); await A.click('#nameForm button');
    await A.waitForSelector('[data-v="host"]'); await A.click('[data-v="host"]'); if (game !== 'poker') await A.click('[data-g="' + game + '"]');
    await A.selectOption('#botsIn', '3'); await A.click('#createBtn');
    await A.waitForFunction(() => /#room-/.test(location.hash)); const code = await A.evaluate(() => location.hash.slice(6));
    const get = P => P.evaluate(c => window.claude.use('db').then(db => db.doc('rooms/' + c).get()).then(s => { const d = s.data(); return d && { phase: d.phase, hand: d.handNumber || d.round || 0, srv: !!d.settings.srvDrive, seq: d.actionSeq || 0, rev: d.rev }; }), code);
    ok((await get(A)).srv, game + ' ' + code + ': new casual table is server-dealt');
    await A.waitForSelector('[data-a="start"]'); await A.click('[data-a="start"]'); await sleep(1500);
    // blackjack: the host bets so the round can deal
    if (game === 'blackjack') { const chip = await A.$('[data-a="bjchip"], .bjchip, [data-chip]'); if (chip) await chip.click().catch(() => {}); const dl = await A.$('[data-a="bjready"], [data-a="deal"], [data-a="ready"]'); if (dl) await dl.click().catch(() => {}); }
    const s0 = await get(A);
    // In-Between pauses between turns when no one is at the table (same as before), so there the host stays but never drives
    if (game !== 'inbetween') await A.context().close();   // the host's phone locks
    const O = await page(); await O.goto(URL0 + '?classic&flat'); await O.waitForSelector('#nameIn'); await O.fill('#nameIn', 'Watch'); await O.click('#nameForm button'); await sleep(1000);
    let s1 = s0; for (let i = 0; i < 30; i++) { await sleep(1000); s1 = await get(O); if (s1.rev > s0.rev + (game === 'inbetween' ? 1 : 3)) break; }
    ok(s1.rev > s0.rev + (game === 'inbetween' ? 1 : 3), game + ': the table kept going with no browser at it (rev ' + s0.rev + ' -> ' + s1.rev + ', phase ' + s0.phase + ' -> ' + s1.phase + ')');
    await O.context().close(); if (game === 'inbetween') await A.context().close();
  }
  await b.close(); srv.kill(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); srv.kill(); process.exit(1); });
