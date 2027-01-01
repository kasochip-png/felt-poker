// every place on the Map: you arrive and the button is for the thing you came for.  node e2e/near.js URL?open=0 [a,b,c]
const { chromium } = require('playwright');
const WALK = ['dance', 'level1', 'level2', 'level3', 'level4', 'skyrun'], KIND = { golden: 0, arcade: 'stacker', holdem: 'poker', omaha: 'poker', sng: 'poker', highlimit: 'poker', blastoff: 'crash', cards: 'cardgame', lounge: 'leaders', chill: 'private' };
(async () => {
  const keys = (process.argv[3] || 'boss,golden,dance,wish,level1,level2,level3,level4,blastoff,days,trophy,leaders,cards,skyrun,sports,stocks,bank,race,rain,card,auction,statue,sign,pent,show,tour,duel,cars,pets,studio,air,pool,light,hoops,roller,shoot,liar,moles,pusher,claw,bingo,plinko,keno,mines,tower,dice,dragontiger,mstud,six,hilo,vpoker,scratch,toss,chess,beg,holdem,omaha,sng,blackjack,inbetween,highlimit,slots,roulette,craps,wheel,bar,chill,arcade,darts,axe,archery,shop,lounge').split(','), b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 480, height: 320 } })).newPage(); let bad = 0;
  await p.goto(process.argv[2]); await p.waitForSelector('#czLoad.gone', { timeout: 100000, state: 'attached' }); await p.waitForTimeout(1500);
  for (const k of keys) {
    const ok = await p.evaluate(k => FELT_CASINO.goTo(k), k); await p.waitForTimeout(450); if (WALK.includes(k) && ok) continue;
    const n = await p.evaluate(() => { const n = __felt.cz.near; return n ? [n.kind, n.game] : []; }), want = k in KIND ? KIND[k] : k;
    if (!ok || !n.length || (want && !n.includes(want))) { bad++; console.log('FAIL', k, 'offers', n.join('/') || 'nothing'); }
  }
  console.log(bad ? bad + ' FAILED' : 'ok   all ' + keys.length + ' places offer the right thing'); await b.close(); process.exit(bad ? 1 : 0);
})();
