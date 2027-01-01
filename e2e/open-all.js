// presses the real button at every place on the Map: something must open, say nothing broken, close with its X, and let you walk again.
// node e2e/open-all.js URL?open=0 PART/PARTS     (two parts at a time, about a minute and a half each with PARTS=3)
const { chromium } = require('playwright');
const keys = 'golden,blastoff,trophy,leaders,cards,sports,stocks,bank,race,rain,card,auction,statue,sign,pent,show,tour,duel,cars,pets,studio,air,pool,light,hoops,roller,shoot,liar,moles,pusher,claw,bingo,plinko,keno,mines,tower,dice,dragontiger,mstud,six,hilo,vpoker,scratch,toss,chess,beg,holdem,omaha,sng,blackjack,inbetween,highlimit,slots,roulette,craps,wheel,bar,arcade,darts,axe,archery,shop,lounge'.split(',');
(async () => {
  const [a, n] = (process.argv[3] || '1/1').split('/').map(Number), L = process.env.ONLY ? process.env.ONLY.split(',') : keys.filter((k, i) => i % n === a - 1), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 640, height: 480 } })).newPage(); let bad = 0; const fail = (k, t) => { bad++; console.log('FAIL', k, t); }; let cur = '';
  p.on('pageerror', e => fail(cur, 'error: ' + e.message.slice(0, 160)));
  await p.goto(process.argv[2]); await p.waitForSelector('#czLoad.gone', { timeout: 100000, state: 'attached' }); await p.waitForTimeout(1500);
  const until = async (f, ms) => { const t = Date.now(); for (;;) { const r = await p.evaluate(f).catch(() => null); if (r || Date.now() - t > ms) return r; await p.waitForTimeout(120); } };
  const panel = () => { const e = [...document.querySelectorAll('#czSheet.on,.modal,#chUI.on,#begUI,.sheet')].find(e => e.getClientRects().length && e.innerText.trim().length > 8); return e ? e.innerText.replace(/\s+/g, ' ') : ''; };
  for (const k of L) { cur = k;
    await p.evaluate(k => FELT_CASINO.goTo(k), k); if (!await until(() => { const e = document.querySelector('#czNear.on'); return !!e && e.getClientRects().length > 0; }, 2500)) { fail(k, 'no button'); continue; }
    await p.evaluate(() => document.querySelector('#czNear.on').click()); if (!await until(panel, 6000)) { fail(k, 'nothing opened'); continue; }
    await p.waitForTimeout(900); const t = await p.evaluate(panel); if (/\bNaN\b|undefined|\[object|\bnull\b|Loading…/.test(t)) fail(k, 'says: ' + t.slice(0, 120));
    await p.evaluate(() => { const x = [...document.querySelectorAll('[aria-label="Close"],.mx,.czx')].find(e => e.getClientRects().length); if (x) x.click(); });
    if (!await until(() => FELT_CASINO.roaming && !document.querySelector('#czSheet.on'), 3500)) { fail(k, 'you can not walk after closing it: ' + (await p.evaluate(panel)).slice(0, 60)); await p.keyboard.press('Escape'); await p.waitForTimeout(600); }
  }
  console.log(bad ? bad + ' FAILED' : 'ok   all ' + L.length + ' opened, closed and let you walk on'); await b.close(); process.exit(bad ? 1 : 0);
})();
