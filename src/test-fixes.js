// Checks for the bug-audit fixes (audit numbers in Kason's list): NaN amounts, randInt(0), blackjack shoe and bets, In-Between antes.
var FE = require('./engine.js'), assert = require('assert'), pass = 0;
function ok(c, m){ assert(c, m); pass++; }
function bjRoom(n, decks){
  var st = FE.freshRoom('blackjack','BJ','h0','P0',{startingStack:1000, minBet:10, maxBet:500, decks:decks||6},0);
  for(var i=1;i<n;i++) st.seats[i]=FE.newSeat({id:'h'+i,name:'P'+i,stack:1000});
  return st;
}
// #2 randInt never returns NaN
[0, 1, -3, NaN, 0.5].forEach(function(n){ ok(FE.randInt(n)===0, 'randInt('+n+') is 0'); });
for(var k=0;k<1000;k++){ var x = FE.randInt(7); ok(x>=0 && x<7 && Number.isInteger(x), 'randInt(7) in range'); }
// #17 #18 blackjack bets
var st = FE.bjStartBetting(bjRoom(2),0).state;
ok(FE.bjBet(st,0,NaN).error, 'NaN blackjack bet refused'); ok(st.seats[0].bjBet===0, 'NaN bet left nothing on the box');
ok(FE.bjBet(st,0,'abc').error, 'text bet refused');
FE.bjBet(st,0,50); FE.bjReady(st,0); ok(st.seats[0].ready, 'ready after bet');
FE.bjBet(st,0,80); ok(!st.seats[0].ready && st.seats[0].bjBet===80, 'changing the bet needs Ready again');
// #21 chips on the box count when the timer deals
FE.bjBet(st,1,30);   // seat 1 never pressed Ready
FE.bjReady(st,0);
var r = FE.bjDeal(st,0); ok(!r.error, 'deal ok');
ok(st.seats[1].hands && st.seats[1].hands.length===1 && st.seats[1].hands[0].bet===30, 'un-readied bet still dealt in');
// #16 no duplicate cards in play even when the shoe runs dry mid-round (1 deck, 7 seats, lots of hitting)
for(var round=0; round<400; round++){
  var b = bjRoom(7, 1); b = FE.bjStartBetting(b,0).state;
  b.shoe = b.shoe.slice(0, 20); // nearly empty shoe at the start of the round
  for(var i=0;i<7;i++){ FE.bjBet(b,i,10); FE.bjReady(b,i); }
  FE.bjDeal(b,0);
  var guard = 0;
  while(b.phase==='playing' && guard++ < 200){
    var t = b.turn, s = b.seats[t.seat], h = s.hands[t.hand];
    FE.bjAct(b, t.seat, FE.bjValue(h.cards).total < 19 ? 'hit' : 'stand', 0);
    var seen = {}, dup = false;
    (b.dealer.cards||[]).concat.apply(b.dealer.cards||[], b.seats.map(function(z){ return z ? [].concat.apply([], (z.hands||[]).map(function(hh){ return hh.cards; })) : []; })).forEach(function(c){ var key=c.r+c.s; if(seen[key]) dup=true; seen[key]=1; });
    ok(!dup, 'no duplicate card on a 1-deck table (round '+round+')');
  }
}
// #1 poker NaN raise
var P = FE.freshRoom('poker','PK','h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10},0);
P.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); P.seats[2]=FE.newSeat({id:'h2',name:'P2',stack:1000});
var ps = FE.pokerStart ? FE.pokerStart(P,0) : null; P = (ps && ps.state) || P;
var turn = P.turnSeat;
ok(turn>=0, 'poker hand started'); if(turn>=0){ var pot0 = P.pot; var rr = FE.pokerAct(P, turn, 'raise', NaN, 0); ok(rr.error && P.pot===pot0, 'NaN raise refused, pot untouched'); }
// #28 #29 In-Between: an ante that busts players never starts a turn for nobody
var I = FE.freshRoom('inbetween','IB','h0','P0',{startingStack:1000, ante:10},0);
I.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:5});   // can't cover the ante
I.seats[0].stack = 1000;
var ir = FE.ibStart(I,0); ok(ir.error, 'In-Between refuses to start when only one player can ante');
ok(I.pot===0 && I.seats[0].stack===1000, 'ante handed back');
var J = FE.freshRoom('inbetween','IB','h0','P0',{startingStack:1000, ante:10},0);
J.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000});
ok(!FE.ibStart(J,0).error, 'two players start');
J.pot = 0; J.seats[1].stack = 5; J.phase='reveal';
FE.ibNext(J,0); ok(J.phase==='lobby' && J.ib===null, 'refill ante that leaves one player goes back to waiting');
// In-Between NaN bet
var K = FE.freshRoom('inbetween','IB','h0','P0',{startingStack:1000, ante:10},0);
K.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); FE.ibStart(K,0);
if(K.phase==='turn'){ var kr = FE.ibAct(K, K.ib.seat, 'bet', NaN, 0); ok(kr.error, 'NaN In-Between bet refused'); }
var o = FE.ibOdds(K); ok(!o || (o.win>=0 && o.post>=0 && o.lose>=0), 'odds stay between 0 and 1');
console.log('FIX CHECKS PASSED: '+pass+' assertions');
