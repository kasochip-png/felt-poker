// Checks for the bug-audit fixes (audit numbers in Kason's list): NaN amounts, randInt(0), blackjack shoe and bets, In-Between antes.
var FE = require('./engine.js'), assert = require('assert'), pass = 0;
function ok(c, m){ assert(c, m); pass++; }
function dealNow(b){ var r = FE.bjDeal(b, 0); return b.phase==='insure' ? FE.bjInsureEnd(b, 0) : r; }   // past the insurance offer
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
var r = dealNow(st); ok(!r.error, 'deal ok');
ok(st.seats[1].hands && st.seats[1].hands.length===1 && st.seats[1].hands[0].bet===30, 'un-readied bet still dealt in');
// #16 no duplicate cards in play even when the shoe runs dry mid-round (1 deck, 7 seats, lots of hitting)
for(var round=0; round<400; round++){
  var b = bjRoom(7, 1); b = FE.bjStartBetting(b,0).state;
  b.shoe = b.shoe.slice(0, 20); // nearly empty shoe at the start of the round
  for(var i=0;i<7;i++){ FE.bjBet(b,i,10); FE.bjReady(b,i); }
  dealNow(b);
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
J.pot = 0; J.seats[1].stack = 5; J.phase='reveal'; J.ib.seat = 1;   // last seat just played, so the next turn needs the refill ante
FE.ibNext(J,0); ok(J.phase==='lobby' && J.ib===null, 'refill ante that leaves one player goes back to waiting');
// In-Between NaN bet
var K = FE.freshRoom('inbetween','IB','h0','P0',{startingStack:1000, ante:10},0);
K.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); FE.ibStart(K,0);
if(K.phase==='turn'){ var kr = FE.ibAct(K, K.ib.seat, 'bet', NaN, 0); ok(kr.error, 'NaN In-Between bet refused'); }
var o = FE.ibOdds(K); ok(!o || (o.win>=0 && o.post>=0 && o.lose>=0), 'odds stay between 0 and 1');
// Host rules: dealer hits soft 17, 6-Card Charlie, In-Between mercy rule
function C(r,su){ return {r:r, s:su||'s'}; }
function dealerOn(h17){
  var b = bjRoom(2); b.settings.h17 = h17; b = FE.bjStartBetting(b,0).state; FE.bjBet(b,0,10); FE.bjBet(b,1,10); FE.bjReady(b,0); FE.bjReady(b,1); dealNow(b);
  b.seats.forEach(function(z){ if(z && z.hands) z.hands.forEach(function(hh){ hh.cards=[C(10),C(8,'h')]; hh.done=true; hh.bj=false; hh.result=null; }); });
  b.dealer.cards = [C(14,'h'), C(6,'d')]; b.phase='dealer'; b.shoe.push(C(2,'c')); return b;
}
var d1 = dealerOn(true); FE.bjDealerStep(d1, 0); ok(d1.dealer.cards.length===3, 'H17 on: dealer hits soft 17');
var d2 = dealerOn(false); FE.bjDealerStep(d2, 0); ok(d2.dealer.cards.length===2 && d2.phase==='settled', 'H17 off: dealer stands on soft 17');
var ch; for(var tries=0; tries<50; tries++){ ch = bjRoom(2); ch.settings.charlie = true; ch = FE.bjStartBetting(ch,0).state; FE.bjBet(ch,0,10); FE.bjBet(ch,1,10); FE.bjReady(ch,0); FE.bjReady(ch,1); dealNow(ch); if(ch.phase==='playing') break; }   // a dealt blackjack skips play, so deal again
ok(ch.phase==='playing', 'charlie test table dealt');
if(ch.phase==='playing'){
  var ts = ch.turn.seat, th = ch.seats[ts].hands[ch.turn.hand]; th.cards=[C(2),C(2,'h'),C(2,'d'),C(3),C(3,'h')]; th.bj=false; ch.shoe.push(C(4,'c'));
  FE.bjAct(ch, ts, 'hit', 0); ok(th.charlie && th.done && th.cards.length===6, '6-Card Charlie ends the hand at six cards');
  var st0 = ch.seats[ts].stack; ch.dealer.cards=[C(10),C(9,'h')];
  ch.seats.forEach(function(z,zi){ if(z && z.hands) z.hands.forEach(function(hh){ hh.done=true; }); });
  FE.bjSettle(ch, 0); ok(th.result==='win' && ch.seats[ts].stack===st0+20, 'Charlie beats a dealer 19 even though 16 < 19');
}
// idea #92: winning rounds in a row at blackjack (win adds one, push keeps it, loss ends it)
(function(){
  function round(b, mine, dealer){ b.seats.forEach(function(z){ if(z){ z.hands=[{cards:mine.slice(), bet:10, done:true, bj:false, result:null}]; } }); b.dealer.cards = dealer.slice(); FE.bjSettle(b, 0); return b.seats[0].stats.streak; }
  var b = bjRoom(2); b = FE.bjStartBetting(b,0).state;
  var w = [C(10),C(9,'h')], d18 = [C(10,'d'),C(8,'c')], d19 = [C(10,'d'),C(9,'c')], d20 = [C(10,'d'),C(10,'c')];
  var a1 = round(b, w, d18), a2 = round(b, w, d18), a3 = round(b, w, d18), a4 = round(b, w, d19), a5 = round(b, w, d20);
  ok(a1===1 && a2===2 && a3===3 && a4===3 && a5===0, 'blackjack win streak counts wins, keeps on a push and resets on a loss: '+[a1,a2,a3,a4,a5].join());
})();
// idea #91: Bust bonus side bet (casual tables only, paid by the number of cards in the dealer's bust hand)
(function(){
  var b = bjRoom(2); b.settings.bustBonus = true; b = FE.bjStartBetting(b,0).state;
  ok(FE.bjSide(b, 0, 10).error, 'Bust bonus needs a main bet first');
  FE.bjBet(b, 0, 20); ok(!FE.bjSide(b, 0, 20).error && b.seats[0].bjSide===20, 'Bust bonus up to the main bet');
  ok(FE.bjSide(b, 0, 30).error, 'Bust bonus can’t be more than the main bet');
  FE.bjReady(b, 0); var s0 = b.seats[0].stack; dealNow(b);
  if(b.phase==='playing' || b.phase==='dealer'){
    ok(b.seats[0].stack===s0-40 && b.seats[0].bust && b.seats[0].bust.bet===20, 'deal takes the main bet and the Bust bonus');
    b.seats.forEach(function(z){ if(z && z.hands) z.hands.forEach(function(hh){ hh.done=true; hh.result='bust'; hh.bj=false; }); });
    b.dealer.cards = [C(10), C(6,'h'), C(2,'d'), C(3,'c'), C(9,'s')]; b.phase='dealer';
    var before = b.seats[0].stack; FE.bjDealerStep(b, 0);
    ok(b.phase==='settled' && b.seats[0].bust.mult===9 && b.seats[0].stack===before+200, 'dealer busts with 5 cards: Bust bonus pays 9 to 1 even when every player busted ('+b.seats[0].bust.mult+')');
  }
  var c = bjRoom(2); c = FE.bjStartBetting(c,0).state; FE.bjBet(c, 0, 20); ok(FE.bjSide(c, 0, 10).error, 'no Bust bonus unless the host turns it on');
  var d = bjRoom(2); d.settings.bustBonus = true; d.settings.comp = true; d = FE.bjStartBetting(d,0).state; FE.bjBet(d, 0, 20); ok(FE.bjSide(d, 0, 10).error, 'no Bust bonus on competitive tables');
  ok(FE.bustMult({settings:{h17:false}}, 9)===250 && FE.bustMult({settings:{h17:true}}, 6)===40, 'Bust bonus pay tables (stands 17 and hits soft 17)');
})();
function ibPost(mercy){
  var M = FE.freshRoom('inbetween','IB','h0','P0',{startingStack:1000, ante:10, mercy:mercy},0);
  M.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); FE.ibStart(M,0);
  if(!M.ib) return null;
  M.phase = 'turn'; M.pot = 100; M.ib.outcome = null; M.ib.paid = 0; M.ib.lo = C(4); M.ib.hi = C(10,'h'); M.deck.push(C(4,'d'));
  var si = M.ib.seat, before = M.seats[si].stack; FE.ibAct(M, si, 'bet', 10, 0); return before - M.seats[si].stack;
}
var pm = ibPost(true), pn = ibPost(false); ok(pm!==null && pn!==null, 'mercy test tables started');
ok(pm===null || pm===10, 'mercy rule: hitting a post costs the bet once ('+pm+')');
ok(pn===null || pn===20, 'normal rule: hitting a post costs double ('+pn+')');
// idea #90: resplit aces
(function(){
  function aceSplit(rsa, draws){
    var b = bjRoom(1); b.settings.rsa = rsa; b = FE.bjStartBetting(b,0).state; FE.bjBet(b, 0, 20); FE.bjReady(b, 0); dealNow(b);
    if(b.phase!=='playing') return null;
    var z = b.seats[0]; z.hands = [{cards:[C(14),C(14,'h')], bet:20, done:false, doubled:false, split:false, result:null, payout:0}]; b.turn = {seat:0, hand:0};
    draws.slice().reverse().forEach(function(c){ b.shoe.push(c); });
    FE.bjAct(b, 0, 'split', 0); return b;
  }
  var r = aceSplit(true, [C(14,'d'), C(5)]);
  if(r){ var z = r.seats[0], L0 = FE.bjLegal(r, 0);
    ok(z.hands.length===2 && z.hands[0].rsaOpen && !z.hands[1].rsaOpen && z.hands[1].done, 'resplit aces: the hand that caught an ace stays open');
    ok(L0 && !L0.hit && L0.split && !L0.double, 'resplit aces: split or stand only');
    r.shoe.push(C(9,'c')); r.shoe.push(C(8,'c')); FE.bjAct(r, 0, 'split', 0);
    ok(z.hands.length===3 && z.hands.every(function(h){ return h.done && h.cards.length===2; }), 'resplit aces: a second split makes three one-card hands');
    var q = aceSplit(true, [C(14,'d'), C(14,'c')]); if(q){ FE.bjAct(q, 0, 'hit', 0); ok(q.seats[0].hands[0].done && q.seats[0].hands[0].cards.length===2, 'resplit aces: hit on an open ace hand stands it'); }
  }
  var n = aceSplit(false, [C(14,'d'), C(5)]); if(n) ok(n.seats[0].hands.every(function(h){ return h.done && !h.rsaOpen; }), 'no resplit unless the host allows it');
})();
// idea #73: blackjack table progressive
(function(){
  function deal(prog, on, cards, pot){
    var b = bjRoom(1); b.settings.prog = prog; b = FE.bjStartBetting(b,0).state; FE.bjBet(b, 0, 20);
    var pr = FE.bjProg(b, 0, on); FE.bjReady(b, 0); b.progPot = pot||0;
    b.shoe = FE.buildDeck(6); b.shoe.push(C(5,'d'), cards[1], C(9,'c'), cards[0]);
    var s0 = b.seats[0].stack; dealNow(b); return {b:b, s0:s0, err:pr.error};
  }
  var r = deal(true, true, [C(14,'s'), C(11,'s')], 5000), z = r.b.seats[0];
  ok(z.prog && z.prog.kind==='A♠ J♠' && z.prog.pay===5008 && z.stack===r.s0-20-10+5008, 'A♠ J♠ takes the whole progressive ('+(z.prog&&z.prog.pay)+')');
  ok(r.b.progPot===FE.progPrice(r.b)*FE.PROG_SEED, 'the house reseeds the progressive after a full hit');
  var q = deal(true, true, [C(11,'h'), C(14,'h')], 5000); ok(q.b.seats[0].prog.pay===500, 'suited A-J takes a tenth ('+q.b.seats[0].prog.pay+')');
  var m = deal(true, true, [C(9,'h'), C(4,'h')], 5000); ok(m.b.seats[0].prog.pay===0 && m.b.progPot===5008, 'a miss grows the progressive by 80% of the price');
  var o = deal(true, false, [C(14,'s'), C(11,'s')], 5000); ok(!o.b.seats[0].prog && o.b.progPot===5000, 'no progressive unless you opt in');
  var n = deal(false, true, [C(14,'s'), C(11,'s')], 5000); ok(n.err && !n.b.seats[0].prog, 'no progressive unless the host turns it on');
})();
// idea #72: up to 3 boxes a round
(function(){
  var b = bjRoom(1); b.settings.multiBox = true; b = FE.bjStartBetting(b,0).state;
  ok(!FE.bjBoxes(b, 0, 3).error && FE.boxesOf(b, b.seats[0])===3, 'pick 3 boxes');
  ok(FE.bjBoxes(b, 0, 4).error, 'no more than 3 boxes');
  ok(FE.bjBet(b, 0, 400).error, 'three boxes of 400 need more than a 1,000 stack');
  FE.bjBet(b, 0, 50); FE.bjReady(b, 0); var s0 = b.seats[0].stack; b.shoe = FE.buildDeck(6);
  // deal order: box1, box2, box3, dealer, box1, box2, box3, dealer (cards pop from the end)
  [C(14,'h'), C(9,'d'), C(7,'h'), C(10,'s'), C(13,'c'), C(10,'c'), C(5,'d'), C(8,'s')].reverse().forEach(function(c){ b.shoe.push(c); });
  dealNow(b); var z = b.seats[0];
  ok(z.hands.length===3 && z.stack===s0-150 && z.hands.every(function(h, k){ return h.bet===50 && h.box===k && h.cards.length===2; }), 'deal takes one bet per box and deals each box two cards');
  ok(z.hands[0].bj && z.hands[0].done && !z.hands[1].done && b.turn.hand===1, 'a blackjack on box 1 stands; play starts on box 2 ('+FE.bjValue(z.hands[0].cards).total+')');
  FE.bjAct(b, 0, 'stand', 0); FE.bjAct(b, 0, 'stand', 0);
  for(var g=0; b.phase==='dealer' && g<20; g++) FE.bjDealerStep(b, 0);
  ok(b.phase==='settled' && z.hands[0].result==='bj', 'each box settles on its own');
  var c = bjRoom(1); c = FE.bjStartBetting(c,0).state; ok(FE.bjBoxes(c, 0, 2).error && FE.boxesOf(c, c.seats[0])===1, 'one box unless the host allows more');
  var d = bjRoom(1); d.settings.multiBox = true; d.settings.comp = true; d = FE.bjStartBetting(d,0).state; d.seats[0].boxes = 3; ok(FE.boxesOf(d, d.seats[0])===1, 'one box on competitive tables');
})();
// idea #196: a co-host takes over when the host leaves
(function(){
  var R = FE.freshRoom('poker','CO','h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10},0);
  R.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); R.seats[2]=FE.newSeat({id:'h2',name:'P2',stack:1000});
  R.cohosts = ['h2']; R.seats[0] = null; FE.applySeatChanges(R, 0);
  ok(R.hostId==='h2' && R.cohosts.length===0, 'the co-host becomes host when the host leaves ('+R.hostId+')');
})();
// idea #188: table votes
(function(){
  var R = FE.freshRoom('poker','VO','h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10},0);
  R.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); R.seats[2]=FE.newSeat({id:'h2',name:'P2',stack:1000}); R.seats[3]=FE.makeBot(R,0);
  ok(FE.pollStart(R, 'h9', 'blinds', 0).error, 'only seated players start a vote');
  ok(!FE.pollStart(R, 'h0', 'blinds', 0).error && R.poll.yes.length===1 && !R.poll.done, 'a vote starts with the starter saying yes');
  ok(FE.pollStart(R, 'h1', 'bot', 10).error, 'one vote at a time');
  ok(FE.pollVote(R, R.seats[3].id, true, 20).error, 'bots don’t vote');
  FE.pollVote(R, 'h1', true, 30); ok(R.poll.done && R.poll.passed && R.settings.bigBlind===20 && R.settings.smallBlind===10, '2 of 3 yes doubles the blinds');
  FE.pollStart(R, 'h2', 'bomb', 100); FE.pollVote(R, 'h0', false, 110); FE.pollVote(R, 'h1', false, 120); ok(R.poll.done && !R.poll.passed && !R.settings.bombEvery, 'two no votes sink it');
  FE.pollStart(R, 'h2', 'bot', 200); ok(FE.pollVote(R, 'h0', true, 200 + FE.POLL_SECS*1000).error, 'a vote runs out after '+FE.POLL_SECS+' seconds');
  var n0 = R.seats.filter(Boolean).length; FE.pollStart(R, 'h2', 'bot', 999999); FE.pollVote(R, 'h1', true, 999999); ok(R.seats.filter(Boolean).length===n0+1, 'a passed bot vote adds a bot');
  var C2 = FE.freshRoom('poker','VC','h0','P0',{comp:true},0); ok(FE.pollStart(C2, 'h0', 'blinds', 0).error, 'no votes on competitive tables');
  var B = FE.freshRoom('blackjack','VB','h0','P0',{minBet:10,maxBet:500},0); ok(FE.pollStart(B, 'h0', 'blinds', 0).error, 'no blinds vote at blackjack');
})();
// idea #81: In-Between double or nothing
(function(){
  function ibWin(opts){
    var M = FE.freshRoom('inbetween','IB','h0','P0',Object.assign({startingStack:1000, ante:10}, opts||{}),0);
    M.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); FE.ibStart(M,0); if(!M.ib) return null;
    M.phase='turn'; M.ib.outcome=null; M.ib.paid=0; M.ib.lo=C(4); M.ib.hi=C(10,'h'); M.deck.push(C(7,'d'));
    FE.ibAct(M, M.ib.seat, 'bet', 20, 0); return M;
  }
  var W = ibWin({doubleUp:true}); ok(W && W.ib.outcome==='win' && W.ib.paid>0, 'double test: a win');
  var i = W.ib.seat, w = W.ib.paid, st0 = W.seats[i].stack, h0 = W.house||0;
  ok(FE.ibDoubleOk(W, i) && !FE.ibDoubleOk(W, 1-i), 'only the winner may double');
  ok(FE.ibDouble(W, i, 'green', 0).error, 'a color other than red or black is refused');
  FE.ibDouble(W, i, 'red', 0, function(){ return 0.3; });   // second draw picks suit index 1 = hearts
  ok(W.ib.dbl.won && W.seats[i].stack===st0+w && W.ib.paid===w*2 && (W.house||0)===h0-w, 'red on a heart doubles the win');
  ok(FE.ibDouble(W, i, 'red', 0).error, 'one flip per win');
  var X = ibWin({doubleUp:true}), j = X.ib.seat, wx = X.ib.paid, sx = X.seats[j].stack;
  FE.ibDouble(X, j, 'red', 0, function(){ return 0.9; });   // clubs
  ok(!X.ib.dbl.won && X.seats[j].stack===sx-wx && X.ib.paid===0, 'red on a club loses the win, not the bet');
  var Y = ibWin({doubleUp:true}), k = Y.ib.seat, sy = Y.seats[k].stack; FE.ibDouble(Y, k, 'keep', 0); ok(Y.seats[k].stack===sy && Y.ib.dbl.pick==='keep' && !FE.ibDoubleOk(Y, k), 'keep ends the offer');
  var Z = ibWin({}); ok(!FE.ibDoubleOk(Z, Z.ib.seat), 'no double unless the host turns it on');
  var Q = ibWin({doubleUp:true, comp:true}); ok(!FE.ibDoubleOk(Q, Q.ib.seat), 'no double on competitive tables');
  var n = 0, won = 0; for(var r=0;r<20000;r++){ var R2 = ibWin({doubleUp:true}); if(!R2) continue; FE.ibDouble(R2, R2.ib.seat, r%2?'red':'black', 0); n++; if(R2.ib.dbl.won) won++; }
  ok(Math.abs(won/n-0.5) < 0.02, 'double or nothing is a fair 50/50 ('+(won/n).toFixed(3)+')');
})();
// idea #83: rising ante
(function(){
  var A = FE.freshRoom('inbetween','IA','h0','P0',{startingStack:5000, ante:10, anteUp:true},0);
  A.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:5000});
  A.round=1; ok(FE.ibAnteNow(A)===10, 'rising ante: round 1 is the base ante');
  A.round=10; ok(FE.ibAnteNow(A)===10, 'rising ante: still the base at round 10');
  A.round=11; ok(FE.ibAnteNow(A)===20, 'rising ante: doubles at round 11');
  A.round=31; ok(FE.ibAnteNow(A)===80, 'rising ante: 8x at round 31');
  A.round=99; ok(FE.ibAnteNow(A)===80, 'rising ante: capped at 8x');
  A.round=11; var p0=A.pot||0, s0=A.seats[0].stack; FE.ibAnte(A); ok(A.seats[0].stack===s0-20 && A.pot===p0+40, 'rising ante: the higher ante is collected');
  var B = FE.freshRoom('inbetween','IB2','h0','P0',{ante:10},0); B.round=40; ok(FE.ibAnteNow(B)===10, 'no rising ante unless the host turns it on');
  var D = FE.freshRoom('inbetween','IB3','h0','P0',{ante:10, anteUp:true, comp:true},0); D.round=40; ok(FE.ibAnteNow(D)===10, 'no rising ante on competitive tables');
})();
// idea #80: In-Between survival, played out to the last one standing
(function(){
  var done = 0, pots = 0;
  for(var g=0; g<25; g++){
    var st = FE.freshRoom('inbetween','SV'+g,'h0','P0',{startingStack:500, ante:10, anteUp:true, rebuys:false, botRebuy:false, survival:true},0), now = 1;
    st.seats[0].stack = 500; st.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:500}); st.seats[2]=FE.newSeat({id:'h2',name:'P2',stack:500});
    var start = 1500; FE.ibStart(st, now);
    for(var k=0; k<60000 && st.phase!=='lobby'; k++){
      now += 1000;
      if(st.phase==='turn'){ var i = st.ib.seat, d = FE.ibBotDecide(st, i); FE.ibAct(st, i, d.type, d.amount, now); }
      else if(st.phase==='reveal') FE.ibNext(st, now);
      else break;
    }
    var sum = st.seats.reduce(function(a,x){ return a + (x?x.stack:0); }, 0);
    ok(sum + (st.pot||0) + (st.house||0) === start, 'survival: no chips appear or vanish (game '+g+')');
    if(st.phase==='lobby'){ done++;
      var alive = st.seats.filter(function(x){ return x && x.stack >= FE.ibAnteNow(st); });
      if(!alive.length){ var top = Math.max.apply(null, st.seats.filter(Boolean).map(function(x){ return x.stack; })); alive = st.seats.filter(function(x){ return x && x.stack>=top-st.pot; }); }
      ok(alive.length>=1 && st.survivor && st.survivor.ids.indexOf(alive[0].id)>=0 && st.pot===0, 'survival: the last one standing takes the jackpot (game '+g+')');
      if(st.survivor.won>0) pots++;
    }
  }
  ok(done>=20, 'survival games finish ('+done+'/25)');
  var N = FE.freshRoom('inbetween','SVN','h0','P0',{ante:10},0); N.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:0}); N.pot = 300;
  ok(FE.ibSurvive(N)===null && N.pot===300, 'no survival payout while re-buys are on');
  var C = FE.freshRoom('inbetween','SVC','h0','P0',{ante:10, rebuys:false, comp:true},0); C.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:0}); C.pot = 300;
  ok(FE.ibSurvive(C)===null, 'no survival payout on competitive tables');
})();
// idea #181: head-to-head deltas add up to my own result
(function(){
  var bad = 0, hands = 0;
  for(var g=0; g<40; g++){
    var st = FE.freshRoom('poker','HH'+g,'h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10, botRebuy:false},0), now = 1;
    st.seats[0].stack = 1000; for(var j=1;j<5;j++) st.seats[j] = FE.newSeat({id:'h'+j, name:'P'+j, stack:1000});
    var r = FE.startHand ? FE.startHand(st, now) : FE.pokerStart(st, now);
    for(var k=0; k<400 && (st.phase==='hand' || st.phase==='runout'); k++){ now += 2000; if(st.phase==='runout'){ FE.runoutStep(st, now); continue; } var i = st.turnSeat, d = FE.botDecide(st, i); if(!d) break; FE.pokerAct(st, i, d.type, d.amount, now); }
    if(st.phase!=='between' || !st.result) continue;
    hands++;
    st.seats.forEach(function(s, me){
      if(!s) return; var D = FE.h2hDelta(st, me); if(!D) return;
      var sum = Object.keys(D).reduce(function(a,id){ return a + D[id].net; }, 0);
      var mine = (st.result.winners||[]).filter(function(w){ return w.seat===me; }).reduce(function(a,w){ return a + w.amount; }, 0) - s.contributed;
      if(Math.abs(sum - mine) > 5) bad++;
    });
    var A = FE.h2hDelta(st, 0), B = FE.h2hDelta(st, 1);
    if(A && B && A.h1 && B.h0 && Math.abs(A.h1.net + B.h0.net) > 1) bad++;
  }
  ok(hands>=30, 'head-to-head: hands finished ('+hands+')');
  ok(bad===0, 'head-to-head: deltas add up and are mirror images ('+bad+' off)');
})();
// ideas #5 and #16: bomb pots and ante-only hold'em, played through by bots
(function(){
  function run(settings, hands){
    var st = FE.freshRoom('poker','BP','h',null,Object.assign({startingStack:1000, smallBlind:5, bigBlind:10, botLevel:'mixed', botRebuy:false}, settings),0), now=1, out={bombs:0, flopStarts:0, antes:0, firstLeft:0, hands:0};
    st.seats[0]=null; for(var i=0;i<5;i++) st.seats[i]=FE.makeBot(st,0,['beginner','regular','expert'][i%3]);
    for(var h=0;h<hands;h++){
      st.seats.forEach(function(z){ if(z && z.stack<200){ z.stack = 1000; z.sittingOut = false; } });   // keep the table going
      var before = st.seats.reduce(function(a,z){ return a+(z?z.stack:0); },0);
      var r = FE.pokerStart(st, now++); if(r.error) break; out.hands++;
      if(st.bomb){ out.bombs++; if((st.community||[]).length>=3) out.flopStarts++; }
      if(settings.anteOnly && st.bettingRound==='preflop'){ out.antes++; if(st.currentBet===0) out.firstLeft++; }
      var g=0; while(st.phase==='hand'){ if(++g>400){ ok(false,'bomb/ante hand stuck'); return out; } if(st.runout){ FE.runoutStep(st, now++); continue; } var j=st.turnSeat, d=FE.botDecide(st,j), x=FE.pokerAct(st,j,d.type,d.amount,now++); if(x.error){ var Lg=FE.legal(st,j); FE.pokerAct(st,j,Lg&&Lg.canCheck?'check':'fold',0,now++); } }
      var after = st.seats.reduce(function(a,z){ return a+(z?z.stack:0); },0);
      if(!settings.comp) ok(after===before, 'chips are conserved ('+JSON.stringify(settings)+' hand '+h+': '+before+' -> '+after+')');
      ok(!st.seats.some(function(z){ return z && z.stack<0; }), 'no negative stacks');
    }
    return out;
  }
  var b = run({bombEvery:5}, 60); ok(b.bombs===Math.floor(b.hands/5) && b.hands===60 && b.bombs===b.flopStarts, 'bomb pots come every 5th hand and start on the flop ('+b.bombs+'/'+b.hands+')');
  var c = run({bombEvery:5, comp:true, stakes:0, maxBuy:1000}, 20); ok(c.bombs===0, 'no bomb pots on competitive tables');
  var e = run({anteOnly:true}, 60); ok(e.antes>0 && e.firstLeft===e.antes, 'ante-only: no blinds, betting opens at zero ('+e.antes+')');
  var n = run({}, 10); ok(n.bombs===0, 'no bomb pots unless the host turns them on');
  // idea #11: all-in or fold
  (function(){
    var st = FE.freshRoom('poker','AF','h',null,{startingStack:1000, smallBlind:5, bigBlind:10, botLevel:'mixed', botRebuy:false, aof:true, bombEvery:5, anteOnly:true},0), now=1, errs=0, limps=0, shoves=0, hands=0;
    st.seats[0]=null; for(var i=0;i<5;i++) st.seats[i]=FE.makeBot(st,0,['beginner','regular','expert'][i%3]);
    for(var h=0;h<150;h++){
      st.seats.forEach(function(z){ if(z && z.stack<200){ z.stack = 1000; z.sittingOut = false; } });
      var before = st.seats.reduce(function(a,z){ return a+(z?z.stack:0); },0);
      if(FE.pokerStart(st, now++).error) break; hands++; ok(!st.bomb && st.currentBet===10, 'all-in or fold plays with blinds, no bomb or ante hands');
      var g=0; while(st.phase==='hand'){ if(++g>400){ ok(false,'aof hand stuck'); break; } if(st.runout){ FE.runoutStep(st, now++); continue; }
        var j=st.turnSeat, d=FE.botDecide(st,j), x=FE.pokerAct(st,j,d.type,d.amount,now++); if(x.error){ errs++; FE.pokerAct(st,j,'fold',0,now++); }
        var z=st.seats[j]; if(d.type==='allin') shoves++; if(z && !z.folded && !z.allIn && z.bet>10 && st.bettingRound==='preflop' && !st.seats.some(function(y){ return y && y.allIn && y.bet>=z.bet; })) limps++; }
      var after = st.seats.reduce(function(a,z){ return a+(z?z.stack:0); },0); ok(after===before, 'all-in or fold: chips conserved');
    }
    ok(errs===0, 'all-in or fold: bots only make legal moves ('+errs+' refused)');
    ok(limps===0 && shoves>20, 'all-in or fold: nobody bets less than all-in ('+shoves+' shoves in '+hands+' hands)');
    var A = FE.freshRoom('poker','AF2','h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10, aof:true},0); A.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); A.seats[2]=FE.newSeat({id:'h2',name:'P2',stack:1000}); FE.pokerStart(A,0);
    var t0 = A.turnSeat; ok(FE.pokerAct(A, t0, 'call', 0, 1).error, 'all-in or fold: no limping');
    FE.pokerAct(A, t0, 'raise', 30, 1); ok(A.seats[t0].allIn && A.currentBet===1000, 'all-in or fold: a raise becomes all-in');
    var t1 = A.turnSeat, L1 = FE.legal(A, t1); ok(L1.canCall && L1.minTo===L1.maxTo, 'all-in or fold: you may call a shove');
  })();
  // idea #13: cap-limit
  var st = FE.freshRoom('poker','CL','h',null,{startingStack:1000, smallBlind:5, bigBlind:10, botLevel:'mixed', botRebuy:false, capBB:20},0), now=1, maxIn=0, cappedHands=0;
  st.seats[0]=null; for(var i=0;i<4;i++) st.seats[i]=FE.makeBot(st,0,['beginner','regular','expert'][i%3]);
  for(var h=0;h<80;h++){
    var before = st.seats.reduce(function(a,z){ return a+(z?z.stack:0); },0);
    if(FE.pokerStart(st, now++).error) break;
    var g=0, sawCap=false; while(st.phase==='hand'){ if(++g>400){ ok(false,'cap hand stuck'); break; } if(st.runout){ FE.runoutStep(st, now++); continue; }
      var j=st.turnSeat, Lg=FE.legal(st,j); ok(Lg.maxTo - st.seats[j].bet <= 200 - (st.seats[j].contributed - st.seats[j].bet), 'cap: nobody may put in more than 20 big blinds');
      var x=FE.pokerAct(st,j,h%3===0?'allin':FE.botDecide(st,j).type,FE.botDecide(st,j).amount,now++); if(x.error) FE.pokerAct(st,j,Lg.canCheck?'check':'call',0,now++);
      st.seats.forEach(function(z){ if(z){ maxIn=Math.max(maxIn, z.contributed||0); if((z.contributed||0)===200) sawCap=true; } }); }
    if(sawCap) cappedHands++;
    var after = st.seats.reduce(function(a,z){ return a+(z?z.stack:0); },0); ok(after===before, 'cap: chips conserved');
  }
  ok(maxIn===200 && cappedHands>5, 'cap-limit: hands reach the 200 cap and stop there ('+maxIn+', '+cappedHands+' capped hands)');
  var cc = FE.freshRoom('poker','CC','h',null,{bigBlind:10, capBB:20, comp:true},0); ok(FE.capOf(cc)===Infinity, 'no cap on competitive tables');
})();
// idea #17: the 7-2 game bounty
function play72(on){
  var R = FE.freshRoom('poker','SD','h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10, sevenDeuce:on},0);
  R.seats[1]=FE.newSeat({id:'h1',name:'P1',stack:1000}); R.seats[2]=FE.newSeat({id:'h2',name:'P2',stack:1000});
  var r = FE.pokerStart(R,0); R = (r && r.state) || R; if(R.phase!=='hand') return null;
  var X = R.turnSeat; R.seats[X].cards = [C(7,'c'), C(2,'d')];
  for(var k=0;k<20 && R.phase==='hand';k++){ var i = R.turnSeat; if(i<0) break; var L = FE.legal(R,i);
    if(i===X) FE.pokerAct(R, i, L.canCheck?'check':'call', 0, k+1); else FE.pokerAct(R, i, 'fold', 0, k+1); }
  return {R:R, X:X};
}
var g1 = play72(true), g0 = play72(false);
ok(g1 && g1.R.result && g1.R.result.sevenDeuce && g1.R.result.sevenDeuce.amount===20 && g1.R.result.sevenDeuce.seat===g1.X, '7-2 game: winning with 7-2 offsuit collects one big blind from each other player');
ok(g1 && g1.R.seats.reduce(function(a,s){ return a+(s?s.stack:0); },0)===3000, '7-2 game: no chips appear or vanish');
ok(g0 && g0.R.result && !g0.R.result.sevenDeuce, '7-2 game off: no bounty');
// #59 why the winning hand won
function H(str){ return str.split(' ').map(function(t){ return {r:{A:14,K:13,Q:12,J:11,T:10}[t[0]]||+t[0], s:t[1]}; }); }
function why(board, a, b){ var x = FE.eval7(H(board+' '+a)), y = FE.eval7(H(board+' '+b)); return x>y ? FE.whyWins(x,y) : FE.whyWins(y,x); }
ok(why('2h 7d 9c Jd Qs','3s 3c','Ah 4c')==='Pair beats High card', 'why: category');
ok(why('Ah Kh 5h 9c 9d','Qh 2c','Jh 3c')==='Same pair: Queen kicker beats Jack' || /Flush/.test(why('Ah Kh 5h 9c 9d','Qh 2c','Jh 3c')), 'why: kicker or flush');
ok(why('Ah 8h 5h 2h Td','Kh 4c','Qh Jc')==='King-high Flush beats Queen-high Flush', 'why: flush high card: '+why('Ah 8h 5h 2h Td','Kh 4c','Qh Jc'));
ok(why('9s 9d 2c 7h Kd','Ks Kc','9h 2d')==='Kings full beats Nines full', 'why: full houses: '+why('9s 9d 2c 7h Kd','Ks Kc','9h 2d'));
ok(FE.whyWins(5, 5)==='' && FE.whyWins(1, 5)==='', 'why: ties and wrong order give nothing');
// idea #57: outs helper
(function(){ var o;
  o = FE.outsHelp(H('Ah Kh'), H('2h 7h Qc')); ok(o && o.outs===9 && o.kind==='a flush' && Math.abs(o.pct-0.3497)<0.001, 'outs: nut flush draw is 9 outs, 35% by the river');
  o = FE.outsHelp(H('9c 8d'), H('7h 6s 2c')); ok(o && o.outs===8 && o.kind==='a straight', 'outs: open-ended straight draw is 8');
  o = FE.outsHelp(H('9h 8h'), H('7h 6s 2h')); ok(o && o.outs===15 && o.flush===9 && o.straight===6, 'outs: combo draw is 15, cards counted once');
  o = FE.outsHelp(H('9h 8h'), H('7h 6s 2h Kc')); ok(o && o.outs===15 && Math.abs(o.pct-15/46)<1e-9, 'outs: turn uses one card left');
  ok(FE.outsHelp(H('Ac 2d'), H('5h 6h 9s'))===null, 'outs: no draw shows nothing');
  ok(FE.outsHelp(H('Ah Kh'), H('2h 7h Qh'))===null, 'outs: a made flush shows nothing');
  ok(FE.outsHelp(H('2c 3d'), H('Kh Qh Jh Ts'))===null || FE.outsHelp(H('2c 3d'), H('Kh Qh Jh Ts')).outs===0, 'outs: board-only straights do not count');
  ok(FE.outsHelp(H('Ah Kh'), H('2h 7h Qc 5d 9s'))===null, 'outs: nothing on the river'); })();
// every game's panel keeps its state under its own NG.<key>: two sharing one key broke Blast Off once
(function(){ var src = require('fs').readFileSync(__dirname+'/games-ui.js','utf8'), lit = src.slice(src.indexOf('var NG = {'), src.indexOf('\n};', src.indexOf('var NG = {'))), used = {};
  (lit.match(/^  ([a-z][A-Za-z0-9]*): \{/gm)||[]).forEach(function(k){ used[k.trim().split(':')[0]] = 1; });
  (src.match(/^NG\.[a-zA-Z0-9]+ = \{/gm)||[]).forEach(function(l){ var k = l.slice(3).split(' ')[0]; ok(!used[k], 'NG.'+k+' has one owner'); used[k] = 1; }); ok(used.cr && used.show, 'the panel state check reads the file'); })();
// quality must drop by itself on a slow machine, stop once it's smooth, and stay sharp when the browser only caps the frame rate
(function(){ var src = require('fs').readFileSync(__dirname+'/casino.js','utf8'), body = src.slice(src.indexOf('function all6() {'), src.indexOf('let camHeld = false, ceilHidden'));
  function run(cost, secs){ var c = new Function('cost', 'secs', 'var Q={dpr:1.25,n:0,sum:0,warm:0,bloom:true,step:0,prev:0,undo:null,done:false,big:0,near:1,no:{},last:""},R={shadowMap:{enabled:true},setPixelRatio:function(){}},composer={},lite=false,shadowDirty=0,devicePixelRatio=2,document={hidden:false},scene={traverse:function(){}},resize=function(){},steps=0,keepQ6=function(){};'+body+';var t=0;while(t<secs*1000){var d=cost(Q,R);tune(d);t+=d;}return {Q:Q,shadows:R.shadowMap.enabled,ms:cost(Q,R)};')(cost, secs); return c; }
  var g = run(function(Q){ return 8 + (Q.bloom?9:0) + 14*Q.dpr*Q.dpr; }, 40); ok(!g.Q.bloom && g.ms<30, 'quality: a weak graphics chip gets lighter ('+g.ms.toFixed(0)+' ms)');
  g = run(function(Q){ return 2 + (Q.bloom?1:0) + 30*Q.dpr*Q.dpr; }, 60); ok(g.Q.dpr<1 && g.ms<24, 'quality: resolution drops even when the glow was not the problem');
  g = run(function(Q){ return 300*Q.dpr*Q.dpr + (Q.bloom?200:0); }, 60); ok(g.Q.dpr===0.75 && !g.Q.bloom, 'quality: a very slow machine is helped too, not ignored');
  g = run(function(){ return 33.3; }, 120); ok(g.Q.dpr===1.25 && g.Q.bloom && g.shadows && g.Q.near===1 && g.Q.step<=4, 'quality: a capped browser stays sharp');
  g = run(function(){ return 16.7; }, 60); ok(g.Q.step===0, 'quality: a smooth machine is left alone'); })();
// blackjack side bets, insurance and surrender (Dec 31): exact odds, and every chip accounted for
(function(){ var P = function(t){ return t.split(' ').map(function(x){ return {r:+x.slice(0,-1), s:x.slice(-1)}; }); };
  var pp = function(t){ return FE.ppHit.apply(null, P(t)); }, p3 = function(t){ return FE.p3Hit.apply(null, P(t)); };
  ok(pp('8s 8s')==='perfect' && pp('8h 8d')==='colored' && pp('8s 8h')==='mixed' && pp('8s 9s')===null && pp('10s 11s')===null, 'Perfect Pairs reads pairs');
  ok(p3('7h 7h 7h')==='strips' && p3('7h 7s 7h')==='trips' && p3('14s 2s 3s')==='sflush' && p3('12h 14s 13d')==='straight' && p3('13h 14s 2d')===null && p3('2h 9h 13h')==='flush', '21+3 reads three card hands');
  var deck = []; for(var d=0; d<6; d++) ['s','h','d','c'].forEach(function(s){ for(var r=2; r<15; r++) deck.push({r:r, s:s}); });
  var a = deck[0], n = 0, back = 0; deck.slice(1).forEach(function(b){ var k = FE.ppHit(a, b); n++; back += k ? 1+FE.PP_PAY[k] : 0; });
  ok(Math.abs(1-back/n-0.061)<0.003, 'Perfect Pairs keeps about 6% ('+(100-100*back/n).toFixed(2)+')');
  // three cards from six decks, counted by kind of card
  var kinds = []; ['s','h','d','c'].forEach(function(s){ for(var r=2; r<15; r++) kinds.push({r:r, s:s}); }); var w3 = 0, b3 = 0;
  kinds.forEach(function(x,i){ kinds.forEach(function(y,j){ kinds.forEach(function(z,k){ var w = 6*(6-(j===i))*(6-(k===i)-(k===j)); w3 += w; var h = FE.p3Hit(x,y,z); if(h) b3 += w*(1+FE.P3_PAY[h]); }); }); });
  ok(Math.abs(1-b3/w3-0.0462)<0.002, '21+3 keeps about 4.6% ('+(100-100*b3/w3).toFixed(2)+')');
  // rounds with random choices: chips only ever change by what the round says
  var st = FE.freshRoom('blackjack','X','h',null,{startingStack:1e6,minBet:10,maxBet:1e9,decks:6},0), seen = {ins:0, insWin:0, surr:0, side:0}, bad = 0, R = Math.random;
  st.seats = st.seats.map(function(){ return null; }); st.seats[0] = FE.newSeat({id:'h',name:'H',stack:1e6}); st.seats[1] = FE.newSeat({id:'g',name:'G',stack:1e6});
  for(var q=0; q<6000; q++){ FE.bjStartBetting(st, q); var b0 = [0,1].map(function(i){ return st.seats[i].stack; });
    [0,1].forEach(function(i){ FE.bjBet(st, i, 10+Math.floor(R()*90)); if(FE.bjExtras(st, i, R()<0.5?10:0, R()<0.5?25:0).error) bad++; FE.bjReady(st, i); });
    if(FE.bjDeal(st, q).error) bad++;
    if(st.phase==='insure'){ seen.ins++; if(st.dealer.hole!==true || st.dealer.cards[0].r!==14) bad++; if(q%5===0) FE.bjInsureEnd(st, q); else { FE.bjInsure(st, 0, R()<0.5, q); if(st.phase!=='insure') bad++; if(!FE.bjInsure(st, 0, true, q).error) bad++; FE.bjInsure(st, 1, true, q); if(st.phase==='insure') bad++; if(st.seats[1].ins.pay) seen.insWin++; } }
    for(var g=0; st.phase==='playing' && g<60; g++){ var i = st.turn.seat, L = FE.bjLegal(st, i), m = L.surr && R()<0.2 ? 'surrender' : L.split && R()<0.5 ? 'split' : L.double && R()<0.2 ? 'double' : R()<0.5 ? 'hit' : 'stand'; if(m==='surrender') seen.surr++; if(FE.bjAct(st, i, m, q).error) bad++; }
    for(g=0; st.phase==='dealer' && g<30; g++) FE.bjDealerStep(st, q);
    if(st.phase!=='settled') bad++; [0,1].forEach(function(i){ var x = st.result.summary.filter(function(z){ return z.seat===i; })[0]; if(!x || st.seats[i].stack!==b0[i]+x.net) bad++; if(st.seats[i].side && ((st.seats[i].side.pp||{}).pay || (st.seats[i].side.p3||{}).pay)) seen.side++; if(st.seats[i].stack<5000) st.seats[i].stack = 1e6; }); }
  ok(bad===0 && seen.ins>200 && seen.insWin>40 && seen.surr>200 && seen.side>300, 'blackjack: 6,000 rounds with side bets, insurance and surrender add up ('+bad+' wrong, '+JSON.stringify(seen)+')');
})();
// daily challenges: for weeks they were the same three every day; no slot may repeat yesterday's
(function(){ var S = require('./shop.js'), y = [], bad = 0;
  for(var d=20800; d<20900; d++){ var a = S.challengesFor(d).map(function(c){ return c.id; }); if(a.length!==3) bad++; a.forEach(function(x,i){ if(x===y[i]) bad++; }); y = a; }
  ok(bad===0, 'daily challenges change every day ('+bad+' repeats in 100 days)');
})();
(function(){ var W = require('./games.js').WEEKGAME, mon = Date.UTC(2027, 0, 4, 6), a = W.at(mon - 1), b = W.at(mon), seen = {};
  for(var k=0; k<12; k++) seen[W.at(mon + k*6048e5).game] = 1;
  ok(a.game!==b.game && a.ends===mon && b.game==='blackjack' && Object.keys(seen).length===12 && W.games.every(function(g){ return W.name[g]; }), 'Game of the Week changes Monday at midnight Central and visits all twelve');
})();
console.log('FIX CHECKS PASSED: '+pass+' assertions');
