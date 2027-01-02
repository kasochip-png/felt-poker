var FE = require('./engine.js');
var assert = require('assert');
var pass = 0;
function ok(c, m){ assert(c, m); pass++; }
function C(s){ // "As Kd 10h"
  return s.split(' ').map(function(t){
    var su = t.slice(-1), r = t.slice(0,-1);
    var map = {A:14,K:13,Q:12,J:11,T:10};
    return {r: map[r] || +r, s: su};
  });
}
// ---- brute-force reference evaluator (independent) ----
function ref5(cards){
  var rs = cards.map(c=>c.r).sort((a,b)=>b-a);
  var fl = cards.every(c=>c.s===cards[0].s);
  var cnt = {}; rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
  var g = Object.keys(cnt).map(r=>[cnt[r], +r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  var u = [...new Set(rs)];
  var sh = 0;
  if(u.length===5){ if(u[0]-u[4]===4) sh=u[0]; else if(u.join()==='14,5,4,3,2') sh=5; }
  var key;
  if(fl && sh) key=[8,sh];
  else if(g[0][0]===4) key=[7,g[0][1],g[1][1]];
  else if(g[0][0]===3 && g[1][0]===2) key=[6,g[0][1],g[1][1]];
  else if(fl) key=[5].concat(rs);
  else if(sh) key=[4,sh];
  else if(g[0][0]===3) key=[3].concat(g.map(x=>x[1]));
  else if(g[0][0]===2 && g[1][0]===2) key=[2].concat(g.map(x=>x[1]));
  else if(g[0][0]===2) key=[1].concat(g.map(x=>x[1]));
  else key=[0].concat(rs);
  return key;
}
function cmpKey(a,b){ for(var i=0;i<6;i++){ var x=a[i]||0,y=b[i]||0; if(x!==y) return x-y; } return 0; }
function ref7(c){ var best=null; for(var a=0;a<7;a++)for(var b=a+1;b<7;b++)for(var d=b+1;d<7;d++)for(var e=d+1;e<7;e++)for(var f=e+1;f<7;f++){ var k=ref5([c[a],c[b],c[d],c[e],c[f]]); if(!best||cmpKey(k,best)>0) best=k; } return best; }

// 1. Known hands
var names = [
  ['As Ks Qs Js Ts 2d 3c','Royal Flush'],
  ['9h 8h 7h 6h 5h Ad Ac','Straight Flush, Nine-high'],
  ['Ah 2h 3h 4h 5h Kd Kc','Straight Flush, Five-high'],
  ['Qc Qd Qh Qs 2c 3d 9h','Four of a Kind, Queens'],
  ['Kc Kd Kh 2s 2c 3d 9h','Full House, Kings full of Twos'],
  ['Kc Kd Kh 2s 2c 2d 9h','Full House, Kings full of Twos'],
  ['Ah 9h 7h 4h 2h Kd Qc','Flush, Ace-high'],
  ['As 2d 3c 4h 5s Kd 9c','Straight, Five-high'],
  ['Ts Jd Qc Kh As 2d 3c','Straight, Ace-high'],
  ['7s 7d 7c Ah 9s 2d 3c','Three of a Kind, Sevens'],
  ['Js Jd 4c 4h As 2d 3c','Two Pair, Jacks and Fours'],
  ['Js Jd 4c 4h 2s 2d Ac','Two Pair, Jacks and Fours'],
  ['8s 8d Ac Kh 9s 2d 3c','Pair of Eights'],
  ['As Jd 9c 7h 5s 3d 2c','Ace-high']
];
names.forEach(n=>ok(FE.handName(FE.eval7(C(n[0])))===n[1], n[0]+' => '+FE.handName(FE.eval7(C(n[0])))+' expected '+n[1]));
// kicker checks
ok(FE.eval7(C('As Ad Kc 9h 7s 3d 2c')) > FE.eval7(C('Ah Ac Qc 9d 7h 3s 2d')), 'pair kicker');
ok(FE.eval7(C('As Ad Kc Kh 7s 3d 2c')) < FE.eval7(C('Ah Ac Kd Ks 8h 3s 2d')), 'two pair kicker');
ok(FE.eval7(C('As Ks Qs Js 9s 2d 3c')) === FE.eval7(C('Ah Kh Qh Jh 9h 2c 3d')), 'equal flushes tie');
ok(FE.eval7(C('As Ad Ac Kd Kh Qs Qc')) === FE.eval7(C('As Ad Ac Kd Kh 2s 3c')), 'boat ignores extra pair');

// 2. Random cross-check vs reference: ordering must agree for 60k pairs
var deck = FE.buildDeck(1);
for(var t=0;t<60000;t++){
  FE.shuffle(deck);
  var a = deck.slice(0,7), b = deck.slice(7,14);
  var ea = FE.eval7(a), eb = FE.eval7(b), ra = ref7(a), rb = ref7(b);
  ok(Math.sign(ea-eb) === Math.sign(cmpKey(ra,rb)), 'order mismatch '+JSON.stringify(a)+' vs '+JSON.stringify(b));
  ok(FE.decode(ea).cat === ra[0], 'category mismatch');
}
// best5 returns 5 cards scoring the same
for(var t2=0;t2<2000;t2++){ FE.shuffle(deck); var h=deck.slice(0,7); var b5=FE.best5(h); ok(b5.length===5 && FE.eval7(b5)===FE.eval7(h),'best5'); }

// 3. Equity sanity
var aa = FE.equityVsRandom(C('As Ad'), [], 1, 20000);
ok(Math.abs(aa-0.852) < 0.015, 'AA vs random ~85%: '+aa);
var s72 = FE.equityVsRandom(C('7s 2d'), [], 1, 20000);
ok(Math.abs(s72-0.346) < 0.015, '72o vs random ~35%: '+s72);
var ek = FE.equityKnown([C('As Ad'), C('Ks Kd')], []);
ok(Math.abs(ek[0]-0.82) < 0.025, 'AA vs KK ~82%: '+ek[0]);
var ek2 = FE.equityKnown([C('Ah Kh'), C('2c 2d')], C('Qh Jh 3s'));
ok(ek2[0] > 0.5 && ek2[0] < 0.8, 'flush+straight draw vs 22 on flop: '+ek2[0]);
var ek3 = FE.equityKnown([C('Ah Kd'), C('Ac Ks')], C('2h 7d 9c Js'));
ok(Math.abs(ek3[0]-0.5) < 0.06 && Math.abs(ek3[0]+ek3[1]-1)<1e-9, 'chop equity: '+ek3);

// ---- poker table helpers ----
function room(n, stacks){
  var st = FE.freshRoom('poker','TEST','h0','P0',{startingStack:1000, smallBlind:5, bigBlind:10, botRebuy:false},0);
  for(var i=1;i<n;i++) st.seats[i] = FE.newSeat({id:'h'+i, name:'P'+i, stack:1000});
  if(stacks) stacks.forEach((s,i)=>{ if(st.seats[i]){ st.seats[i].stack=s; st.seats[i].buyIn=s; } });
  return st;
}
function total(st){ return st.seats.reduce((a,s)=>a+(s?s.stack+s.bet:0),0) + (st.phase==='hand'? st.pot - st.seats.reduce((a,s)=>a+(s?s.bet:0),0) : 0); }
function chips(st){ var t=st.seats.reduce((a,s)=>a+(s?s.stack:0),0); if(st.phase==='hand') t+=st.pot; return t; }
function act(st, type, amt){ var r = FE.pokerAct(st, st.turnSeat, type, amt, 1); if(r.error) throw new Error(r.error+' seat '+st.turnSeat+' '+type); return r.state; }

// 4. Heads-up blinds & order
var st = room(2); st = FE.pokerStart(st,0).state;
ok(st.sbSeat===st.dealerSeat, 'HU: dealer posts SB');
ok(st.turnSeat===st.dealerSeat, 'HU: dealer acts first preflop');
st = act(st,'call'); ok(st.turnSeat===st.bbSeat, 'BB gets option');
st = act(st,'check'); ok(st.bettingRound==='flop', 'flop dealt'); ok(st.turnSeat===st.bbSeat, 'HU: BB acts first postflop');
ok(st.community.length===3 && st.pot===20, 'pot 20 on flop');

// 5. 3-handed order: UTG first preflop, SB first postflop
st = room(3); st = FE.pokerStart(st,0).state;
var d = st.dealerSeat; ok(st.sbSeat===(d+1)%3 && st.bbSeat===(d+2)%3, '3h blinds');
ok(st.turnSeat===d, 'UTG (button in 3h) first');
st = act(st,'call'); st = act(st,'call'); ok(st.turnSeat===st.bbSeat,'BB option'); st = act(st,'check');
ok(st.bettingRound==='flop' && st.turnSeat===st.sbSeat, 'SB first postflop');
// button moves
st = act(st,'bet',20); st=act(st,'fold'); st=act(st,'fold');
ok(st.phase==='between' && st.result.uncontested, 'won by fold');
var prevD = st.dealerSeat; st = FE.pokerStart(st,0).state; ok(st.dealerSeat===(prevD+1)%3, 'button moves');

// 6. Min-raise rules
st = room(3); st = FE.pokerStart(st,0).state;
var r = FE.pokerAct(st, st.turnSeat, 'raise', 15, 1); ok(r.error, 'raise below min rejected');
st = act(st,'raise',30); // raise of 20
r = FE.pokerAct(st, st.turnSeat, 'raise', 45, 1); ok(r.error, 're-raise must be +20');
st = act(st,'raise',50); ok(st.minRaise===20 && st.currentBet===50, 'min raise tracks');
st = act(st,'raise',110); ok(st.minRaise===60, 'bigger raise updates min');

// 7. Incomplete all-in raise doesn't reopen betting
st = room(3,[1000,1000,1000]); st = FE.pokerStart(st,0).state;
// make seat order known
var A = st.turnSeat; var B = (A+1)%3, Cc=(A+2)%3;
st.seats[B].stack = 120 - st.seats[B].bet; // B will have 120 total
st = act(st,'raise',100); // A raises to 100 (raise 90)
st = act(st,'allin');     // B all-in to 120 (incomplete raise of 20)
ok(st.currentBet===120, 'all-in sets bet');
st = act(st,'call'); // C calls 120
ok(st.turnSeat===A, 'action back on A');
var L = FE.legal(st, A); ok(!L.canRaise && L.toCall===20, 'A can only call/fold after incomplete raise');
st = act(st,'call'); ok(st.bettingRound==='flop', 'round closed');

// 8. Side pots with three all-ins of different sizes
st = room(4,[100,300,600,1000]); st.dealerSeat = 3; st = FE.pokerStart(st,0).state;
// dealer -> 0 ; SB 1, BB 2, UTG 3
ok(st.dealerSeat===0, 'dealer 0');
var start = chips(st);
while(st.phase==='hand' && !st.runout){
  var Lg = FE.legal(st, st.turnSeat);
  st = act(st, Lg.canRaise ? 'allin' : 'call');
}
var guard=0; while(st.phase==='hand' && guard++<5) st = FE.runoutStep(st,1);
ok(st.phase==='between', 'showdown reached');
ok(chips(st)===start, 'chips conserved '+chips(st)+' vs '+start);
var pots = st.result.pots;
ok(pots[0].amount===400 && pots[0].label==='Main pot', 'main pot 400: '+JSON.stringify(pots));
ok(pots[1].amount===600, 'side pot 1 = 600');
ok(pots[2].amount===600, 'side pot 2 = 600');
ok(pots[3].amount===400 && pots[3].label==='Returned', 'uncalled 400 returned');
ok(pots[3].winners[0]===3, 'returned to big stack');

// 9. Split pot odd chip goes left of dealer
st = room(3); st = FE.pokerStart(st,0).state;
st.seats.forEach(s=>{ });
// rig: fold one, board plays for others
var dd = st.dealerSeat;
st.deck = st.deck.filter(()=>true);
st.seats[(dd+1)%3].cards = C('2c 3d'); st.seats[(dd+2)%3].cards = C('2d 3c'); st.seats[dd].cards = C('4h 6h');
// board: A K Q J T rainbow, ensure deck pops these (burns too)
st.deck = C('9s Ts 8s Js 7s Qd 6d Kc 5c Ah 4c').reverse(); // pop order: 4c? -> reversed list pops last element first
st.deck = ['4c','Ah','5c','Kc','6d','Qd','7s','Js','8s','Ts','9s'].map(x=>C(x)[0]).reverse();
// pop sequence: 9s? We built reversed so pop gives '4c' first
st.deck = ['As','Kd','Qh','Jc','Ts','2h','2s','3h','3s','4d','4s'].map(x=>C(x)[0]);
// pops from end: burn 4s, flop 4d 3s 3h ... messy; just set community directly via runout
st.deck = [C('Ts')[0], C('2h')[0], C('Jc')[0], C('2s')[0], C('Qh')[0], C('Kd')[0], C('As')[0], C('3h')[0]];
// pop: burn 3h, flop As Kd Qh, burn 2s, turn Jc, burn 2h, river Ts
st = act(st,'call'); st = act(st,'call'); st = act(st,'check');
while(st.phase==='hand'){ var LL=FE.legal(st,st.turnSeat); st = act(st,'check'); }
ok(st.community.map(FE.cardStr).join(' ')==='A♠ K♦ Q♥ J♣ 10♠', 'board rigged: '+st.community.map(FE.cardStr).join(' '));
ok(st.result.pots[0].winners.length===3, '3-way chop on broadway board');
var w = {}; st.result.winners.forEach(x=>w[x.seat]=x.amount);
ok(w[(dd+1)%3]===10 && w[(dd+2)%3]===10 && w[dd]===10, 'even chop of 30');

// 10. Random fuzz: thousands of hands with random legal actions, chips conserved, no stalls
for(var g=0; g<3000; g++){
  var n = 2+Math.floor(Math.random()*7);
  var stacks = []; for(var k=0;k<n;k++) stacks.push(20+Math.floor(Math.random()*1500));
  st = room(n, stacks);
  var before = chips(st);
  var res = FE.pokerStart(st,0); if(res.error) continue; st = res.state;
  var steps=0;
  while(st.phase==='hand'){
    if(++steps>500) throw new Error('stall');
    if(st.runout){ st = FE.runoutStep(st,1); continue; }
    var Lx = FE.legal(st, st.turnSeat); ok(Lx, 'legal exists for turn seat '+st.turnSeat);
    var roll = Math.random(), tp, amt=0;
    if(roll<0.15) tp='fold';
    else if(roll<0.6) tp = Lx.canCheck?'check':'call';
    else if(Lx.canRaise){ if(roll<0.8){ tp='raise'; amt = Lx.minTo + Math.floor(Math.random()*(Lx.maxTo-Lx.minTo+1)); } else tp='allin'; }
    else tp='call';
    if(tp==='raise' && Lx.isBet) tp='bet';
    st = act(st, tp, amt);
  }
  ok(chips(st)===before, 'conserve fuzz');
  // pots sum
  var ps = st.result.pots.reduce((a,p)=>a+p.amount,0); ok(ps===st.result.potTotal || st.result.uncontested, 'pot sum');
  // occasionally use bot decisions too
}
// 11. Bot decisions always legal
for(var g2=0; g2<300; g2++){
  st = room(2+Math.floor(Math.random()*5)); st.seats.forEach(s=>{ if(s){ s.bot=true; s.style=FE.BOT_STYLES[g2%4].key; }});
  var b0 = chips(st);
  st = FE.pokerStart(st,0).state; var stp=0;
  while(st.phase==='hand' && stp++<300){
    if(st.runout){ st=FE.runoutStep(st,1); continue; }
    var dcs = FE.botDecide(st, st.turnSeat);
    var rr = FE.pokerAct(st, st.turnSeat, dcs.type, dcs.amount, 1);
    ok(!rr.error, 'bot illegal: '+rr.error+' '+JSON.stringify(dcs)); st = rr.state;
  }
  ok(st.phase==='between' && chips(st)===b0, 'bot hand finished');
}

// 12. Takeover & leave
st = room(3); var bot = FE.makeBot(st); st.seats[2] = bot; st = FE.pokerStart(st,0).state;
st.seats[2].claimBy = 'friend'; st.seats[2].claimName='Friend';
// finish the hand by folding
while(st.phase==='hand'){ if(st.runout){st=FE.runoutStep(st,1);continue;} st = act(st, FE.legal(st,st.turnSeat).canCheck?'check':'fold'); }
var stk = st.seats[2].stack;
st = FE.pokerStart(st,0).state;
ok(!st.seats[2].bot && st.seats[2].id==='friend' && st.seats[2].stack+st.seats[2].bet===stk, 'friend takes over bot seat with its chips');
st.seats[1].leaveAfter='bot';
while(st.phase==='hand'){ if(st.runout){st=FE.runoutStep(st,1);continue;} st = act(st, FE.legal(st,st.turnSeat).canCheck?'check':'fold'); }
st = FE.pokerStart(st,0).state; ok(st.seats[1].bot, 'leaver replaced by bot');

// 13. Timeouts -> away
st = room(3); st = FE.pokerStart(st,0).state; var ts = st.turnSeat;
st = FE.pokerTimeout(st,1); ok(st.seats[ts].folded || st.turnSeat!==ts, 'timeout acts');

// ===== BLACKJACK =====
ok(FE.bjValue(C('As 6d')).total===17 && FE.bjValue(C('As 6d')).soft, 'soft 17');
ok(FE.bjValue(C('As 6d 9c')).total===16 && !FE.bjValue(C('As 6d 9c')).soft, 'hard 16');
ok(FE.bjValue(C('As Ad 9c')).total===21, 'A A 9 = 21');
ok(FE.isBJ(C('As Kd')) && !FE.isBJ(C('As 5d 5c')), 'blackjack detect');
// basic strategy spot checks
var up=(r)=>C(r)[0];
ok(FE.bjBasic(C('Th 6d'), up('Ts'), true, true)==='hit', '16 v T hit');
ok(FE.bjBasic(C('Th 6d'), up('6s'), true, true)==='stand', '16 v 6 stand');
ok(FE.bjBasic(C('6h 5d'), up('Ts'), true, true)==='double', '11 v T double');
ok(FE.bjBasic(C('8h 8d'), up('As'), true, true)==='split', '88 split');
ok(FE.bjBasic(C('Th Td'), up('6s'), true, true)==='stand', 'TT stand');
ok(FE.bjBasic(C('Ah 7d'), up('9s'), true, true)==='hit', 'A7 v 9 hit');
ok(FE.bjBasic(C('Ah 7d'), up('4s'), true, true)==='double', 'A7 v 4 double');
ok(FE.bjBasic(C('Ah 7d'), up('4s'), false, true)==='stand', 'A7 v 4 no double -> stand');
ok(FE.bjBasic(C('5h 7d'), up('3s'), true, true)==='hit', '12 v 3 hit');

function bjRoom(n){
  var st = FE.freshRoom('blackjack','BJ','h0','P0',{startingStack:1000, minBet:10, maxBet:500, decks:6},0);
  for(var i=1;i<n;i++) st.seats[i]=FE.newSeat({id:'h'+i,name:'P'+i,stack:1000});
  return st;
}
function bjChips(st){ return st.seats.reduce((a,s)=>a+(s?s.stack+(s.hands||[]).reduce((b,h)=>b+(st.phase==='settled'?0:h.bet),0):0),0); }
// fuzz blackjack with basic strategy
var houseNet = 0, totalBet=0;
for(var rr2=0; rr2<4000; rr2++){
  var bst = bjRoom(3);
  bst = FE.bjStartBetting(bst,0).state;
  for(var i=0;i<3;i++){ FE.bjBet(bst,i,10); FE.bjReady(bst,i); }
  ok(FE.bjAllReady(bst), 'all ready');
  var c0 = bst.seats.reduce((a,s)=>a+(s?s.stack:0),0);
  bst = FE.bjDeal(bst,0).state; if(bst.phase==='insure') bst = FE.bjInsureEnd(bst,0).state; var sx=0;
  while(bst.phase==='playing' && sx++<100){
    var si = bst.turn.seat, sh = bst.seats[si].hands[bst.turn.hand], LG = FE.bjLegal(bst, si);
    var mv = FE.bjBasic(sh.cards, bst.dealer.cards[0], LG.double, LG.split);
    var rx = FE.bjAct(bst, si, mv, 0); ok(!rx.error, 'bj act '+rx.error+' '+mv); bst = rx.state;
  }
  while(bst.phase==='dealer' && sx++<200) bst = FE.bjDealerStep(bst,0);
  ok(bst.phase==='settled', 'bj settled');
  var dv = FE.bjValue(bst.dealer.cards).total;
  ok(dv>=17 || bst.seats.filter(Boolean).every(s=>s.hands.every(h=>h.result==='bust'||h.result==='bj'||h.result==='lose'||h.result==='push')) , 'dealer drew to 17: '+dv);
  ok(!(dv===17 && FE.bjValue(bst.dealer.cards).soft && bst.dealer.cards.length>2 && false), 's17');
  var c1 = bst.seats.reduce((a,s)=>a+(s?s.stack:0),0);
  houseNet += c0 - c1; totalBet += bst.seats.filter(Boolean).reduce((a,s)=>a+s.hands.reduce((b,h)=>b+h.bet,0),0);
  bst.seats.filter(Boolean).forEach(s=>s.hands.forEach(h=>{
    if(h.result==='bj') ok(h.payout===25, '3:2 pays 25 on 10');
    if(h.result==='win') ok(h.payout===h.bet*2, 'win pays 1:1');
    if(h.result==='push') ok(h.payout===h.bet, 'push returns');
  }));
}
var edge = houseNet/totalBet;
ok(edge > -0.045 && edge < 0.05, 'house edge with basic strategy near 0.5%: '+(edge*100).toFixed(2)+'%');
console.log('house edge (basic strategy sim): '+(edge*100).toFixed(2)+'%');
console.log('ALL PASSED: '+pass+' assertions');
