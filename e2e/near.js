// every place on the Map: you arrive and the button is for the thing you came for.  node e2e/near.js URL?open=0 [a,b,c]
const { chromium } = require('playwright');
const WALK = ['dance', 'level1', 'level2', 'level3', 'level4', 'skyrun'], KIND = { golden: 0, arcade: 'stacker', holdem: 'poker', omaha: 'poker', sng: 'poker', highlimit: 'poker', blastoff: 'crash', cards: 'cardgame', lounge: 'leaders', chill: 'private' };
(async () => {
  const keys = (process.argv[3] || 'boss,golden,dance,wish,level1,level2,level3,level4,blastoff,days,trophy,leaders,cards,skyrun,sports,stocks,bank,race,rain,card,auction,statue,sign,pent,show,tour,duel,cars,pets,studio,air,pool,light,hoops,roller,shoot,liar,moles,pusher,claw,bingo,plinko,keno,mines,tower,dice,dragontiger,mstud,six,hilo,vpoker,scratch,toss,chess,beg,holdem,omaha,sng,blackjack,inbetween,highlimit,slots,roulette,craps,wheel,bar,chill,arcade,darts,axe,archery,shop,lounge').split(','), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 480, height: 320 } })).newPage(); let bad = 0;
  await p.goto(process.argv[2]); await p.waitForSelector('#czLoad.gone', { timeout: 100000, state: 'attached' }); await p.waitForTimeout(1500);
  for (const k of keys) {
    const ok = await p.evaluate(k => FELT_CASINO.goTo(k), k); await p.waitForTimeout(450); if (WALK.includes(k) && ok) continue;
    const n = await p.evaluate(() => { const n = __felt.cz.near; return n && document.querySelector('#czNear').getClientRects().length ? [n.kind, n.game] : []; }), want = k in KIND ? KIND[k] : k;
    if (k === 'chess' && !(await p.evaluate(() => __felt.cz.near.board))) { bad++; console.log('FAIL chess: no board number'); }
    if (!ok || !n.length || (want && !n.includes(want))) { bad++; console.log('FAIL', k, 'offers', n.join('/') || 'nothing'); }
  }
  if (!process.argv[3] || keys.includes('speedway')) {   // even if you go before the room is built, you end up by your kart with its button
    await p.evaluate(() => FELT_CASINO.goTo('speedway')); let n = ''; for (let i = 0; i < 200 && !/kart/i.test(n); i++) { await p.waitForTimeout(250); n = await p.evaluate(() => { const e = document.querySelector('#czNear.on'); return e && e.getClientRects().length ? e.innerText : ''; }); } if (!/kart/i.test(n)) { bad++; console.log('FAIL speedway offers', n || 'nothing'); }
  }
  // a wish or a song opens nothing, so the walking keys must work again right after
  for (const [k, u] of [['wish', null], ['dance', { kind: 'juke' }]]) {
    await p.evaluate(k => FELT_CASINO.goTo(k), k); await p.waitForTimeout(700); await p.evaluate(u => __felt.pick(u || __felt.cz.near), u); await p.waitForTimeout(4500);
    const at = () => p.evaluate(() => [FELT_CASINO.pos.x, FELT_CASINO.pos.z]), a = await at(); await p.keyboard.down('s'); await p.waitForTimeout(900); await p.keyboard.up('s'); const b2 = await at();
    if (Math.hypot(a[0] - b2[0], a[1] - b2[1]) < 0.3) { bad++; console.log('FAIL', k, 'you can not walk afterwards'); }
  }
  console.log(bad ? bad + ' FAILED' : 'ok   all ' + keys.length + ' places offer the right thing'); await b.close(); process.exit(bad ? 1 : 0);
})();
